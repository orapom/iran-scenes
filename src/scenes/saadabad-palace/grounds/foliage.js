// What the park's trees share: a leaf-spray texture drawn in code for each kind, the foliage material (soft shading from
// normals that point out of the crown, light through the leaves, a slow sway) and the bark material. Proposed for a shared
// tree library (src/lib/trees.js) once other scenes need it.
import { CanvasTexture, MeshStandardMaterial, MeshLambertMaterial, SRGBColorSpace, DoubleSide, ShaderChunk, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'saadabad-palace/foliage', name: { fa: 'برگ و پوست درختان باغ', en: 'Foliage and bark of the park\'s trees' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/trees (003, 021, 023, 039)'],
};
export const wind = { uT: { value: 0 } };

// a spray of plane leaves (five-lobed), or a flat conifer branch with its needles
function sprayTexture(kind, S = 256) {
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(kind === 'plane' ? 5 : 9);
  if (kind === 'plane') {
    x.strokeStyle = '#6b6248'; x.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = r() * 6.28; x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 + Math.cos(a) * S * 0.36, S / 2 + Math.sin(a) * S * 0.36); x.stroke(); }
    for (let i = 0; i < 64; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * S * 0.4, s = S * (0.055 + r() * 0.04), g = 0.62 + r() * 0.38; x.save(); x.translate(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d); x.rotate(r() * 6.28); x.scale(1, 0.6 + r() * 0.4);
      x.fillStyle = `rgb(${(196 * g) | 0},${(214 * g) | 0},${(150 * g) | 0})`; x.beginPath();
      for (let k = 0; k <= 10; k++) { const t = -2.3 + (k / 10) * 4.6, R = k % 2 ? s * 0.55 : s * (1.15 - Math.abs(t) * 0.16); x[k ? 'lineTo' : 'moveTo'](Math.sin(t) * R, -Math.cos(t) * R); } x.lineTo(0, s * 0.5); x.closePath(); x.fill(); x.restore();
    }
  } else if (kind === 'spruce') {   // a twig like a bottle brush with its side twigs, needles thick and short, tips paler
    x.lineCap = 'round'; const twig = (x0, y0, a, L, w, nl) => { const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; x.strokeStyle = '#6a553c'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      const n = Math.round(L / 2.1); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const t = i / n, b = a + s * (0.55 + r() * 0.6), l = nl * (0.75 + r() * 0.5) * (1 - 0.35 * t), g = (0.42 + r() * 0.4) * (0.85 + 0.35 * t); x.strokeStyle = `rgb(${(158 * g) | 0},${(172 * g) | 0},${(104 * g) | 0})`; x.lineWidth = 2; x.beginPath(); x.moveTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); x.lineTo(x0 + (x1 - x0) * t + Math.cos(b) * l, y0 + (y1 - y0) * t + Math.sin(b) * l); x.stroke(); } };
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const t = 0.05 + i * 0.105 + r() * 0.04; twig(S * (0.02 + 0.9 * t), S / 2, s * (0.6 + r() * 0.35), S * 0.42 * (1 - t * 0.8), 1.6, S * 0.05); } twig(S * 0.02, S / 2, 0, S * 0.9, 3, S * 0.055);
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
  m.onBeforeCompile = (s) => { sway(s);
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
