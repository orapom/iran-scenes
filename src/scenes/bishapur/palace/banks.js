// The grassed earth round the palace that the excavation left standing: the bank against the great wall's outer (NW)
// side, up to its broken top, and the mounds SE of the mosaic iwan (b105, c034). Heights from the photos beside the
// walls (the iwan's SW wall ~4.5 m). Drawn with the turf's own material, so only from near by, like the turf.
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { fbm, groundY } from '../site.js';
import { PF, toWorld } from './plan.js';

export const meta = {
  id: 'bishapur/palace-banks', name: { fa: 'خاکریزهای پیرامون کاخ', en: 'Palace: grassed banks and mounds' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 60, d: 62, h: 2.6 },
  sources: ['b105', 'c034', 'b111', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 14000 },
};

const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// x, z, half length, half width, height, turn
const MOUNDS = [[41, 20.5, 9, 5, 1.7, 0.15], [30, 33, 8, 6, 1.4, 0.7], [59, 17, 6, 4.5, 1.1, -0.3], [62, -2, 5, 3.5, 0.8, 0.5]];
// the bank's height over the ground (0: none), palace frame
export function bankRise(x, z) {
  let h = 0; const n = (fbm(x * 0.4 + 3, z * 0.4, 3) - 0.5);
  if (z < -15.2 && x > 34.6) h = (2.45 - 1.4 * ss(53, 57.5, x)) * (1 - ss(0.4, 7.5 + n * 3, -15.2 - z)) * ss(34.6, 38, x) * (1 - ss(66, 71, x)) * (0.9 + n * 0.5);
  for (const [a, b, l, w, t, r] of MOUNDS) { const c = Math.cos(r), s = Math.sin(r), u = ((x - a) * c + (z - b) * s) / l, v = (-(x - a) * s + (z - b) * c) / w, d = Math.hypot(u, v) + n * 0.45; if (d < 1) h = Math.max(h, t * (1 - ss(0.1, 1, d)) * (0.9 + n * 0.8)); }
  return h;
}
function patch(x0, z0, x1, z1, step) {
  const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), P = [], I = [], up = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, r = bankRise(x, z); up.push(r); P.push(x, groundY(...toWorld(x, z)) - PF + (r > 0.03 ? r : -0.35), z);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (Math.max(up[a], up[b], up[c], up[d]) < 0.03) continue; I.push(a, c, b, b, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// mat: turf.js's material; the meshes are in the palace's frame
export function build(ctx = {}) {
  const m = new Mesh(patch(34.4, -26, 72, -15.2, 0.6), ctx.turf || ctx.mat); m.name = 'palace-banks'; m.receiveShadow = true; m.renderOrder = 2;
  const k = new Mesh(patch(20, 12, 68, 42, 0.8), m.material); k.receiveShadow = true; k.renderOrder = 2; k.name = 'palace-mounds'; m.add(k); return m;
}
