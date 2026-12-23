// The interiors put together: which are drawn from where you stand, the closed doors seen from afar, and the plain
// boxes and posts that explore mode reads for walls, screens and columns (never drawn).
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { surfaceIn } from './surface-in.js';
import { K } from './surface.js';
import { box, merge } from './kit.js';
import { COLUMNS, GATES, HALL, OTT, UPPER, EAST, MOVE, leaning } from './plan.js';
import { HALLS, SGATES } from './plan-halls.js';
import { whole } from '../medina/slices.js';
import { halls } from './halls.js';
import { oldHall } from './old-hall.js';
import { qiblaWall } from './qibla-wall.js';
import { mihrab } from './mihrab.js';
import { minbar } from './minbar.js';
import { chamber, CH } from './chamber.js';
import { platform, PLATFORMS } from './muezzin-platform.js';

export const meta = {
  id: 'prophets-mosque/inside', name: { fa: 'همهٔ درون مسجد', en: 'The whole interior' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 291, h: 16 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 1200000 },
};
export const at0 = (x, z) => [x + MOVE[0], z + MOVE[1]], RAWDAH_MIHRAB = at0(14.5, -33.3), SULEYMANI = at0(-3.6, -34.2), MINBAR = at0(6.6, -35.9);

// `late` (medina/slices.js): the rooms are made after the first picture, as nothing of them shows from outside; the doors, and what
// explore mode reads, are there from the start
export function inside(U, late = null) {
  const root = new Group(), hall = new Group(), old = new Group(); let H = null; old.visible = false;
  const rooms = function* () {
    hall.add(H = halls(U)); yield; const put = (o) => { old.add(o); o.traverse((c) => { c.userData.noReflect = true; }); };
    put(oldHall(U)); yield; put(qiblaWall(U)); put(chamber(U)); yield;
    put(new Mesh(merge([mihrab(...RAWDAH_MIHRAB), mihrab(...SULEYMANI), minbar(...MINBAR), ...PLATFORMS.map((p) => platform(...p))]), surfaceIn(U)));
  };
  old.userData.noReflect = true; if (late) late.push([rooms]); else whole(rooms());
  // from afar the openings are closed by dark doors
  const D = [];
  for (const g of SGATES) D.push(box(3, 5.5, 0.1, g.at[0] - g.n[0] * (g.big ? 2.6 : 0.8), 2.75, g.at[1] - g.n[1] * (g.big ? 2.6 : 0.8), K.SHADE, Math.atan2(g.n[0], g.n[1])));
  const doors = new Mesh(merge(D), U.mat), D2 = GATES.map((g) => box(0.1, g.h, g.w, g.side === 'w' ? OTT.w + 0.5 : EAST(g.z) - 0.5, g.h / 2, g.z, K.WOOD)), doors2 = new Mesh(merge(D2), U.mat);
  root.add(hall, old, doors, doors2);
  // walls for walking: boxes [w, d, x, z]
  const B = [], hidden = new MeshBasicMaterial({ visible: false }), add = (x0, x1, z0, z1, h = 1.5) => B.push(box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0));
  const { x0, x1, z0, z1 } = HALL; add(x0, x1, z0 + 0.3, z0 - 0.3);
  for (const [s, a, b] of [['w', x0 - 1, x0], ['e', x1, x1 + 1.1]]) { let z = z0; for (const g of GATES.filter((q) => q.side === s)) { add(a, b, z, g.z + g.w / 2); z = g.z - g.w / 2; } if (z > z1) add(a, b, z, z1); }
  for (const g of GATES.filter((q) => q.side === 'w')) for (const s of [-1, 1]) add(OTT.w + 0.9, x0 - 1, g.z + s * (g.w / 2 + 0.05), g.z + s * (g.w / 2 + 0.4));
  add(CH.x0 - 0.35, CH.x1 + 0.35, CH.z0 + 0.35, CH.z2 - 0.35);
  for (const [x, z] of [RAWDAH_MIHRAB, SULEYMANI]) add(x - 1.7, x + 1.7, z + 0.8, z - 0.8); add(MINBAR[0] - 0.7, MINBAR[0] + 0.7, MINBAR[1] + 2.3, MINBAR[1] - 2.2);
  const walls = new Mesh(leaning(merge(B)), hidden); root.add(walls);
  const posts = [...HALLS.C.map(([x, z]) => [x, z, 0.85]), ...COLUMNS.map((c) => [...c.p, 0.5]), ...PLATFORMS.flatMap(([x, z]) => [-1.6, 0, 1.6].flatMap((a) => [-1.6, 0, 1.6].map((b) => [x + a, z + b, 0.2])))];
  root.userData = { walls, posts, floors: [], update(cam) {
    if (H) H.userData.update(cam); const on = !!H && H.visible; doors.visible = !on;
    const p = cam.position; old.visible = p.y < 15 && p.x > x0 - 40 && p.x < x1 + 34 && p.z < -10 && p.z > -130 && !(p.z > OTT.zS - 5 && p.x > x0 - 8 && p.x < x1 + 2); doors2.visible = !old.visible;
    return on || old.visible;
  } };
  return root;
}
// alone: the old hall's furnishings and hall together
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), r = inside(U); r.children[1].visible = true; return partRoot(U, r); }
