// The White Palace inside: brings the built rooms in when the visitor comes near (a dynamic import: nothing of them is loaded for the
// opening view), hides them again from far off, keeps their light going (the eye, the daylight), and gives explore mode
// what it walks on: plain floors, steps and walls taken from rooms/plan.js, never drawn (they sit on a layer the camera does not see).
// Built so far: vestibule, entrance hall with its two alcoves, main stair up to the first floor's gallery; round the hall the great waiting
// hall, the small reception hall, the office with the service corridor behind it, the small waiting hall and the games room; on the first floor the upper hall (rooms/upper/, loaded on the way up). Each room
// is drawn only while the eye could see into it.
import { MeshBasicMaterial, Vector3 } from 'three';
import { sliced, handOver, rooms as queue } from '../slices.js';
import { placed, toLocal, toSite, FLOOR_Y, ZC, PORCH_BACK } from './plan.js';
import { materials } from './stone.js';
import { H, HX, ALC, V, ST, RISE, LAND_X, LAND_Y, GAL_X, GAL_Y, GREAT, RECEP, OFFICE, WAIT, GMS, COR, LOB, DOORS, AX, UP, FAM, CER, DIN, RST, PAS, QBR, PASN, DOORS_UP } from './rooms/plan.js';
import { GAMES_PIECES, LOBBY_PIECES, GREAT_PIECES, RECEP_PIECES, OFFICE_PIECES, WAIT_PIECES } from './rooms/pieces-rooms.js';
import { PIECES } from './rooms/pieces.js';
import { HALL_PIECES, FAMILY_PIECES, CEREMONY_PIECES, DINING_PIECES, RESTING_PIECES, QUEEN_PIECES } from './rooms/upper/pieces.js';
import { Soup } from './geo.js';

export const meta = {
  id: 'saadabad-palace/white-palace-interior', name: { fa: 'درون کاخ سفید', en: 'White Palace: inside' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 41, d: 46.4, h: 18.6 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (014, 033, 058, 092, 095, 096, 142, 148, 154, 155, 157, 208, 212, 253)'], budget: { tris: 1400000 },
};
const EARLY = 34, NEAR = 24, LAYER = 30;
const flat = new MeshBasicMaterial({ color: 0x888888 });
// [x0, x1, z0, z1, solid pieces...]: a footprint of the palace for explore's bounds, in the site frame
export const BOUNDS = [[21.2, RECEP.z0 - 0.6], [21.2, WAIT.z1 + 0.5], [LOB.x0 - 0.2, WAIT.z1 + 0.5], [LOB.x0 - 0.2, RECEP.z0 - 0.6]].map(([x, z]) => toSite(x, z));
// which room of the four is the eye in
const BOX = { great: GREAT, recep: RECEP, office: OFFICE, wait: WAIT, games: GMS, corridor: COR, lobby: LOB }, inBox = (R, x, z, m = 0.35) => x > R.x0 - m && x < R.x1 + m && z > R.z0 - m && z < R.z1 + m;
export const roomAt = (x, z, y) => (y > -0.5 && y < 6.2 ? Object.keys(BOX).find((k) => inBox(BOX[k], x, z)) || null : null);
// ... and on the first floor: UPROOMS lists what is built there (id: its box, its furniture)
const UPROOMS = { hall: [UP, HALL_PIECES], family: [FAM, FAMILY_PIECES], ceremonies: [CER, CEREMONY_PIECES], dining: [DIN, DINING_PIECES], passage: [PAS, []], resting: [RST, RESTING_PIECES], passageN: [PASN, []], queen: [QBR, QUEEN_PIECES] }, UPTOP = { hall: UP.well.ceil };
export const upAt = (x, z, y) => (y > GAL_Y - 0.4 ? Object.keys(UPROOMS).find((k) => inBox(UPROOMS[k][0], x, z) && y < GAL_Y + (UPTOP[k] || UPROOMS[k][0].ceil)) || null : null);
const SEENUP = { hall: ['hall', 'family', 'ceremonies', 'dining', 'passage', 'resting', 'passageN', 'queen'], passageN: ['passageN', 'hall', 'queen'], queen: ['queen', 'passageN', 'hall'], passage: ['passage', 'hall', 'resting'], resting: ['resting', 'passage', 'hall'], dining: ['dining', 'hall'], family: ['family', 'hall'], ceremonies: ['ceremonies', 'hall'] };
const SEEN = { great: ['great', 'recep', 'office'], recep: ['recep', 'great', 'office', 'wait'], office: ['office', 'recep', 'great', 'corridor'], wait: ['wait', 'recep'], games: ['games'], corridor: ['corridor', 'office'], lobby: ['corridor'] };

function walk(pieces) {
  const f = new Soup(), up = new Soup(), w = new Soup(), wu = new Soup(), Q = (s, x0, x1, z0, z1, y) => s.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  const wall = (s, a, b, y0 = -0.5, y1 = 4) => s.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
  // a wall along x (axis 'z': it faces north or south) or z at `at`, open at its doors
  const line = (axis, at, from, to, doors, S = w, y0 = -0.5, y1 = 4) => { let a = Math.min(from, to); const b = Math.max(from, to), W = (p, q) => q > p && (axis === 'z' ? wall(S, [p, at], [q, at], y0, y1) : wall(S, [at, p], [at, q], y0, y1)); for (const D of [...doors].sort((p, q) => p.c - q.c)) { W(a, D.c - D.w / 2); a = D.c + D.w / 2; } W(a, b); };
  // the four rooms: floors, walls, the doorways' depth, the leaves standing open, the furniture
  for (const [R, N, S, WW, E, P] of [[GREAT, [], [], [DOORS.great, DOORS.greatRecep], [], GREAT_PIECES], [RECEP, [], [DOORS.recep], [DOORS.officeRecep], [DOORS.greatRecep], RECEP_PIECES], [OFFICE, [], [], [], [DOORS.office, DOORS.officeRecep], OFFICE_PIECES], [WAIT, [DOORS.wait], [], [], [], WAIT_PIECES], [GMS, [], [], [], [DOORS.games], GAMES_PIECES], [COR, [], [], [DOORS.lobby], [DOORS.corridor], []], [LOB, [], [], [], [DOORS.lobby], LOBBY_PIECES]]) {
    Q(f, R.x0, R.x1, R.z0, R.z1, 0); line('z', R.z0, R.x0, R.x1, N); line('z', R.z1, R.x0, R.x1, S); line('x', R.x0, R.z0, R.z1, WW); line('x', R.x1, R.z0, R.z1, E);
    for (const [, x, z, , a, b] of P) { const c = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]; for (let i = 0; i < 4; i++) wall(w, c[i], c[(i + 1) % 4], 0, 1.2); } }
  for (const D of Object.values(DOORS)) { const a = Math.min(D.a, D.b), b = Math.max(D.a, D.b), h = D.w / 2; if (D.axis === 'x') { Q(f, a, b, D.c - h, D.c + h, 0); for (const q of [-h, h]) wall(w, [a, D.c + q], [b, D.c + q]); } else { Q(f, D.c - h, D.c + h, a, b, 0); for (const q of [-h, h]) wall(w, [D.c + q, a], [D.c + q, b]); } }
  Q(f, H.x0, H.x1, H.z0, H.z1, 0); Q(f, H.x1, V.x0, ZC - H.eDoor, ZC + H.eDoor, 0); Q(f, V.x0, PORCH_BACK + 0.05, ZC - V.half, ZC + V.half, 0);
  for (const k of [-1, 1]) { const z = k > 0 ? H.z1 : H.z0, e = z + k * (ALC.wall + ALC.depth); Q(f, HX - ALC.half, HX + ALC.half, Math.min(z, e), Math.max(z, e), 0);
    const m = H.mouth, zi = z + k * ALC.wall, hf = ALC.half; wall(w, [H.x0, z], [HX - m, z]); wall(w, [HX + m, z], [H.x1, z]); for (const q of [-1, 1]) { wall(w, [HX + q * m, z], [HX + q * m, zi]); wall(w, [HX + q * m, zi], [HX + q * hf, zi]); line('x', HX + q * hf, zi, e, k > 0 ? (q > 0 ? [] : [DOORS.games]) : q > 0 ? [DOORS.great] : [DOORS.office, DOORS.corridor]); const c = HX + q * ALC.colU, d = z + k * ALC.colD, r = 0.55; wall(w, [c - r, d - r], [c + r, d - r]); wall(w, [c + r, d - r], [c + r, d + r]); wall(w, [c - r, d + r], [c + r, d + r]); wall(w, [c - r, d - r], [c - r, d + r]); } line('z', e, HX - hf, HX + hf, [k > 0 ? { ...DOORS.wait, w: 1.84 } : DOORS.recep]);
    wall(w, [H.x0, ZC + k * H.stair], [H.x0, z]); wall(w, [H.x1, ZC + k * H.eDoor], [H.x1, z]); wall(w, [H.x1, ZC + k * H.eDoor], [V.x0, ZC + k * H.eDoor]); wall(w, [V.x0, ZC + k * H.eDoor], [V.x0, ZC + k * V.half]); wall(w, [V.x0, ZC + k * V.half], [V.x1, ZC + k * V.half]); wall(w, [V.x1, ZC + k * V.half], [V.x1, ZC + k * 1.06]); wall(w, [V.x1, ZC + k * 1.06], [PORCH_BACK + 0.02, ZC + k * 1.06]); wall(w, [PORCH_BACK + 0.02, ZC + k * 1.06], [PORCH_BACK + 0.02, ZC + k * 8.1]); }
  for (const x of H.colX) for (const z of H.colZ) { const r = H.colR + 0.16; wall(w, [x - r, z], [x + r, z]); wall(w, [x, z - r], [x, z + r]); wall(w, [x - r * 0.7, z - r * 0.7], [x + r * 0.7, z + r * 0.7]); wall(w, [x + r * 0.7, z - r * 0.7], [x - r * 0.7, z + r * 0.7]); }
  for (const [, x, z, , hz, hx] of pieces) { const a = hz, b = hx; const P = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]; for (let i = 0; i < 4; i++) wall(w, P[i], P[(i + 1) % 4], 0, 1.2); }
  // the stair: the lower flight, the landing, the upper flights (both floors), the gallery (first floor)
  for (let i = 0; i < ST.n1 - 1; i++) Q(f, H.x0 - (i + 1) * ST.t1, H.x0 - i * ST.t1, ZC - ST.w, ZC + ST.w, (i + 1) * RISE);
  for (const s of [f, up]) { Q(s, ST.x0, LAND_X, ZC - ST.half, ZC + ST.half, LAND_Y); for (const k of [-1, 1]) for (let i = 0; i < ST.n2 - 1; i++) { const a = ZC + k * (ST.w + ST.wall), b = ZC + k * ST.half; Q(s, LAND_X + i * ST.t2, LAND_X + (i + 1) * ST.t2, Math.min(a, b), Math.max(a, b), LAND_Y + (i + 1) * RISE); } }
  Q(up, GAL_X, H.x0, ZC - ST.half, ZC + ST.half, GAL_Y);
  for (const s of [w, wu]) { const lo = LAND_Y - 1, hi = GAL_Y + 3; for (const k of [-1, 1]) { const z = ZC + k * (ST.w + 0.13); wall(s, [LAND_X - 0.13, z], [GAL_X, z], s === w ? -0.5 : lo, hi); if (s === w) wall(s, [GAL_X, z], [H.x0, z], -0.5, hi); wall(s, [ST.x0, ZC + k * ST.half], [H.x0, ZC + k * ST.half], lo, hi); } wall(s, [ST.x0 + 0.25, ZC - ST.half], [ST.x0 + 0.25, ZC + ST.half], lo, hi); }
  { const x = LAND_X - 1.05; for (const s of [w, wu]) { wall(s, [x - 0.2, ZC], [x + 0.2, ZC], LAND_Y, LAND_Y + 1.7); wall(s, [x, ZC - 0.2], [x, ZC + 0.2], LAND_Y, LAND_Y + 1.7); } }
  wall(wu, [GAL_X + 0.1, ZC - ST.w - 0.13], [GAL_X + 0.1, ZC + ST.w + 0.13], GAL_Y, GAL_Y + 3); 
  // the first floor's rooms: floors, walls open at the doors that lead to a built room, columns, furniture
  { const y = GAL_Y, y1 = y + 3, D = DOORS_UP, has = (k) => k in UPROOMS, ln = (ax, at, a, b, ds) => line(ax, at, a, b, ds, wu, y, y1); ln('x', H.x0 - 0.05, ZC - ST.half, ZC + ST.half, [D.stair]);
    const doors = { hall: { N: [D.dining, D.passageN], S: [D.family, D.passage], W: [D.stair], E: has('ceremonies') ? [D.ceremonies] : [] }, family: { N: [D.family], S: [], W: [], E: [] }, ceremonies: { N: [], S: [], W: [D.ceremonies], E: [] }, dining: { N: [], S: [D.dining], W: [], E: [] }, passage: { N: [D.passage], S: [D.resting], W: [], E: [] }, resting: { N: [D.resting], S: [], W: [], E: [] }, passageN: { N: [D.queen], S: [D.passageN], W: [], E: [] }, queen: { N: [], S: [D.queen], W: [], E: [] } };
    for (const k in UPROOMS) { const [r, P] = UPROOMS[k], d = doors[k]; Q(up, r.x0, r.x1, r.z0, r.z1, y); ln('z', r.z0, r.x0, r.x1, d.N); ln('z', r.z1, r.x0, r.x1, d.S); ln('x', r.x0, r.z0, r.z1, d.W); ln('x', r.x1, r.z0, r.z1, d.E); for (const [, x, z, , a, b] of P) { const c = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]; for (let i = 0; i < 4; i++) wall(wu, c[i], c[(i + 1) % 4], y, y + 1.2); } }
    for (const [k, d] of Object.entries(D)) { if (k !== 'stair' && !has(k)) continue; const h = d.w / 2; if (d.axis === 'x') { Q(up, d.a - 0.06, d.b, d.c - h, d.c + h, y); for (const q of [-h, h]) wall(wu, [d.a - 0.05, d.c + q], [d.b, d.c + q], y, y1); } else { Q(up, d.c - h, d.c + h, d.a, d.b, y); for (const q of [-h, h]) wall(wu, [d.c + q, d.a], [d.c + q, d.b], y, y1); } }
    for (const x of UP.colX) for (const z of UP.colZ) { const r = UP.colR + 0.16; for (const [a, b] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) wall(wu, [x - r * a, z - r * b], [x + r * a, z + r * b], y, y1); } }
  const mk = (s, n) => { const m = s.mesh(flat, n, false); m.layers.set(LAYER); m.castShadow = false; return m; }; return { floor: mk(f, 'wp-in-floor'), upper: mk(up, 'wp-in-upper'), walls: mk(w, 'wp-in-walls'), wallsUp: mk(wu, 'wp-in-walls-upper') };
}

export function build(env) {
  const g = placed('white-palace-interior'), M = materials(), eye = new Vector3(); let W = null, rooms = null, light = null, loading = null, lift = null; const extra = {}, over = {};
  // until the rooms are there, the open leaves of the entrance show only the dark inside
  const plug = new Soup(); plug.quad([PORCH_BACK - 0.5, 0, ZC + 1.2], [PORCH_BACK - 0.5, 0, ZC - 1.2], [PORCH_BACK - 0.5, 3, ZC - 1.2], [PORCH_BACK - 0.5, 3, ZC + 1.2]); const dark = plug.mesh(M.inside, 'wp-in-dark', false); g.add(dark);
  // made in slices, and hidden till their shapes, textures and shaders are on the graphics card: nothing stops on the way in
  let want = null, todo = null; const share = () => (want && !(want === 'base' ? rooms : extra[want] || over[want.slice(3)]) ? 14 : 6);
  const ahead = async (o) => { o.visible = false; o.updateMatrixWorld(true); await sliced(handOver(o, env?.scene, env?.renderer), share); await env?.warm?.(o); };
  const make = async (r) => { const o = await sliced(r.steps(), share); o.visible = false; o.userData.late = true; rooms.add(o); await ahead(o); (r.up ? over : extra)[r.up ? r.id.slice(3) : r.id] = o; };
  const load = () => loading ||= import('./rooms/index.js').then(async (m) => { light = m.light; light.day.value = g.userData.day ?? 1; const o = await sliced(m.steps(), share); g.add(o); await ahead(o); rooms = o; g.userData.built = rooms; dark.visible = false; todo = queue(make, () => want); todo.push(m.ROOMS); });
  // the first floor's rooms, once the visitor is in the hall (or put there by the map)
  const loadUp = () => lift ||= load().then(() => import('./rooms/upper/index.js')).then((m) => { todo.push(m.UPPER.map((r) => ({ id: 'up ' + r.id, up: true, steps: r.steps }))); });
  const near = (cam) => { const [x, z] = toLocal(cam.position.x, cam.position.z), y = cam.position.y - FLOOR_Y; eye.set(x, y, z); if (roomAt(x, z, y) || upAt(x, z, y)) return 0; return x > ST.x0 && x < PORCH_BACK && z > H.z0 - 6 && z < H.z1 + 6 && y > -1 && y < 14 ? 0 : Math.hypot(Math.max(0, x - PORCH_BACK, PORCH_BACK - 12 - x), z - ZC, y - 1.6); };
  g.userData.load = () => load().then(loadUp).then(() => todo.done()); g.userData.over = over;
  // is the eye under the roof with the open entrance out of its view? (the scene then leaves the park undrawn)
  let wasUp = null; const dir = new Vector3(); g.userData.shut = (cam) => { if (!rooms) return false; const [x, z] = toLocal(cam.position.x, cam.position.z), y = cam.position.y - FLOOR_Y; if (roomAt(x, z, y) || upAt(x, z, y)) return true; if (!(x > ST.x0 && x < V.x0 && z > H.z0 - 5.4 && z < H.z1 + 5.4 && y > 0 && y < ST.ceil) || (x > H.x0 && y > H.ceil)) return false; if (y > LAND_Y + 2.3) return true;
    cam.getWorldDirection(dir); const [dx, dz] = toLocal(dir.x, dir.z), a = PORCH_BACK - x, b = ZC - z, L = Math.hypot(a, b); return (dx * a + dz * b) / L < 0.25; };
  g.userData.update = (t, dt, cam) => { const d = near(cam), r0 = roomAt(eye.x, eye.z, eye.y), u0 = upAt(eye.x, eye.z, eye.y); want = u0 ? 'up ' + u0 : r0 || (d === 0 ? 'base' : null); if (d < EARLY) load(); if (d === 0) loadUp(); if (!rooms) return; const on = d < NEAR + 4; if (rooms.visible !== on) { rooms.visible = on; dark.visible = !on; } light.eye.value.copy(eye); light.eyeUp.value.set(eye.x, eye.y - GAL_Y, eye.z);
    const inStair = eye.x > ST.x0 && eye.x < H.x0 && Math.abs(eye.z - ZC) < ST.half, u = upAt(eye.x, eye.z, eye.y); 
    for (const k in over) over[k].visible = u ? SEENUP[u].includes(k) && !((k === 'resting' || k === 'queen') && u === 'hall' && eye.x > -3.6) && !(k === 'hall' && u === 'resting' && (eye.x < -11.6 || eye.z > 14)) && !(k === 'hall' && u === 'queen' && eye.x < -12) : inStair && (k === 'hall' || k === 'ceremonies') && eye.y > LAND_Y + 2; if (u !== wasUp) { wasUp = u; for (const o of rooms.children) if (!/^stair/.test(o.name) && !o.userData.late) o.visible = !u; }
    const at = roomAt(eye.x, eye.z, eye.y), hall = !at && eye.x > ST.x0 && eye.x < PORCH_BACK && eye.z > H.z0 - 6 && eye.z < H.z1 + 6 && eye.y < H.ceil; for (const k in extra) extra[k].visible = at ? SEEN[at].includes(k) : hall && !(k === 'great' && eye.x > AX + 4 && eye.z > H.z0) && !(k === 'office' && eye.x < AX - 4 && eye.z > H.z0) && !(k === 'games' && eye.z < H.z1 - 1.5) && !(k === 'corridor' && eye.z > H.z0 + 1.5); };
  g.userData.applyColors = (col, night, sky) => { const v = sky?.sunAlt != null ? Math.min(1, Math.max(0, (sky.sunAlt + 5) / 14)) : 1 - night; g.userData.day = v; if (light) light.day.value = v; };
  if (env?.standalone) load();
  // explore's walking shapes, made on first use
  g.userData.walk = () => { if (!W) { W = walk(PIECES); for (const m of Object.values(W)) g.add(m); g.updateMatrixWorld(true); } return W; };
  return g;
}
