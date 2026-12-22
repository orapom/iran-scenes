// The two corner rooms behind the chamfers, on both floors: wide open toward the garden behind a lattice balustrade,
// narrowing to a niche; below a carpeted seat (c34, c36), above a small vaulted loggia (w01). Beside each, behind the
// narrow opening toward the front, the steep brick stair to the upper corridors (c34 shows its steps). Plan: NOTES.md.
import { Group } from 'three';
import { PL, F2, ZF, CD, FW, CZ } from '../layout.js';
import { rect, box, finish, flat, WORLD, merge, at, archPts, persianArch } from '../geom.js';
import { kit, bag, plan, room, uOn, passage, rib, doorWall } from './kit.js';
import { LANDING } from './corridors.js';

export const meta = {
  id: 'dowlatabad-garden/corner-rooms', name: { fa: 'اتاق‌های کنج و پلکان‌ها', en: 'Corner rooms and stairs' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 19, d: 6, h: 7.4 }, sources: ['refs c34, c36, w01', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 5000 },
};
export const STAIR = { x0: 5.8, x1: 6.95, b0: 10.85, b1: 8.0, n: 13 };
export function build(ctx) {
  const K = kit(ctx), G = new Group(), B = bag(K), Up = bag(K), Sh = bag(K), Lo = bag(K), St = bag(K), s2 = Math.SQRT1_2;
  for (const s of [-1, 1]) {
    const f = { cx: s * (FW / 2 + CD / 2), cz: ZF - CD / 2, nx: s * s2, nz: s2 }, P = (L) => L.map(([u, w]) => at(f, u, w));
    // below: the room, a niche at its narrow end
    room(B, P([[-1.7, -0.55], [-1.7, -1.5], [-0.95, -2.6], [0.95, -2.6], [1.7, -1.5], [1.7, -0.55]]), PL, 3.72, { k: 0.46, holes: { 5: false } });
    const n = at(f, 0, -2.6), nf = { cx: n[0], cz: n[1], nx: f.nx, nz: f.nz }; B.add('line', finish(merge([archPts(-0.45, 0.45, 1.3, 2.4, 8, 0.12)].map((p) => { const g = p; return box(g[0][0], g[g.length - 1][0], 1.26, 1.3, 0, 0.03); })), nf, 0.6));
    // above: the loggia with its vault
    const up = P([[-1.7, -0.55], [-1.7, -1.5], [-1.27, -2.4], [1.27, -2.4], [1.7, -1.5], [1.7, -0.55]]); room(Up, up, F2, 7.85, { k: 0.5, holes: { 5: false } });
    for (const w of [-0.75, -2.2]) { const c = at(f, 0, w), hw = w < -1 ? 1.3 : 1.7; rib(Up, { cx: c[0], cz: c[1], nx: f.nx, nz: f.nz }, 2 * hw, persianArch(-hw + 0.12, hw - 0.12, F2, 5.9, 1.4, 10, 0.1), 7.85, 0.3, 0.5); }
    // the stair in its shaft
    const { x0, x1, b0, b1, n: N } = STAIR, shaft = plan(s, [[x0, 6.95], [x0, 11.75], [6.47, 11.45], [7.15, 10.77], [x1, 10.6], [x1, 6.95]]), fr = room(bag(K), shaft, PL, 7.9).fr, m = (LANDING[0] + LANDING[1]) / 2, hw = (LANDING[1] - LANDING[0]) / 2, u = uOn(fr[0], [s * x0, CZ + m]);
    room(Lo, shaft, PL, F2, { k: 0.34, floor: null, ceil: null, holes: { 2: [rect(-0.475, 0.475, PL, 3.0)] } }); room(Sh, shaft, F2, 7.9, { k: 0.34, floor: null, holes: { 0: false } }); doorWall(Sh, fr[0], F2, 7.9, u - hw, u + hw, F2 + 2.1, 0.34);
    passage(Sh, [s * x0, CZ + LANDING[0]], [s * x0, CZ + LANDING[1]], [s * 5.54, CZ + LANDING[1]], [s * 5.54, CZ + LANDING[0]], F2, F2 + 2.1);
    const st = (a, b, ya, yb) => St.add('brick', finish(box(Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), ya, yb, CZ + a, CZ + b), WORLD, 0.42)), run = (b0 - b1) / N, rise = (F2 - PL) / N;
    for (let i = 0; i < N; i++) st(b0 - (i + 1) * run, b0 - i * run + 0.02, PL, PL + (i + 1) * rise);
    St.add('brick', finish(flat(plan(s, [[x0, 6.95], [x0, b1 + 0.02], [x1, b1 + 0.02], [x1, 6.95]]), F2), WORLD, 0.42), finish(flat(plan(s, [[x0, b0], [x0, 11.75], [6.47, 11.45], [7.15, 10.77], [x1, 10.6]]), PL), WORLD, 0.4), finish(flat(plan(s, [[5.5, LANDING[0]], [x0, LANDING[0]], [x0, LANDING[1]], [5.5, LANDING[1]]]), F2 + 0.002), WORLD, 0.42));
  }
  const lo = B.mesh(), hi = Up.mesh(), sh = Sh.mesh(), well = Lo.mesh(); G.add(lo, hi, sh, well); Object.assign(G.userData, { low: lo, high: hi, shaft: sh, well, upper: hi.getObjectByName('brick') }); const t = St.mesh(); t.name = 'stairs'; G.add(t); G.userData.stairs = t.getObjectByName('brick'); G.userData.floor = lo.getObjectByName('brick');
  return G;
}
