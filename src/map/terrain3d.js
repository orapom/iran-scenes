// The 3D relief map's renderer: real heights (ETOPO 2022) on an equal-area grid, drawn with continuous level of detail
// (CDLOD: one small grid patch drawn at many sizes from a quadtree, each vertex sliding smoothly to the coarser grid
// before the coarser patch takes over, so nothing pops or cracks), lit by a low side sun with soft shadows worked out
// once per height factor in the grids' own space. Colour comes only from height, slope, water and light.
// World units are km: x east, z south (−y of the projection), y up = metres / 1000 × the height factor.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Matrix4, Frustum, Box3, Sphere,
  Mesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, RawShaderMaterial, GLSL3,
  DataTexture, CanvasTexture, RedFormat, HalfFloatType, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping,
  WebGLRenderTarget, RGBAFormat, OrthographicCamera, PlaneGeometry, Points, BufferGeometry, Float32BufferAttribute, AdditiveBlending,
  DataUtils, NoColorSpace, SRGBColorSpace, NeutralToneMapping,
} from 'three';

const NODATA = -30000;
const N = 32;                                   // quads along a patch side
const LEVELS = 10;                              // the quadtree: root 8192 km, leaves 16 km (0.5 km between vertices)
const ROOT = 8192, LEAF = ROOT / 2 ** (LEVELS - 1);

// ------------------------------------------------------------------ data
/** fetch a .bin with progress, inflate it, rebuild the heights (metres; NaN where there is no data) */
export async function loadGrid(url, g, onBytes) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
  const all = new Response(ds.readable).arrayBuffer();
  const rd = res.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; onBytes?.(value.length); await w.write(value); }
  await w.close();
  const b = new Uint8Array(await all), n = g.nx * g.ny, v = new Int32Array(n), h = new Float32Array(n), nx = g.nx;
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

// ------------------------------------------------------------------ the water, river and border masks (drawn here from
// the vectors: crisp at any size the device allows). R: water, G: rivers, B: borders.
function maskCanvas(V, box, px) {
  const [x0, y0, x1, y1] = box, W = px, H = Math.round(px * (y1 - y0) / (x1 - x0)), s = W / (x1 - x0);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // canvas row 0 is the north edge (y1); the texture is uploaded flipped so v grows northward like the grids
  c.setTransform(s, 0, 0, -s, -x0 * s, y1 * s);
  const trace = (d, closed) => { let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; if (i) c.lineTo(x, y); else c.moveTo(x, y); } if (closed) c.closePath(); };
  c.fillStyle = '#f00'; c.beginPath(); for (const r of V.ocean) trace(r, true); c.fill('evenodd');
  c.beginPath(); for (const l of V.lakes) trace(l.rings[0], true); c.fill();
  // islands in lakes
  c.fillStyle = '#000'; c.beginPath(); for (const l of V.lakes) for (const r of l.rings.slice(1)) trace(r, true); c.fill();
  c.globalCompositeOperation = 'lighter'; c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = '#0f0';
  for (const rk of [[0, 3, 1.6], [4, 6, 1.1], [7, 99, 0.75]]) {   // the big rivers wider
    c.lineWidth = rk[2] / s * Math.max(1, px / 4096); c.beginPath(); for (const r of V.rivers) if (r.r >= rk[0] && r.r <= rk[1]) trace(r.p, false); c.stroke();
  }
  c.strokeStyle = '#00f'; c.lineWidth = 1.1 / s * Math.max(1, px / 4096);
  c.beginPath(); for (const l of V.borders.solid) trace(l, false); c.stroke();
  c.setLineDash([6 / s, 4 / s]); c.beginPath(); for (const l of V.borders.dashed) trace(l, false); c.stroke();
  const t = new CanvasTexture(cv); t.flipY = true; t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  return t;
}

// ------------------------------------------------------------------ shaders
const HEIGHT_GLSL = /* glsl */`
uniform sampler2D tR, tI, tIW;           // region heights, Iran heights, Iran weight
uniform vec4 gR, gI, gIW;                // per grid: x0, y0, step, (unused)
uniform vec2 nR, nI, nIW;                // per grid: nodes across, down
uniform float exag;
vec2 uvOf(vec2 p, vec4 g, vec2 n) { return ((p - g.xy) / g.z + 0.5) / n; }
// Iran's weight: 1 inside Iran and most of its margin, 0 where only the region grid has data
float wIran(vec2 p) { vec2 u = uvOf(p, gIW, nIW); if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return 0.0; return textureLod(tIW, u, 0.0).r; }
// height in metres at p (km), reading each grid at the level of detail whose texels are about 'km' wide
float hAt(vec2 p, float km, out float w) {
  w = wIran(p);
  float r = textureLod(tR, uvOf(p, gR, nR), max(0.0, log2(km / gR.z))).r;
  if (w <= 0.0) return r;
  float i = textureLod(tI, uvOf(p, gI, nI), max(0.0, log2(km / gI.z))).r;
  return mix(r, i, w);
}
float hAt(vec2 p, float km) { float w; return hAt(p, km, w); }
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
`;

const VERT = /* glsl */`
precision highp float;
in vec2 position;                         // 0..1 across the patch
in vec4 node;                             // x0, y0 (km, projection), size (km), level
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 cam;                         // camera, world
uniform vec2 morph[${LEVELS}];            // per level: end / (end − start), 1 / (end − start)
uniform vec4 rect;                        // what is drawn: x0, y0, x1, y1
${HEIGHT_GLSL}
${WATER_GLSL}
out vec2 vP; out float vH, vW;
// what is drawn: the ground, or the water's surface where the outlines say water (never from "below 0")
float shownH(vec2 p, float km) {
  float h = hAt(p, km);
  if (maskV(p).r < 0.5) return h;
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
  vP = p; vH = hs; vW = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(p.x, hs * 0.001 * exag, -p.y, 1.0);
}`;

const FRAG = /* glsl */`
precision highp float;
uniform vec3 cam, sunDir, sunCol, skyCol, fogCol;
uniform float night, fogK;
uniform sampler2D lR, lI;                // light: region, Iran (R: sun, G: sky)
uniform vec4 rect;
${HEIGHT_GLSL}
${WATER_GLSL}
in vec2 vP; in float vH, vW;
out vec4 color;
vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
void main() {
  vec2 p = vP;
  if (p.x < rect.x || p.y < rect.y || p.x > rect.z || p.y > rect.w) discard;
  // how wide a screen pixel is here (km): the detail to read
  float px = max(length(dFdx(p)), length(dFdy(p)));
  // where only the region's 2 km grid has data, read it no finer than its own spacing (no facets)
  float w = wIran(p);
  float e = max(px, mix(gR.z * 0.8, gI.z * 0.5, w));
  float h0 = hAt(p, e, w);
  float hx = hAt(p + vec2(e, 0.0), e), hx2 = hAt(p - vec2(e, 0.0), e);
  float hy = hAt(p + vec2(0.0, e), e), hy2 = hAt(p - vec2(0.0, e), e);
  float ex = 0.001 * exag;
  vec3 n = normalize(vec3(-(hx - hx2) * ex / (2.0 * e), 1.0, (hy - hy2) * ex / (2.0 * e)));
  // the true slope (height factor 1), for the colour of steep ground
  vec2 g1 = vec2(hx - hx2, hy - hy2) * 0.001 / (2.0 * e);
  float slope = length(g1);
  // light worked out per grid texel: sun (soft shadow) and sky
  vec2 lr = textureLod(lR, uvOf(p, gR, nR), 0.0).rg;
  vec2 li = textureLod(lI, uvOf(p, gI, nI) , 0.0).rg;
  vec2 L = mix(lr, li, w);
  // the sun: a touch sharper than Lambert, so fine ridges read crisply; shadows soft and never black (sky and bounce)
  float nd = max(dot(n, sunDir), 0.0);
  float sun = nd * (0.75 + 0.25 * nd) * (0.15 + 0.85 * L.r);
  float sky = (0.45 + 0.55 * L.g) * (0.65 + 0.35 * n.y);
  // land: pale sand-pink, warmer and browner as it steepens; a little paler high up and on the basin floors
  vec3 sand = srgb(vec3(0.95, 0.885, 0.845));
  vec3 brown = srgb(vec3(0.64, 0.44, 0.28));
  vec3 high = srgb(vec3(0.94, 0.90, 0.85));
  float st = smoothstep(0.03, 0.26, slope);
  vec3 base = mix(sand, brown, st * 0.9);
  base = mix(base, high, smoothstep(2600.0, 4600.0, h0) * (1.0 - st * 0.6) * 0.6);
  // the masks: water, rivers, borders
  vec2 ui = (p - bI.xy) / (bI.zw - bI.xy), ur = (p - bR.xy) / (bR.zw - bR.xy);
  vec4 m = mix(texture(mR, ur), texture(mI, clamp(ui, 0.0, 1.0)), maskMix(ui));
  float lvl = waterLevel(p);
  float water = smoothstep(0.35, 0.65, m.r);
  float depth = max(0.0, lvl - h0);
  vec3 shallow = srgb(vec3(0.62, 0.85, 0.88)), deep = srgb(vec3(0.30, 0.64, 0.78)), lake = srgb(vec3(0.48, 0.76, 0.84));
  vec3 wc = mix(shallow, deep, smoothstep(0.0, 1800.0, depth) * 0.85 + 0.15 * smoothstep(0.0, 40.0, depth));
  if (lvl == 0.0 && h0 > -5.0) wc = mix(wc, lake, 0.6);
  vec3 c;
  vec3 lit = sunCol * sun + skyCol * sky;
  vec3 land = base * lit;
  // rivers: thin, a little blue-grey; borders: a fine dark line
  land = mix(land, srgb(vec3(0.42, 0.58, 0.64)) * (0.5 + 0.5 * lit), clamp(m.g * 1.3, 0.0, 1.0) * 0.75);
  // the sea: calm, lit by the sky, a little by the sun
  vec3 wl = wc * mix(vec3(1.02), vec3(0.035, 0.05, 0.09), night);
  c = mix(land, wl, water);
  c = mix(c, mix(srgb(vec3(0.25, 0.2, 0.17)), vec3(0.75), night) * (0.4 + 0.6 * lit), m.b * 0.32);
  // air: a faint haze far off
  float d = distance(cam, vec3(p.x, vH * ex, -p.y));
  c = mix(c, fogCol, 1.0 - exp(-d * fogK));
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
export function createTerrain(host, D, opts = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  const cv = renderer.domElement; cv.className = 'terrain3d';
  host.append(cv);
  const scene = new Scene();
  const camera = new PerspectiveCamera(opts.fov || 32, 1, 1, 30000);
  const { V } = D, GR = V.grids.region, GI = V.grids.iran;
  const phone = Math.min(innerWidth, innerHeight) < 600;

  // the grids as textures; where Iran's grid has no data, the region's height (so filtering near the edge stays true)
  const hR = D.region, hI = D.iran;
  for (let k = 0; k < hR.length; k++) if (Number.isNaN(hR[k])) hR[k] = 0;
  // Iran's weight, on a grid 4 times coarser: 1 well inside the data, falling to 0 over the last 8 km before its edge
  const WS = 4, nxw = Math.ceil(GI.nx / WS), nyw = Math.ceil(GI.ny / WS), dist = new Float32Array(nxw * nyw);
  for (let j = 0; j < nyw; j++) for (let i = 0; i < nxw; i++) {
    let any = false;
    for (let b = 0; b < WS && !any; b++) for (let a = 0; a < WS; a++) { const ii = Math.min(GI.nx - 1, i * WS + a), jj = Math.min(GI.ny - 1, j * WS + b); if (Number.isNaN(hI[jj * GI.nx + ii])) { any = true; break; } }
    dist[j * nxw + i] = any || i === 0 || j === 0 || i === nxw - 1 || j === nyw - 1 ? 0 : 1e9;
  }
  // chamfer distance (in coarse cells) from no-data
  for (let j = 0; j < nyw; j++) for (let i = 0; i < nxw; i++) { const k = j * nxw + i; if (i) dist[k] = Math.min(dist[k], dist[k - 1] + 1); if (j) dist[k] = Math.min(dist[k], dist[k - nxw] + 1); if (i && j) dist[k] = Math.min(dist[k], dist[k - nxw - 1] + 1.414); if (j && i < nxw - 1) dist[k] = Math.min(dist[k], dist[k - nxw + 1] + 1.414); }
  for (let j = nyw - 1; j >= 0; j--) for (let i = nxw - 1; i >= 0; i--) { const k = j * nxw + i; if (i < nxw - 1) dist[k] = Math.min(dist[k], dist[k + 1] + 1); if (j < nyw - 1) dist[k] = Math.min(dist[k], dist[k + nxw] + 1); if (i < nxw - 1 && j < nyw - 1) dist[k] = Math.min(dist[k], dist[k + nxw + 1] + 1.414); if (j < nyw - 1 && i) dist[k] = Math.min(dist[k], dist[k + nxw - 1] + 1.414); }
  const feather = 8 / (GI.step * WS);   // 8 km
  const wgt = new Uint8Array(nxw * nyw);
  for (let k = 0; k < wgt.length; k++) { const t = Math.min(1, Math.max(0, (dist[k] - 1.5) / feather)); wgt[k] = Math.round(255 * t * t * (3 - 2 * t)); }
  const tIW = new DataTexture(wgt, nxw, nyw, RedFormat, UnsignedByteType); tIW.minFilter = tIW.magFilter = LinearFilter; tIW.needsUpdate = true;
  for (let j = 0; j < GI.ny; j++) for (let i = 0; i < GI.nx; i++) { const k = j * GI.nx + i; if (Number.isNaN(hI[k])) hI[k] = gridAt(GR, hR, GI.x0 + i * GI.step, GI.y0 + j * GI.step) || 0; }
  const tR = heightTexture(GR.nx, GR.ny, hR), tI = heightTexture(GI.nx, GI.ny, hI);
  // CPU lookups for the camera's floor and the pins
  const wAt = (x, y) => { const v = gridAt({ x0: GI.x0, y0: GI.y0, step: GI.step * WS, nx: nxw, ny: nyw }, wgt, x, y); return Number.isNaN(v) ? 0 : v / 255; };
  const heightAt = (x, y) => { const r = gridAt(GR, hR, x, y), w = wAt(x, y); return w > 0 ? r * (1 - w) + gridAt(GI, hI, x, y) * w : (Number.isNaN(r) ? 0 : r); };

  // masks
  const rect = [GR.x0, GR.y0, GR.x0 + (GR.nx - 1) * GR.step, GR.y0 + (GR.ny - 1) * GR.step];
  const iRect = [GI.x0, GI.y0, GI.x0 + (GI.nx - 1) * GI.step, GI.y0 + (GI.ny - 1) * GI.step];
  const cap = renderer.capabilities.maxTextureSize;
  const mR = maskCanvas(V, rect, Math.min(cap, phone ? 2048 : 4096)), mI = maskCanvas(V, iRect, Math.min(cap, phone ? 2048 : 4096));
  const casp = V.levels.caspian, dead = V.levels.deadsea;   // where water stands at -28 m and at -430 m

  const common = {
    tR: { value: tR }, tI: { value: tI }, tIW: { value: tIW },
    gR: { value: [GR.x0, GR.y0, GR.step, 0] }, gI: { value: [GI.x0, GI.y0, GI.step, 0] }, gIW: { value: [GI.x0, GI.y0, GI.step * WS, 0] },
    nR: { value: [GR.nx, GR.ny] }, nI: { value: [GI.nx, GI.ny] }, nIW: { value: [nxw, nyw] },
    exag: { value: opts.exag || 10 },
  };
  const U = {
    ...common,
    mR: { value: mR }, mI: { value: mI }, bR: { value: rect }, bI: { value: iRect },
    caspian: { value: casp }, deadsea: { value: dead }, rect: { value: rect },
    cam: { value: new Vector3() }, morph: { value: Array.from({ length: LEVELS }, () => [0, 0]).flat() },
    lR: { value: null }, lI: { value: null },
    sunDir: { value: new Vector3() }, sunCol: { value: new Color() }, skyCol: { value: new Color() }, fogCol: { value: new Color() },
    night: { value: 0 }, fogK: { value: 0.00004 },
  };
  const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: U });
  mat.uniforms.morph.value = new Float32Array(LEVELS * 2);

  // the patch: (N+1)² vertices over 0..1
  const geo = new InstancedBufferGeometry();
  const pos = new Float32Array((N + 1) * (N + 1) * 2); let o = 0;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos[o++] = i / N; pos[o++] = j / N; }
  const idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    // alternate the diagonal so the grid reads evenly
    // counter-clockwise seen from above (the patch's y runs north, which is −z)
    if ((i + j) & 1) idx.push(a, b, c, b, d, c); else idx.push(a, d, c, a, b, d);
  }
  geo.setIndex(idx); geo.setAttribute('position', new BufferAttribute(pos, 2));
  geo.boundingSphere = new Sphere(new Vector3(), 1e5);   // never culled as a whole (the quadtree culls)
  const MAXN = 4096, nodeArr = new Float32Array(MAXN * 4), nodeAttr = new InstancedBufferAttribute(nodeArr, 4);
  nodeAttr.setUsage(35048); geo.setAttribute('node', nodeAttr); geo.instanceCount = 0;
  const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);

  // per-node min/max heights (true metres) on a 16 km grid for the quadtree's boxes, then up the levels
  const leavesX = ROOT / LEAF, mm = [];
  { const L0min = new Float32Array(leavesX * leavesX).fill(1e9), L0max = new Float32Array(leavesX * leavesX).fill(-1e9);
    const scan = (g, h) => { for (let j = 0; j < g.ny; j += 1) for (let i = 0; i < g.nx; i += 1) { const v = h[j * g.nx + i]; const x = g.x0 + i * g.step, y = g.y0 + j * g.step; const a = Math.floor((x + ROOT / 2) / LEAF), b = Math.floor((y + ROOT / 2) / LEAF); if (a < 0 || b < 0 || a >= leavesX || b >= leavesX) continue; const k = b * leavesX + a; if (v < L0min[k]) L0min[k] = v; if (v > L0max[k]) L0max[k] = v; } };
    scan(GR, hR); scan(GI, hI);
    mm.push([L0min, L0max]);
    for (let n = leavesX >> 1; n >= 1; n >>= 1) {
      const [pmin, pmax] = mm[mm.length - 1], pn = n * 2, mn = new Float32Array(n * n), mx = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 1e9, b = -1e9; for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = (2 * j + dj) * pn + 2 * i + di; a = Math.min(a, pmin[k]); b = Math.max(b, pmax[k]); } mn[j * n + i] = a; mx[j * n + i] = b; }
      mm.push([mn, mx]);
    }
  }
  // lod ranges (km): the leaves to a few hundred km; quality by screen size
  let ranges = [];
  function setRanges() {
    const H = renderer.domElement.height || 800, f = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
    // a vertex every ~5 device pixels: level L has (LEAF·2^L)/N km between vertices
    const pxPerQuad = phone ? 6 : 3.5;
    ranges = Array.from({ length: LEVELS }, (_, L) => ((LEAF * 2 ** L) / N) * f / pxPerQuad);
    for (let L = 0; L < LEVELS; L++) { const end = ranges[L], start = end * 0.7; U.morph.value[2 * L] = end / (end - start); U.morph.value[2 * L + 1] = 1 / (end - start); }
  }
  const frustum = new Frustum(), pm = new Matrix4(), bx = new Box3(), sph = new Sphere();
  let count = 0;
  function add(x, y, size, L) { if (count >= MAXN) return; nodeArr.set([x, y, size, L], count * 4); count++; }
  function select(L, i, j) {
    // node at level L (L = LEVELS-1 is the root), index i, j in that level's grid
    const size = LEAF * 2 ** L, x = -ROOT / 2 + i * size, y = -ROOT / 2 + j * size;
    if (x > rect[2] || y > rect[3] || x + size < rect[0] || y + size < rect[1]) return true;
    const lvl = mm[L], n = leavesX >> L, k = j * n + i, ex = U.exag.value * 0.001;
    bx.min.set(x, lvl[0][k] * ex - 0.1, -(y + size)); bx.max.set(x + size, lvl[1][k] * ex + 0.1, -y);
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
  const lightRT = (g, scaleDown) => { const t = new WebGLRenderTarget(Math.ceil(g.nx / scaleDown), Math.ceil(g.ny / scaleDown), { format: RGBAFormat, type: UnsignedByteType, depthBuffer: false }); t.texture.minFilter = t.texture.magFilter = LinearFilter; t.texture.generateMipmaps = false; return t; };
  const LRr = lightRT(GR, 1), LRi = lightRT(GI, phone ? 3 : 2);
  U.lR.value = LRr.texture; U.lI.value = LRi.texture;
  function bakeLight() {
    for (const [rt, g] of [[LRr, GR], [LRi, GI]]) {
      // a light texel at uv stands for the point the main pass reads there: uvOf(p, grid) = uv
      lightMat.uniforms.g.value = [g.x0, g.y0, g.step, g.step * g.nx / rt.width]; lightMat.uniforms.n.value = [g.nx, g.ny];
      renderer.setRenderTarget(rt); renderer.render(lightScene, lightCam);
    }
    renderer.setRenderTarget(null);
  }

  // ------------------------------------------------------------------ theme
  const THEMES = {
    // a low sun from the north-west (the cartographer's light), warm; the sky cool
    day: { az: 315, el: 28, sun: [1.0, 0.97, 0.94], sunI: 1.35, sky: [0.82, 0.74, 0.70], skyI: 0.78, fog: [0.90, 0.88, 0.86], bg: '#e9e4da' },
    // moonlight: from the west-south-west, faint and blue; seas dark
    night: { az: 250, el: 32, sun: [0.55, 0.66, 0.92], sunI: 0.5, sky: [0.12, 0.16, 0.27], skyI: 0.6, fog: [0.02, 0.03, 0.06], bg: '#05080f' },
  };
  let theme = opts.theme || 'day';
  function setTheme(t) {
    theme = t; const T = THEMES[t], a = (T.az * Math.PI) / 180, e = (T.el * Math.PI) / 180;
    // azimuth from north, clockwise; world: north is −z, east is +x
    const dir = new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
    U.sunDir.value.copy(dir); lightMat.uniforms.lightDir.value.copy(dir);
    U.sunCol.value.setRGB(...T.sun).multiplyScalar(T.sunI); U.skyCol.value.setRGB(...T.sky).multiplyScalar(T.skyI);
    U.fogCol.value.setRGB(...T.fog).convertSRGBToLinear(); U.night.value = t === 'night' ? 1 : 0;
    scene.background = new Color(T.bg);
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
  function setLights(pts) {   // [{ x, y, h, big }]
    const p = new Float32Array(pts.length * 3), b = new Float32Array(pts.length), ex = U.exag.value * 0.001;
    pts.forEach((q, i) => { p.set([q.x, q.h * ex + 0.05, -q.y], i * 3); b[i] = q.big ? 1 : 0; });
    lights.geometry.setAttribute('position', new Float32BufferAttribute(p, 3)); lights.geometry.setAttribute('big', new Float32BufferAttribute(b, 1));
    lights.material.uniforms.px.value = renderer.getPixelRatio();
  }

  function setExag(x, bake = true) { U.exag.value = x; lightMat.uniforms.exag.value = x; if (bake) bakeLight(); }
  function resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setRanges(); lights.material.uniforms.px.value = renderer.getPixelRatio(); }
  function render() {
    // near and far from the camera's height over the ground
    const g = heightAt(camera.position.x, -camera.position.z) * U.exag.value * 0.001, above = Math.max(0.05, camera.position.y - g);
    camera.near = Math.max(0.02, above * 0.25); camera.far = Math.max(2000, camera.position.length() + 12000); camera.updateProjectionMatrix();
    update(); renderer.render(scene, camera);
  }
  setTheme(theme);
  return {
    renderer, scene, camera, canvas: cv, render, resize, setTheme, setExag, setLights, heightAt, rect, iRect,
    get exag() { return U.exag.value; }, get nodes() { return count; },
    destroy() { renderer.dispose(); geo.dispose(); mat.dispose(); for (const t of [tR, tI, tIW, mR, mI]) t.dispose(); LRr.dispose(); LRi.dispose(); cv.remove(); },
  };
}
