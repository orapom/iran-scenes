// The passages of the three plaza gates (Bab al-Shuhada, Bab al-Karama, the gate Qadi al-Hajat), from the lit hall behind each portal down ten steps and on
// to the court: marble foot, tiled medallion panels (ho165), a pale ceiling, chandeliers. One builder for all three; their lines are those of the
// gates on the map. The steps' place in the passage and its plain straight walls are assumed: ho128 shows Bab al-Shuhada's hall, ho129 the court's end.
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { box } from '../front-geo.js';
import { archP, join, plate, quads, rectP, ribbon } from './geo.js';
import { make } from './mats.js';
import { beside, FLOOR, STAIR, WAYS, way } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-ways', name: { fa: 'دالان دروازه‌ها', en: 'Gate passages' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 5.4, d: 25, h: 6.65 }, sources: ['refs ho100, ho128, ho129, ho165', 'plan.js'], budget: { tris: 5000 } };

export const DOOR = { w: 3.6, h: 3.5 }, TOP = 6.65, Y0 = 0.03 - FLOOR;      // the opening from the hall; the ceiling; the hall's floor
export function* one(ctx, id) {
  const M = yield* make(ctx), g = new Group(), w = way(id), hw = w.width / 2, L = beside(w.p, hw), R = beside(w.p, -hw), add = (q, m, n = '') => { const o = new Mesh(Array.isArray(q) ? join(q) : q, m); o.name = n; o.userData.noCollide = true; g.add(o); return o; }; g.name = 'inside-way-' + id;
  const wall = (a, b, u0, flip) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), V = [[a, 0, u0], [b, 0, u0 + l], [b, TOP, u0 + l], [a, TOP, u0]], X = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; return quads(X.flatMap((k) => [V[k][0][0], V[k][1], V[k][0][1]]), X.flatMap((k) => [V[k][2], V[k][1]])); };
  const W = []; for (let i = 0; i + 1 < w.p.length; i++) W.push(wall(L[i], L[i + 1], i * 3.7, true), wall(R[i], R[i + 1], i * 3.7, false)); add(W, M.way, 'walls');
  // floor and ceiling as strips between the two sides
  const strip = (A, B, y, up) => { const P = [], U = []; let l = 0; for (let i = 0; i + 1 < A.length; i++) { const d = Math.hypot(w.p[i + 1][0] - w.p[i][0], w.p[i + 1][1] - w.p[i][1]), V = [[A[i], l, 0], [A[i + 1], l + d, 0], [B[i + 1], l + d, 2 * hw], [B[i], l, 2 * hw]]; for (const k of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(V[k][0][0], y, V[k][0][1]); U.push(V[k][1], V[k][2]); } l += d; } return quads(P, U); };
  add(strip(L, R, TOP, false), M.beam, 'ceiling'); const flat = add(strip(L, R, 0.01, true), M.pale, 'floor'); { const n = flat.geometry.attributes.normal; if (n.getY(0) < 0) { flat.geometry = strip(L, R, 0.01, false); add(strip(L, R, TOP, true), M.beam, 'ceiling'); } } yield;
  // in the frame of the first stretch: z = 0 at the hall's back wall, -z into the building
  const a = w.p[0], ry = Math.atan2(-w.n[0], -w.n[1]), put = (q) => q.rotateY(ry).translate(a[0], 0, a[1]), S = STAIR, rise = Y0 / S.risers, stairs = [box(2 * hw, Y0, S.from, 0, Y0 / 2, -S.from / 2)];
  for (let i = 1; i < S.risers; i++) stairs.push(box(2 * hw, Y0 - i * rise, S.tread, 0, (Y0 - i * rise) / 2, -S.from - (i - 0.5) * S.tread)); const steps_ = add(stairs.map(put), M.pale, 'steps'); add(stairs.slice(1).map((_, i) => put(box(2 * hw, 0.025, 0.05, 0, Y0 - (i + 1) * rise + 0.012, -S.from - i * S.tread - 0.06))), M.red, 'nosings');
  add([-1, 1].map((s) => { const l = Math.hypot(S.risers * S.tread, Y0); return put(box(0.05, 0.05, l, 0, 0, 0).rotateX(-Math.atan2(Y0, S.risers * S.tread)).translate(s * (hw - 0.12), Y0 / 2 + 0.95, -S.from - S.risers * S.tread / 2)); }), M.gold, 'handrails');
  // the wall over the opening, seen from inside, and the frame at the court's end behind the portal
  const o = archP(0, DOOR.w, Y0, Y0 + 2.2, Y0 + DOOR.h, 10); add(put(plate(rectP(-hw, hw, Y0 - 0.02, TOP), [o.map(([x, y], i) => [x, i === 0 || i === o.length - 1 ? y + 0.001 : y])]).rotateY(Math.PI).translate(0, 0, -0.02)), M.way, 'door-wall'); add(put(ribbon(o, 0.14, 0, 0).rotateY(Math.PI).translate(0, 0, -0.05)), M.gold);
  const e = archP(0, w.width, 0, 4.6, 6.35, 12), end = (q) => q.rotateY(-Math.PI / 2).translate(w.mouth[0] + 1.2, 0, w.mouth[1]); add(end(plate([[-hw - 1, 0], [-hw - 1, 8], [hw + 1, 8], [hw + 1, 0], ...[...e].reverse()])), M.way, 'mouth-wall');
  // for walking: the steps, the floor, and the hall's floor as far as the walker is handed over to the plaza's grid
  const ghost = new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), pad = new Mesh(put(quads([-1.75, Y0, 0, -1.75, Y0, 3.6, 1.75, Y0, 3.6, -1.75, Y0, 0, 1.75, Y0, 3.6, 1.75, Y0, 0], new Array(12).fill(0))), ghost); pad.userData.noCollide = true; g.add(pad); g.userData.floors = [g.children.find((c) => c.name === 'floor'), steps_, pad];
  const seg = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return new BoxGeometry(0.24, 5, l).translate(0, 2.5, 0).rotateY(Math.atan2(q[0] - p[0], q[1] - p[1])).translate((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2); }, sol = []; for (let i = 0; i + 1 < w.p.length; i++) sol.push(seg(L[i], L[i + 1]), seg(R[i], R[i + 1]));
  for (const s of [-1, 1]) sol.push(put(new BoxGeometry(hw - DOOR.w / 2, 5, 0.3).translate(s * (hw + DOOR.w / 2) / 2, 2.5, 0))); g.userData.solids = [new Mesh(join(sol), M.pale)]; return g;
}
export function* steps(ctx) { const g = new Group(), F = [], S = []; g.name = 'inside-ways'; for (const id of WAYS) { const q = yield* one(ctx, id); g.add(q); F.push(...q.userData.floors); S.push(...q.userData.solids); } g.userData.floors = F; g.userData.solids = S; return g; }
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
