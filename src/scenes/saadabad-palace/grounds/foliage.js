// What the park's trees share: a leaf-spray texture drawn in code for each kind, the foliage material (soft shading from
// normals that point out of the crown, light through the leaves, a slow sway) and the bark material. Proposed for a shared
// tree library (src/lib/trees.js) once other scenes need it.
import { CanvasTexture, MeshStandardMaterial, MeshLambertMaterial, SRGBColorSpace, DoubleSide, ShaderChunk, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../../tex.js';
import { U } from '../white-palace/stone.js';
import { GLOW_SITE } from './night-lamps.js';

export const meta = {
  id: 'saadabad-palace/foliage', name: { fa: 'برگ و پوست درختان باغ', en: 'Foliage and bark of the park\'s trees' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/trees (003, 021, 023, 039)'],
};
export const wind = { uT: { value: 0 } };

// a spray of plane leaves (five-lobed), or a flat conifer branch with its needles
function sprayTexture(kind, S = 256) {
  const c = document.createElement('canvas'); c.width = kind === 'spruce' ? 2 * S : S; c.height = S; const x = c.getContext('2d'), r = rng(kind === 'plane' ? 5 : 9);
  if (kind === 'plane') {
    x.strokeStyle = '#6b6248'; x.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = r() * 6.28; x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 + Math.cos(a) * S * 0.36, S / 2 + Math.sin(a) * S * 0.36); x.stroke(); }
    for (let i = 0; i < 64; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * S * 0.4, s = S * (0.055 + r() * 0.04), g = 0.62 + r() * 0.38; x.save(); x.translate(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d); x.rotate(r() * 6.28); x.scale(1, 0.6 + r() * 0.4);
      x.fillStyle = `rgb(${(196 * g) | 0},${(214 * g) | 0},${(150 * g) | 0})`; x.beginPath();
      for (let k = 0; k <= 10; k++) { const t = -2.3 + (k / 10) * 4.6, R = k % 2 ? s * 0.55 : s * (1.15 - Math.abs(t) * 0.16); x[k ? 'lineTo' : 'moveTo'](Math.sin(t) * R, -Math.cos(t) * R); } x.lineTo(0, s * 0.5); x.closePath(); x.fill(); x.restore();
    }
  } else if (kind === 'spruce') {   // two cells: left, a comb of hanging twigs under their stem, bushy, tips paler; right, a flat spray for the boughs' ends (167)
    x.lineCap = 'round';
    const brush = (P, nl, w) => { for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1], a = Math.atan2(y1 - y0, x1 - x0), t = k / (P.length - 1); x.strokeStyle = '#4a3c2a'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const u = (i + r()) / 4, b = a + s * (0.45 + r() * 0.65), l = nl * (0.7 + r() * 0.5) * (1 - 0.45 * t * t), g = (0.40 + r() * 0.42) * (0.75 + 0.5 * t), px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u; x.strokeStyle = `rgb(${(148 * g) | 0},${(156 * g) | 0},${(84 * g) | 0})`; x.lineWidth = 2.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); x.stroke(); } } };
    for (let i = 0; i < 11; i++) { const u = (0.06 + i * 0.088 + (r() - 0.5) * 0.03) * S, len = S * (0.38 + 0.58 * r()), lean = (r() - 0.35) * 0.7; brush(Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [u + lean * len * t * (1 - 0.6 * t), 6 + len * t * 0.94]; }), S * 0.052, 1.6); } x.strokeStyle = '#54452f'; x.lineWidth = 3; x.beginPath(); x.moveTo(2, 5); x.lineTo(S - 4, 6); x.stroke();
    const line = (x0, y0, a, L, n) => Array.from({ length: n + 1 }, (_, k) => [x0 + Math.cos(a) * L * k / n, y0 + Math.sin(a) * L * k / n]);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const t = 0.06 + i * 0.125 + r() * 0.03; brush(line(S * (1.02 + 0.9 * t), S / 2, s * (0.75 + r() * 0.3), S * 0.40 * (1 - t * 0.75), 9), S * 0.05, 1.6); } brush(line(S * 1.02, S / 2, 0, S * 0.9, 20), S * 0.055, 2.6);
  } else if (kind === 'pine') {   // tufts of long needles at the ends of short twigs
    x.lineCap = 'round'; for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * S * 0.34, cx = S / 2 + Math.cos(a) * d, cy = S / 2 + Math.sin(a) * d, up = -1.57 + (cx - S / 2) / S * 2.4, g0 = 0.5 + r() * 0.5; for (let k = 0; k < 26; k++) { const b = up + (r() - 0.5) * 3.6, l = S * (0.075 + r() * 0.06), g = g0 * (0.7 + r() * 0.4); x.strokeStyle = `rgb(${(128 * g) | 0},${(146 * g) | 0},${(104 * g) | 0})`; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(b) * l, cy + Math.sin(b) * l); x.stroke(); } }
  } else {
    x.lineCap = 'round'; const twig = (x0, y0, a, L, w) => { const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; x.strokeStyle = '#5a4c3a'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      for (let t = 0.08; t < 1; t += 0.035) for (const s of [-1, 1]) { const b = a + s * (0.7 + r() * 0.35), l = S * 0.03 * (0.8 + r() * 0.6), g = 0.55 + r() * 0.45; x.strokeStyle = `rgb(${(172 * g) | 0},${(196 * g) | 0},${(164 * g) | 0})`; x.lineWidth = 2.4; x.beginPath(); x.moveTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); x.lineTo(x0 + (x1 - x0) * t + Math.cos(b) * l, y0 + (y1 - y0) * t + Math.sin(b) * l); x.stroke(); } };
    twig(S * 0.02, S / 2, 0, S * 0.95, 3); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const t = 0.06 + i * 0.068; twig(S * (0.02 + 0.95 * t), S / 2, s * (0.75 + r() * 0.2), S * 0.44 * (1 - t * 0.75), 1.6); }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
const sway = (s) => { s.uniforms.uT = wind.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
{ float ph = instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.17, k = transformed.y * 0.0045; transformed.x += sin(uT * 0.9 + ph + transformed.y * 0.3) * k; transformed.z += cos(uT * 0.7 + ph + transformed.x * 0.4) * k; }
#endif`); };
const cache = {};
export function leafMaterial(kind) {
  if (cache[kind]) return cache[kind];
  const m = new MeshLambertMaterial({ map: sprayTexture(kind), alphaTest: 0.35, side: DoubleSide, vertexColors: true });
  m.onBeforeCompile = (s) => { sway(s); s.uniforms.uNight = U.uNight;
    // after dark: a faint fill from the sky, and the lamps' light on the leaves near them
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vNightL;\n' + GLOW_SITE).replace('#include <project_vertex>', `#include <project_vertex>
vNightL = vec3(0.0); if (uNight > 0.001) { vec4 wp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wp = instanceMatrix * wp;
#endif
vNightL = uNight * (vec3(0.020, 0.028, 0.046) + vec3(1.0, 0.74, 0.42) * 0.55 * lampGlow((modelMatrix * wp).xyz)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNightL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vNightL;');
    // both sides take the crown's own outward normal, so a crown shades as one round mass
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <alphatest_fragment>', 'diffuseColor.a *= 1.0 + 0.5 * clamp(length(fwidth(vMapUv)) * 90.0 - 0.5, 0.0, 2.0);\n#include <alphatest_fragment>'); };
  m.customProgramCacheKey = () => 'sad-leaf'; return cache[kind] = m;
}
// the plane's pale mottled bark: cream, grey-green and tan plates; the conifers' dark brown
export function barkMaterial(kind) {
  const k = 'bark-' + kind; if (cache[k]) return cache[k];
  const m = new MeshStandardMaterial({ color: kind === 'plane' ? 0xb9b39c : 0x5a4a3a, roughness: 0.95 });
  m.onBeforeCompile = (s) => { sway(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = vec3(uv.x, position.y, 0.0);\n#ifdef USE_INSTANCING\nvB.z = instanceMatrix[3][0] + instanceMatrix[3][2];\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vB; float bh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bh(i), bh(i + vec2(1, 0)), f.x), mix(bh(i + vec2(0, 1)), bh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', kind === 'plane' ? `#include <color_fragment>\n{ vec2 p = vec2(vB.x * 9.0, vB.y * 1.7) + vB.z * 3.0; float a = bn(p) * 0.6 + bn(p * 2.3) * 0.4, b = bn(p * 0.9 + 31.0); vec3 c = mix(vec3(0.62, 0.60, 0.50), vec3(0.33, 0.33, 0.24), smoothstep(0.5, 0.56, a)); c = mix(c, vec3(0.47, 0.39, 0.27), smoothstep(0.6, 0.66, b)); diffuseColor.rgb = c * (0.85 + 0.3 * bn(p * 7.0)); }`
        : `#include <color_fragment>\n{ vec2 p = vec2(vB.x * 26.0, vB.y * 3.0) + vB.z; diffuseColor.rgb *= 0.6 + 0.7 * bn(p); }`); };
  m.customProgramCacheKey = () => k; return cache[k] = m;
}
export function build() { return leafMaterial('plane'); }
