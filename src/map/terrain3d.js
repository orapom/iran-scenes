// The 3D relief map's renderer: real heights (ETOPO 2022) on an equal-area grid, drawn with continuous level of detail
// (CDLOD: one small grid patch drawn at many sizes from a quadtree, each vertex sliding smoothly to the coarser grid
// before the coarser patch takes over, so nothing pops or cracks), lit by a low side sun with soft shadows worked out
// once per height factor in the grids' own space.
// Colour: nature's own, drawn in code from data (no picture): what covers the ground (MODIS land cover, NDVI, snow),
// what the rock is (USGS geologic maps), how green or clear the water is (MODIS chlorophyll, ETOPO depth), each class
// with its own colour and texture; or, as a second choice, the plain "relief" look (colour from height and slope only).
// The grids arrive in steps (a coarse relief first, then Iran's fine one, then the region's) and each is faded in.
// World units are km: x east, z south (−y of the projection), y up = metres / 1000 × the height factor.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Vector4, Matrix4, Frustum, Box3, Sphere,
  Mesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, RawShaderMaterial, GLSL3,
  DataTexture, CanvasTexture, RedFormat, RGBAFormat, HalfFloatType, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, ClampToEdgeWrapping, RepeatWrapping,
  WebGLRenderTarget, OrthographicCamera, PlaneGeometry, Points, BufferGeometry, Float32BufferAttribute, AdditiveBlending,
  DataUtils, NoColorSpace, SRGBColorSpace,
} from 'three';
import { fwd } from './albers.js';

const NODATA = -30000;
const N = 32;                                   // quads along a patch side
const LEVELS = 10;                              // the quadtree: root 8192 km, leaves 16 km (0.5 km between vertices)
const ROOT = 8192, LEAF = ROOT / 2 ** (LEVELS - 1);

// ------------------------------------------------------------------ data
/** fetch, through the browser's Cache Storage (kept between visits; the key changes when the file does), with progress */
export async function fetchCached(url, version, onBytes) {
  let res = null, cache = null;
  const key = `${url}?v=${version}`;
  try { cache = await caches.open('iran-terrain-1'); res = await cache.match(key); } catch { cache = null; }
  if (!res) {
    res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    if (cache) { try { const [a, b] = res.body.tee(); cache.put(key, new Response(b, { headers: res.headers })).catch(() => {}); res = new Response(a, { headers: res.headers }); } catch {} }
  }
  const rd = res.body.getReader(), parts = [];
  for (;;) { const { done, value } = await rd.read(); if (done) break; onBytes?.(value.length); parts.push(value); }
  return new Blob(parts);
}
async function inflate(blob) { return new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
/** a .bin of heights: inflate, rebuild (metres; NaN where there is no data) */
export async function loadGrid(url, g, version, onBytes) {
  const b = await inflate(await fetchCached(url, version, onBytes)), n = g.nx * g.ny, v = new Int32Array(n), h = new Float32Array(n), nx = g.nx;
  let o = 0;
  for (let k = 0; k < n; k++) {
    const i = k % nx, j = (k - i) / nx;
    const a = i ? v[k - 1] : j ? v[k - nx] : 0, bb = j ? v[k - nx] : a, c = i && j ? v[k - nx - 1] : bb;
    const p = c >= (a > bb ? a : bb) ? (a < bb ? a : bb) : c <= (a < bb ? a : bb) ? (a > bb ? a : bb) : a + bb - c;
    let z = b[o++]; if (z === 255) { z = b[o] | (b[o + 1] << 8) | (b[o + 2] << 16); o += 3; }
    v[k] = p + (z & 1 ? -(z + 1) / 2 : z / 2);
    h[k] = v[k] === NODATA ? NaN : v[k] * g.q;
  }
  return h;
}
/** a cover .bin: its planes (class, vegetation, snow or lake, inland water[, chlorophyll]) */
export async function loadCover(url, g, version, onBytes) {
  const b = await inflate(await fetchCached(url, version, onBytes)), n = g.nx * g.ny, nx = g.nx, planes = [];
  for (let p = 0; p < g.planes; p++) {
    const Q = new Uint8Array(n), off = p * n;
    for (let k = 0; k < n; k++) {
      const i = k % nx, j = (k - i) / nx, a = i ? Q[k - 1] : j ? Q[k - nx] : 0, bb = j ? Q[k - nx] : a, c = i && j ? Q[k - nx - 1] : bb;
      const pr = c >= (a > bb ? a : bb) ? (a < bb ? a : bb) : c <= (a < bb ? a : bb) ? (a > bb ? a : bb) : a + bb - c;
      Q[k] = (pr + b[off + k]) & 255;
    }
    planes.push(Q);
  }
  return planes;
}

// bilinear lookup in a grid (km)
function gridAt(g, h, x, y) {
  const fx = (x - g.x0) / g.step, fy = (y - g.y0) / g.step;
  if (fx < 0 || fy < 0 || fx > g.nx - 1 || fy > g.ny - 1) return NaN;
  const i = Math.min(g.nx - 2, Math.floor(fx)), j = Math.min(g.ny - 2, Math.floor(fy)), tx = fx - i, ty = fy - j, k = j * g.nx + i;
  return (h[k] * (1 - tx) + h[k + 1] * tx) * (1 - ty) + (h[k + g.nx] * (1 - tx) + h[k + g.nx + 1] * tx) * ty;
}

// a half-float texture with its mipmaps (box filtered here, so the vertex shader can read a smooth level)
function heightTexture(w, h, data) {
  const mips = []; let cw = w, ch = h, cur = data;
  for (;;) {
    const u = new Uint16Array(cw * ch); for (let i = 0; i < u.length; i++) u[i] = DataUtils.toHalfFloat(cur[i]);
    mips.push({ data: u, width: cw, height: ch });
    if (cw === 1 && ch === 1) break;
    const nw = Math.max(1, cw >> 1), nh = Math.max(1, ch >> 1), nxt = new Float32Array(nw * nh);
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
      const i0 = Math.min(cw - 1, 2 * i), i1 = Math.min(cw - 1, 2 * i + 1), j0 = Math.min(ch - 1, 2 * j), j1 = Math.min(ch - 1, 2 * j + 1);
      nxt[j * nw + i] = (cur[j0 * cw + i0] + cur[j0 * cw + i1] + cur[j1 * cw + i0] + cur[j1 * cw + i1]) / 4;
    }
    cur = nxt; cw = nw; ch = nh;
  }
  const t = new DataTexture(mips[0].data, w, h, RedFormat, HalfFloatType);
  t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = ClampToEdgeWrapping; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}
function byteTexture(data, w, h, fmt, filter = LinearFilter) {
  const t = new DataTexture(data, w, h, fmt, UnsignedByteType);
  t.minFilter = t.magFilter = filter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.colorSpace = NoColorSpace; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

// ------------------------------------------------------------------ the sea, river and border masks (drawn here from
// the vectors: crisp at any size the device allows). R: sea (and the Caspian), G: rivers, B: borders.
// Inland lakes come from the cover (their present extent), not from these outlines.
const unpackTo = (c, d) => { let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; if (i) c.lineTo(x, y); else c.moveTo(x, y); } };
function maskCanvas(V, rivers, box, px) {
  const [x0, y0, x1, y1] = box, W = px, H = Math.round(px * (y1 - y0) / (x1 - x0)), s = W / (x1 - x0);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // canvas row 0 is the north edge (y1); the texture is uploaded flipped so v grows northward like the grids
  c.setTransform(s, 0, 0, -s, -x0 * s, y1 * s);
  c.fillStyle = '#f00'; c.beginPath(); for (const r of V.ocean) { unpackTo(c, r); c.closePath(); } c.fill('evenodd');
  c.globalCompositeOperation = 'lighter'; c.lineJoin = c.lineCap = 'round';
  // rivers: wider downstream (by the area they drain), fainter and dashed where they run dry most of the year
  const kpx = Math.max(1, px / 4096) / s;
  if (rivers) {
    const groups = new Map();
    for (const r of rivers) {
      const wpx = Math.max(0.45, Math.min(3.2, 0.35 + 0.62 * Math.log10(Math.max(1, r.a / 60)))), key = `${wpx.toFixed(1)}|${r.d}`;
      if (!groups.has(key)) groups.set(key, []); groups.get(key).push(r);
    }
    for (const [key, list] of groups) {
      const [wpx, dry] = key.split('|'); c.lineWidth = +wpx * kpx;
      c.strokeStyle = dry === '1' ? 'rgb(0,105,0)' : 'rgb(0,255,0)';
      c.setLineDash(dry === '1' ? [5 * kpx, 4 * kpx] : []);
      c.beginPath(); for (const r of list) unpackTo(c, r.p); c.stroke();
    }
    c.setLineDash([]);
  } else {
    c.strokeStyle = '#0f0';
    for (const rk of [[0, 3, 1.6], [4, 6, 1.1], [7, 99, 0.75]]) { c.lineWidth = rk[2] * kpx; c.beginPath(); for (const r of V.rivers) if (r.r >= rk[0] && r.r <= rk[1]) unpackTo(c, r.p); c.stroke(); }
  }
  c.strokeStyle = '#00f'; c.lineWidth = 1.1 * kpx;
  c.beginPath(); for (const l of V.borders.solid) unpackTo(c, l); c.stroke();
  c.setLineDash([6 / s, 4 / s]); c.beginPath(); for (const l of V.borders.dashed) unpackTo(c, l); c.stroke();
  const t = new CanvasTexture(cv); t.flipY = true; t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  return t;
}

// ------------------------------------------------------------------ the colours of the classes (sRGB; turned linear below)
// [base, second colour for the texture]; chosen against satellite views of each kind of ground (for looking only)
const PALETTE = {
  'sea': [[0.64, 0.60, 0.51], [0.55, 0.52, 0.45]],                // cover cells the sea's outline leaves on land: tidal flats
  'forest-broad': [[0.17, 0.29, 0.14], [0.10, 0.19, 0.09]],      // the Hyrcanian forest: dark, dense
  'forest-needle': [[0.14, 0.24, 0.14], [0.08, 0.15, 0.09]],
  'woodland': [[0.64, 0.58, 0.46], [0.30, 0.33, 0.20]],          // the Zagros oak woods: pale soil, olive crowns in spots
  'shrub': [[0.56, 0.50, 0.39], [0.42, 0.41, 0.29]],
  'grass': [[0.54, 0.52, 0.36], [0.42, 0.45, 0.27]],
  'wetland': [[0.36, 0.42, 0.30], [0.26, 0.33, 0.25]],
  'mangrove': [[0.16, 0.28, 0.18], [0.10, 0.20, 0.14]],
  'crop': [[0.58, 0.51, 0.39], [0.34, 0.45, 0.21]],              // fallow and green fields
  'mosaic': [[0.55, 0.52, 0.40], [0.38, 0.45, 0.26]],
  'urban': [[0.56, 0.53, 0.49], [0.46, 0.44, 0.41]],
  'ice': [[0.93, 0.95, 0.98], [0.82, 0.86, 0.92]],
  'lake': [[0.60, 0.56, 0.49], [0.52, 0.49, 0.43]],               // a lake cell where its water thins out: wet mud and salt of the shore
  'playa': [[0.75, 0.71, 0.63], [0.64, 0.58, 0.49]],              // dry lake beds: white-brown
  'kavir': [[0.83, 0.81, 0.76], [0.60, 0.51, 0.41]],              // the Kavir's swirling salt bands
  'salt-dome': [[0.86, 0.80, 0.77], [0.55, 0.45, 0.42]],          // the salt domes of the south: pale, darker rims
  'sand-pale': [[0.80, 0.68, 0.50], [0.68, 0.56, 0.40]],
  'sand-orange': [[0.81, 0.67, 0.47], [0.73, 0.59, 0.40]],        // the Empty Quarter, the Nafud: pale golden ochre (redder in a few seas of dunes, below)
  'limestone': [[0.66, 0.60, 0.51], [0.54, 0.49, 0.42]],          // grey-white carbonate folds of the Zagros
  'marl-red': [[0.66, 0.52, 0.41], [0.72, 0.60, 0.47]],           // red and ochre marls (Azerbaijan, Semnan)
  'marl-grey': [[0.58, 0.55, 0.49], [0.47, 0.45, 0.40]],          // Makran's grey badlands
  'volcanic-old': [[0.53, 0.47, 0.41], [0.44, 0.39, 0.34]],
  'volcanic-young': [[0.36, 0.33, 0.31], [0.44, 0.40, 0.37]],     // Damavand, Sabalan, Taftan, Arabia's lava fields
  'basement': [[0.50, 0.41, 0.33], [0.41, 0.33, 0.27]],
  'ophiolite': [[0.38, 0.39, 0.33], [0.29, 0.30, 0.26]],          // green-grey
  'intrusive': [[0.60, 0.53, 0.47], [0.50, 0.44, 0.39]],
  'alluvium': [[0.73, 0.62, 0.47], [0.65, 0.55, 0.42]],
  'lut': [[0.66, 0.48, 0.34], [0.50, 0.36, 0.26]],                // the Lut: yellow ridges, brown furrows
  'rock': [[0.56, 0.47, 0.38], [0.45, 0.38, 0.31]],
  'plateau': [[0.79, 0.64, 0.47], [0.68, 0.54, 0.39]],            // Arabia's buff plateaus
  'reed': [[0.33, 0.40, 0.24], [0.25, 0.32, 0.20]],               // the marshes of the Tigris and Euphrates
  'palm': [[0.30, 0.36, 0.21], [0.55, 0.50, 0.40]],               // palm groves with soil between
};
// the lakes one by one (index: cover.json → lakes, 0 = any other lake or reservoir); sRGB, from photos and reports
const LAKE_COLOURS = {
  '': [0.17, 0.33, 0.37],
  'urmia-north': [0.40, 0.62, 0.55], 'urmia-south': [0.68, 0.44, 0.40], 'namak': [0.86, 0.76, 0.74], 'maharlou': [0.86, 0.56, 0.60],
  'bakhtegan': [0.70, 0.56, 0.50], 'gavkhuni': [0.56, 0.60, 0.50], 'hamun': [0.34, 0.42, 0.32], 'van': [0.07, 0.20, 0.40],
  'sevan': [0.10, 0.29, 0.38], 'deadsea-north': [0.20, 0.40, 0.50], 'deadsea-south': [0.55, 0.75, 0.72], 'aral': [0.33, 0.55, 0.50],
  'karabogaz': [0.56, 0.72, 0.62], 'tuz': [0.86, 0.81, 0.79], 'hammar': [0.30, 0.36, 0.28], 'jazmurian': [0.50, 0.46, 0.38],
  'parishan': [0.30, 0.40, 0.32], 'sarygamysh': [0.15, 0.32, 0.36], 'hawizeh': [0.30, 0.36, 0.28],
};
// salt lakes: a pale rim of salt where the water is shallow
const SALT_LAKES = ['urmia-north', 'urmia-south', 'namak', 'maharlou', 'bakhtegan', 'gavkhuni', 'deadsea-south', 'karabogaz', 'tuz', 'jazmurian', 'aral'];
const lin = (c) => c.map((v) => v ** 2.2);

// classes whose borders are real and sharp (a lake's shore, a lava field's edge); every other border is blended
const CRISP = ['lake', 'volcanic-young', 'reed', 'wetland', 'mangrove'];
// The cover's base colour per cell, blurred where nature blends (sand into steppe, fields into desert, forest edges) and
// kept sharp at the crisp classes: a cell takes its neighbours' colours only where neither is crisp (or both are the same).
// Separable Gaussian, sigma in cells. Cells marked empty take the colour from 'fallback' (x, y in km → sRGB) instead.
function softBase(cls, g, classes, sigma, empty, fallback) {
  const { nx, ny } = g, n = nx * ny, base = classes.map((c) => { const p = PALETTE[c] || PALETTE.rock; return p[0].map((v, i) => v * 0.7 + p[1][i] * 0.3); });
  const crisp = new Uint8Array(classes.length); CRISP.forEach((c) => { const i = classes.indexOf(c); if (i >= 0) crisp[i] = 1; });
  const R = Math.ceil(sigma * 2.5), K = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * sigma * sigma)));
  const a = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    let c = base[cls[k]] || base[0];
    if (empty && empty[k]) { const i = k % nx, j = (k - i) / nx; c = fallback(g.x0 + i * g.step, g.y0 + j * g.step); }
    a[3 * k] = c[0]; a[3 * k + 1] = c[1]; a[3 * k + 2] = c[2];
  }
  const b = new Float32Array(n * 3);
  const pass = (src, dst, dx, dy) => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, c0 = cls[k], x0 = crisp[c0];
      let r = 0, gg = 0, bb = 0, ws = 0;
      for (let t = -R; t <= R; t++) {
        const ii = i + t * dx, jj = j + t * dy; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
        const q = jj * nx + ii, c1 = cls[q]; if (c1 !== c0 && (x0 || crisp[c1])) continue;
        const w = K[t + R]; r += src[3 * q] * w; gg += src[3 * q + 1] * w; bb += src[3 * q + 2] * w; ws += w;
      }
      dst[3 * k] = r / ws; dst[3 * k + 1] = gg / ws; dst[3 * k + 2] = bb / ws;
    }
  };
  pass(a, b, 1, 0); pass(b, a, 0, 1);
  const out = new Uint8Array(n * 4);
  for (let k = 0; k < n; k++) { out[4 * k] = Math.round(a[3 * k] * 255); out[4 * k + 1] = Math.round(a[3 * k + 1] * 255); out[4 * k + 2] = Math.round(a[3 * k + 2] * 255); out[4 * k + 3] = 255; }
  return { rgba: out, rgb: a };
}

// ------------------------------------------------------------------ shaders
const HEIGHT_GLSL = /* glsl */`
uniform sampler2D tR, tR0, tI, tIW;      // region heights (and the coarser ones it replaces), Iran heights, Iran weight
uniform vec4 gR, gR0, gI, gIW;           // per grid: x0, y0, step, (unused)
uniform vec2 nR, nR0, nI, nIW;           // per grid: nodes across, down
uniform float exag, rMix, iMix;          // height factor; how far the newer grids have faded in
vec2 uvOf(vec2 p, vec4 g, vec2 n) { return ((p - g.xy) / g.z + 0.5) / n; }
// Iran's weight: 1 inside Iran and most of its margin, 0 where only the region grid has data
float wIran(vec2 p) { vec2 u = uvOf(p, gIW, nIW); if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return 0.0; return textureLod(tIW, u, 0.0).r * iMix; }
// height in metres at p (km), reading each grid at the level of detail whose texels are about 'km' wide
float hAt(vec2 p, float km, out float w) {
  w = wIran(p);
  if (w >= 0.999) return textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r;   // well inside Iran: its grid alone
  float r = textureLod(tR, uvOf(p, gR, nR), max(0.0, log2(km / gR.z))).r;
  if (rMix < 1.0) r = mix(textureLod(tR0, uvOf(p, gR0, nR0), max(0.0, log2(km / gR0.z))).r, r, rMix);
  if (w <= 0.0) return r;
  float i = textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r;
  return mix(r, i, w);
}
float hAt(vec2 p, float km) { float w; return hAt(p, km, w); }
// the same where Iran's weight here is already known
float hAtW(vec2 p, float km, float w) {
  if (w >= 0.999) return textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r;
  float r = textureLod(tR, uvOf(p, gR, nR), max(0.0, log2(km / gR.z))).r;
  if (rMix < 1.0) r = mix(textureLod(tR0, uvOf(p, gR0, nR0), max(0.0, log2(km / gR0.z))).r, r, rMix);
  if (w <= 0.0) return r;
  return mix(r, textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r, w);
}
`;
// the Caspian and the Dead Sea lie below the sea: their surfaces at their own level, inside their own boxes (km)
const WATER_GLSL = /* glsl */`
uniform vec4 caspian, deadsea;           // boxes x0, y0, x1, y1
float waterLevel(vec2 p) {
  if (p.x > deadsea.x && p.y > deadsea.y && p.x < deadsea.z && p.y < deadsea.w) return -430.0;
  if (p.x > caspian.x && p.y > caspian.y && p.x < caspian.z && p.y < caspian.w) return -28.0;
  return 0.0;
}
uniform sampler2D mR, mI;                // masks: region, Iran
uniform vec4 bR, bI;                     // their boxes x0, y0, x1, y1
// Iran's (finer) mask inside its box, fading to the region's over its outer 1 %
float maskMix(vec2 ui) { float e = min(min(ui.x, 1.0 - ui.x), min(ui.y, 1.0 - ui.y)); return smoothstep(0.0, 0.01, e); }
vec4 maskV(vec2 p) {
  vec2 ui = (p - bI.xy) / (bI.zw - bI.xy), ur = (p - bR.xy) / (bR.zw - bR.xy);
  return mix(textureLod(mR, ur, 0.0), textureLod(mI, clamp(ui, 0.0, 1.0), 0.0), maskMix(ui));
}
uniform vec4 rect;                        // what is drawn: x0, y0, x1, y1
// toward the map's edge the land sinks to the sea's level and fades into the page (no cut slab)
float edgeK(vec2 p) { float e = min(min(p.x - rect.x, rect.z - p.x), min(p.y - rect.y, rect.w - p.y)); return smoothstep(0.0, 260.0, e); }
`;

const VERT = /* glsl */`
precision highp float;
in vec2 position;                         // 0..1 across the patch
in vec4 node;                             // x0, y0 (km, projection), size (km), level
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 cam;                         // camera, world
uniform vec2 morph[${LEVELS}];            // per level: end / (end − start), 1 / (end − start)
${HEIGHT_GLSL}
${WATER_GLSL}
out vec2 vP; out float vH;
// what is drawn: the ground, or the water's surface where the outlines say water (never from "below 0")
float shownH(vec2 p, float km) {
  float h = hAt(p, km);
  // (deep sea floor near the map's edge is sea, though the outlines stop a little short of the edge)
  bool edgeSea = h < -150.0 && min(min(p.x - rect.x, rect.z - p.x), min(p.y - rect.y, rect.w - p.y)) < 300.0;
  if (maskV(p).r < 0.5 && !edgeSea) return h * edgeK(p);
  float L = waterLevel(p);
  return L < -100.0 ? L : max(h, L);
}
void main() {
  float size = node.z, lvl = node.w, step = size / ${N}.0;
  vec2 p = node.xy + position * size;
  p = clamp(p, rect.xy, rect.zw);
  float h = hAt(p, step);
  float d = distance(cam, vec3(p.x, h * 0.001 * exag, -p.y));
  vec2 mc = morph[int(lvl)];
  float k = 1.0 - clamp(mc.x - d * mc.y, 0.0, 1.0);
  vec2 f = fract(position * ${N}.0 * 0.5) * 2.0 / ${N}.0;
  p = node.xy + (position - f * k) * size;
  p = clamp(p, rect.xy, rect.zw);
  float hs = shownH(p, step * (1.0 + k));
  vP = p; vH = hs;
  gl_Position = projectionMatrix * viewMatrix * vec4(p.x, hs * 0.001 * exag, -p.y, 1.0);
}`;

const FRAG = (CL, LK) => /* glsl */`
precision highp float;
precision highp int;
uniform vec3 cam, sunDir, sunCol, skyCol, fogCol, bgCol;
uniform float night, fogK, look;
uniform sampler2D lR, lI;                // light: region, Iran (R: sun, G: sky)
uniform sampler2D cR, cI, sR;            // cover: region, Iran (class, vegetation, snow or lake, inland water); sea colour
uniform vec4 gcR, gcI;                   // cover grids: x0, y0, step
uniform vec2 ncR, ncI;
uniform vec3 PAL[32], PAL2[32], LAKE[24];
uniform sampler2D sbR, sbI;              // the classes' base colour, blended where nature blends (sRGB)
uniform vec3 redSand[2];                 // seas of dune sand that are really redder: x, y, radius (km)
uniform vec4 causeway, namakE;           // Urmia's causeway (its two ends, km); the Namak's salt pan (middle, half-axes, km)
uniform float LSALT[24];                 // salt lakes (pale rim)
#define L_URMIA_N ${LK['urmia-north'] ?? -1}
#define L_URMIA_S ${LK['urmia-south'] ?? -1}
#define L_NAMAK ${LK['namak'] ?? -1}
${HEIGHT_GLSL}
${WATER_GLSL}
${Object.entries(CL).map(([k, v]) => `#define C_${k.toUpperCase().replace(/-/g, '_')} ${v}`).join('\n')}
in vec2 vP; in float vH;
out vec4 color;
vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
// the slope (m per km) of a cubic B-spline over the grid: smooth across the cells (bilinear heights give the slope a
// crease at every grid line, which shows as faint regular stripes close up). 8 bilinear reads.
vec2 bsH(sampler2D t, vec2 p, vec4 g, vec2 n) {
  vec2 c = (p - g.xy) / g.z, i = floor(c), f = c - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0, w3 = f3 / 6.0;
  vec2 d0 = -(1.0 - f) * (1.0 - f) * 0.5, d1 = (3.0 * f2 - 4.0 * f) * 0.5, d2 = (-3.0 * f2 + 2.0 * f + 1.0) * 0.5, d3 = f2 * 0.5;
  vec2 s0 = w0 + w1, s1 = w2 + w3, o0 = (i - 1.0 + w1 / s0 + 0.5) / n, o1 = (i + 1.0 + w3 / s1 + 0.5) / n;
  vec2 e0 = d0 + d1, e1 = d2 + d3, q0 = (i - 1.0 + d1 / min(e0, vec2(-1e-6)) + 0.5) / n, q1 = (i + 1.0 + d3 / max(e1, vec2(1e-6)) + 0.5) / n;
  q0 = mix(q0, o0, step(-1e-5, e0)); q1 = mix(q1, o1, step(e1, vec2(1e-5)));
  #define T(u, v) textureLod(t, vec2(u, v), 0.0).r
  float gx = s0.y * (e0.x * T(q0.x, o0.y) + e1.x * T(q1.x, o0.y)) + s1.y * (e0.x * T(q0.x, o1.y) + e1.x * T(q1.x, o1.y));
  float gy = e0.y * (s0.x * T(o0.x, q0.y) + s1.x * T(o1.x, q0.y)) + e1.y * (s0.x * T(o0.x, q1.y) + s1.x * T(o1.x, q1.y));
  #undef T
  return vec2(gx, gy) / g.z;
}
uniform sampler2D tN;                    // 256 x 256 random values, repeating: value noise by the texture unit's filtering
// (the random values are blurred over ~2 texels and read at twice the rate: bilinear reads of raw random values crease
// along their lattice, which shows as regular stripes on the slopes when seen at a slant)
float vn(vec2 p) { return texture(tN, (p * 2.0 + 0.5) / 256.0).r; }
// detail of a frequency (per km), faded out where a pixel would hold several of its waves (px: km per pixel)
float oct(vec2 p, float fr, float px) { return (vn(p * fr) - 0.5) * (1.0 - smoothstep(0.22, 0.55, px * fr)); }
float fadeF(float fr, float px) { return 1.0 - smoothstep(0.22, 0.55, px * fr); }
// the cover's class at p: the nearest cell, its border made irregular by a little noise (no squares)
vec4 coverCell(sampler2D t, vec2 p, vec4 g, vec2 n) {
  vec2 q = p / g.z;
  vec2 j = vec2(vn(q * 1.3), vn(q * 1.3 + 31.7)) - 0.5 + (vec2(vn(q * 4.1 + 7.0), vn(q * 4.1 + 113.0)) - 0.5) * 0.6;
  ivec2 ij = clamp(ivec2(floor((p + j * g.z * 1.2 - g.xy) / g.z + 0.5)), ivec2(0), ivec2(n) - 1);
  return texelFetch(t, ij, 0);
}
// polygon cracks (as in a dry salt crust): the distance to the nearest edge between cells of a jittered grid
float cracks(vec2 q) {
  vec2 i = floor(q), f = fract(q); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y), r = o + vec2(hash12(i + o), hash12(i + o + 17.3)) * 0.8 + 0.1 - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return sqrt(d2) - sqrt(d1);
}
int lakeId(sampler2D t, vec2 p, vec4 g, vec2 n) {
  ivec2 b = ivec2(floor((p - g.xy) / g.z));
  int id = 0;
  for (int k = 0; k < 4; k++) {
    ivec2 ij = clamp(b + ivec2(k & 1, k >> 1), ivec2(0), ivec2(n) - 1);
    vec4 c = texelFetch(t, ij, 0);
    if (int(c.r * 255.0 + 0.5) == C_LAKE) id = max(id, int(c.b * 255.0 + 0.5));
  }
  // on the shore, where the water's spread reaches past the lake's own cells: the lake a little farther round
  for (int k = 0; k < 8 && id == 0; k++) {
    ivec2 o = ivec2(k == 0 ? -1 : k == 1 ? 2 : k < 4 ? 0 : k < 6 ? 1 : k == 6 ? -1 : 2, k == 0 || k == 1 ? 0 : k == 2 ? -1 : k == 3 ? 2 : k == 4 ? -1 : k == 5 ? 2 : 1);
    vec4 c = texelFetch(t, clamp(b + o, ivec2(0), ivec2(n) - 1), 0);
    if (int(c.r * 255.0 + 0.5) == C_LAKE) id = int(c.b * 255.0 + 0.5);
  }
  return id;
}
float wetAt(vec2 q, float w) { float a = texture(cR, uvOf(q, gcR, ncR)).a; if (w > 0.0) a = mix(a, texture(cI, uvOf(q, gcI, ncI)).a, w); return clamp(a / 0.94, 0.0, 1.0); }
bool bedCls(int c) { return c == C_KAVIR || c == C_PLAYA || c == C_LAKE; }
void main() {
  vec2 p = vP;
  if (p.x < rect.x || p.y < rect.y || p.x > rect.z || p.y > rect.w) discard;
  // how wide a screen pixel is here (km): the detail to read
  float px = max(length(dFdx(p)), length(dFdy(p)));
  // where only the region's 2 km grid has data, read it no finer than its own spacing (no facets)
  float w = wIran(p);
  // the slope over a full grid step each side: the gradient then runs on smoothly across the grid's cells (a half step
  // shows the cells as faint regular stripes on the slopes)
  float e = max(px, mix(gR.z, gI.z, w));
  float h0 = hAt(p, e, w);
  float ek = edgeK(p);
  float ex = 0.001 * exag * ek;
  // close up, the smooth slope of the B-spline; farther, a central difference at the pixel's size (blended in between)
  float kS = 1.0 - smoothstep(1.0, 1.4, e / mix(gR.z, gI.z, w));
  vec2 gr = vec2(0.0);   // slope, m per km
  if (kS < 1.0) {
    float hx = hAtW(p + vec2(e, 0.0), e, w), hx2 = hAtW(p - vec2(e, 0.0), e, w);
    float hy = hAtW(p + vec2(0.0, e), e, w), hy2 = hAtW(p - vec2(0.0, e), e, w);
    gr = vec2(hx - hx2, hy - hy2) / (2.0 * e);
  }
  // close up, the smooth slope of the B-spline (blended in over one to two grid steps a pixel)
  if (kS > 0.0) {
    vec2 b = w >= 0.999 ? bsH(tI, p, gI, nI) : bsH(tR, p, gR, nR);
    if (w > 0.0 && w < 0.999) b = mix(b, bsH(tI, p, gI, nI), w);
    gr = mix(gr, b, kS);
  }
  vec3 n = normalize(vec3(-gr.x * ex, 1.0, gr.y * ex));
  // the true slope (height factor 1), for the colour of steep ground
  vec2 g1 = gr * 0.001;
  float slope = length(g1);
  // light worked out per grid texel: sun (soft shadow) and sky
  vec2 L = w >= 0.999 ? textureLod(lI, uvOf(p, gI, nI), 0.0).rg : textureLod(lR, uvOf(p, gR, nR), 0.0).rg;
  if (w > 0.0 && w < 0.999) L = mix(L, textureLod(lI, uvOf(p, gI, nI), 0.0).rg, w);
  // the masks: sea, rivers, borders
  vec2 ui = (p - bI.xy) / (bI.zw - bI.xy), ur = (p - bR.xy) / (bR.zw - bR.xy);
  // (one mask or the other where only one counts; their derivatives taken outside the branch, or the mip level breaks
  // along the line where neighbouring pixels choose differently)
  float mk = maskMix(ui);
  vec2 uix = dFdx(ui), uiy = dFdy(ui), urx = dFdx(ur), ury = dFdy(ur);
  vec4 m = mk >= 1.0 ? textureGrad(mI, ui, uix, uiy) : mk <= 0.0 ? textureGrad(mR, ur, urx, ury) : mix(textureGrad(mR, ur, urx, ury), textureGrad(mI, clamp(ui, 0.0, 1.0), uix, uiy), mk);
  float lvl = waterLevel(p);
  float water = smoothstep(0.35, 0.65, m.r);
  // the outlines end at the map's edge: deep sea floor there is still sea (no pale seam along the edge)
  if (h0 < -150.0 && lvl > -1.0) water = max(water, 1.0 - smoothstep(260.0, 320.0, min(min(p.x - rect.x, rect.z - p.x), min(p.y - rect.y, rect.w - p.y))));
  float depth = max(0.0, lvl - h0);
  float d = distance(cam, vec3(p.x, vH * 0.001 * exag, -p.y));
  vec3 c;

  if (look > 0.5) {
    // ---------------------------------------------------------------- "relief": colour from height and slope only
    float nd = max(dot(n, sunDir), 0.0);
    float sun = nd * (0.75 + 0.25 * nd) * (0.15 + 0.85 * L.r);
    float sky = (0.45 + 0.55 * L.g) * (0.65 + 0.35 * n.y);
    vec3 sand = srgb(vec3(0.95, 0.885, 0.845)), brown = srgb(vec3(0.64, 0.44, 0.28)), high = srgb(vec3(0.94, 0.90, 0.85));
    float st = smoothstep(0.03, 0.26, slope);
    vec3 base = mix(sand, brown, st * 0.9);
    base = mix(base, high, smoothstep(2600.0, 4600.0, h0) * (1.0 - st * 0.6) * 0.6);
    vec3 shallow = srgb(vec3(0.62, 0.85, 0.88)), deep = srgb(vec3(0.30, 0.64, 0.78)), lake = srgb(vec3(0.48, 0.76, 0.84));
    vec3 wc = mix(shallow, deep, smoothstep(0.0, 1800.0, depth) * 0.85 + 0.15 * smoothstep(0.0, 40.0, depth));
    vec3 lit = sunCol * sun + skyCol * sky;
    vec3 land = base * lit;
    // inland water from the cover, as a plain lake colour
    float wet = mix(texture(cR, uvOf(p, gcR, ncR)).a, w > 0.0 ? texture(cI, uvOf(p, gcI, ncI)).a : 0.0, w) / 0.96;
    land = mix(land, lake * (0.5 + 0.5 * lit), smoothstep(0.4, 0.6, wet));
    land = mix(land, srgb(vec3(0.42, 0.58, 0.64)) * (0.5 + 0.5 * lit), clamp(m.g * 1.3, 0.0, 1.0) * 0.75);
    vec3 wl = wc * mix(vec3(1.02), vec3(0.035, 0.05, 0.09), night);
    c = mix(land, wl, water);
    c = mix(c, mix(srgb(vec3(0.25, 0.2, 0.17)), vec3(0.75), night) * (0.4 + 0.6 * lit), m.b * 0.32);
    c = mix(c, fogCol, 1.0 - exp(-d * fogK));
    c = mix(bgCol, c, ek);
    color = vec4(c, 1.0);
    return;
  }

  // ------------------------------------------------------------------ natural colours
  // the cover here: the class (nearest cell, Iran's finer one where it has data), and its numbers (filtered)
  bool fine = w > 0.5;
  vec4 cell = fine ? coverCell(cI, p, gcI, ncI) : coverCell(cR, p, gcR, ncR);
  if (fine && cell.r == 0.0 && cell.g == 0.0 && cell.a == 0.0 && cell.b == 0.0) cell = coverCell(cR, p, gcR, ncR);
  int cls = int(cell.r * 255.0 + 0.5);
  vec4 cv = w >= 0.999 && fine ? texture(cI, uvOf(p, gcI, ncI)) : texture(cR, uvOf(p, gcR, ncR));
  if (w > 0.0 && w < 0.999) cv = mix(cv, texture(cI, uvOf(p, gcI, ncI)), w);
  float veg = clamp(cv.g / 0.94, 0.0, 1.0), snowY = clamp(cv.b / 0.94, 0.0, 1.0), wet = clamp(cv.a / 0.94, 0.0, 1.0);
  vec3 A = PAL[cls], B = PAL2[cls];
  // the ground's textures are laid along the slopes, not straight down from above: on a steep face seen at a slant a
  // texture mapped from above stretches into streaks down the slope. The local relief (height over the mean ~8 km round)
  // shifts the texture's coordinate along the fall line, by as much as the face rises in the picture.
  vec2 gw = gr * 0.001 * exag, pt = p;
  float gl = length(gw), pxT = px;
  if (gl > 0.05 && px < 0.35) {
    float rise = (h0 - hAtW(p, 8.0, w)) * 0.001 * exag;
    pt = p + gw / gl * rise * smoothstep(0.05, 0.4, gl) * (1.0 - smoothstep(0.2, 0.35, px));
  }
  pxT = max(px, max(length(dFdx(pt)), length(dFdy(pt))));
  // the texture of each kind of ground (faded out where the screen cannot hold it)
  float t = 0.5 + oct(pt, 0.35, pxT) * 0.9 + oct(pt, 1.4, pxT) * 0.6 + oct(pt, 5.0, pxT) * 0.45;
  vec3 col = mix(A, B, clamp(t, 0.0, 1.0) * 0.6);
  float bump = 0.0;
  if (cls == C_FOREST_BROAD || cls == C_FOREST_NEEDLE || cls == C_MANGROVE || cls == C_REED) {
    // canopy: rough, crowns and gaps
    float k = oct(pt, 7.0, pxT) + oct(pt, 16.0, pxT) * 0.8 + oct(pt, 2.2, pxT) * 0.6;
    col = mix(A, B, clamp(0.5 + k * 1.3, 0.0, 1.0));
    col *= mix(1.25, 1.0, smoothstep(0.35, 0.75, veg));
    bump = 0.35;
  } else if (cls == C_WOODLAND || cls == C_PALM) {
    // open woods: crowns in spots on pale ground
    float s = smoothstep(0.52, 0.72, vn(pt * 9.0)) * fadeF(9.0, pxT) + (1.0 - fadeF(9.0, pxT)) * 0.35;
    s = mix(s, s * 1.4, smoothstep(0.3, 0.6, veg));
    col = mix(A, B, clamp(s, 0.0, 1.0));
  } else if (cls == C_CROP || cls == C_MOSAIC) {
    // fields: a patchwork, some green, some fallow
    vec2 q = pt * 1.7 + vec2(vn(pt * 0.3), vn(pt * 0.3 + 9.0)) * 1.5;
    float r = hash12(floor(q)), f = fadeF(1.7, pxT);
    float green = smoothstep(0.15, 0.6, veg);
    float on = mix(green, step(1.0 - green, r), f);
    col = mix(A, B, mix(green, on, 0.6)) * (1.0 + (r - 0.5) * 0.12 * f);
  } else if (cls == C_SAND_PALE || cls == C_SAND_ORANGE || cls == C_LUT) {
    // dunes and the Lut's yardangs: long ridges
    bool lut = cls == C_LUT;
    vec2 dir = lut ? vec2(0.94, 0.34) : vec2(0.6, 0.8);
    float fr = lut ? 4.5 : 3.6;
    float s = sin(dot(pt, dir) * fr + vn(pt * 0.5) * 7.0 + vn(pt * 2.0) * 1.5);
    float f = (1.0 - smoothstep(0.12, 0.3, pxT * fr / 6.28)) * (lut ? 0.45 : 1.0);
    col = mix(mix(A, B, 0.3), mix(A, B, smoothstep(-0.2, 1.0, -s)), f);
    bump = 0.5 * f;
  } else if (cls == C_KAVIR) {
    // the Kavir: swirling bands of salt and mud, seen from far off
    vec2 q = pt * 0.055; q += 1.8 * vec2(vn(q * 1.3), vn(q * 1.3 + 5.2)); q += 0.6 * vec2(vn(q * 4.0 + 2.0), vn(q * 4.0 + 7.0));
    float s = sin(q.x * 7.0 + q.y * 3.0 + vn(q * 2.0) * 6.0);
    col = mix(A, B, smoothstep(-0.1, 0.8, s) * 0.85);
  } else if (cls == C_PLAYA || cls == C_SALT_DOME) {
    float s = vn(pt * 0.4) * 0.6 + vn(pt * 2.5) * 0.4;
    col = mix(A, B, smoothstep(0.45, 0.9, s));
  } else if (cls == C_LIMESTONE || cls == C_MARL_RED || cls == C_MARL_GREY || cls == C_PLATEAU || cls == C_BASEMENT) {
    // layered rock: bands that follow the heights, so the folds show their strata on the slopes
    // (faint and irregular: strong regular bands read as stripes over the slopes)
    float band = sin(h0 * 0.017 + vn(pt * 0.35) * 7.0 + vn(pt * 1.3) * 2.5);
    float sv = smoothstep(0.04, 0.2, slope) * fadeF(0.8, pxT / max(0.05, slope * 2.0));
    col = mix(col, mix(A, B, 0.5 + 0.5 * band), sv * 0.18);
    bump = 0.25;
  } else if (cls == C_VOLCANIC_YOUNG || cls == C_VOLCANIC_OLD || cls == C_OPHIOLITE || cls == C_INTRUSIVE || cls == C_ROCK) {
    bump = 0.3;
  }
  // the Namak: a white salt crust with fine polygon cracks, faint greyish damp patches, mud at its rim
  float bedN = 0.0;
  if (bedCls(cls)) bedN = 1.0 - smoothstep(0.85, 1.0, length((p - namakE.xy) / namakE.zw));
  if (bedN > 0.0) {
    float cs = fine ? gcI.z : gcR.z, out4 = 0.0;
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + 0.3; vec2 o = vec2(cos(a), sin(a)) * cs * 2.2; vec4 c2 = fine ? coverCell(cI, p + o, gcI, ncI) : coverCell(cR, p + o, gcR, ncR); out4 += bedCls(int(c2.r * 255.0 + 0.5)) ? 0.0 : 1.0; }
    float rim = smoothstep(0.0, 0.6, out4 / 6.0 + (vn(p * 1.7) - 0.5) * 0.3);
    float damp = smoothstep(0.25, 0.8, wet) * (0.6 + 0.8 * (vn(p * 0.5 + 7.0) - 0.5));
    float pt2 = vn(p * 0.3) * 0.6 + vn(p * 1.4) * 0.4;
    vec3 crust = mix(srgb(vec3(0.91, 0.89, 0.85)), srgb(vec3(0.73, 0.72, 0.69)), clamp(smoothstep(0.58, 0.82, pt2) * 0.5 + damp * 0.5, 0.0, 1.0));
    float k1 = 1.0 - smoothstep(0.0, 0.05 + px * 0.9, cracks(p * 0.8)), k2 = 1.0 - smoothstep(0.0, 0.05 + px * 3.2, cracks(p * 3.2 + 5.0));
    crust *= 1.0 - 0.14 * k1 * fadeF(0.8, px) - 0.09 * k2 * fadeF(3.2, px);
    crust = mix(crust, mix(srgb(vec3(0.60, 0.53, 0.44)), srgb(vec3(0.50, 0.44, 0.37)), vn(p * 2.2)), rim);
    col = mix(col, crust, bedN);
  }
  // borders between classes: the base colour blended over a few km where nature blends (the texture stays its class's)
  if (bedN < 0.5 && cls != C_LAKE && cls != C_VOLCANIC_YOUNG && cls != C_REED && cls != C_WETLAND && cls != C_MANGROVE) {
    vec3 sb = w >= 0.999 ? texture(sbI, uvOf(p, gcI, ncI)).rgb : texture(sbR, uvOf(p, gcR, ncR)).rgb;
    if (w > 0.0 && w < 0.999) sb = mix(sb, texture(sbI, uvOf(p, gcI, ncI)).rgb, w);
    col = max(col + srgb(sb) - mix(A, B, 0.3), vec3(0.0));
  }
  // the seas of dune sand that are really redder (the Nafud, the south-west of the Empty Quarter)
  if (cls == C_SAND_ORANGE || cls == C_SAND_PALE) {
    float rd = 0.0;
    for (int i = 0; i < 2; i++) rd = max(rd, 1.0 - smoothstep(0.3, 1.0, distance(p, redSand[i].xy) / redSand[i].z));
    col = mix(col, col * vec3(1.05, 0.88, 0.76), rd * 0.8);
  }
  // green where the data says it grows (NDVI), on any ground that is not forest or field already
  if (cls != C_FOREST_BROAD && cls != C_FOREST_NEEDLE && cls != C_MANGROVE && cls != C_CROP && cls != C_MOSAIC && cls != C_REED && cls != C_PALM) {
    float g = smoothstep(0.14, 0.5, veg) * (0.75 + 0.5 * (vn(pt * 2.3) - 0.5) * fadeF(2.3, pxT));
    vec3 gc = mix(srgb(vec3(0.50, 0.52, 0.30)), srgb(vec3(0.24, 0.36, 0.16)), smoothstep(0.35, 0.7, veg));
    col = mix(col, gc, clamp(g, 0.0, 1.0) * 0.85);
  }
  // steep ground: bare rock shows (lighter and greyer, never black); high ground greyer
  float steep = smoothstep(0.35, 1.0, slope);
  float lum = dot(col, vec3(0.3, 0.55, 0.15));
  col = mix(col, mix(vec3(lum), srgb(vec3(0.58, 0.54, 0.49)), 0.5), steep * 0.45);
  col = mix(col, vec3(lum) * vec3(1.02, 1.0, 0.98), smoothstep(2600.0, 4300.0, h0) * 0.35);
  // snow: above a snow line that is lower where MODIS sees snow most of the year, on slopes facing north and in shade;
  // it thins on cliffs. Its edge follows the heights (a line along the slope), never in loose puffs.
  float nf = clamp(-n.z / max(0.05, length(n.xz)), -1.0, 1.0) * smoothstep(0.05, 0.25, slope);
  float sline = 4500.0 - 800.0 * smoothstep(0.45, 0.95, snowY) - 320.0 * nf - 220.0 * (1.0 - L.r) + (vn(p * 1.1) - 0.5) * 160.0 * fadeF(1.1, px);
  float sn = smoothstep(sline - 90.0, sline + 160.0, h0) * smoothstep(0.3, 0.6, snowY + max(0.0, h0 - 4600.0) / 1200.0);
  sn *= 1.0 - 0.75 * smoothstep(0.8, 1.5, slope);
  if (cls == C_ICE) sn = max(sn, 0.9);
  col = mix(col, srgb(vec3(0.93, 0.95, 0.98)), clamp(sn, 0.0, 1.0));
  // fine relief close up: a light bump from the texture on rough ground
  if (bump > 0.0) { n = normalize(n + vec3(oct(p + 0.37, 4.0, px), 0.0, oct(p + 9.1, 4.0, px)) * bump); }

  // light: matte, soft; the sky fills the shadows (no black slopes)
  float nd = max(dot(n, sunDir), 0.0);
  float sh = mix(0.4, 1.0, L.r);
  float sun = nd * sh;
  float sky = (0.55 + 0.45 * L.g) * (0.72 + 0.28 * n.y);
  vec3 lit = sunCol * sun + skyCol * sky;
  // at night the moon picks out the ridges a little more
  lit += night * sunCol * pow(nd, 3.0) * 0.6 * sh;
  vec3 land = col * lit;

  // inland water (its present extent, from the cover): the shore irregular (the water's share read at a jittered point,
  // no cell edges), each lake its own colour, paler at the rim (salt on the salt lakes), darker in the middle
  float csz = fine ? gcI.z : gcR.z;
  vec2 wp = p + ((vec2(vn(p / csz * 0.9), vn(p / csz * 0.9 + 17.0)) - 0.5) * 1.4 + (vec2(vn(p / csz * 3.1 + 3.0), vn(p / csz * 3.1 + 41.0)) - 0.5) * 0.5) * csz;
  float wj = wet > 0.0 ? wetAt(wp, w) : 0.0;
  float lw = smoothstep(0.38, 0.62, wj + (vn(p * 5.0) - 0.5) * 0.16 * fadeF(5.0, px)) * (1.0 - smoothstep(0.02, 0.3, m.r));
  if (cls == C_PLAYA || cls == C_KAVIR) lw *= smoothstep(0.6, 0.85, wj);
  lw *= 1.0 - bedN;
  if (lw > 0.0) {
    int id = fine ? lakeId(cI, p, gcI, ncI) : lakeId(cR, p, gcR, ncR);
    if (fine && id == 0) id = lakeId(cR, p, gcR, ncR);
    // how far in from the shore: the water's share round about (at ~3.5 and ~8 km)
    float dw = 0.0;
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 o = vec2(cos(a), sin(a)); dw += wetAt(p + o * 3.5, w) + wetAt(p + vec2(o.y, -o.x) * 8.0, w); }
    float mid = smoothstep(0.55, 0.97, dw / 12.0);
    vec3 lc = LAKE[id];
    if (id == L_URMIA_N || id == L_URMIA_S) {
      // Urmia: turquoise-green north of the causeway; south of it red from algae and salt bacteria, in patches, with
      // ochre and greener water between; the two mix over a few km beside the causeway
      vec2 a = causeway.xy, ab = causeway.zw - causeway.xy; float t = dot(p - a, ab) / dot(ab, ab);
      float side = dot(p - a, normalize(vec2(ab.y, -ab.x)));   // km, south > 0
      float pt = vn(p * 0.11) * 0.55 + vn(p * 0.42 + 3.0) * 0.3 + vn(p * 1.6) * 0.15 * fadeF(1.6, px);
      vec3 south = mix(srgb(vec3(0.47, 0.57, 0.49)), srgb(vec3(0.62, 0.54, 0.44)), smoothstep(0.32, 0.5, pt));
      south = mix(south, LAKE[L_URMIA_S], smoothstep(0.44, 0.7, pt) * mix(0.5, 0.9, mid));
      lc = mix(LAKE[L_URMIA_N], south, smoothstep(-0.5, 6.0, side + (vn(p * 0.7) - 0.5) * 3.0));
      // the causeway: a thin pale line across the water
      float cw = (1.0 - smoothstep(0.06, 0.06 + px * 1.2, abs(side))) * step(0.0, t) * step(t, 1.0) * (1.0 - smoothstep(0.25, 0.6, px));
      lc = mix(lc, srgb(vec3(0.62, 0.59, 0.54)), cw);
    }
    lc *= (1.0 + (vn(p * 0.6) - 0.5) * 0.12) * mix(1.07, 0.84, mid);
    lc = mix(lc, srgb(vec3(0.84, 0.82, 0.77)), LSALT[id] * (1.0 - mid) * 0.28);
    vec3 lake = lc * (skyCol * 0.95 + sunCol * 0.32);
    land = mix(land, lake * mix(1.0, 0.35, night), lw);
  }
  // rivers: blue-green, wider downstream
  // (dry channels are drawn fainter in the mask: there the colour is the bed's, not water)
  vec3 rcol = mix(col * 0.78, srgb(vec3(0.27, 0.46, 0.47)), smoothstep(0.5, 0.85, m.g));
  land = mix(land, rcol * (skyCol * 0.9 + sunCol * 0.3), clamp(m.g * 1.25, 0.0, 1.0) * mix(0.55, 0.85, smoothstep(0.5, 0.85, m.g)));

  c = land;
  if (water > 0.0) {
    // the sea: its colour from depth and chlorophyll (clear blue, turquoise shallows, green and silty where it is rich)
    float chl = clamp(texture(sR, uvOf(p, gcR, ncR)).r / 0.94, 0.0, 1.0);
    // the water's colour follows the sea floor smoothly (read at ~8 km: no squares of the 2 km grid)
    depth = max(0.0, lvl - hAt(p, max(e, 8.0)));
    vec3 deepClear = srgb(vec3(0.04, 0.10, 0.22)), deepGreen = srgb(vec3(0.04, 0.13, 0.15)), deepDark = srgb(vec3(0.03, 0.07, 0.09));
    vec3 wc = mix(deepClear, deepGreen, smoothstep(0.4, 0.7, chl));
    wc = mix(wc, deepDark, smoothstep(0.6, 0.78, chl) * smoothstep(150.0, 800.0, depth));
    vec3 shallow = mix(srgb(vec3(0.07, 0.28, 0.30)), srgb(vec3(0.10, 0.25, 0.20)), smoothstep(0.5, 0.66, chl));
    shallow = mix(shallow, srgb(vec3(0.32, 0.33, 0.24)), smoothstep(0.7, 0.85, chl));
    wc = mix(wc, shallow, 1.0 - smoothstep(8.0, 75.0, depth));
    // banks a few metres deep: turquoise over sand
    wc = mix(wc, srgb(vec3(0.25, 0.52, 0.50)), (1.0 - smoothstep(2.0, 12.0, depth)) * 0.7 * (1.0 - smoothstep(0.62, 0.78, chl)));
    wc = mix(wc, srgb(vec3(0.55, 0.62, 0.50)), (1.0 - smoothstep(0.3, 3.0, depth)) * 0.4 * (1.0 - smoothstep(0.62, 0.78, chl)));
    wc *= 1.0 + (vn(p * 0.04) - 0.5) * 0.08;
    vec3 wl = wc * (skyCol * 0.95 + sunCol * 0.32);
    wl = mix(wl, wc * vec3(0.10, 0.13, 0.22) * 0.9, night);
    c = mix(land, wl, water);
  }
  // the coast: at night a faint pale line, so land and sea part clearly
  // (only where the water is shallow: the sea's outline also ends at the data's edge, out in deep water)
  float coast = (1.0 - abs(m.r - 0.5) * 2.0) * (1.0 - smoothstep(60.0, 220.0, -h0));
  c += night * vec3(0.05, 0.065, 0.09) * smoothstep(0.2, 0.9, coast);
  // borders: a fine dark line (pale at night)
  c = mix(c, mix(srgb(vec3(0.25, 0.2, 0.17)), vec3(0.6), night) * (0.4 + 0.6 * lit), m.b * 0.32);
  // air: a faint haze far off
  c = mix(c, fogCol, (1.0 - exp(-d * fogK)) * mix(1.0, 0.35, water));
  c = pow(c, vec3(1.0 / 2.2));
  c = mix(bgCol, c, ek);
  color = vec4(c, 1.0);
}`;

// the light pass: for each texel of a grid, march toward the sun over the (exaggerated) heights; the closest miss sets a
// soft penumbra. Then a few short marches round about for how much sky the spot sees.
const LIGHT_FRAG = /* glsl */`
precision highp float;
uniform vec4 g; uniform vec2 n;           // the grid this pass writes: x0, y0, step, light texel (km); nodes
uniform vec3 lightDir;
${HEIGHT_GLSL}
in vec2 vUv;
out vec4 color;
void main() {
  vec2 p = g.xy + (vUv * n - 0.5) * g.z;
  float ex = 0.001 * exag;
  float h0 = hAt(p, g.w) * ex;
  vec2 d = normalize(lightDir.xz * vec2(1.0, -1.0));
  float tanE = lightDir.y / length(lightDir.xz);
  float sh = 1.0, t = g.w;
  for (int i = 0; i < 56; i++) {
    vec2 q = p + d * t;
    float hq = hAt(q, max(g.w, t * 0.08)) * ex;
    float above = h0 + t * tanE + 0.02 * g.w - hq;
    sh = min(sh, 6.0 * above / t);
    if (sh < 0.0) break;
    t *= 1.13;
    if (t > 900.0) break;
  }
  sh = clamp(sh, 0.0, 1.0); sh = sh * sh * (3.0 - 2.0 * sh);
  // sky: the highest horizon in 8 directions within ~40 km × the height factor
  float sky = 0.0;
  for (int a = 0; a < 8; a++) {
    float an = float(a) * 0.785398 + 0.39;
    vec2 dd = vec2(cos(an), sin(an));
    float mx = 0.0, tt = g.w;
    for (int i = 0; i < 10; i++) { float hq = hAt(p + dd * tt, max(g.w, tt * 0.15)) * ex; mx = max(mx, (hq - h0) / tt); tt *= 1.6; }
    sky += 1.0 - sin(atan(mx));
  }
  color = vec4(sh, sky / 8.0, 0.0, 1.0);
}`;

// ------------------------------------------------------------------ the renderer
/** D: { V (vectors.json), C (cover.json), region: { h, g } (the first, coarse relief) } */
export function createTerrain(host, D, opts = {}) {
  // multisampling only on screens of normal density: at twice the density edges are already fine, and it costs ~1 ms
  const renderer = new WebGLRenderer({ antialias: (devicePixelRatio || 1) < 1.5, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'terrain3d';
  host.append(cv);
  const scene = new Scene();
  const camera = new PerspectiveCamera(opts.fov || 32, 1, 1, 30000);
  const { V, C } = D;
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const CL = Object.fromEntries(C.classes.map((c, i) => [c, i]));

  // the grids: region (coarse at first, then the fine one) and Iran (none at first)
  let GR = D.region.g, hR = D.region.h, GI = null, hI = null, wgt = null, WS = 4, nxw = 1, nyw = 1;
  for (let k = 0; k < hR.length; k++) if (Number.isNaN(hR[k])) hR[k] = 0;
  let tR = heightTexture(GR.nx, GR.ny, hR), tR0 = tR;
  const dummyH = heightTexture(1, 1, new Float32Array([0]));
  const tIW0 = byteTexture(new Uint8Array([0]), 1, 1, RedFormat);
  const VI = V.grids.iran;
  const iRect = [VI.x0, VI.y0, VI.x0 + (VI.nx - 1) * VI.step, VI.y0 + (VI.ny - 1) * VI.step];
  const VR = V.grids.region;
  const rect = [VR.x0, VR.y0, VR.x0 + (VR.nx - 1) * VR.step, VR.y0 + (VR.ny - 1) * VR.step];
  const wAt = (x, y) => { if (!wgt) return 0; const v = gridAt({ x0: GI.x0, y0: GI.y0, step: GI.step * WS, nx: nxw, ny: nyw }, wgt, x, y); return Number.isNaN(v) ? 0 : (v / 255) * U.iMix.value; };
  const heightAt = (x, y) => { const r = gridAt(GR, hR, x, y), w = wAt(x, y); return w > 0 ? r * (1 - w) + gridAt(GI, hI, x, y) * w : (Number.isNaN(r) ? 0 : r); };

  // masks (sea, rivers, borders), redrawn when the traced rivers arrive
  const cap = renderer.capabilities.maxTextureSize, MPX = Math.min(cap, phone ? 2048 : 4096);
  let mR = maskCanvas(V, null, rect, MPX), mI = maskCanvas(V, null, iRect, MPX);
  const casp = V.levels.caspian, dead = V.levels.deadsea;   // where water stands at -28 m and at -430 m

  // cover: a stand-in until it arrives (alluvium, nothing green)
  const stand = new Uint8Array([CL.alluvium, 0, 0, 0]);
  let cR = byteTexture(stand, 1, 1, RGBAFormat, NearestFilter), cI = byteTexture(new Uint8Array(4), 1, 1, RGBAFormat), sR = byteTexture(new Uint8Array([96]), 1, 1, RedFormat);
  // value noise for the ground's textures: a small repeating texture of random values (seeded: the same every visit)
  const nz = new Uint8Array(256 * 256);
  {
    const a = new Float32Array(256 * 256), b = new Float32Array(256 * 256), K = [1, 4, 6, 4, 1];
    let r = 1234567; for (let i = 0; i < a.length; i++) { r = (r * 1103515245 + 12345) >>> 0; a[i] = (r >>> 24) / 255; }
    // blurred (wrapping) so its bilinear reads have no creases, then stretched back to the full range
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { let v = 0; for (let t = -2; t <= 2; t++) v += a[j * 256 + ((i + t) & 255)] * K[t + 2]; b[j * 256 + i] = v / 16; }
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { let v = 0; for (let t = -2; t <= 2; t++) v += b[((j + t) & 255) * 256 + i] * K[t + 2]; a[j * 256 + i] = v / 16; }
    let m = 0, q = 0; for (const v of a) { m += v; q += v * v; } m /= a.length; const sd = Math.sqrt(q / a.length - m * m);
    for (let i = 0; i < a.length; i++) nz[i] = Math.max(0, Math.min(255, Math.round(128 + ((a[i] - m) / sd) * 0.29 * 255)));
  }
  // the blended base colours (a stand-in until the cover arrives: the stand-in class's own colour)
  const sb0 = softBase(new Uint8Array([CL.alluvium]), { nx: 1, ny: 1 }, C.classes, 1).rgba;
  let sbR = byteTexture(sb0, 1, 1, RGBAFormat), sbI = byteTexture(sb0.slice(), 1, 1, RGBAFormat), softR = null;
  const noiseTex = byteTexture(nz, 256, 256, RedFormat); noiseTex.wrapS = noiseTex.wrapT = RepeatWrapping; noiseTex.needsUpdate = true;
  const palA = new Float32Array(96), palB = new Float32Array(96), lakes = new Float32Array(72);
  C.classes.forEach((c, i) => { const p = PALETTE[c] || PALETTE.rock; palA.set(lin(p[0]), i * 3); palB.set(lin(p[1]), i * 3); });
  ['', ...C.lakes].forEach((l, i) => lakes.set(lin(LAKE_COLOURS[l] || LAKE_COLOURS['']), i * 3));

  const common = {
    tR: { value: tR }, tR0: { value: tR0 }, tI: { value: dummyH }, tIW: { value: tIW0 },
    gR: { value: [GR.x0, GR.y0, GR.step, 0] }, gR0: { value: [GR.x0, GR.y0, GR.step, 0] }, gI: { value: [VI.x0, VI.y0, VI.step, 0] }, gIW: { value: [VI.x0, VI.y0, 1e6, 0] },
    nR: { value: [GR.nx, GR.ny] }, nR0: { value: [GR.nx, GR.ny] }, nI: { value: [1, 1] }, nIW: { value: [1, 1] },
    exag: { value: opts.exag || 10 }, rMix: { value: 1 }, iMix: { value: 0 },
  };
  const U = {
    ...common,
    mR: { value: mR }, mI: { value: mI }, bR: { value: rect }, bI: { value: iRect },
    caspian: { value: casp }, deadsea: { value: dead }, rect: { value: rect },
    cam: { value: new Vector3() }, morph: { value: new Float32Array(LEVELS * 2) },
    lR: { value: null }, lI: { value: null },
    cR: { value: cR }, cI: { value: cI }, sR: { value: sR },
    gcR: { value: [rect[0], rect[1], 1e6, 0] }, gcI: { value: [iRect[0], iRect[1], 1e6, 0] }, ncR: { value: [1, 1] }, ncI: { value: [1, 1] },
    PAL: { value: palA }, PAL2: { value: palB }, LAKE: { value: lakes }, tN: { value: noiseTex },
    sbR: { value: sbR }, sbI: { value: sbI },
    causeway: { value: new Vector4(...fwd(45.30, 37.745), ...fwd(45.50, 37.80)) },
    namakE: { value: new Vector4(...fwd(51.85, 34.7), 50, 38) },
    LSALT: { value: ['', ...C.lakes].map((l) => (SALT_LAKES.includes(l) ? 1 : 0)).concat(Array(24).fill(0)).slice(0, 24) },
    redSand: { value: [[41.5, 28.3, 260], [46.8, 19.2, 420]].map(([lo, la, r]) => { const [x, y] = fwd(lo, la); return new Vector3(x, y, r); }) },
    sunDir: { value: new Vector3() }, sunCol: { value: new Color() }, skyCol: { value: new Color() }, fogCol: { value: new Color() }, bgCol: { value: new Color() },
    night: { value: 0 }, fogK: { value: 0.000015 }, look: { value: opts.look === 'relief' ? 1 : 0 },
  };
  const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG(CL, Object.fromEntries(C.lakes.map((l, i) => [l, i + 1]))), uniforms: U });

  // the patch: (N+1)² vertices over 0..1
  const geo = new InstancedBufferGeometry();
  const pos = new Float32Array((N + 1) * (N + 1) * 2); let o = 0;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos[o++] = i / N; pos[o++] = j / N; }
  const idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    // alternate the diagonal so the grid reads evenly; counter-clockwise seen from above (the patch's y runs north, −z)
    if ((i + j) & 1) idx.push(a, b, c, b, d, c); else idx.push(a, d, c, a, b, d);
  }
  geo.setIndex(idx); geo.setAttribute('position', new BufferAttribute(pos, 2));
  geo.boundingSphere = new Sphere(new Vector3(), 1e5);   // never culled as a whole (the quadtree culls)
  const MAXN = 4096, nodeArr = new Float32Array(MAXN * 4), nodeAttr = new InstancedBufferAttribute(nodeArr, 4);
  nodeAttr.setUsage(35048); geo.setAttribute('node', nodeAttr); geo.instanceCount = 0;
  const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);

  // per-node min/max heights (true metres) on a 16 km grid for the quadtree's boxes, then up the levels
  const leavesX = ROOT / LEAF; let mm = [];
  function minmax() {
    const L0min = new Float32Array(leavesX * leavesX).fill(1e9), L0max = new Float32Array(leavesX * leavesX).fill(-1e9);
    const scan = (g, h) => { for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) { const v = h[j * g.nx + i]; if (Number.isNaN(v)) continue; const x = g.x0 + i * g.step, y = g.y0 + j * g.step; const a = Math.floor((x + ROOT / 2) / LEAF), b = Math.floor((y + ROOT / 2) / LEAF); if (a < 0 || b < 0 || a >= leavesX || b >= leavesX) continue; const k = b * leavesX + a; if (v < L0min[k]) L0min[k] = v; if (v > L0max[k]) L0max[k] = v; } };
    scan(GR, hR); if (GI) scan(GI, hI);
    // a little room for the fine grid's peaks while only the coarse one is known
    if (!GI) for (let k = 0; k < L0max.length; k++) if (L0max[k] > -1e9) L0max[k] += 300;
    mm = [[L0min, L0max]];
    for (let n = leavesX >> 1; n >= 1; n >>= 1) {
      const [pmin, pmax] = mm[mm.length - 1], pn = n * 2, mn = new Float32Array(n * n), mx = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 1e9, b = -1e9; for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = (2 * j + dj) * pn + 2 * i + di; a = Math.min(a, pmin[k]); b = Math.max(b, pmax[k]); } mn[j * n + i] = a; mx[j * n + i] = b; }
      mm.push([mn, mx]);
    }
  }
  minmax();
  // lod ranges (km): the leaves to a few hundred km; quality by screen size
  let ranges = [];
  function setRanges() {
    const H = renderer.domElement.height || 800, f = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const pxPerQuad = phone ? 6 : 3.5;
    ranges = Array.from({ length: LEVELS }, (_, L) => ((LEAF * 2 ** L) / N) * f / pxPerQuad);
    for (let L = 0; L < LEVELS; L++) { const end = ranges[L], start = end * 0.7; U.morph.value[2 * L] = end / (end - start); U.morph.value[2 * L + 1] = 1 / (end - start); }
  }
  const frustum = new Frustum(), pm = new Matrix4(), bx = new Box3(), sph = new Sphere();
  let count = 0;
  function add(x, y, size, L) { if (count >= MAXN) return; nodeArr.set([x, y, size, L], count * 4); count++; }
  function select(L, i, j) {
    const size = LEAF * 2 ** L, x = -ROOT / 2 + i * size, y = -ROOT / 2 + j * size;
    if (x > rect[2] || y > rect[3] || x + size < rect[0] || y + size < rect[1]) return true;
    const lvl = mm[L], n = leavesX >> L, k = j * n + i, ex = U.exag.value * 0.001;
    bx.min.set(x, Math.min(0, lvl[0][k]) * ex - 0.1, -(y + size)); bx.max.set(x + size, Math.max(0, lvl[1][k]) * ex + 0.1, -y);
    sph.center.copy(camera.position); sph.radius = ranges[L];
    if (L < LEVELS - 1 && !bx.intersectsSphere(sph)) return false;
    if (!frustum.intersectsBox(bx)) return true;
    if (L === 0) { add(x, y, size, 0); return true; }
    sph.radius = ranges[L - 1];
    if (!bx.intersectsSphere(sph)) { add(x, y, size, L); return true; }
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!select(L - 1, 2 * i + di, 2 * j + dj)) { const cs = size / 2; add(x + di * cs, y + dj * cs, cs, L); }
    return true;
  }
  function update() {
    camera.updateMatrixWorld();
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    count = 0; select(LEVELS - 1, 0, 0);
    geo.instanceCount = count; nodeAttr.needsUpdate = true;
    U.cam.value.copy(camera.position);
  }

  // ------------------------------------------------------------------ light
  const lightCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), lightScene = new Scene();
  const lightMat = new RawShaderMaterial({
    glslVersion: GLSL3, uniforms: { ...common, g: { value: [0, 0, 1, 0] }, n: { value: [1, 1] }, lightDir: { value: new Vector3() } },
    vertexShader: 'precision highp float; in vec3 position; in vec2 uv; out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: LIGHT_FRAG, depthTest: false, depthWrite: false,
  });
  lightScene.add(new Mesh(new PlaneGeometry(2, 2), lightMat));
  const lightRT = (g, scaleDown) => { const t = new WebGLRenderTarget(Math.max(1, Math.ceil(g.nx / scaleDown)), Math.max(1, Math.ceil(g.ny / scaleDown)), { format: RGBAFormat, type: UnsignedByteType, depthBuffer: false }); t.texture.minFilter = t.texture.magFilter = LinearFilter; t.texture.generateMipmaps = false; return t; };
  let LRr = lightRT(GR, 1), LRi = lightRT({ nx: 1, ny: 1 }, 1);
  U.lR.value = LRr.texture; U.lI.value = LRi.texture;
  function bakeLight() {
    const list = [[LRr, GR]]; if (GI) list.push([LRi, GI]);
    for (const [rt, g] of list) {
      lightMat.uniforms.g.value = [g.x0, g.y0, g.step, g.step * g.nx / rt.width]; lightMat.uniforms.n.value = [g.nx, g.ny];
      renderer.setRenderTarget(rt); renderer.render(lightScene, lightCam);
    }
    renderer.setRenderTarget(null);
  }

  // ------------------------------------------------------------------ the grids as they arrive
  function setRegion(h, g) {
    for (let k = 0; k < h.length; k++) if (Number.isNaN(h[k])) h[k] = 0;
    if (tR0 !== tR) tR0.dispose();
    tR0 = tR; common.tR0.value = tR0; common.gR0.value = [...common.gR.value]; common.nR0.value = [...common.nR.value];
    GR = g; hR = h; tR = heightTexture(g.nx, g.ny, h);
    common.tR.value = tR; common.gR.value = [g.x0, g.y0, g.step, 0]; common.nR.value = [g.nx, g.ny]; common.rMix.value = 0;
    LRr.dispose(); LRr = lightRT(GR, 1); U.lR.value = LRr.texture;
    minmax(); bakeLight();
  }
  function setIran(h, g) {
    GI = g; hI = h;
    // Iran's weight, on a grid 4 times coarser: 1 well inside the data, falling to 0 over the last 8 km before its edge
    nxw = Math.ceil(GI.nx / WS); nyw = Math.ceil(GI.ny / WS); const dist = new Float32Array(nxw * nyw);
    for (let j = 0; j < nyw; j++) for (let i = 0; i < nxw; i++) {
      let any = false;
      for (let b = 0; b < WS && !any; b++) for (let a = 0; a < WS; a++) { const ii = Math.min(GI.nx - 1, i * WS + a), jj = Math.min(GI.ny - 1, j * WS + b); if (Number.isNaN(hI[jj * GI.nx + ii])) { any = true; break; } }
      dist[j * nxw + i] = any || i === 0 || j === 0 || i === nxw - 1 || j === nyw - 1 ? 0 : 1e9;
    }
    for (let j = 0; j < nyw; j++) for (let i = 0; i < nxw; i++) { const k = j * nxw + i; if (i) dist[k] = Math.min(dist[k], dist[k - 1] + 1); if (j) dist[k] = Math.min(dist[k], dist[k - nxw] + 1); if (i && j) dist[k] = Math.min(dist[k], dist[k - nxw - 1] + 1.414); if (j && i < nxw - 1) dist[k] = Math.min(dist[k], dist[k - nxw + 1] + 1.414); }
    for (let j = nyw - 1; j >= 0; j--) for (let i = nxw - 1; i >= 0; i--) { const k = j * nxw + i; if (i < nxw - 1) dist[k] = Math.min(dist[k], dist[k + 1] + 1); if (j < nyw - 1) dist[k] = Math.min(dist[k], dist[k + nxw] + 1); if (i < nxw - 1 && j < nyw - 1) dist[k] = Math.min(dist[k], dist[k + nxw + 1] + 1.414); if (j < nyw - 1 && i) dist[k] = Math.min(dist[k], dist[k + nxw - 1] + 1.414); }
    const feather = 8 / (GI.step * WS);   // 8 km
    wgt = new Uint8Array(nxw * nyw);
    for (let k = 0; k < wgt.length; k++) { const t = Math.min(1, Math.max(0, (dist[k] - 1.5) / feather)); wgt[k] = Math.round(255 * t * t * (3 - 2 * t)); }
    // where Iran's grid has no data, the region's height (so filtering near the edge stays true)
    for (let j = 0; j < GI.ny; j++) for (let i = 0; i < GI.nx; i++) { const k = j * GI.nx + i; if (Number.isNaN(hI[k])) hI[k] = gridAt(GR, hR, GI.x0 + i * GI.step, GI.y0 + j * GI.step) || 0; }
    common.tI.value = heightTexture(GI.nx, GI.ny, hI); common.tIW.value = byteTexture(wgt, nxw, nyw, RedFormat);
    common.gI.value = [GI.x0, GI.y0, GI.step, 0]; common.gIW.value = [GI.x0, GI.y0, GI.step * WS, 0];
    common.nI.value = [GI.nx, GI.ny]; common.nIW.value = [nxw, nyw]; common.iMix.value = 0;
    LRi.dispose(); LRi = lightRT(GI, phone ? 3 : 2); U.lI.value = LRi.texture;
    minmax(); bakeLight();
  }
  function setCover(name, planes, g) {
    const n = g.nx * g.ny, rgba = new Uint8Array(n * 4);
    for (let k = 0; k < n; k++) { rgba[4 * k] = planes[0][k]; rgba[4 * k + 1] = planes[1][k]; rgba[4 * k + 2] = planes[2][k]; rgba[4 * k + 3] = planes[3][k]; }
    const t = byteTexture(rgba, g.nx, g.ny, RGBAFormat);
    // the base colours, blended over ~2-4 km where nature blends (the region's 4 km cells a little, Iran's 1 km ones more)
    const t0 = performance.now();
    if (name === 'region') {
      const sb = softBase(planes[0], g, C.classes, 0.9);
      softR = { g, rgb: sb.rgb }; sbR.dispose(); sbR = byteTexture(sb.rgba, g.nx, g.ny, RGBAFormat); U.sbR.value = sbR;
    } else {
      const empty = new Uint8Array(n); for (let k = 0; k < n; k++) empty[k] = !planes[0][k] && !planes[1][k] && !planes[2][k] && !planes[3][k] ? 1 : 0;
      const at = (x, y) => { if (!softR) return PALETTE.alluvium[0]; const G = softR.g, i = Math.max(0, Math.min(G.nx - 1, Math.round((x - G.x0) / G.step))), j = Math.max(0, Math.min(G.ny - 1, Math.round((y - G.y0) / G.step))), k = 3 * (j * G.nx + i); return [softR.rgb[k], softR.rgb[k + 1], softR.rgb[k + 2]]; };
      const sb = softBase(planes[0], g, C.classes, 1.6, empty, at);
      sbI.dispose(); sbI = byteTexture(sb.rgba, g.nx, g.ny, RGBAFormat); U.sbI.value = sbI;
    }
    if (opts.debug) console.log('blended colours', name, (performance.now() - t0).toFixed(0), 'ms');
    if (name === 'region') {
      cR.dispose(); cR = t; U.cR.value = t; U.gcR.value = [g.x0, g.y0, g.step, 0]; U.ncR.value = [g.nx, g.ny];
      if (planes[4]) { sR.dispose(); sR = byteTexture(planes[4], g.nx, g.ny, RedFormat); U.sR.value = sR; }
    } else { cI.dispose(); cI = t; U.cI.value = t; U.gcI.value = [g.x0, g.y0, g.step, 0]; U.ncI.value = [g.nx, g.ny]; }
  }
  function setRivers(list) {
    mR.dispose(); mI.dispose();
    mR = maskCanvas(V, list, rect, MPX); mI = maskCanvas(V, list, iRect, MPX);
    U.mR.value = mR; U.mI.value = mI;
  }

  // ------------------------------------------------------------------ theme
  const THEMES = {
    // a low sun from the north-west (the cartographer's light), warm; the sky cool
    day: { az: 315, el: 28, sun: [1.0, 0.97, 0.93], sunI: 1.25, sky: [0.80, 0.84, 0.92], skyI: 0.62, fog: [0.90, 0.88, 0.86], bg: '#e9e4da' },
    // moonlight: from the west-south-west, faint and blue; seas dark
    night: { az: 250, el: 32, sun: [0.55, 0.66, 0.92], sunI: 0.62, sky: [0.12, 0.16, 0.27], skyI: 0.55, fog: [0.02, 0.03, 0.06], bg: '#05080f' },
  };
  // the old "relief" look's own light (as it was)
  const RELIEF = { day: { sky: [0.82, 0.74, 0.70], skyI: 0.78, sunI: 1.35 }, night: { sunI: 0.5, skyI: 0.6 } };
  let theme = opts.theme || 'day';
  function setTheme(t) {
    theme = t; const T = { ...THEMES[t], ...(U.look.value > 0.5 ? RELIEF[t] : {}) }, a = (T.az * Math.PI) / 180, e = (T.el * Math.PI) / 180;
    const dir = new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
    U.sunDir.value.copy(dir); lightMat.uniforms.lightDir.value.copy(dir);
    U.sunCol.value.setRGB(...T.sun).multiplyScalar(T.sunI); U.skyCol.value.setRGB(...T.sky).multiplyScalar(T.skyI);
    U.fogCol.value.setRGB(...T.fog).convertSRGBToLinear(); U.night.value = t === 'night' ? 1 : 0;
    // the page's colour behind the map, as the shader blends into it (sRGB)
    const bg = new Color(T.bg); U.bgCol.value.copy(bg).convertLinearToSRGB();
    scene.background = bg;
    lights.visible = t === 'night';
    bakeLight();
  }
  // night: a small warm light at each pin
  const lights = new Points(new BufferGeometry(), new RawShaderMaterial({
    glslVersion: GLSL3, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { px: { value: 1 } },
    vertexShader: 'precision highp float; in vec3 position; in float big; uniform mat4 viewMatrix, projectionMatrix; uniform float px; out float vB; void main(){ vec4 v = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = px * (big > 0.5 ? 30.0 : 20.0); vB = big; }',
    fragmentShader: 'precision highp float; in float vB; out vec4 color; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 9.0) + 0.6 * exp(-r * r * 80.0); color = vec4(vec3(1.0, 0.72, 0.38) * a * (vB > 0.5 ? 1.0 : 0.7), 1.0); }',
  }));
  lights.geometry.boundingSphere = new Sphere(new Vector3(), 1e5); lights.frustumCulled = false; lights.visible = false; scene.add(lights);
  let lightPts = [];
  function setLights(pts) {   // [{ x, y, h, big }]
    lightPts = pts;
    const p = new Float32Array(pts.length * 3), b = new Float32Array(pts.length), ex = U.exag.value * 0.001;
    pts.forEach((q, i) => { p.set([q.x, q.h * ex + 0.05, -q.y], i * 3); b[i] = q.big ? 1 : 0; });
    lights.geometry.setAttribute('position', new Float32BufferAttribute(p, 3)); lights.geometry.setAttribute('big', new Float32BufferAttribute(b, 1));
    lights.material.uniforms.px.value = renderer.getPixelRatio();
  }

  function setExag(x, bake = true) { U.exag.value = x; if (bake) bakeLight(); }
  function setLook(l) { U.look.value = l === 'relief' ? 1 : 0; setTheme(theme); }
  function setMix(k, v) { common[k].value = v; if (k === 'rMix' && v >= 1) { common.tR0.value = tR; } }
  function resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setRanges(); lights.material.uniforms.px.value = renderer.getPixelRatio(); }
  function render() {
    // near and far from the camera's height over the ground
    const g = heightAt(camera.position.x, -camera.position.z) * U.exag.value * 0.001, above = Math.max(0.05, camera.position.y - g);
    camera.near = Math.max(0.02, above * 0.25); camera.far = Math.max(2000, camera.position.length() + 12000); camera.updateProjectionMatrix();
    update(); renderer.render(scene, camera);
  }
  setTheme(theme);
  return {
    renderer, scene, camera, canvas: cv, render, resize, setTheme, setExag, setLights, setLook, setRegion, setIran, setCover, setRivers, setMix, bakeLight, heightAt, rect, iRect,
    get exag() { return U.exag.value; }, get nodes() { return count; }, get look() { return U.look.value > 0.5 ? 'relief' : 'natural'; }, get lightPts() { return lightPts; },
    destroy() { renderer.dispose(); geo.dispose(); mat.dispose(); for (const t of [tR, tR0, common.tI.value, common.tIW.value, mR, mI, cR, cI, sR, sbR, sbI]) t.dispose(); LRr.dispose(); LRi.dispose(); cv.remove(); },
  };
}
