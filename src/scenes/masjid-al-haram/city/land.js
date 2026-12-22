// The land Mecca lies in: the valley and its bare hills of dark brown granite and gneiss, from surveyed heights (dem.js, SRTM), with
// gullies and broken rock added only where the survey shows a slope; the streets as OpenStreetMap maps them, paved by
// day and orange by night; and far off, where no house is modelled, the pale speckle of the city filling the
// valleys. Levelled under the mosque, its plazas and the buildings round them. notes/city.md#land.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial, CanvasTexture, LinearMipmapLinearFilter, NoColorSpace, Sphere, Vector3 } from 'three';
import { noise2, fbm } from '../../../tex.js';
import { siteMats, hookNight } from '../gates/materials.js';
import { BOUNDS, inside, edgeDist } from '../gates/bounds.js';
import { NEAR, FAR } from './dem.js';
import { ROADS, WIDTH } from './roads.js';
import { BOXES } from './blocks.js';
import { rockTexture } from './textures.js';
import { HAZE } from './material.js';

export const meta = {
  id: 'masjid-al-haram/land', name: { fa: 'دره و کوه‌های مکه', en: 'The valley and hills of Mecca' }, kind: 'terrain', place: 'masjid-al-haram', made: 'code',
  size: { w: 26000, d: 26000, h: 500 }, sources: ['places/masjid-al-haram/notes/city.md#land'], budget: { tris: 110000, textures: 2 },
};
export const ints = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Int16Array(a.buffer); };
const G = [NEAR, FAR].map((g) => ({ ...g, a: ints(g.d), n: g.half * 2 / g.step + 1 }));
function sample(g, x, z) { const u = Math.min(g.n - 1.001, Math.max(0, (x + g.half) / g.step)), v = Math.min(g.n - 1.001, Math.max(0, (z + g.half) / g.step)), i = u | 0, j = v | 0, f = u - i, w = v - j, k = j * g.n + i, a = g.a; return ((a[k] * (1 - f) + a[k + 1] * f) * (1 - w) + (a[k + g.n] * (1 - f) + a[k + g.n + 1] * f) * w) / 10; }
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const nR = noise2(611, 256);
function base(x, z) { const d = Math.max(Math.abs(x), Math.abs(z)), t = smooth(2350, 2950, d); return (t < 1 ? sample(G[0], x, z) * (1 - t) : 0) + (t > 0 ? sample(G[1], x, z) * t : 0); }
// the ground's height at a point (metres above the plazas)
export function heightAt(x, z) {
  const h = base(x, z), sl = Math.hypot(base(x + 30, z) - base(x - 30, z), base(x, z + 30) - base(x, z - 30)) / 60, k = smooth(0.1, 0.45, sl); if (k <= 0) return h;
  const rid = 1 - Math.abs(fbm(nR, x / 150 + 40, z / 150 + 40, 3) - 0.5) * 2, crag = 1 - Math.abs(fbm(nR, x / 52 + 9, z / 52 + 9, 3) - 0.5) * 2;
  return h + k * ((rid - 0.72) * 26 + (crag - 0.7) * 13);
}
// streets (red), their lamps (green) and how closely built the ground is (blue), 6 km square
export const MAP = 3000;
function streetMap(S) {
  const cv = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, R = ints(ROADS), B = ints(BOXES);
  const c = cv(S), g = c.getContext('2d'), k = S / MAP / 2, P = (v) => (v + MAP) * k; g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round';
  const roads = (q, s, col, w, f) => { q.strokeStyle = col; for (let i = 0; i < R.length;) { const n = R[i], t = R[i + 1]; if (f(t)) { q.lineWidth = Math.max(1, w(t) * k * s); q.beginPath(); for (let j = 0; j < n; j++) { const x = P(R[i + 2 + j * 2] / 5) * s, y = P(R[i + 3 + j * 2] / 5) * s; j ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); } i += 2 + n * 2; } };
  // soft fields are drawn small and stretched: a blur without a filter
  const soft = (n, draw) => { const a = cv(n), q = a.getContext('2d'); q.lineCap = 'round'; draw(q, n / S); return a; };
  g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(soft(S / 16, (q, s) => { q.globalAlpha = 0.5; q.fillStyle = '#00f'; for (let i = 0; i < B.length; i += 6) { const w = (B[i + 2] + B[i + 3]) / 20 * k * s; q.fillRect(P(B[i] / 5) * s - w * 0.7, P(B[i + 1] / 5) * s - w * 0.7, w * 1.4, w * 1.4); } }), 0, 0, S, S);
  g.drawImage(soft(S / 12, (q, s) => { roads(q, s, '#002c00', () => 40, (t) => t > 4); roads(q, s, '#009000', () => 34, (t) => t <= 4 || t > 6); }), 0, 0, S, S);
  roads(g, 1, '#f00', (t) => WIDTH[t], () => true);
  g.fillStyle = '#00ff00'; for (let i = 0; i < R.length;) { const n = R[i], t = R[i + 1], big = t <= 4 || t > 6; let left = 10; for (let j = 1; j < n; j++) { const a = [R[i + j * 2] / 5, R[i + 1 + j * 2] / 5], b = [R[i + 2 + j * 2] / 5, R[i + 3 + j * 2] / 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; left < l; left += big ? 34 : 46) { const f = left / l; g.fillRect(P(a[0] + (b[0] - a[0]) * f) - 0.7, P(a[1] + (b[1] - a[1]) * f) - 0.7, big ? 2 : 1.4, big ? 2 : 1.4); } left -= l; } i += 2 + n * 2; }
  const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
function landMaterial(M) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, envMap: M.env.day, envMapIntensity: 0.12 }), rock = { value: rockTexture() }, map = { value: streetMap(matchMedia('(pointer: coarse)').matches ? 1024 : 2048) };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uRock: rock, uMap: map, uLamp: M.U.uLamp });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; varying vec3 vPw; varying vec3 vNl;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvLp = position; vNl = normal; vPw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform mat3 normalMatrix; uniform sampler2D uRock, uMap; uniform float uLamp; varying vec3 vLp; varying vec3 vPw; varying vec3 vNl;
        float h21(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }
        float rockH(vec2 p){ vec4 a = texture2D(uRock, p / 260.0), b = texture2D(uRock, p / 67.0 + 0.37); vec4 w4 = texture2D(uRock, p / 1450.0 + 0.11); return w4.r * 60.0 - w4.g * 40.0 + a.r * 26.0 - a.g * 12.0 + b.r * 7.0 - b.g * 5.0 + b.b * 1.6; }`)
      .replace('#include <color_fragment>', `
        vec2 p = vLp.xz; vec3 nl = normalize(vNl); float steep = 1.0 - nl.y, rk = smoothstep(0.012, 0.06, steep), dcam = length(vViewPosition);
        vec4 a = texture2D(uRock, p / 260.0), b = texture2D(uRock, p / 67.0 + 0.37), c4 = texture2D(uRock, p / 17.0);
        float far = max(fwidth(p.x), fwidth(p.y));
        // rock: brown granite, darker where the desert varnish holds, paler scree in the hollows, thin ledges along the slope
        vec3 rc = mix(vec3(0.185, 0.122, 0.074), vec3(0.31, 0.222, 0.142), a.r * 0.6 + b.r * 0.5);
        rc *= 1.0 - 0.45 * a.g - 0.35 * b.g; rc = mix(rc, vec3(0.105, 0.075, 0.052), smoothstep(0.35, 0.75, b.b) * 0.55 * rk);
        vec4 w4 = texture2D(uRock, p / 1450.0 + 0.11); rc *= 0.72 + 0.62 * w4.r - 0.5 * w4.g; rc = mix(rc, vec3(0.34, 0.25, 0.165), smoothstep(0.5, 0.72, w4.r) * 0.35);
        float ledge = fract((vLp.y + (a.r - 0.5) * 30.0) / 7.0); rc *= 1.0 - 0.22 * rk * smoothstep(0.75, 0.98, ledge) * (1.0 - smoothstep(1.5, 5.0, far));
        rc *= 0.85 + 0.3 * mix(c4.b, 0.5, smoothstep(0.3, 2.0, far));
        // the valley floor: dust, trodden ground, yards; streets
        vec2 q = p / ${MAP * 2}.0 + 0.5; float in1 = step(abs(q.x - 0.5), 0.497) * step(abs(q.y - 0.5), 0.497);
        vec4 mp = texture2D(uMap, q) * in1; float built = smoothstep(0.06, 0.4, mp.b);
        vec3 gc = mix(vec3(0.30, 0.235, 0.17), vec3(0.40, 0.325, 0.245), b.r) * (0.88 + 0.24 * c4.r) * (1.0 - 0.38 * built);
        gc = mix(gc, vec3(0.43, 0.39, 0.335) * (0.9 + 0.2 * c4.r), 0.75 * (1.0 - smoothstep(430.0, 640.0, length(p))));   // paved yards round the plazas
        vec3 lc = mix(gc, rc, clamp(rk * (1.0 - built * 0.75) + 0.12, 0.0, 1.0));
        lc = mix(lc, vec3(0.215, 0.2, 0.182) * (0.85 + 0.3 * c4.a), smoothstep(0.35, 0.65, mp.r));
        // far off, houses too small to model: pale and dark specks filling the flat ground
        float edge = 1.0 - in1 * (1.0 - smoothstep(2100.0, 2800.0, max(abs(p.x), abs(p.y))));
        float town = edge * (1.0 - smoothstep(0.02, 0.05, steep)) * smoothstep(0.36, 0.5, texture2D(uRock, p / 5200.0 + 0.2).r) * (1.0 - smoothstep(6000.0, 10500.0, length(p)));
        vec2 hc = p / 24.0, hi = floor(hc); float hs = h21(hi), aa = smoothstep(0.35, 1.1, far / 24.0); vec2 hf = fract(hc);
        float roofs = step(0.12, hf.x) * step(0.14, hf.y) * step(0.22, hs);
        lc = mix(lc, mix(mix(vec3(0.17, 0.145, 0.12), vec3(0.5, 0.455, 0.39) * (0.55 + 0.75 * hs), roofs), vec3(0.37, 0.33, 0.28), aa), town);
        diffuseColor.rgb = lc;`)
      .replace('#include <normal_fragment_maps>', `
        { float e = max(1.2, far * 1.2), k = rk * (1.0 - town) * (1.0 - 0.8 * built); if (k > 0.01) { float h0 = rockH(p); vec3 g = vec3(rockH(p + vec2(e, 0.0)) - h0, 0.0, rockH(p + vec2(0.0, e)) - h0) / e * k; vec3 nn = normalize(nl - g * 0.42);
          normal = normalize(normal + normalMatrix * (nn - nl)); } }`)
      .replace('#include <emissivemap_fragment>', `
        if (uLamp > 0.001) { vec3 o = vec3(1.0, 0.47, 0.13);
          float lampP = smoothstep(0.62, 0.95, mp.g); totalEmissiveRadiance += uLamp * o * (mp.g * mp.g * 0.34 + mp.r * mp.g * 0.5 + lampP * 0.32) * (0.5 + 0.8 * mp.r);
          totalEmissiveRadiance += uLamp * lc * (vec3(0.07, 0.05, 0.035) * built + 0.012);
          float lt = mix(step(0.86, hs) * step(length(hf - 0.5), 0.16) * 2.2, 0.026, aa); totalEmissiveRadiance += uLamp * town * mix(o, vec3(1.0, 0.85, 0.65), step(0.94, hs)) * (lt + 0.012); }`)
      .replace('#include <fog_fragment>', HAZE);
  };
  m.customProgramCacheKey = () => 'mah-land'; M.envMats.push(m); return m;
}

export function build(ctx) {
  const M = siteMats(ctx), g = new Group(); g.name = 'land';
  const s = [0]; for (let v = 0, d = 24; v < 12700;) { v += d; if (v > 1700) d *= 1.085; s.push(v); }
  const X = [...s.slice(1).reverse().map((v) => -v), ...s], n = X.length, pos = new Float32Array(n * n * 3), away = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * n + i, x = X[i], z = X[j]; pos[o * 3] = x; pos[o * 3 + 1] = heightAt(x, z) - 0.6; pos[o * 3 + 2] = z; away[o] = Math.abs(x) < 520 && Math.abs(z) < 560 && inside(BOUNDS, x, z) && edgeDist(BOUNDS, x, z) > 30 ? 0 : 1; }
  // nine blocks (the middle, four arms, four corners), so what lies behind the eye is not drawn
  const idx = Array.from({ length: 9 }, () => []), third = (v) => (v < -500 ? 0 : v > 500 ? 2 : 1);
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; if (!(away[a] || away[b] || away[c] || away[d])) continue; const I = idx[third((X[j] + X[j + 1]) / 2) * 3 + third((X[i] + X[i + 1]) / 2)];
    // the diagonal follows the slope, so ridges stay sharp
    if (Math.abs(pos[a * 3 + 1] - pos[d * 3 + 1]) < Math.abs(pos[b * 3 + 1] - pos[c * 3 + 1])) I.push(a, c, d, a, d, b); else I.push(a, c, b, b, c, d); }
  const P = new Float32BufferAttribute(pos, 3), nor = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * n + i, i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(n - 1, j + 1), dx = (pos[(j * n + i1) * 3 + 1] - pos[(j * n + i0) * 3 + 1]) / (X[i1] - X[i0]), dz = (pos[(j1 * n + i) * 3 + 1] - pos[(j0 * n + i) * 3 + 1]) / (X[j1] - X[j0]), l = Math.hypot(dx, 1, dz); nor[o * 3] = -dx / l; nor[o * 3 + 1] = 1 / l; nor[o * 3 + 2] = -dz / l; }
  const Nn = new Float32BufferAttribute(nor, 3), mat = landMaterial(M);
  idx.forEach((I, q) => { const b = new BufferGeometry(); b.setAttribute('position', P); b.setAttribute('normal', Nn); b.setIndex(new Uint32BufferAttribute(I, 1)); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of I) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pos[v * 3 + a]); hi[a] = Math.max(hi[a], pos[v * 3 + a]); }
    b.boundingSphere = new Sphere(new Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2); const m = new Mesh(b, mat); m.name = 'land:' + q; m.receiveShadow = false; g.add(m); });
  return hookNight(g, ctx);
}
