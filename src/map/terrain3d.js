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
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Matrix4, Frustum, Box3, Sphere,
  Mesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, RawShaderMaterial, GLSL3,
  DataTexture, CanvasTexture, RedFormat, RGBAFormat, HalfFloatType, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, ClampToEdgeWrapping, RepeatWrapping,
  WebGLRenderTarget, OrthographicCamera, PlaneGeometry, Points, BufferGeometry, Float32BufferAttribute, AdditiveBlending,
  DataUtils, NoColorSpace, SRGBColorSpace,
} from 'three';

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
  'lake': [[0.30, 0.45, 0.50], [0.30, 0.45, 0.50]],
  'playa': [[0.75, 0.71, 0.63], [0.64, 0.58, 0.49]],              // dry lake beds: white-brown
  'kavir': [[0.83, 0.81, 0.76], [0.60, 0.51, 0.41]],              // the Kavir's swirling salt bands
  'salt-dome': [[0.86, 0.80, 0.77], [0.55, 0.45, 0.42]],          // the salt domes of the south: pale, darker rims
  'sand-pale': [[0.80, 0.68, 0.50], [0.68, 0.56, 0.40]],
  'sand-orange': [[0.84, 0.62, 0.41], [0.75, 0.54, 0.35]],        // the Empty Quarter, the Nafud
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
  'urmia-north': [0.40, 0.62, 0.55], 'urmia-south': [0.64, 0.38, 0.33], 'namak': [0.86, 0.76, 0.74], 'maharlou': [0.86, 0.56, 0.60],
  'bakhtegan': [0.70, 0.56, 0.50], 'gavkhuni': [0.56, 0.60, 0.50], 'hamun': [0.34, 0.42, 0.32], 'van': [0.07, 0.20, 0.40],
  'sevan': [0.10, 0.29, 0.38], 'deadsea-north': [0.20, 0.40, 0.50], 'deadsea-south': [0.55, 0.75, 0.72], 'aral': [0.33, 0.55, 0.50],
  'karabogaz': [0.56, 0.72, 0.62], 'tuz': [0.86, 0.81, 0.79], 'hammar': [0.30, 0.36, 0.28], 'jazmurian': [0.50, 0.46, 0.38],
  'parishan': [0.30, 0.40, 0.32], 'sarygamysh': [0.15, 0.32, 0.36],
};
const lin = (c) => c.map((v) => v ** 2.2);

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
  float r = textureLod(tR, uvOf(p, gR, nR), max(0.0, log2(km / gR.z))).r;
  if (rMix < 1.0) r = mix(textureLod(tR0, uvOf(p, gR0, nR0), max(0.0, log2(km / gR0.z))).r, r, rMix);
  if (w <= 0.0) return r;
  float i = textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r;
  return mix(r, i, w);
}
float hAt(vec2 p, float km) { float w; return hAt(p, km, w); }
// the same where Iran's weight here is already known
float hAtW(vec2 p, float km, float w) {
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
  if (maskV(p).r < 0.5) return h * edgeK(p);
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

const FRAG = (CL) => /* glsl */`
precision highp float;
precision highp int;
uniform vec3 cam, sunDir, sunCol, skyCol, fogCol, bgCol;
uniform float night, fogK, look;
uniform sampler2D lR, lI;                // light: region, Iran (R: sun, G: sky)
uniform sampler2D cR, cI, sR;            // cover: region, Iran (class, vegetation, snow or lake, inland water); sea colour
uniform vec4 gcR, gcI;                   // cover grids: x0, y0, step
uniform vec2 ncR, ncI;
uniform vec3 PAL[32], PAL2[32], LAKE[24];
${HEIGHT_GLSL}
${WATER_GLSL}
${Object.entries(CL).map(([k, v]) => `#define C_${k.toUpperCase().replace(/-/g, '_')} ${v}`).join('\n')}
in vec2 vP; in float vH;
out vec4 color;
vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
uniform sampler2D tN;                    // 256 x 256 random values, repeating: value noise by the texture unit's filtering
float vn(vec2 p) { return texture(tN, (p + 0.5) / 256.0).r; }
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
int lakeId(sampler2D t, vec2 p, vec4 g, vec2 n) {
  ivec2 b = ivec2(floor((p - g.xy) / g.z));
  int id = 0;
  for (int k = 0; k < 4; k++) {
    ivec2 ij = clamp(b + ivec2(k & 1, k >> 1), ivec2(0), ivec2(n) - 1);
    vec4 c = texelFetch(t, ij, 0);
    if (int(c.r * 255.0 + 0.5) == C_LAKE) id = max(id, int(c.b * 255.0 + 0.5));
  }
  return id;
}
void main() {
  vec2 p = vP;
  if (p.x < rect.x || p.y < rect.y || p.x > rect.z || p.y > rect.w) discard;
  // how wide a screen pixel is here (km): the detail to read
  float px = max(length(dFdx(p)), length(dFdy(p)));
  // where only the region's 2 km grid has data, read it no finer than its own spacing (no facets)
  float w = wIran(p);
  float e = max(px, mix(gR.z * 0.8, gI.z * 0.5, w));
  float h0 = hAt(p, e, w);
  float hx = hAtW(p + vec2(e, 0.0), e, w), hx2 = hAtW(p - vec2(e, 0.0), e, w);
  float hy = hAtW(p + vec2(0.0, e), e, w), hy2 = hAtW(p - vec2(0.0, e), e, w);
  float ek = edgeK(p);
  float ex = 0.001 * exag * ek;
  vec3 n = normalize(vec3(-(hx - hx2) * ex / (2.0 * e), 1.0, (hy - hy2) * ex / (2.0 * e)));
  // the true slope (height factor 1), for the colour of steep ground
  vec2 g1 = vec2(hx - hx2, hy - hy2) * 0.001 / (2.0 * e);
  float slope = length(g1);
  // light worked out per grid texel: sun (soft shadow) and sky
  vec2 lr = textureLod(lR, uvOf(p, gR, nR), 0.0).rg;
  vec2 L = w > 0.0 ? mix(lr, textureLod(lI, uvOf(p, gI, nI), 0.0).rg, w) : lr;
  // the masks: sea, rivers, borders
  vec2 ui = (p - bI.xy) / (bI.zw - bI.xy), ur = (p - bR.xy) / (bR.zw - bR.xy);
  vec4 m = mix(texture(mR, ur), texture(mI, clamp(ui, 0.0, 1.0)), maskMix(ui));
  float lvl = waterLevel(p);
  float water = smoothstep(0.35, 0.65, m.r);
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
  vec4 cv = texture(cR, uvOf(p, gcR, ncR));
  if (w > 0.0) cv = mix(cv, texture(cI, uvOf(p, gcI, ncI)), w);
  float veg = clamp(cv.g / 0.94, 0.0, 1.0), snowY = clamp(cv.b / 0.94, 0.0, 1.0), wet = clamp(cv.a / 0.94, 0.0, 1.0);
  vec3 A = PAL[cls], B = PAL2[cls];
  // the texture of each kind of ground (faded out where the screen cannot hold it)
  float t = 0.5 + oct(p, 0.35, px) * 0.9 + oct(p, 1.4, px) * 0.6 + oct(p, 5.0, px) * 0.45;
  vec3 col = mix(A, B, clamp(t, 0.0, 1.0) * 0.6);
  float bump = 0.0;
  if (cls == C_FOREST_BROAD || cls == C_FOREST_NEEDLE || cls == C_MANGROVE || cls == C_REED) {
    // canopy: rough, crowns and gaps
    float k = oct(p, 7.0, px) + oct(p, 16.0, px) * 0.8 + oct(p, 2.2, px) * 0.6;
    col = mix(A, B, clamp(0.5 + k * 1.3, 0.0, 1.0));
    col *= mix(1.25, 1.0, smoothstep(0.35, 0.75, veg));
    bump = 0.35;
  } else if (cls == C_WOODLAND || cls == C_PALM) {
    // open woods: crowns in spots on pale ground
    float s = smoothstep(0.52, 0.72, vn(p * 9.0)) * fadeF(9.0, px) + (1.0 - fadeF(9.0, px)) * 0.35;
    s = mix(s, s * 1.4, smoothstep(0.3, 0.6, veg));
    col = mix(A, B, clamp(s, 0.0, 1.0));
  } else if (cls == C_CROP || cls == C_MOSAIC) {
    // fields: a patchwork, some green, some fallow
    vec2 q = p * 1.7 + vec2(vn(p * 0.3), vn(p * 0.3 + 9.0)) * 1.5;
    float r = hash12(floor(q)), f = fadeF(1.7, px);
    float green = smoothstep(0.15, 0.6, veg);
    float on = mix(green, step(1.0 - green, r), f);
    col = mix(A, B, mix(green, on, 0.6)) * (1.0 + (r - 0.5) * 0.12 * f);
  } else if (cls == C_SAND_PALE || cls == C_SAND_ORANGE || cls == C_LUT) {
    // dunes and the Lut's yardangs: long ridges
    bool lut = cls == C_LUT;
    vec2 dir = lut ? vec2(0.94, 0.34) : vec2(0.6, 0.8);
    float fr = lut ? 4.5 : 3.6;
    float s = sin(dot(p, dir) * fr + vn(p * 0.5) * 7.0 + vn(p * 2.0) * 1.5);
    float f = (1.0 - smoothstep(0.12, 0.3, px * fr / 6.28)) * (lut ? 0.45 : 1.0);
    col = mix(mix(A, B, 0.3), mix(A, B, smoothstep(-0.2, 1.0, -s)), f);
    bump = 0.5 * f;
  } else if (cls == C_KAVIR) {
    // the Kavir: swirling bands of salt and mud, seen from far off
    vec2 q = p * 0.055; q += 1.8 * vec2(vn(q * 1.3), vn(q * 1.3 + 5.2)); q += 0.6 * vec2(vn(q * 4.0 + 2.0), vn(q * 4.0 + 7.0));
    float s = sin(q.x * 7.0 + q.y * 3.0 + vn(q * 2.0) * 6.0);
    col = mix(A, B, smoothstep(-0.1, 0.8, s) * 0.85);
  } else if (cls == C_PLAYA || cls == C_SALT_DOME) {
    float s = vn(p * 0.4) * 0.6 + vn(p * 2.5) * 0.4;
    col = mix(A, B, smoothstep(0.45, 0.9, s));
  } else if (cls == C_LIMESTONE || cls == C_MARL_RED || cls == C_MARL_GREY || cls == C_PLATEAU || cls == C_BASEMENT) {
    // layered rock: bands that follow the heights, so the folds show their strata on the slopes
    float band = sin(h0 * 0.021 + vn(p * 0.35) * 3.5 + vn(p * 3.0) * 0.8);
    float sv = smoothstep(0.04, 0.2, slope) * fadeF(0.8, px / max(0.05, slope * 2.0));
    col = mix(col, mix(A, B, 0.5 + 0.5 * band), sv * 0.55);
    bump = 0.25;
  } else if (cls == C_VOLCANIC_YOUNG || cls == C_VOLCANIC_OLD || cls == C_OPHIOLITE || cls == C_INTRUSIVE || cls == C_ROCK) {
    bump = 0.3;
  }
  // green where the data says it grows (NDVI), on any ground that is not forest or field already
  if (cls != C_FOREST_BROAD && cls != C_FOREST_NEEDLE && cls != C_MANGROVE && cls != C_CROP && cls != C_MOSAIC && cls != C_REED && cls != C_PALM) {
    float g = smoothstep(0.14, 0.5, veg) * (0.75 + 0.5 * (vn(p * 2.3) - 0.5) * fadeF(2.3, px));
    vec3 gc = mix(srgb(vec3(0.50, 0.52, 0.30)), srgb(vec3(0.24, 0.36, 0.16)), smoothstep(0.35, 0.7, veg));
    col = mix(col, gc, clamp(g, 0.0, 1.0) * 0.85);
  }
  // steep ground: bare rock shows (lighter and greyer, never black); high ground greyer
  float steep = smoothstep(0.35, 1.0, slope);
  float lum = dot(col, vec3(0.3, 0.55, 0.15));
  col = mix(col, mix(vec3(lum), srgb(vec3(0.58, 0.54, 0.49)), 0.5), steep * 0.45);
  col = mix(col, vec3(lum) * vec3(1.02, 1.0, 0.98), smoothstep(2600.0, 4300.0, h0) * 0.35);
  // snow: where it lies most of the year (MODIS), less on cliffs, a little more up high
  float sn = smoothstep(0.7, 0.9, snowY + max(0.0, h0 - 4000.0) / 4000.0) * smoothstep(2900.0, 3900.0, h0) * (1.0 - 0.65 * smoothstep(0.7, 1.4, slope));
  sn *= 0.8 + 0.4 * (vn(p * 3.0) - 0.5) * fadeF(3.0, px) * 2.0;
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

  // inland water (its present extent, from the cover); each lake its own colour
  float lw = smoothstep(0.4, 0.65, wet) * (1.0 - smoothstep(0.02, 0.3, m.r));
  if (cls == C_PLAYA || cls == C_KAVIR) lw *= smoothstep(0.6, 0.85, wet);
  if (lw > 0.0) {
    int id = fine ? lakeId(cI, p, gcI, ncI) : lakeId(cR, p, gcR, ncR);
    if (fine && id == 0) id = lakeId(cR, p, gcR, ncR);
    vec3 lc = LAKE[id] * (1.0 + (vn(p * 0.6) - 0.5) * 0.12);
    // a white rim of salt round the salt lakes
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
  float coast = 1.0 - abs(m.r - 0.5) * 2.0;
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
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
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
  const nz = new Uint8Array(256 * 256); { let r = 1234567; for (let i = 0; i < nz.length; i++) { r = (r * 1103515245 + 12345) >>> 0; nz[i] = r >>> 24; } }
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
    sunDir: { value: new Vector3() }, sunCol: { value: new Color() }, skyCol: { value: new Color() }, fogCol: { value: new Color() }, bgCol: { value: new Color() },
    night: { value: 0 }, fogK: { value: 0.000015 }, look: { value: opts.look === 'relief' ? 1 : 0 },
  };
  const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG(CL), uniforms: U });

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
    destroy() { renderer.dispose(); geo.dispose(); mat.dispose(); for (const t of [tR, tR0, common.tI.value, common.tIW.value, mR, mI, cR, cI, sR]) t.dispose(); LRr.dispose(); LRi.dispose(); cv.remove(); },
  };
}
