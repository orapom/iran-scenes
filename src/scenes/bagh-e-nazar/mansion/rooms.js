// The rooms of the mansion that can be entered, put together: hall, stairs with landing, room of three windows, their floors (always there, for the walker), what stands in them, the flames at night.
// All after a related house, not documented for this one (NOTES.md, "The mansion inside, after a related house"). The dark behind the openings below hides rooms not built.
import { AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial } from 'three';
import { Mould } from '../geom.js';
import { MANSION, house, indoors } from '../layout.js';
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { closet, light as store } from './closet.js';
import { furnish } from './furnish.js';
import { TRAP, poles } from './ceiling.js';
import { great, light as high } from './great.js';
import { hall, light as low } from './hall.js';
import { leftRoom, light as west } from './left-room.js';
import { light as east, rightRoom } from './right-room.js';
import { stuff } from './plaster.js';
import { CLOSET, D, DOORS, G, GREAT, HALL, LEFT, PORCH, RIGHT, STAIR, STEPS, U, W0, W1 } from './plan.js';
import { light as mid, slab, stair } from './stair.js';
import { STOPS } from './side-things.js';
import { ladder, things, walk } from './roof-top.js';
import { Sheet, lineOf, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-rooms', name: { fa: 'درون کوشک (از روی خانهٔ هم‌خانواده)', en: 'Inside the mansion (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 6.2, d: 6.8, h: 7.1 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 110000 },
};
export function rooms(ctx, S) {
  const M = stuff(S), group = new Group(), floors = new Group(), A = new Sheet(), B = new Sheet(), brick = [0.46, 0.385, 0.285];
  slab(A, HALL.s0, HALL.s1, HALL.d0 - 0.02, HALL.d1 - 0.04, G, brick, low); slab(A, HALL.s0 - 0.7, HALL.s0, 6.72, 7.58, G + 0.001, brick, low); slab(A, STAIR.s0, STAIR.s1, STEPS.foot, STAIR.d1, G, brick, mid);
  slab(B, GREAT.s0, GREAT.s1, GREAT.d0 - 0.5, GREAT.d1 + 0.42, U, brick, high); slab(B, GREAT.s0 - 0.7, GREAT.s0, 1.55, 2.45, U + 0.001, brick, high); slab(B, STAIR.s0, STAIR.s1, STAIR.d0, STEPS.head, U, brick, mid);
  for (const [q, l] of [[LEFT, west], [CLOSET, store], [RIGHT, east]]) slab(B, q.s0, q.s1, q.d0 - 0.5, q.d1 + 0.02, U, brick, l); for (const [a, b, q, l] of [[LEFT.s1, STAIR.s0, DOORS.left, west], [GREAT.s1, CLOSET.s0, DOORS.right, store], [CLOSET.s1, RIGHT.s0, DOORS.right, east]]) slab(B, a, b, q.d0, q.d1, U + 0.001, brick, l);
  const s = stair(), under = A.mesh(M.floorIn, { name: 'floor-below' }), over = B.mesh(M.floorIn, { name: 'floor-above' }), steps = s.steps.mesh(M.floorIn, { name: 'steps' }); floors.add(under, over, steps);
  // built when somebody first comes near, one room to a picture, so that no picture waits for all
  let halo = new Group(), done = false; const flames = new Group(); const below = new Group(); group.add(below); const put = (r, m, id) => below.add(r.walls.mesh(m, { name: id }), r.wood.mesh(M.woodIn, { name: id + '-wood' }), r.ceiling.mesh(M.mat, { name: id + '-ceiling' })); const todo = [() => { const h = hall(); below.add(h.walls.mesh(M.smoke, { name: 'hall' }), h.wood.mesh(M.woodIn, { name: 'hall-doors' })); }, () => put(great(), M.white, 'great-room'), () => put(leftRoom(), M.white, 'left-room'), () => put(closet(), M.white, 'closet'), () => put(rightRoom(), M.caravan, 'right-room'), () => { const f = furnish(S); halo = f.halo; flames.add(halo); below.add(f.group); }, () => { const r = things(); group.add(...r.shade, r.C.mesh(M.clayOut, { name: 'on-the-roof' }), r.T.mesh(M.wood, { name: 'roller-fork' })); }, () => {
    below.add(s.walls.mesh(M.stairs, { name: 'stair-walls' }), s.rope.mesh(M.woodIn, { name: 'stair-rope' }), ladder().mesh(M.woodIn, { name: 'ladder' }), ...(() => { const T = new Sheet(), C = new Sheet(); poles(T, C, STAIR, mid, 5, { thick: 0.057, gap: 0.37, hole: TRAP }); return [T.mesh(M.woodIn, { name: 'stair-poles' }), C.mesh(M.mat, { name: 'stair-ceiling' })]; })(), stores().mesh(M.white, { name: 'stores' }));
    const q = new Mould(), pane = (a, b, y, Y, d) => q.quad([-b, y, d], [-a, y, d], [-a, Y, d], [-b, Y, d]); pane(W0 + 0.05, -4.3, 0, 3.9, 0.88); pane(PORCH.s0 - 0.1, W1 - 0.05, 3.6, 3.9, 0.88);
    const m = new Mesh(q.geometry(), new MeshBasicMaterial({ color: '#0b0806', side: DoubleSide, fog: false })); m.name = 'dark-rooms'; below.add(m); }], ready = () => !todo.length; const total = todo.length;
  // the two stores behind the stacked openings: a back wall, a floor, a little light from the front; what was in them is not known (D)
  const stores = () => { const F = new Sheet(), l = (p) => [0.03 + 0.2 * Math.exp(-(p[2] - 0.9) / 0.9) * (p[1] > 3.2 ? 0.6 : 1), 0.02], o = { y0: G - 0.05, y1: 3.92, col: '#cfc3ad', light: l, r: 0, step: 0.6, u0: -800 }; for (const [a, b, z] of [[STAIR.s0, STAIR.s1, 2.95], [2.7, 4.2, 3.1]]) { wall(F, { ...o, ...lineOf([a, z], [b, z]) }); if (a > 0) { wall(F, { ...o, ...lineOf([a, 0.9], [a, z]) }); wall(F, { ...o, ...lineOf([b, z], [b, 0.9]) }); } slab(F, a, b, 0.86, z, G, [0.42, 0.35, 0.25], l); F.box(-b, -a, G - 0.3, G - 0.004, 0.7, 1.2, [0.42, 0.35, 0.25], { light: l }); F.box(-b, -a, 3.9, 3.96, 0.86, z, [0.3, 0.22, 0.14], { light: l }); } F.box(2.58, 2.72, G - 0.05, 3.92, 0.87, 1.5, [0.6, 0.54, 0.44], { light: l }); return F; };
  // light through the joints of the three closed windows (between their two leaves and beside them), thrown along the sun on mats and rug; only while the sun stands on that side (north-east: summer mornings, early in winter)
  const Y = U + 0.047, N = 10, slits = BAYS.slice(3, 6).flatMap((w) => [0.012, 0.5, 0.988].map((i) => ({ s: w.s0 + 0.05 + (w.s1 - w.s0 - 0.1) * i, w }))), beam = new BufferGeometry(); let sunbeams = null, last = '';
  { const I = []; slits.forEach((_, k) => { for (let j = 0; j < N; j++) { const b = (k * N + j) * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3); } }); beam.setAttribute('position', new Float32BufferAttribute(new Float32Array(slits.length * N * 12), 3)); beam.setIndex(I); sunbeams = new Mesh(beam, new MeshBasicMaterial({ color: '#8c7650', side: DoubleSide, blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false })); sunbeams.name = 'sun-through-the-joints'; sunbeams.frustumCulled = false; sunbeams.castShadow = false; sunbeams.userData.noCollide = true; sunbeams.visible = false; group.add(sunbeams); }
  const throwLight = () => { const w = S.sun; if (!w) return; const c = Math.cos(MANSION.turn), k = Math.sin(MANSION.turn), x = c * w.x - k * w.z, z = k * w.x + c * w.z, y = w.y; sunbeams.visible = z < -0.08 && y > 0.1 && S.U.uNight.value < 0.5; const key = `${x.toFixed(3)} ${y.toFixed(3)}`; if (!sunbeams.visible || key === last) return; last = key; const p = beam.attributes.position; let v = 0;
    for (const { s, w: q } of slits) for (let j = 0; j < N; j++) { const h = (e) => q.y0 + 0.06 + (q.y1 - q.y0 - 0.16) * e / N, land = (a, e) => { const t = (h(e) - Y) / y; return [-a - x * t, Y, 0.2 - z * t]; }, m = land(s, j + 0.5), t = -0.7 / z, ok = h(j + 0.5) + y * 0.3 / z > q.y0 && Math.abs(-s - x * t + (q.s0 + q.s1) / 2) < (q.s1 - q.s0) / 2 + 0.06 && m[2] > 0.95 && m[2] < GREAT.d1 - 0.05 && Math.abs(m[0]) < 1.95; for (const [a, e] of [[s - 0.008, j], [s + 0.008, j], [s + 0.008, j + 1], [s - 0.008, j + 1]]) { const g = ok ? land(a, e) : [0, 0, 0]; p.setXYZ(v++, ...g); } } p.needsUpdate = true; };
  // things one cannot walk through: bolsters, jars, bench, chest, tray
  const K = new Mould(), b = (s0, s1, y0, y1, d0, d1) => K.box(-s1, -s0, y0, y1, d0, d1, '#fff', { bottom: true }); b(1.5, 1.95, G + 0.05, G + 0.9, 2.45, 4.8); b(0.8, 1.95, G + 0.05, G + 0.9, 7.1, 7.65); b(1.42, 1.95, G + 0.05, G + 0.9, 6.35, 7.0); b(1.7, 1.95, U + 0.05, U + 0.6, 2.7, 5.5); b(1.12, 1.95, U + 0.05, U + 0.6, 7.1, 7.65); b(-0.55, -0.1, U + 0.05, U + 0.5, 3.35, 3.85); b(-1.32, -0.18, U + 0.05, U + 1, 7.6, 7.75);
  for (const q of STOPS) b(...q);
  const stop = K.mesh(new MeshBasicMaterial({ visible: false }), { cast: false, receive: false, name: 'furniture-stops' }); floors.add(stop);
  const T = walk(); floors.add(T.floor, T.stop); T.floor.userData.noCollide = true;
  const up = (block) => [{ id: 'mansion-roof', ground: [T.floor], solids: () => [T.stop], bounds: [[W0 - 0.1, -0.1], [W1 + 0.1, -0.1], [W1 + 0.1, D + 0.1], [W0 - 0.1, D + 0.1]].map(([p, q]) => house(p, q)) }, { id: 'mansion-upper', ground: [over, steps], solids: () => [block, stop], bounds: [[W0, 0.5], [W1, 0.5], [W1, D], [W0, D]].map(([p, q]) => house(p, q)) }];
  return { group, floors, halo: flames, ready, total, solids: [stop], floorMeshes: [under, steps], levels: up, update: (t, eye) => { if (eye) below.visible = !(eye.position.y > 8.2 && indoors(eye.position.x, eye.position.z));   // from the roof nothing of the rooms is seen
    if (group.visible && !done) { todo.shift()(); done = !todo.length; S.shadowDirty = true; } if (group.visible) throwLight(); if (done) halo.visible = flames.visible && S.U.uLamp.value > 0.05; } };
}
export function build(ctx) { const S = shared(ctx), r = rooms(ctx, S), g = new Group(); g.add(r.group, r.floors, r.halo); r.group.visible = true; for (let i = 0; i <= r.total; i++) r.update(); return g; }
