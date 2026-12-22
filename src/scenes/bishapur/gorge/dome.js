// The N mountain's face over the wall of Tang-e Chogan, from the wall's top to the brow and on to the sheet's edge: the bedded, cleft and broken rock
// of rock-form.js on the land's own height (plan.js domeY), each point moved out of the slope, so that hard beds overhang the hollows.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { groundY } from '../site.js';
import { build as rockMat } from './cliff-material.js';
import { covers } from './ground.js';
import { form, chunk } from './rock-form.js';
import { rockN, sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-north-face', name: { fa: 'رخ لایه‌لایهٔ کوه شمالی تنگ چوگان', en: 'Bedded face of the N mountain' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 770, d: 280, h: 190 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b097', 'f148', 'f308', 'f138'], budget: { tris: 260000 },
};
const B = [650, 1420, -690, -410], ST = 1.25;
const low = (x) => mix(19, 6, sm(1150, 1175, x));   // where the sheet begins behind the foot: E of the last clefts the wall is low and turns away
export function* steps(ctx = {}) {
  const nx = Math.round((B[1] - B[0]) / ST) + 1, nz = Math.round((B[3] - B[2]) / ST) + 1, n = nx * nz, H = new Float32Array(n).fill(NaN), D = new Float32Array(n); let t = performance.now();
  const slice = function* () { if (performance.now() - t > 7) { yield; t = performance.now(); } };
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = B[0] + i * ST, z = B[2] + j * ST, d = rockN(x, z).d; D[j * nx + i] = d; if (d > low(x) - 8) H[j * nx + i] = groundY(x, z); } yield* slice(); }
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), aS = new Float32Array(n), aB = new Float32Array(n), aO = new Float32Array(n).fill(1), aK = new Float32Array(n);
  const at = (i, j, y) => { const h = H[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))]; return h === h ? h : y; };
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = B[0] + i * ST, z = B[2] + j * ST, y = H[k]; if (y !== y) { pos.set([x, 8, z], k * 3); continue; } const R = 6, gx = (at(i - R, j, y) - at(i + R, j, y)) / (2 * R * ST), gz = (at(i, j - R, y) - at(i, j + R, y)) / (2 * R * ST), l = Math.hypot(gx, gz) || 1, slope = Math.min(1, l / 1.1);
    // steep: the beds stand out of the face; where it leans back over the brow they only step
    const F = form(x, y, z), d = D[k], dm = low(x), hide = 2.4 * sm(dm + 5, dm, d), e = sm(dm - 7, dm - 1, d) * (covers(x, z, 9) ? 1 : covers(x, z, 3) ? 0.4 : 0), out = Math.min(3.6, e * (F.o * slope + chunk(x, y, z, 6.5) * 1.7)) - hide;
    pos[k * 3] = x + gx / l * out; pos[k * 3 + 1] = y + (F.o * 0.45 * (1 - slope) + out * 0.12) * e - (covers(x, z, 2) ? 0 : 1); pos[k * 3 + 2] = z + gz / l * out;
    { const q = sm(3, 70, Math.min(z - B[2], B[1] - x)); col.set([mix(0.66, 1, q), mix(0.6, 1, q), mix(0.62, 1, q)], k * 3); }   // towards the sheet's edge it takes on the far land's tone
    aS[k] = x + z * 0.6; aB[k] = F.b; aO[k] = mix(1, F.a, 0.35 + 0.65 * slope);
  } yield* slice(); }
  const I = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; if (Math.min(D[a], D[a + 1], D[a + nx], D[a + nx + 1]) < low(B[0] + i * ST) || !covers(B[0] + (i + 0.5) * ST, B[2] + (j + 0.5) * ST)) continue; I.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new BufferGeometry(); for (const [k, v, m] of [['position', pos, 3], ['color', col, 3], ['aS', aS, 1], ['aB', aB, 1], ['aK', aK, 1], ['aO', aO, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
  const G = new Group(), m = new Mesh(g, ctx.rock || rockMat()); G.name = 'gorge-north-face'; m.castShadow = m.receiveShadow = true; m.name = 'gorge-north-face'; G.add(m); return G;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
