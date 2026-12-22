// The Green Palace inside: brings its built rooms in when the visitor comes near the entrance (a dynamic import: nothing of them is loaded for the opening view), hides them again from
// far off, keeps their light going, and gives explore mode what it walks on: plain floors, steps and walls from rooms/plan.js, never drawn (layer 30).
// Built so far: the entrance hall with its stair and landing, the mirror hall, the reception room, the khatam room. The rooms stand at y = F above the paving (rooms/level.js).
import { MeshBasicMaterial, Vector3 } from 'three';
import { sliced, handOver, rooms } from '../slices.js';
import { Soup } from '../white-palace/geo.js';
import { placed, toLocal, toSite, FLOOR_Y, ZB, PORTAL } from './plan.js';
import { F, HALL as H, ST, COL, LAND, DOOR, MIR, NICHE, HEARTH_Z, MIRROR_OPEN, MIRROR_PIECES, RECEPTION_OPEN, REC, REC_WIN, REC_DOORS, REC_PIECES, LAND_DOOR, SIDE_DOORS, KH, KH_PIECES, KH_HEARTH, KHATAM_OPEN } from './rooms/plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-interior', name: { fa: 'درون کاخ سبز', en: 'Green Palace: inside' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 7, d: 21.5, h: 7.5 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (099, 119, 121, 130, 145, 150, 154, 158, 182, 194)'], budget: { tris: 700000 },
};
const EARLY = 60, NEAR = 30, FRONT = ZB + 1.6;
// explore's bounds: the rooms and the glass lobby, in the site frame
export const BOUNDS = [[-4, FRONT + 0.1], [2.6, FRONT + 0.1], [2.6, 9.6], [15.4, 9.6], [15.4, 1.9], [9.8, 1.9], [9.8, -6], [4, -6], [4, -11.6], [-4, -11.6]].map(([x, z]) => toSite(x, z));
const inKh = (x, y, z) => KHATAM_OPEN && x > (MIR.x1 + KH.x0) / 2 && x < KH.x1 + 0.1 && z > KH.z0 - 0.1 && z < KH.z1 + 0.1 && y > -0.2 && y < KH.ceil;
const inHall = (x, y, z) => ((Math.abs(x) < H.x + 0.1 && z < H.z1 + 0.1) || (Math.abs(x) < 1.4 && z < ZB - 0.5)) && z > LAND.z0 - 0.3 && y > H.y - 0.2 && y < H.ceil, inRec = (x, y, z) => RECEPTION_OPEN && x > H.x + 0.1 && x < REC.x1 + 0.1 && z > REC.z0 - 0.1 && z < REC.z1 + 2.6 && y > -0.2 && y < REC.ceil, inMirror = (x, y, z) => MIRROR_OPEN && Math.abs(x) < MIR.x1 + 0.1 && z > MIR.z0 - 1.3 && z <= LAND.z0 - 0.3 && y > -0.2 && y < MIR.crown;
function walk() {
  const f = new Soup(), w = new Soup(), Q = (x0, x1, z0, z1, y) => f.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]), wall = (a, b, y0 = -0.6, y1 = F + 3) => w.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]), box = (x, z, a, b, y0, y1) => { const c = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]; for (let i = 0; i < 4; i++) wall(c[i], c[(i + 1) % 4], y0, y1); };
  const fl = F + H.y, foot = ST.nose + (ST.n - 1) * ST.t; Q(-1.5, 1.5, ZB - 0.62, FRONT, 0); Q(-1.38, 1.38, ZB - 0.87, ZB - 0.62, fl / 2); Q(-1.38, 1.38, H.z1, ZB - 0.87, fl); Q(-H.x, H.x, foot, H.z1, fl);
  for (let i = 1; i < ST.n; i++) Q(-ST.edge, ST.edge, ST.nose + (i - 1) * ST.t, ST.nose + i * ST.t, F - i * ST.rise); Q(-H.x, H.x, LAND.z0, ST.nose, F);
  for (const s of [-1, 1]) { wall([s * 1.5, ZB], [s * 1.5, FRONT]); wall([s * 0.62, FRONT], [s * 1.5, FRONT]); wall([s * 1.2, ZB - PORTAL.deep], [s * 1.5, ZB]); wall([s * 1.2, ZB - PORTAL.deep], [s * 1.2, 10.66]); wall([s * 1.2, 10.66], [s * 1.4, 10.66]); wall([s * 1.4, 10.66], [s * 1.4, H.z1]); wall([s * 1.38, H.z1], [s * H.x, H.z1]); if (s > 0 && RECEPTION_OPEN) { const a = LAND_DOOR.c - LAND_DOOR.w / 2, b = LAND_DOOR.c + LAND_DOOR.w / 2; wall([H.x, LAND.z0], [H.x, a]); wall([H.x, b], [H.x, H.z1]); } else wall([s * H.x, LAND.z0], [s * H.x, H.z1]); wall([s * ST.edge, ST.nose], [s * ST.edge, foot + 0.1]); wall([s * ST.edge, foot + 0.1], [s * H.x, foot + 0.1]); wall([s * ST.edge, ST.nose], [s * H.x, ST.nose]); box(s * COL.x, H.z0, 0.24, 0.24); wall([s * DOOR.w / 2, LAND.z0], [s * H.x, LAND.z0]); }
  box(0, H.z0, 0.38, 0.24);
  if (!MIRROR_OPEN) wall([-DOOR.w / 2, LAND.z0], [DOOR.w / 2, LAND.z0]); else { const D = DOOR, m = MIR; Q(-D.w / 2, D.w / 2, D.z0, D.z1, F); Q(m.x0, m.x1, m.z0, m.z1, F); for (const s of [-1, 1]) { wall([s * D.w / 2, D.z0], [s * D.w / 2, D.z1]); wall([s * D.w / 2, m.z1], [s * m.x1, m.z1]); if (s > 0 && KHATAM_OPEN) { const a = SIDE_DOORS.a - SIDE_DOORS.w / 2, b = SIDE_DOORS.a + SIDE_DOORS.w / 2, k = KH; wall([m.x1, m.z0], [m.x1, a]); wall([m.x1, b], [m.x1, m.z1]); wall([m.x1, a], [k.x0, a]); wall([m.x1, b], [k.x0, b]); Q(m.x1, k.x0, a, b, F); Q(k.x0, k.x1, k.z0, k.z1, F); wall([k.x0, k.z0], [k.x0, a]); wall([k.x0, b], [k.x0, k.z1]); wall([k.x0, k.z0], [k.x1, k.z0]); wall([k.x1, k.z0], [k.x1, k.z1]); wall([k.x0, k.z1], [k.x1, k.z1]); box(KH_HEARTH, k.z1 - 0.16, 0.76, 0.18, F, F + 1.2); for (const [, x, z, t, p, q] of KH_PIECES) { const c = Math.abs(Math.cos(t)), n = Math.abs(Math.sin(t)); box(x, z, p * c + q * n, p * n + q * c, F, F + 1.2); } } else wall([s * m.x1, m.z0], [s * m.x1, m.z1]); box(s * (m.x1 - 0.14), HEARTH_Z, 0.16, 1.45); wall([s * NICHE.half, m.z0], [s * m.x1, m.z0]); } wall([-NICHE.half, m.z0], [NICHE.half, m.z0]); for (const [, x, z, t, a, b] of MIRROR_PIECES) { const c = Math.abs(Math.cos(t)), n = Math.abs(Math.sin(t)); box(x, z, a * c + b * n, a * n + b * c, F, F + 1.2); } }
  if (RECEPTION_OPEN) { const r = REC, a = LAND_DOOR.c - LAND_DOOR.w / 2, b = LAND_DOOR.c + LAND_DOOR.w / 2; Q(H.x, r.x0, a, b, F); Q(r.x0, r.x1, r.z0, r.z1, F); wall([H.x, a], [r.x0, a]); wall([H.x, b], [r.x0, b]); wall([r.x0, r.z0], [r.x0, a]); wall([r.x0, b], [r.x0, r.z1]); wall([r.x0, r.z1], [r.x1, r.z1]); wall([r.x1, r.z0], [r.x1, r.z1]); wall([r.x0, r.z0], [r.x1, r.z0]); box(r.x0 + 0.22, 5.58, 0.24, 0.92, F, F + 1.2);
    for (const [, x, z, t, p, q] of REC_PIECES) { const c = Math.abs(Math.cos(t)), n = Math.abs(Math.sin(t)); box(x, z, p * c + q * n, p * n + q * c, F, F + 1.2); } }
  const mk = (s, n) => { const o = s.mesh(new MeshBasicMaterial(), n, false); o.layers.set(30); o.castShadow = false; return o; }; return { floor: mk(f, 'gp-in-floor'), walls: mk(w, 'gp-in-walls') };
}
export function build(env) {
  const g = placed('green-palace-interior'), eye = new Vector3(), dir = new Vector3(), made = {}; let W = null, light = null, job = null, on = true;
  // the rooms are made in slices and stay hidden till their shapes, textures and shaders are on the graphics card: nothing stops on the way in
  let want = null; const share = () => (want && !made[want] ? 14 : 6);
  const make = async (r) => { const o = await sliced(r.steps(), share); o.position.y = F; o.visible = false; g.add(o); o.updateMatrixWorld(true); await sliced(handOver(o, env?.scene, env?.renderer), share); await env?.warm?.(o); made[r.id] = o; if (r.id === 'hall') g.userData.ready = true; g.userData.fresh = true; };
  const load = () => job ||= import('./rooms/index.js').then((m) => { light = m.light; light.day.value = g.userData.day ?? 1; const q = rooms(make, () => (made.hall ? want : 'hall')); q.push(m.ROOMS); return q.done(); });
  g.userData.load = load;
  const local = (cam) => { const [x, z] = toLocal(cam.position.x, cam.position.z); return eye.set(x, cam.position.y - FLOOR_Y - F, z); };
  // inside, and with neither the open door nor the lattice over it in view: the scene leaves the park and the building's outside undrawn
  g.userData.inside = (cam) => { local(cam); return inHall(eye.x, eye.y, eye.z) || inMirror(eye.x, eye.y, eye.z) || inRec(eye.x, eye.y, eye.z) || inKh(eye.x, eye.y, eye.z); };
  g.userData.shut = (cam) => { if (!g.userData.ready || !g.userData.inside(cam)) return false; if (inRec(eye.x, eye.y, eye.z) || inKh(eye.x, eye.y, eye.z)) return true; cam.getWorldDirection(dir); const [dx, dz] = toLocal(dir.x, dir.z), [ox, oz] = toLocal(0, 0), a = -eye.x, b = ZB - eye.z, L = Math.hypot(a, b); return ((dx - ox) * a + (dz - oz) * b) / L < (eye.z > 8 ? -0.1 : 0.25); };
  g.userData.update = (t, dt, cam) => { local(cam); const rec = inRec(eye.x, eye.y, eye.z), kh = inKh(eye.x, eye.y, eye.z), mir = inMirror(eye.x, eye.y, eye.z), inn = rec || kh || inHall(eye.x, eye.y, eye.z) || inMirror(eye.x, eye.y, eye.z), d = inn ? 0 : Math.hypot(eye.x, eye.y, eye.z - ZB); want = rec ? 'reception' : kh ? 'khatam' : mir ? 'mirror' : inn ? 'hall' : null; if (d < EARLY) load(); if (!g.userData.ready) return; light.eye.value.copy(eye);
    // from outside they show only through the open door
    const see = inn || (d < NEAR + 4 && eye.z > ZB - 0.5 && Math.abs(eye.x) < 1.2 + (eye.z - ZB) * 1.4); if (see !== on || g.userData.fresh !== false) { on = see; g.userData.fresh = false; g.userData.open = see; } made.hall.visible = see && !kh && !(inMirror(eye.x, eye.y, eye.z) && Math.abs(eye.x) > 6); if (made.reception) made.reception.visible = rec || (inHall(eye.x, eye.y, eye.z) && eye.y > -0.9 && eye.z < 9); if (made.khatam) made.khatam.visible = kh || mir; if (made.mirror) made.mirror.visible = see && !rec && (!inHall(eye.x, eye.y, eye.z) ? true : eye.y > -0.6); };
  g.userData.applyColors = (col, night, sky) => { const v = sky?.sunAlt != null ? Math.min(1, Math.max(0, (sky.sunAlt + 5) / 14)) : 1 - night; g.userData.day = v; if (light) light.day.value = v; };
  if (env?.standalone) load();
  g.userData.walk = () => { if (!W) { W = walk(); for (const m of Object.values(W)) g.add(m); g.updateMatrixWorld(true); } return W; };
  return g;
}
