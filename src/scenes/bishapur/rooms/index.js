// The ruins round the two columns, today: the rooms, lanes and bath of the measured plan (plan.js), put together. (They are of the early Islamic
// centuries, built some 2-3 m up in the rubble of the Sasanian town and dug away to the paving of the columns: in the complete state, 270, none of them stands.)
import { Group } from 'three';
import { WALLS, NORTH, DIG_N, xz, K } from './plan.js';
import { heap } from '../dig.js';
import { Mass } from './walls.js';
import { cached, finish, plain } from './assemble.js';
import { rubbleMat } from './rubble-tex.js';
import { vault } from './vault.js';
import { bath } from './bath.js';
import { ovens } from './oven.js';
import { turf } from './turf.js';
import { steps } from './steps.js';

export const meta = { id: 'bishapur/rooms', name: { fa: 'اتاق‌های دورهٔ اسلامی پیرامون ستون‌های یادبود', en: 'Rooms of the Islamic period round the votive columns' }, kind: 'building', place: 'bishapur', made: 'code', size: { w: 52, d: 48, h: 3.7 }, sources: ['NOTES.md#round-the-columns', 'p2-plan9', 'b010', 'b023', 'b041', 'f339'], budget: { tris: 1400000 } };
export function* rooms(stone, rnd) {
  const G = new Group(), t0 = performance.now(); G.name = 'rooms'; const mat = rubbleMat(); yield; const B = new Mass(rnd, cached()); let t = performance.now();
  for (const [x1, y1, x2, y2, w, top, br, on] of WALLS) { B.wall(...xz(x1, y1), ...xz(x2, y2), w / K, top, br, on); if (performance.now() - t > 7) { yield; t = performance.now(); } }
  vault(B); G.add(bath(B, stone)); yield;
  // the rows N of the plan (satellite picture): long wall in front, cross walls, back
  for (const R of NORTH) { const d = (b) => [Math.sin(b * Math.PI / 180), -Math.cos(b * Math.PI / 180)], s = d(R.side), b = d(R.back), at = (m, n) => [R.at[0] + s[0] * m + b[0] * n, R.at[1] + s[1] * m + b[1] * n], L = R.pitch.reduce((a, v) => a + v, 0), f = { step: 0.2 }; B.wall(...at(-0.4, 0), ...at(L + 0.4, 0), 0.75, 2.6, 0.5, 3, f); B.wall(...at(-0.4, R.len), ...at(L + 0.4, R.len), 0.75, 3.1, 0.35, 3, f); let q = 0; for (const p of [0, ...R.pitch]) { q += p; B.wall(...at(q, 0), ...at(q, R.len), 0.7, 2.6, 0.5, 3, f); yield; } }
  for (const [a, b, c, d, w, h] of DIG_N.lines) B.wall(a, b, c, d, w, B.g((a + c) / 2, (b + d) / 2) + h, 0.6, 0, { step: 0.25 });
  // the spoil heap's rough stone face (b070, f339, b079)
  for (let k = 0; k < 5200; k++) { const px = 60 + rnd() * 860, py = 40 + rnd() * 235, [x, z] = xz(px, py), h = heap(x, z); if (h < 0.25 + rnd() * 0.3) continue; const s = 0.08 + Math.pow(rnd(), 2.6) * 0.3; if (Math.hypot(x + 19.85, z + 2.44) < 2.2) continue; B.stone(x, B.g(x, z) + s * 0.02, z, s, 0.6, 0.85); if (k % 9 === 0) B.tuft(x + 0.2, B.g(x, z) - 0.02, z, 0.7 + rnd(), rnd() < 0.5); }
  // grass on the rooms' floors, thick along the walls and where no one walks (b023, b082)
  yield; finish(B, G, stone, mat); G.add(ovens(stone), steps(stone)); yield; G.add(turf(rnd, B.g, stone)); yield;
  G.userData = { mat, counts: { ms: Math.round(performance.now() - t0), tris: B.I.length / 3, stones: B.stones.length, tufts: B.tufts.length } }; return G;
}
// one part alone, for the part viewer
export function build(ctx) { const g = rooms(ctx.stone || plain(), ctx.rng ? ctx.rng(2664) : Math.random); let r; do r = g.next(); while (!r.done); return r.value; }
