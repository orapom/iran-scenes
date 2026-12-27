// The low yellow-brick building against the clock tower's west side, which shuts the court off toward Hosseini street (c2017-3 near; nd20 whole; bl07 its corner; mh-01, mh-16 its
// court side). To the square: bare brick under a course of concrete blocks, a round vent between two orange iron double doors with louvres and a warning plate (a transformer
// room by its look), a stone foot. To the court: plain brick up to the seminary's wall, before it a lean-to of brown sheet over a dark green board (its writing is not legible: left plain).
// West side and roof: on no photo from near (D). Measured on nd20 by the tower beside it, 50 px a metre.
import { CylinderGeometry } from 'three';
import { Bag, box, quads } from './kit.js';
import { CLOCK, WEST } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/west-annex', name: { fa: 'ساختمان آجری کنار برج ساعت', en: 'The brick building beside the clock tower' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 14, d: 7.65, h: 6.6 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-clock-towers-base', 'reference photos c2017-3, nd20, bl07, mh-01, mh-16'], budget: { tris: 1500 },
};
export const ANNEX = { x0: -44.3, x1: CLOCK.x0, z0: WEST.z1, z1: CLOCK.z1, court: [WEST.x1, CLOCK.z0], brick: 6.12, h: 6.42 };   // court: the corner it leaves to the court
const DOORS = [-32.2, -36.1], D = { w: 2.2, y0: 1.95, y1: 4.95 };
export function westAnnex(B, M) {
  const Q = ANNEX, [cx, cz] = Q.court, e = 0.012, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const wall = (m, x0, x1, z0, z1, y0, y1) => B.add(m, box(x0, x1, y0, y1, z0, z1));
  for (const [m, y0, y1, o] of [[M.paleBrick, 0, Q.brick, 0], [M.concretePale, Q.brick, Q.h, 0.01]]) { wall(m, Q.x0 - o, cx, Q.z0, Q.z1 + o, y0, y1); wall(m, cx, Q.x1, cz - o, Q.z1 + o, y0, y1); }
  for (let x = Q.x0 + 0.55; x < Q.x1; x += 0.62) wall(M.concrete, x - 0.008, x + 0.008, Q.z1 + 0.008, Q.z1 + 0.014, Q.brick, Q.h);   // the blocks' joints
  wall(M.roof, Q.x0 + 0.2, Q.x1 - 0.2, cz + 0.2, Q.z1 - 0.2, Q.h, Q.h + 0.03); wall(M.rubble, Q.x0 - 0.05, Q.x1, Q.z1, Q.z1 + 0.07, 0, 1.15); wall(M.concretePale, Q.x0 - 0.05, Q.x1, Q.z1, Q.z1 + 0.1, 1.15, 1.22);
  // the iron doors: frame, two leaves, a grille of louvres at head and foot of each; a small vent in the wall below
  const z = Q.z1; for (const x of DOORS) { const w = D.w / 2; wall(M.annexDoor, x - w, x + w, z - 0.05, z + e, D.y0, D.y1); for (const [a, b, y0, y1] of [[-w, w, D.y1 - 0.07, D.y1], [-w, w, D.y0, D.y0 + 0.07], [-w, -w + 0.06, D.y0, D.y1], [w - 0.06, w, D.y0, D.y1], [-0.035, -0.005, D.y0, D.y1], [0.005, 0.035, D.y0, D.y1]]) wall(M.annexDoor, x + a, x + b, z, z + 0.05, y0, y1);
    for (const s of [-1, 1]) for (const [y0, n] of [[D.y1 - 0.62, 9], [D.y0 + 0.14, 9]]) { const a = x + s * w / 2; wall(M.shade, a - 0.44, a + 0.44, z, z + 0.02, y0, y0 + n * 0.052); for (let i = 0; i < n; i++) wall(M.louvreGrey, a - 0.44, a + 0.44, z + 0.018, z + 0.034, y0 + i * 0.052 + 0.012, y0 + i * 0.052 + 0.036); }
    wall(M.annexPlate, x - 0.62, x - 0.36, z, z + 0.026, 2.78, 3.0); wall(M.dark, x + 0.02, x + 0.07, z, z + 0.075, 3.45, 3.56); wall(M.shade, x - 0.7, x - 0.2, z, z + 0.01, 1.42, 1.82); for (let i = 0; i < 6; i++) wall(M.louvre, x - 0.7, x - 0.2, z, z + 0.022, 1.44 + i * 0.065, 1.465 + i * 0.065);
    for (let i = 0; i < 31; i++) wall(M.mold, x - w - 0.13 + i * 0.08, x - w - 0.065 + i * 0.08, z, z + 0.008, D.y1, D.y1 + 0.24); }   // the soldier course over each
  { const x = (DOORS[0] + DOORS[1]) / 2; B.add(M.dark, new CylinderGeometry(0.27, 0.27, 0.06, 20).rotateX(Math.PI / 2).translate(x, 4.62, z + 0.02)); B.add(M.shade, new CylinderGeometry(0.21, 0.21, 0.02, 20).rotateX(Math.PI / 2).translate(x, 4.62, z + 0.055)); }
  // the court's side: the lean-to in the corner, on thin posts; the board under it
  const L0 = 23.95, L1 = cz - 0.12, out = 1.55, X = cx + 0.02; B.add(M.leanTo, quads([[[X, 3.92, L1], [X + out, 3.18, L1], [X + out, 3.18, L0], [X, 3.92, L0], [0.43, 0.9, 0], uv], [[X, 3.88, L0], [X + out, 3.14, L0], [X + out, 3.14, L1], [X, 3.88, L1], [-0.43, -0.9, 0], uv]])); B.add(M.leanTo, box(X + out - 0.03, X + out + 0.02, 3.06, 3.2, L0, L1)); for (const q of [L0, L1]) B.add(M.leanTo, quads([[[X, 3.2, q], [X + out, 3.12, q], [X + out, 3.18, q], [X, 3.92, q], [0, 0, q === L0 ? -1 : 1], uv]]));
  for (const q of [L0 + 0.05, L1 - 0.05]) B.add(M.dark, box(X + out - 0.06, X + out - 0.01, 0, 3.1, q - 0.025, q + 0.025)); B.add(M.annexBoard, box(cx, cx + 0.09, 0.95, 2.95, L0 + 0.25, L1 - 0.2)); B.add(M.white, box(cx, cx + 0.1, 0.95, 2.95, L0 + 0.05, L0 + 0.25));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('west-annex'); westAnnex(B, M); return B.group(); }
