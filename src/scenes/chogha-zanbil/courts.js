// The courts round the ziggurat and what stood in them: the brick pavement, the round altars on the gates' axes, before the
// south-east gate two rows of seven low platforms with the jar between them, the king's and queen's low daises, the offering
// tables, the four water jars of the south-west court (NOTES.md#courts); and the reservoir at the city's west wall.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { HOLLOW, SITES, inside } from './plan.js';
import { FLAT } from './footing.js';
import { LEAN } from './ziggurat-measures.js';
import { jar, JAR } from './vessels.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/courts', name: { fa: 'حیاط‌ها، سکوها و محراب‌ها', en: 'Courts, platforms and altars' }, kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 192, d: 170, h: 2 }, sources: ['NOTES.md#courts'], budget: { tris: 30000 },
};
import { altar } from './altar.js';
import { makeRemains } from './remains.js';
import { courtBank } from './court-bank.js';
export const ALTARS = [[0.9, 61.8], [-65.4, 3.4], [-1.6, -64]];   // south-west and north-west as drawn on the excavation plan, before the stairs (photos f73, w32); the north-east one is not drawn: set likewise on its gate's axis
export function makeCourts(c) {
  const { feet, L, brick, era } = c, now = era === 'today', m = new Mason(feet, 40), G = new Group(); G.name = 'courts';
  // the pavement, in 4 m squares, those on the edge running in under the walls; a gentle unevenness is in the material
  m.quiet = true; for (let x = -104; x < 88; x += 4) for (let z = -88; z < 88; z += 4) { if (Math.abs(x + 2) < 49 && Math.abs(z + 2) < 49) continue; if ([[0, 0], [4, 0], [0, 4], [4, 4], [2, 2]].some(([a, b]) => inside(HOLLOW, x + a, z + b))) m.box(x, x + 4, -0.3, 0, z, z + 4, { faces: 't', mat: M.pave }); } m.quiet = false;
  m.mat = M.brick;
  ALTARS.forEach(([x, z], i) => altar(m, x, z, now, now && i === 2));
  m.at(0, -LEAN * 62 - (now ? 1 : 0));   // (on the axis of its gate, which the leaning of the ziggurat moves)
  // the south-east court: fourteen platforms 25 cm high, seven a side of the way from the gate; the jar; two daises
  for (let i = 0; i < 7; i++) for (const g of [-1, 1]) m.box(63.2 + i * 1.95, 64.5 + i * 1.95, 0, 0.25, g * 3.6 - 0.65, g * 3.6 + 0.65, { mat: M.brick });
  m.turned(69.7, 0, [[0.75, 0], [0.75, 0.12], [0.55, 0.12], [0, 0.1]], { hard: true }); jar(m, 69.7, 0, now ? 0.62 : 0.9, now);
  for (const z of [10.5, 16]) { m.box(56.5, 60.5, 0, 0.3, z - 1.7, z + 1.7, {}); m.box(57, 59.4, 0.3, 0.55, z - 1.2, z + 1.2, { mat: M.brick }); }
  for (const z of [-12, -15.5, -19]) m.box(55.5, 57.1, 0, now ? 0.6 : 0.95, z - 0.8, z + 0.8, { mat: now ? M.brick : M.plaque, top: M.brick });
  m.back();
  // the straight wall that cuts the court slantwise between the gate and the ring wall, with what stands off its two ends: drawn on the excavation plan
  // (NOTES.md#courts); a low one, so that the gate was seen over it, but whoever came in by the Royal Gate walked round its end (height inferred)
  for (const [x0, z0, x1, z1, t, h] of [[56.7, -29, 66.9, 27, 1.9, 1.15], [53.7, -43.2, 55.2, -40.6, 1.2, 1.15], [55.9, -36.5, 56.8, -36.5, 0.9, 1.6], [56, -32.1, 56.9, -32.1, 0.9, 1.6], [60.4, 28.3, 60.4, 32.6, 2.8, 1.15]]) {
    const l = Math.hypot(x1 - x0, z1 - z0) / 2; m.at((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI);
    if (now) m.rag(-l, l, -0.2, h * 0.45, -t / 2, t / 2, { piece: 2.4, amp: 0.16 }); else { m.box(-l, l, -0.2, h, -t / 2, t / 2, { mat: M.plaster, foot: 0 }); m.box(-l - 0.06, l + 0.06, h, h + 0.1, -t / 2 - 0.06, t / 2 + 0.06, { mat: M.brick, foot: 0 }); }
    m.back();
  }
  jar(m, 79.5, 29.5, now ? 0.7 : 1, now);
  m.turned(70.5, 8.5, [[0.85, 0], [0.85, 0.35], [0.55, 0.35], [0.55, 0.02], [0, 0.02]], {});   // the well's kerb
  // the north-west court: tables of glazed brick; the south-west: four water jars
  m.at(0, LEAN * 60); for (const z of [-3.4, 0, 3.4]) m.box(-60.6, -59.2, 0, now ? 0.55 : 0.9, z - 0.8, z + 0.8, { mat: now ? M.brick : M.plaque, top: now ? M.brick : M.gypsum }); m.back();
  // a thick block, a small square by the jar stand and a thin line to the ring wall, as on the excavation plan (NOTES.md#courts); use unknown, heights inferred
  { const h = now ? 0.62 : 1.15, o = { mat: now ? M.brick : M.plaster, foot: 0 }; if (now) { m.rag(-22.6, -18.4, -0.2, h, 55.1, 62.2, { along: 'z', piece: 1.2, amp: 0.22, fray: true }); m.rag(-10.4, -9.9, -0.2, 0.22, 62.8, 71.2, { along: 'z', piece: 1.6, amp: 0.08 }); } else { m.box(-22.6, -18.4, -0.2, h, 55.1, 62.2, o); m.box(-22.7, -18.3, h, h + 0.1, 55, 62.3, { mat: M.brick, foot: 0 }); m.box(-10.4, -9.9, -0.2, 0.3, 62.8, 71.2, { mat: M.brick }); }
    m.box(-12.6, -10.4, -0.2, now ? 0.35 : 0.6, 60.4, 62.6, { mat: M.brick }); m.box(-14.2, -8.4, -0.2, now ? 0.24 : 0.4, 56.6, 58.2, { mat: M.brick }); }
  for (const x of [-22, -19.4, 24, 26.6]) { m.dy -= 0.05; jar(m, x, 67.4, now ? 0.66 : 1, now); m.dy += 0.05; }
  if (now) { m.rag(26, 34, 0, 0.35, 58, 60, { amp: 0.3 }); }
  makeRemains(m, L, now); if (now) courtBank(m, L);
  G.add(m.mesh(brick, 'courts'));
  // the reservoir in the west wall: a long basin outside, a small one inside, and the nine slots by which water rose between them
  const r = new Mason(feet, 41), [rx, rz] = SITES.reservoir.at, y = L.level(rx, rz); r.dy = y; r.at(rx, rz, 0); r.mat = M.brick;
  r.box(-12, -11, -0.6, 0.9, -7, 7); r.box(-1, 0.6, -0.6, 1.5, -7, -4.2); r.box(-1, 0.6, -0.6, 1.5, 4.2, 7); r.box(-12, 0, -0.6, 0.9, -7, -6); r.box(-12, 0, -0.6, 0.9, 6, 7); r.box(-11, -1, -0.8, 0.02, -6, 6, { faces: 't', mat: M.bitumen });
  for (let i = 0; i <= 9; i++) { const a = -4.2 + i * 0.935 - (i ? 0.14 : 0), b = Math.min(4.2, -4.2 + (i + 1) * 0.935 - 0.29); if (b > a) r.box(-1, 0.6, -0.6, 0.8, a, b, {}); } r.box(-1, 0.6, 0.8, 1.5, -4.2, 4.2, {});
  r.box(0.6, 1.9, -0.6, 0.02, -4.2, 4.2, { faces: 't', mat: M.bitumen }); r.box(1.9, 2.5, -0.6, 0.6, -4.8, 4.8); r.box(0.6, 2.5, -0.6, 0.6, -4.8, -4.2); r.box(0.6, 2.5, -0.6, 0.6, 4.2, 4.8);
  if (!now) { r.quiet = true; r.box(-11, -1, 0, 0.55, -6, 6, { faces: 't', mat: M.green }); r.box(0.6, 1.9, 0, 0.45, -4.2, 4.2, { faces: 't', mat: M.green }); }
  G.add(r.mesh(brick, 'reservoir')); return G;
}
export { JAR, FLAT };
export function build() { return makeCourts(solo('complete')); }
