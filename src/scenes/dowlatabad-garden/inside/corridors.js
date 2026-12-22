// The corridors that wrap the corner rooms, 2 m wide, on both floors: from the open bays of the front and sides to the
// short sides of the hall, with doors to the shahneshins below and windows down into them above. The upper ones have a
// broad pointed arch across them every couple of metres (w13). Plan: NOTES.md.
import { HC, HX, PL, F2, CZ } from '../layout.js';
import { archPts, persianArch, rect } from '../geom.js';
import { Group } from 'three';
import { kit, bag, plan, room, uOn, rib, doorWall } from './kit.js';
import { DOOR_R, WIN_R, WIN_Y } from './shahneshin.js';

export const meta = {
  id: 'dowlatabad-garden/corridors', name: { fa: 'راهروهای دو طبقه', en: 'The corridors on two floors' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 24.2, d: 17.4, h: 7.4 }, sources: ['ref w13', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 9000 },
};
const EX = HX - 0.55, EB = HC - 0.55;
export const FRONT = [[3.54, EB], [3.54, 4.36], [4.36, 3.54], [EX, 3.54], [EX, 5.54], [5.54, 5.54], [5.54, EB]];
export const REAR = [[EX, -3.54], [4.36, -3.54], [3.54, -4.36], [3.54, -5.54], [EX, -5.54]];
export const LANDING = [6.98, 8.1];   // the stair's door on the upper floor (b)
export function build(ctx) {
  const K = kit(ctx), G = new Group();
  for (const up of [0, 1]) {
    const B = bag(K), y0 = up ? F2 : PL, y1 = up ? 7.9 : 3.72, k = up ? 0.5 : 0.36;
    for (const s of [-1, 1]) {
      const w = (a, b) => [s * a, CZ + b], low = (f, p, hw, y) => { const u = uOn(f, p); return rect(u - hw, u + hw, y0, y); }, win = (f, p) => { const u = uOn(f, p); return archPts(u - 0.6, u + 0.6, WIN_Y, 5.35, 8, 0.12); };
      const inner = (f, at) => (up ? WIN_R.map((r) => win(f, at(r))) : [low(f, at(DOOR_R), 0.55, 2.75)]);
      const diag = up ? [archPts(-0.55, 0.55, 4.4, 5.05, 8, 0.14)] : [rect(-0.5, 0.5, PL, 2.85)];
      // two passes: the frames first, then the walls with their openings in those frames
      const F = room(bag(K), plan(s, FRONT), y0, y1).fr, Q = room(bag(K), plan(s, REAR), y0, y1).fr;
      room(B, plan(s, FRONT), y0, y1, { k, holes: { 0: inner(F[0], (r) => w(3.54, r)), 1: diag, 2: inner(F[2], (r) => w(r, 3.54)), 3: false, 6: false, 5: up ? false : [] } });
      room(B, plan(s, REAR), y0, y1, { k, holes: { 0: inner(Q[0], (r) => w(r, -3.54)), 1: diag, 4: false } });
      if (up) {
        const u = uOn(F[5], w(5.54, (LANDING[0] + LANDING[1]) / 2)), hw = (LANDING[1] - LANDING[0]) / 2; doorWall(B, F[5], y0, y1, u - hw, u + hw, F2 + 2.1, k);
        const arch = persianArch(-0.88, 0.88, F2, 5.9, 1.2, 10), X = (a, b, nx, nz) => ({ cx: s * a, cz: CZ + b, nx, nz });
        for (const b of [6.2, 8.4, 10.4]) rib(B, X(4.54, b, 0, 1), 2, arch, y1, 0.42);
        for (const b of [4.54, -4.54]) for (const a of [6.2, 8.4, 10.4]) rib(B, X(a, b, 1, 0), 2, arch, y1, 0.42);
      }
    }
    const M = B.mesh(); M.name = up ? 'upper' : 'ground'; G.add(M);
  }
  G.userData.floors = [0, 1].map((i) => G.children[i].getObjectByName('brick'));
  return G;
}
