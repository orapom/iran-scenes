// The mansion (kushk) of the garden, across the end of the long avenue. Its front is that of the print of 1891 (kitlv-81838, read at 3840 pixels; NOTES.md, "The
// mansion's front, solved"), its place that of the aerial view of 1956 ("The mansion's place"). Sides, back and depth are inferred (D); the
// rooms that can be entered are made after a related house of the town, not documented for this one ("The mansion inside, after a related house"). This file puts the parts together: the plain far form at
// once, the near form of the walls, doors and roof and the rooms when somebody comes close.
import { DoubleSide, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { MANSION as B, house, housefirst, indoors } from './layout.js';
import { BAYS } from './mansion-front.js';
import { CLOSET, D, DOORS, EAVE, GREAT, HALL, LEFT, PORCH, RIGHT, SHAFT, SIDE_WINDOWS, STAIR, STEPS, U, W0, W1, WINGS } from './mansion/plan.js';
import { backDoor, outer } from './mansion/joinery.js';
import { stuff } from './mansion/plaster.js';
import { drawMud } from './mansion/mud-roof.js';
import { porch } from './mansion/porch.js';
import { roof } from './mansion/roof.js';
import { rooms } from './mansion/rooms.js';
import { shell } from './mansion/shell.js';
import { Sheet } from './mansion/wall.js';
import { wings } from './mansion/wings.js';

export const meta = {
  id: 'bagh-e-nazar/mansion', name: { fa: 'کوشک باغ', en: 'Mansion of the garden (1891)' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 28, d: 9, h: 9.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px', 'places/bagh-e-nazar/NOTES.md#the-mansions-place'], budget: { tris: 190000 },
};
// boxes that stop the walker: s0, s1, y0, y1, d0, d1; never drawn; the two doors are left wider than they are, or the walker's grid closes them
function stops(M) {
  const b = (s0, s1, y0, y1, d0, d1) => M.box(-s1, -s0, y0, y1, d0, d1, '#fff', { bottom: true }), across = (d0, d1, y0, y1, gaps) => { let s = W0; for (const [a, e, y, Y] of [...gaps].sort((p, q) => p[0] - q[0])) { b(s, a, y0, y1, d0, d1); if (y > y0) b(a, e, y0, y, d0, d1); if (Y < y1) b(a, e, Y, y1, d0, d1); s = e; } b(s, W1, y0, y1, d0, d1); };
  const I = D - 0.9, h = DOORS.hall, g = DOORS.great, up = U - 0.12;
  across(0.02, 0.9, -0.3, up, [[-0.72, 0.68, 0.32, 2.6], [PORCH.s0 + 0.78, PORCH.s1 - 0.42, 0, 3.5]]); across(I, D, -0.3, up, [[-0.68, 0.68, 0.3, 2.6]]); b(W0, STAIR.s0, -0.3, up, 0.9, I); b(HALL.s1, HALL.s1 + 0.7, -0.3, up, 0.9, I); b(HALL.s0 - 0.7, HALL.s0, -0.3, up, 0.9, h.d0); b(HALL.s0 - 0.7, HALL.s0, h.y1, up, h.d0, h.d1); b(HALL.s0 - 0.7, HALL.s0, -0.3, up, h.d1, I); b(STAIR.s0, STAIR.s1, -0.3, up - 0.9, 0.9, STEPS.head - 0.1);
  b(HALL.s1 + 0.7, PORCH.s0, -0.3, up, 0.9, I); b(PORCH.s1, W1, -0.3, up, 0.9, I); b(PORCH.s0, PORCH.s1, -0.3, up, PORCH.d1, I);
  across(0.02, 0.9, up, EAVE, []); across(I, D, up, EAVE, []); b(W0, LEFT.s0, up, EAVE, 0.9, I); b(RIGHT.s1, W1, up, EAVE, 0.9, I); b(LEFT.s0, LEFT.s0 + SHAFT.out, up, EAVE, SHAFT.d0, SHAFT.d1);
  for (const [s, e, q] of [[LEFT.s1, STAIR.s0, DOORS.left], [GREAT.s1, CLOSET.s0, DOORS.right], [CLOSET.s1, RIGHT.s0, DOORS.right]]) { b(s, e, up, EAVE, 0.9, q.d0 - 0.12); b(s, e, q.y1, EAVE, q.d0 - 0.12, q.d1 + 0.12); b(s, e, up, EAVE, q.d1 + 0.12, I); }
  b(HALL.s0 - 0.7, HALL.s0, up, EAVE, 0.9, g.d0); b(HALL.s0 - 0.7, HALL.s0, g.y1, EAVE, g.d0, g.d1); b(HALL.s0 - 0.7, HALL.s0, up, EAVE, g.d1, I); b(STAIR.s0, STAIR.s1, GREAT.top, EAVE, 0.9, I);
  for (const q of Object.values(WINGS)) b(q.s0, q.s1, -0.3, q.top, q.d0, q.d1);
}
// what keeps the sun out of the rooms: the masonry itself, inside the walls, drawn into the shadow map only
function masonry(M) {
  const b = (s0, s1, y0, y1, d0, d1) => M.box(-s1, -s0, y0, y1, d0, d1, '#fff', { bottom: true }), I = D - 0.9, across = (d0, d1, y0, y1, gaps) => { let s = W0 + 0.05; for (const [a, e, y, Y] of [...gaps].sort((p, q) => p[0] - q[0])) { b(s, a, y0, y1, d0, d1); b(a, e, y0, Math.max(y, y0 + 0.01), d0, d1); b(a, e, Y, y1, d0, d1); s = e; } b(s, W1 - 0.05, y0, y1, d0, d1); };
  across(0.46, 0.82, -0.5, 3.95, [[-0.5, 0.45, 0.28, 2.25], [5.9, 7.26, 0, 3.0]]); across(0.46, 0.82, 3.95, 7.9, BAYS.map((w) => [w.s0, w.s1, w.y0, w.y1])); across(I + 0.08, D - 0.46, -0.5, 3.95, [[-0.45, 0.45, 0.27, 2.25]]); across(I + 0.1, D - 0.24, 3.95, 7.9, SIDE_WINDOWS.back);
  b(W0 + 0.05, STAIR.s0 - 0.06, -0.5, 3.93, 0.5, I + 0.1); b(HALL.s1 + 0.4, PORCH.s0 - 0.06, -0.5, 3.93, 0.5, I + 0.1); b(PORCH.s1 + 0.06, W1 - 0.05, -0.5, 3.93, 0.5, I + 0.1); b(PORCH.s0 - 0.1, PORCH.s1 + 0.1, -0.5, 3.93, PORCH.d1 + 0.3, I + 0.1); b(PORCH.s0 - 0.1, PORCH.s1 + 0.1, 3.7, 3.93, 0.5, PORCH.d1 + 0.4);
  // the side walls upstairs, open where a window is
  for (const [s, e, W] of [[W0 + 0.46, W0 + 0.82, SIDE_WINDOWS.left], [W1 - 0.82, W1 - 0.46, SIDE_WINDOWS.right]]) { let d = 0.5; for (const [p, q, y, Y] of W) { b(s, e, 3.93, 7.9, d, p); b(s, e, 3.93, y, p, q); b(s, e, Y, 7.9, p, q); d = q; } b(s, e, 3.93, 7.9, d, I + 0.1); }
  for (const q of Object.values(WINGS)) b(q.s0 - (q.s0 > 0 ? 0.3 : -0.15), q.s1 + (q.s0 > 0 ? -0.15 : 0.3), -0.5, q.top - 0.1, q.d0 + 0.5, q.d1 - 0.12);
  b(HALL.s0 - 0.35, HALL.s1 + 0.4, 3.7, 3.93, 0.5, I + 0.1); b(W0 + 0.1, W1 - 0.1, 7.52, 7.9, 0.4, D - 0.4); b(HALL.s0 - 0.6, HALL.s0 - 0.38, 0, 3.7, 0.5, DOORS.hall.d0); b(HALL.s0 - 0.6, HALL.s0 - 0.38, 0, 3.7, DOORS.hall.d1, I + 0.1);
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = stuff(S), far = new Group(), near = new Group(), inside = new Group(); G.add(far, near, inside); G.position.set(B.x, 0, B.z); G.rotation.y = B.turn; near.visible = inside.visible = false;
  const put = (to, full) => { const r = roof(full), w = wings(full); to.add(shell(full).mesh(M.out, { name: 'walls' }), outer(full).mesh(M.wood, { name: 'openings' }), r.mud.mesh(M.roof, { name: 'roof' }), r.pale.mesh(M.out, { name: 'eave' }), w.pale.mesh(M.out, { name: 'wings' }), w.mud.mesh(M.roof, { name: 'wing-roofs' })); for (const q of [r.wood, w.wood]) if (q.i.length) to.add(q.mesh(M.wood, { name: 'timber' })); }; put(far, false);
  // the dark behind the openings whose rooms are not built, and behind all of them from afar
  const dark = new Mesh(new Mould().quad([-W1 + 0.1, 0, 0.88], [-W0 - 0.1, 0, 0.88], [-W0 - 0.1, EAVE - 0.1, 0.88], [-W1 + 0.1, EAVE - 0.1, 0.88]).quad([-W0 - 0.45, 0, 0.9], [-W0 - 0.45, 0, D - 0.9], [-W0 - 0.45, 7.9, D - 0.9], [-W0 - 0.45, 7.9, 0.9]).geometry(), new MeshBasicMaterial({ color: '#0b0806', side: DoubleSide, fog: false })); dark.name = 'dark'; G.add(dark);   // it stands until the rooms are made, else one sees through the house
  const shut = backDoor(false).mesh(M.wood, { name: 'back-door-shut' }), wide = backDoor(true).mesh(M.wood, { name: 'back-door-open' }), sill = new Vector3(...[house(0, D)].flatMap(([x, z]) => [x, 1.6, z])); shut.userData.noCollide = wide.userData.noCollide = true; near.add(shut, wide); wide.visible = false;
  const P = porch(S); G.add(P); const R = rooms(ctx, S); inside.add(R.group); G.add(R.floors, R.halo);
  const stop = new Mould(); stops(stop); const block = stop.mesh(new MeshBasicMaterial({ visible: false }), { cast: false, receive: false, name: 'stops' }); G.add(block);
  const core = new Mould(); masonry(core); const wall = core.mesh(new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: DoubleSide }), { receive: false, name: 'masonry' }); wall.userData.noCollide = true; inside.add(wall);
  // two oil lamps on the lower step: invented, the print shows daylight
  const O = new Mould(), L = new Sheet(); for (const s of [-0.64, 0.7]) { O.lathe(-s, -0.32, [[0.02, 0.215], [0.034, 0.25], [0.03, 0.31], [0.017, 0.36], [0.015, 0.42]], '#e9d9b2', 10); L.lathe(-s, -0.32, [[0, 0], [0.05, 0], [0.045, 0.012], [0.016, 0.03], [0.014, 0.05], [0.045, 0.075], [0.05, 0.1], [0.036, 0.12], [0.02, 0.135], [0, 0.135]], [0.30, 0.205, 0.092], 12, { y: 0.08 }); }
  G.add(L.mesh(M.wood, { name: 'lamp-feet' })); const lm = matt(S, 'oil', { grain: 0, lamp: 0 }), k = lm.onBeforeCompile; lm.onBeforeCompile = (s, r) => { k(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.55, 0.18) * uLamp * (2.2 + 0.3 * sin(uTime * 9.0));\n#include <opaque_fragment>'); }; G.add(O.mesh(lm, { cast: false, name: 'oil-lamps' }));
  S.lamps.push({ x: B.x, z: B.z - 1.6, r: 8, k: 0.28 }, { x: B.x - 3, z: B.z - 6, r: 7, k: 0.105 });
  const c = new Vector3(...[house(0, 4)].flatMap(([x, z]) => [x, 4, z])), q = new Vector3(); let made = false;
  const set = (on, s) => { if (on && !made) { put(near, true); made = true; } if (near.visible !== on) { near.visible = on; far.visible = !on; S.shadowDirty = true; } if (inside.visible !== s) { inside.visible = s; S.shadowDirty = true; } dark.visible = !s || !R.ready(); R.halo.visible = s; };
  G.userData.update = (t, dt, camera) => { const e = q.copy(camera.position).distanceTo(c); set(near.visible ? e < 46 : e < 42, inside.visible ? e < 24 : e < 21); if (q.y > 6.5 && e < 60) drawMud(S); R.update(t, camera); const o = q.distanceTo(sill) < 3.4; if (o !== wide.visible) { wide.visible = o; shut.visible = !o; S.shadowDirty = true; }
    // from the bright garden a room looks dark; the eye gets used to it in a moment once inside
    const w = q.y < 7.6 && indoors(q.x, q.z) ? 1 : 0.4, u = S.U.uIndoor; u.value += (w - u.value) * Math.min(1, S.still ? 1 : (dt || 0.016) * 3); if (Math.abs(w - u.value) < 0.01) u.value = w; housefirst(G, camera); };
  G.userData.floors = [...P.userData.floors, ...R.floorMeshes]; G.userData.solids = [block, ...R.solids]; G.userData.halo = R.halo; G.userData.levels = R.levels(block); G.userData.parts = { far, near, inside, set }; return G;
}
