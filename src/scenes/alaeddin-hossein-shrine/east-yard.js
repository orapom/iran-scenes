// The walled yard east of the halls and the long building under blue sheet beside the street (places by the satellite pictures; from the ground no
// photo). The yard is full of cut stone and lean-to roofs: the shrine's film shows its stone-carving workshop «behind the shrine» (ap-workshop), and no
// other yard here holds stone, so it is taken for that (a deduction, D). Faces of the long building: plain render, windows D.
import { BoxGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { field, sheetRoof, sides4, wall } from './yard-kit.js';
import { LONG, STRIP } from './precinct-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/east-yard', name: { fa: 'محوطهٔ سنگ‌ها و ساختمان بلند با بام آبی', en: 'The stone yard and the long building with a blue roof' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 26, d: 55, h: 5.4 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'reference photo ap-workshop (SOURCES.md)'],
  budget: { tris: 30000 },
};
export function build(ctx) {
  const { M } = shared(ctx), Q = STRIP, S = new Bag('east-yard'), F = new Bag('east-yard-floor'), r = rng(41), G = new Group(); G.name = 'east-yard';
  F.add(M.sand, field([[Q.x0, Q.z0], [Q.x1 + 1, Q.z0], [Q.x1 + 1.6, Q.z1], [Q.x0, Q.z1]], -0.01));
  // the wall to the court with its plank gate, the north wall and the white rooms at the yard's corner
  wall(S, M.plasterWall, [[Q.x0 + 0.15, Q.z0], [Q.x0 + 0.15, -62.8]], 0, Q.h, 0.3, M.render); wall(S, M.plasterWall, [[Q.x0 + 0.15, -59.4], [Q.x0 + 0.15, Q.z1]], 0, Q.h, 0.3, M.render); wall(S, M.plasterWall, [[Q.x0, Q.z1], [55.4, Q.z1]], 0, Q.h, 0.3, M.render); wall(S, M.plasterWall, [[Q.x0, Q.z0], [52, Q.z0]], 0, Q.h, 0.3, M.render);
  // two leaves of ribbed sheet on a welded frame, a brace across, hinges, a bolt
  for (const e of [0, 1]) { const L = [[M.hoarding, box(0.03, 1.63, 0.15, 2.17, -0.006, 0.006)]]; for (let i = 0; i < 13; i++) L.push([M.hoarding, box(0.1 + i * 0.12, 0.145 + i * 0.12, 0.17, 2.15, -0.018, 0.018)]); for (const [a, b, c, d] of [[0, 0.05, 0.12, 2.2], [1.61, 1.66, 0.12, 2.2], [0, 1.66, 0.12, 0.17], [0, 1.66, 2.15, 2.2], [0, 1.66, 1.1, 1.15]]) L.push([M.gateBlue, box(a, b, c, d, -0.028, 0.028)]);
    L.push([M.gateBlue, new BoxGeometry(1.84, 0.045, 0.03).rotateZ(0.52).translate(0.83, 0.635, -0.022)], [M.iron, box(1.4, 1.72, 1.2, 1.225, 0.028, 0.05)], [M.iron, box(1.5, 1.53, 1.17, 1.255, 0.028, 0.07)]); for (const y of [0.4, 1.9]) L.push([M.iron, box(-0.05, 0.03, y, y + 0.13, -0.035, 0.035)]);
    for (const [m, g] of L) S.add(m, e ? g.rotateY(Math.PI / 2 + 0.9).translate(Q.x0 + 0.1, 0, -59.45) : g.rotateY(-Math.PI / 2).translate(Q.x0 + 0.1, 0, -62.75)); }
  for (const z of [-62.9, -59.3]) S.add(M.render, box(Q.x0 - 0.1, Q.x0 + 0.42, 0, 2.75, z - 0.26, z + 0.26));
  { const A = [[52, -101.4], [57, -101.4], [57, -104.8], [52, -104.8]], C = [[57, -96], [63.4, -96], [63.4, -104.6], [57, -104.6]]; for (const P of [A, C]) { sides4(S, M.plasterWall, P, 0, 3.2, { gap: 2.8, w: 0.9, h: 1, y: 1.4 }, M); S.add(M.sheetPale, box(P[0][0] - 0.2, P[1][0] + 0.2, 3.2, 3.32, P[2][1] - 0.2, P[0][1] + 0.2)); } }
  // stacks of sawn slabs leaning on the wall and on each other, blocks, broken pieces
  const slab = (x, z, l, h, t, yaw, lean, m) => S.add(m, new BoxGeometry(l, h, t).translate(0, h / 2, 0).rotateX(lean).rotateY(yaw).translate(x, 0, z)), kinds = [M.white, M.render, M.gateStone, M.plinth];
  for (let i = 0; i < 15; i++) { const z = Q.z0 + 3 + i * 2.7; if (z > -66 && z < -56) continue; for (let k = 0; k < 5; k++) slab(Q.x0 + 0.75 + k * 0.1, z + (r() - 0.5) * 0.7, 0.35 + r() * 1.1, 1 + r() * 1.1, 0.06 + r() * 0.06, Math.PI / 2 + (r() - 0.5) * 0.06, -0.2 + k * 0.012, kinds[Math.floor(r() * 4)]); }
  for (const [x, z, n] of [[53.4, -91, 5], [53.6, -86.4, 6], [52.6, -74.6, 6], [54.8, -74, 4], [60, -74.6, 5], [52.4, -66, 5], [56.4, -61.6, 6], [53.4, -57, 5], [58.8, -57.4, 4]]) { const w = 1.3 + r() * 0.9, d = 0.7 + r() * 0.5, a = (r() - 0.5) * 0.3; let y = 0; for (let k = 0; k < n; k++) { const h = 0.12 + r() * 0.16; S.add(kinds[Math.floor(r() * 4)], new BoxGeometry(w * (0.86 + r() * 0.14), h, d * (0.86 + r() * 0.14)).rotateY(a + (r() - 0.5) * 0.08).translate(x, y + h / 2, z)); y += h + 0.03; } }
  for (let i = 0; i < 90; i++) { const x = Q.x0 + 2.4 + r() * 12, z = Q.z0 + 5 + r() * 40, s = 0.1 + r() * 0.26; S.add(kinds[i % 4], new BoxGeometry(s * 1.6, s * 0.6, s).rotateY(r() * 6).translate(x, s * 0.28, z)); }
  // lean-to roofs: one of rust-red sheet, one white and blue against the long building; under the first the carver's bench
  const lean = (m, x0, x1, z0, z1, y, r2) => { sheetRoof(S, m, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, r2, 0.2, true); for (const x of [x0, x1]) for (const z of [z0, z1]) S.add(M.iron, box(x - 0.04, x + 0.04, 0, y + (x === x1 ? r2 : 0), z - 0.04, z + 0.04)); };
  lean(M.sheetRed, 51.8, 57.4, -81.2, -76.6, 2.5, 0.5); lean(M.sheetPale, 58.8, 65.2, -64.8, -61, 2.5, 0.7); lean(M.sheetBlue, 58.8, 65.2, -61, -59.4, 2.4, 0.7);
  S.add(M.oak, box(52.8, 56, 0.78, 0.84, -79.6, -78.6)); for (const x of [52.9, 55.8]) for (const z of [-79.5, -78.7]) S.add(M.oak, box(x - 0.04, x + 0.04, 0, 0.78, z - 0.04, z + 0.04)); slab(54.2, -79.1, 1.5, 0.6, 0.07, 0, -1.5, M.white); S.add(M.doorGreen, box(51.9, 57.3, 0.7, 2.4, -81.1, -81.06)); for (let k = 0; k < 9; k++) slab(52.4 + k * 0.5, -80.7, 0.3 + r() * 0.2, 1.2 + r() * 0.8, 0.07, 0, -0.16, kinds[k % 4]);
  // the long building: two runs that follow the street, a low gable of blue sheet, a parapet of pale render on the street side
  { const L = LONG, runs = [[L[0], L[1], L[2], L[7]], [L[7], L[2], L[3], L[6]]], y = 4.1; for (const [a, b, c, d] of runs) { sides4(S, M.plasterWall, [d, c, b, a], 0, y, { gap: 3.6, w: 1.2, h: 0.8, y: 2.6 }, M); sheetRoof(S, M.sheetBlue, [a, b, c, d], y, 0.75, 0.4); } sides4(S, M.plasterWall, [L[6], L[3], L[4], L[5]], 0, 3.4, null, M); sheetRoof(S, M.sheetBlue, [L[6], L[3], L[4], L[5]], 3.4, 0.4, 0.3);
    wall(S, M.render, [[74.9, -95.4], [75.6, -72], [75.6, -48]], 0, 2.2, 0.3, M.strip); for (const z of [-88, -69, -55]) { const x = 65.12 + (z + 95) * 0.02; S.add(M.semDoor, box(x - 0.18, x - 0.1, 0.02, 2.2, z - 0.55, z + 0.55)); S.add(M.cream2, box(x - 0.2, x - 0.1, 2.2, 2.3, z - 0.65, z + 0.65)); } }
  const fl = F.group(false), so = S.group(); fl.name = 'yard-floor'; so.name = 'yard-solid'; G.add(fl, so); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
