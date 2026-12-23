// The rubble masonry of the rooms round the columns, drawn in code (no photos): field stones and split limestone of every size, 6 to 45 cm,
// rounded or knocked angular, lying mostly flat but in no courses, set wide apart in a thick crumbling mortar of gypsum and earth (b041, b079,
// f008, f339). One tile is 3.2 m square. A picture of colour, one of slopes, and the relief itself for the walls' own shape (walls.js).
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, MeshStandardMaterial, Color } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';

export const TILE = 3.2;
export const meta = { id: 'bishapur/rooms-rubble', name: { fa: 'لاشه‌سنگ با ملات گچ و خاک', en: 'Rubble in gypsum and earth mortar' }, kind: 'material', place: 'bishapur', made: 'code', size: { w: 3.2, d: 0.05, h: 3.2 }, sources: ['b041', 'b079', 'f008', 'NOTES.md#round-the-columns'], budget: { tris: 13000 } };
let SET = null;
export function rubble(S = 768) {
  if (SET) return SET;
  const r = rng(9107), n1 = noise2(9108, 32), n2 = noise2(9109, 128), px = S / TILE, H = new Float32Array(S * S), R = new Uint8ClampedArray(S * S * 4), T = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {   // the mortar: pale buff-grey, lumpy, with grit and pock marks
    const i = y * S + x, m = fbm(n1, x / S * 32, y / S * 32, 3), f = n2(x / S * 128, y / S * 128), g = n2(x / S * 512, y / S * 512), v = 0.77 + (m - 0.5) * 0.36 + (f - 0.5) * 0.12 + (g - 0.5) * 0.14;
    H[i] = m * 0.3 + f * 0.07 + g * 0.04; T[i * 3] = v; T[i * 3 + 1] = v * 0.965; T[i * 3 + 2] = v * 0.9;
  }
  // the stones, large ones first, each where it finds room (measured in a space pressed flat, so that they lie on their broad side)
  const st = [], fl = 1.32, cell = 0.5 * px, GN = Math.ceil(S / cell), grid = Array.from({ length: GN * GN }, () => []), wrap = (d) => d - Math.round(d / S) * S;
  const fits = (x, y, a) => { const gx = Math.floor(x / cell), gy = Math.floor(y / cell); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const q of grid[((gy + j + GN) % GN) * GN + (gx + i + GN) % GN]) if (Math.hypot(wrap(x - q.x) / fl, wrap(y - q.y)) < (a + q.a) * 0.88 + 0.006 * px) return false; return true; };
  for (const [lo, hi, tries] of [[0.12, 0.165, 110], [0.08, 0.12, 1100], [0.05, 0.08, 3200], [0.03, 0.05, 5000], [0.016, 0.028, 4000]]) for (let k = 0; k < tries; k++) {
    const x = r() * S, y = r() * S, a = (lo + r() * (hi - lo)) * px; if (!fits(x, y, a)) continue;
    const q = { x, y, a }; st.push(q); grid[Math.floor(y / cell) * GN + Math.floor(x / cell)].push(q);
  }
  for (const q of st) {
    const rx = q.a * fl * (0.98 + r() * 0.12), ry = q.a * (0.9 + r() * 0.14), an = (r() - 0.5) * 0.7, ca = Math.cos(an), sa = Math.sin(an), seed = r() * 90, tone = 0.9 + r() * 0.24, k = r();
    // (each a rounded block with three to six flats struck off it; a few cream, ochre or crusted grey)
    const cuts = Array.from({ length: 3 + Math.floor(r() * 4) }, () => [r() * 6.283, 0.66 + r() * 0.3]), sl = [(r() - 0.5) * 0.6, (r() - 0.5) * 0.6], up = 0.55 + r() * 0.35, C = k < 0.09 ? [1.0, 0.925, 0.81] : k < 0.32 ? [0.9, 0.895, 0.87] : k < 0.4 ? [0.78, 0.775, 0.755] : [1.02, 0.985, 0.925], M = Math.ceil(Math.max(rx, ry) * 1.1 + 2), edge = 0.1 * q.a + 2;
    for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) {
      const u = (i * ca + j * sa) / rx, v = (j * ca - i * sa) / ry, X = ((Math.floor(q.x) + i) % S + S) % S, Y = ((Math.floor(q.y) + j) % S + S) % S, f = n2(X / S * 128 + seed, Y / S * 128), rr = Math.pow(Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6), 1 / 2.6);
      let m = 1 - rr; for (const [t, d] of cuts) m = Math.min(m, d - Math.cos(t) * u - Math.sin(t) * v); m = m * q.a + (f - 0.5) * 3.2; if (m <= 0) continue;
      const w = Math.min(1, m / edge), dome = Math.sqrt(1 - (1 - w) * (1 - w)), p = Y * S + X, g = n2(X / S * 512, Y / S * 512), f2 = n1(X / S * 32 + seed, Y / S * 32), h = 0.18 + up * dome * 0.75 + (sl[0] * u + sl[1] * v) * 0.16 + (f - 0.5) * 0.12 + (g - 0.5) * 0.05;
      if (h < H[p]) continue; H[p] = h; const c = tone * (0.82 + 0.18 * w) * (0.86 + (f2 - 0.5) * 0.5 + 0.14) * (f > 0.82 ? 0.84 : 1) * (0.94 + g * 0.12) * 0.86; T[p * 3] = c * C[0]; T[p * 3 + 1] = c * C[1]; T[p * 3 + 2] = c * C[2];
    }
  }
  const N = new Uint8ClampedArray(S * S * 4), at = (x, y) => H[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (at(x + 1, y) - at(x - 1, y)) * 3.4, dy = (at(x, y + 1) - at(x, y - 1)) * 3.4, l = Math.hypot(dx, dy, 1), a = Math.min(1, Math.max(0.6, 0.86 + (H[i] - (at(x, y - 7) + at(x - 6, y - 3) + at(x + 6, y - 3) + at(x, y + 7)) / 4) * 0.7));   // the shade in the joints
    N[i * 4] = (-dx / l * 0.5 + 0.5) * 255; N[i * 4 + 1] = (dy / l * 0.5 + 0.5) * 255; N[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; N[i * 4 + 3] = 255;
    for (let c = 0; c < 3; c++) R[i * 4 + c] = Math.min(1, Math.max(0, T[i * 3 + c] * a * 1.12)) * 255; R[i * 4 + 3] = 255;
  }
  const tex = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').putImageData(new ImageData(d, S, S), 0, 0); const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  // the relief at (u, v) in tiles, softened to the walls' own mesh
  const relief = (u, v) => { const X = Math.floor(u * S), Y = Math.floor((1 - v) * S), a = (x, y) => H[((y % S) + S) % S * S + ((x % S) + S) % S]; return (a(X, Y) * 2 + a(X + 9, Y) + a(X - 9, Y) + a(X, Y + 9) + a(X, Y - 9)) / 6; };
  return (SET = { map: tex(R, true), normalMap: tex(N, false), relief });
}
// bounce: the warm light thrown back by the sunlit ground (set by day and night)
export function rubbleMat(o = {}) {
  const t = rubble(), m = new MeshStandardMaterial({ color: new Color(o.color ?? '#fff8ec').multiplyScalar(o.k ?? 1.2), map: t.map, normalMap: t.normalMap, roughness: 0.96, vertexColors: true }), b = m.userData.bounce = { value: new Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => { sh.uniforms.uBounce = b; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;'); };
  m.customProgramCacheKey = () => 'bsp-rooms-rubble'; return m;
}
export function build() { return rubbleMat(); }
