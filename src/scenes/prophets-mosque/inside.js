// The interiors put together: which are drawn from where you stand, the closed doors seen from afar, and the plain
// boxes and posts that explore mode reads for walls, screens and columns (never drawn).
import { Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { K } from './surface.js';
import { box, merge } from './kit.js';
import { GATES, HALL, OTT, EAST, leaning } from './plan.js';
import { HALLS, SGATES } from './plan-halls.js';
import { whole } from '../medina/slices.js';
import { halls } from './halls.js';
import { oldHallSteps } from './old-hall.js';
import { oldSurface, pierced } from './old/surface.js';
import { POSTS, WEST, EASTPIERS, BOOKSTANDS, RGATES, RAILS, at0, RAWDAH_MIHRAB, SULEYMANI, MINBAR, ZQ } from './old/layout.js';
import { gate, rail } from './old/rawdah-gate.js';
import { at } from './kit.js';
import { qiblaWall } from './qibla-wall.js';
import { mihrab } from './mihrab.js';
import { minbar } from './minbar.js';
import { chamber, CH } from './chamber.js';
import { platform, PLATFORMS } from './muezzin-platform.js';

export const meta = {
  id: 'prophets-mosque/inside', name: { fa: 'همهٔ درون مسجد', en: 'The whole interior' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 291, h: 16 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 1200000 },
};
export { at0, RAWDAH_MIHRAB, SULEYMANI, MINBAR };

// `late` (medina/slices.js): the rooms are made after the first picture, as nothing of them shows from outside; the doors, and what
// explore mode reads, are there from the start
export function inside(U, late = null, still = false) {
  const eye = new Vector3(), root = new Group(), hall = new Group(), old = new Group(); let H = null; old.visible = false;
  let O1 = null, asked = false, people = null, colours = null; const om = oldSurface(U);
  const rooms = function* () {
    hall.add(H = halls(U)); yield; const put = (o) => { old.add(o); o.traverse((c) => { c.userData.noReflect = true; }); };
    put(O1 = yield* oldHallSteps(U)); yield; put(qiblaWall(U)); yield; put(chamber(U)); yield;
    put(new Mesh(merge([mihrab(...RAWDAH_MIHRAB), mihrab(...SULEYMANI)]), om)); yield; put(new Mesh(minbar(...MINBAR), om)); yield; put(new Mesh(merge(PLATFORMS.map((p) => platform(...p))), om)); yield; put(pierced(merge([...RGATES.map(([x, z, w]) => at(gate(w - 0.1), x, 0, z)), ...RAILS.map(([x, z, w]) => at(rail(w), x, 0, z))]), om));
  };
  // the painted sheets and the worshippers: their code is fetched and run only when someone comes near the hall
  const dressing = () => { asked = true; Promise.all([import('./old/sheets.js'), import('./old/worshippers.js')]).then(([s, w]) => { const J = [...s.jobs(om), [() => w.worshippers(eye, still), (g) => { old.add(people = g); if (colours) g.userData.applyColors(...colours); }]]; if (late) late.push(...J); else for (const [make, use] of J) use(whole(make())); }); };
  old.userData.noReflect = true; if (late) late.push([rooms]); else whole(rooms());
  // from afar the openings are closed by dark doors
  const D = [];
  for (const g of SGATES) D.push(box(3, 5.5, 0.1, g.at[0] - g.n[0] * (g.big ? 2.6 : 0.8), 2.75, g.at[1] - g.n[1] * (g.big ? 2.6 : 0.8), K.SHADE, Math.atan2(g.n[0], g.n[1])));
  const doors = new Mesh(merge(D), U.mat), D2 = GATES.map((g) => box(0.1, g.h, g.w, g.side === 'w' ? OTT.w + 0.5 : EAST(g.z) - 0.5, g.h / 2, g.z, K.WOOD)), doors2 = new Mesh(merge(D2), U.mat);
  root.add(hall, old, doors, doors2);
  // walls for walking: boxes [w, d, x, z]
  const B = [], hidden = new MeshBasicMaterial({ visible: false }), add = (x0, x1, z0, z1, h = 1.5) => B.push(box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0));
  const { x0, x1, z0, z1 } = HALL; add(x0, x1, z0 + 0.3, ZQ - 0.5);
  for (const [s, a, b] of [['w', x0 - 1, x0], ['e', x1, x1 + 1.1]]) { let z = z0; for (const g of GATES.filter((q) => q.side === s)) { add(a, b, z, g.z + g.w / 2); z = g.z - g.w / 2; } if (z > z1) add(a, b, z, z1); }
  for (const g of GATES.filter((q) => q.side === 'w')) for (const s of [-1, 1]) add(OTT.w + 0.9, x0 - 1, g.z + s * (g.w / 2 + 0.05), g.z + s * (g.w / 2 + 0.4));
  add(CH.x0 - 0.35, CH.x1 + 0.35, CH.z0 + 0.35, CH.z2 - 0.35);
  for (const [x, z] of [RAWDAH_MIHRAB, SULEYMANI]) add(x - 1.45, x + 1.45, z + 0.8, z - 0.65); for (const [x, z, w] of RAILS) add(x - w / 2, x + w / 2, z + 0.08, z - 0.08); for (const [x, z] of BOOKSTANDS) add(x - 0.5, x + 0.5, z + 0.2, z - 0.2); add(MINBAR[0] - 0.7, MINBAR[0] + 0.7, MINBAR[1] + 2.3, MINBAR[1] - 2.2);
  const walls = new Mesh(leaning(merge(B)), hidden); root.add(walls);
  const posts = [...HALLS.C.map(([x, z]) => [x, z, 0.85]), ...POSTS.map((q) => [q.x, q.z, q.kind === 'reed' || q.kind === 'court' ? 0.55 : 0.72]), ...[...WEST.map((q) => [q.x, q.z]), ...EASTPIERS].map(([x, z]) => [x, z, 0.55]), ...PLATFORMS.flatMap(([x, z]) => [-1.6, 0, 1.6].flatMap((a) => [-1.6, 0, 1.6].map((b) => [x + a, z + b, 0.2])))];
  root.userData = { walls, posts, floors: [], life(t, dt, cam) { if (people && old.visible) people.userData.update(t, dt, cam); }, applyColors(col, night) { colours = [col, night]; if (people) people.userData.applyColors(col, night); }, update(cam) {
    if (H) H.userData.update(cam); const on = !!H && H.visible; doors.visible = !on;
    const p = cam.position; old.visible = p.y < 15 && p.x > x0 - 40 && p.x < x1 + 34 && p.z < -10 && p.z > -130 && !(p.z > OTT.zS - 5 && p.x > x0 - 8 && p.x < x1 + 2); doors2.visible = !old.visible;
    eye.copy(p); if (!asked && O1 && old.visible && Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z1 - p.z, 0, p.z - z0)) < 28) dressing();
    if (old.visible && O1) O1.userData.update(cam);
    return on || old.visible;
  } };
  return root;
}
// alone: the old hall's furnishings and hall together
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), r = inside(U); r.children[1].visible = true; return partRoot(U, r); }
