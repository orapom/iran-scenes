// All buildings of the city of 2500 BC in one list with their places, heights and a grid to find them by: the excavated ones (plan/whole.js)
// and the inferred houses (plan/city.js, planned by house.js when first asked for). `at(x, z)`: the building over a point.
import { WHOLE } from './known.js';
import { CITY } from '../plan/city.js';
import { VIEW } from '../plan/index.js';
import { house, hut } from './house.js';
import { then } from './land.js';
import { hash } from './mesh.js';
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
export const NAMES = { b1: ['ساختمان ۱', 'Building 1'], b1w: ['کارگاه‌های ساختمان ۱', 'Workshop block of Building 1'], b20: ['ساختمان ۲۰ (حدود ۲۳۰۰ پ.م، دیرتر)', 'Building 20 (about 2300 BC, later)'], burnt: ['ساختمان سوخته (۲۴۰۰ تا ۲۳۰۰ پ.م، دیرتر)', 'Burnt Building (2400-2300 BC, later)'], a26: ['راستهٔ محدودهٔ ۲۶ (دیرتر)', 'Lane of Area 26 (later)'], w28: ['کارگاه ۲۸', 'Workshop 28'], found: ['خانهٔ پی‌ها', 'House of the Foundations'], pit: ['خانهٔ گودال', 'House of the Pit'], stairs: ['خانهٔ پلکان‌ها', 'House of the Stairs'], xh: ['ساختمان XH-XC', 'Building XH-XC'], north: ['اتاق‌های شمالی بخش مسکونی', 'North rooms of the residential area'], b33: ['ساختمان ۳۳', 'Building 33'], cq: ['محصورهٔ بخش مرکزی', 'Walled compound of the Central Quarters'], b33up: ['طبقهٔ بالای ساختمان ۳۳', 'Upper floor of Building 33'] };
const box = (E) => { const X = E.flat().map((p) => p[0]), Z = E.flat().map((p) => p[1]); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; };
// a plan in its own metres laid into the scene: corner at x, z, turned west of north
function placed(B, x, z, t) {
  const c = Math.cos(t), s = Math.sin(t), at = ([u, v]) => [x + u * c + v * s, z - u * s + v * c], R = (g) => g.map((r) => r.map(at));
  return { ...B, rooms: B.rooms.map((r) => ({ ...r, p: r.p.map(at), box: [...at(r.box), r.box[2], r.box[3], r.box[4] - t] })), doors: B.doors.map((d) => ({ ...d, c: at(d.c), u: [d.u[0] * c + d.u[1] * s, d.u[1] * c - d.u[0] * s] })), faces: B.faces.map((f) => [...at([f[0], f[1]]), ...at([f[2], f[3]]), ...f.slice(4)]), roofs: B.roofs.map((f) => ({ l: f.l, whole: f.whole.map(R), inner: f.inner.map(R), rim: f.rim.map(R) })), env: R(B.env) };
}
export function makeTown() {
  const L = [], grid = new Map(), C = 24, put = (T, b) => { for (let i = Math.floor(b[0] / C); i <= Math.floor(b[2] / C); i++) for (let j = Math.floor(b[1] / C); j <= Math.floor(b[3] / C); j++) { const k = i * 4096 + j; let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(T); } };
  for (const [id, B] of Object.entries(WHOLE)) {
    const b = box(B.env), V = []; for (const q of B.rooms) V.push(then(q.box[0], q.box[1], 9)); V.sort((p, q) => p - q);
    // floors at the ground's middle height; Building 1's court is measured (0.4 m under the eye of the set view)
    const base = id === 'b1' ? VIEW.y - 0.4 : id === 'b1w' ? VIEW.y + 0.5 : id === 'cq' ? V[V.length >> 1] + 0.1 : V[Math.floor(V.length * 0.6)] + 0.12;
    if (id === 'b1') B.stairs.forEach((s, i) => { if (!i) { s.y0 = 0; s.y = 1.5; s.n = 9; s.w = 2.82; } }); if (id === 'b20') B.hearthSize = 1.14;
    const T = { id, B, base, known: true, box: b, x: (b[0] + b[2]) / 2, z: (b[1] + b[3]) / 2, r: Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, seed: id.length * 31 + b[0], turn: 0, ox: 0, oz: 0 }; L.push(T); put(T, [b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6]);
  }
  // Building 33: a second floor over its centre (a hypothesis of the excavators)
  { const T = L.find((t) => t.id === 'b33'); T.up = placed(hut(33, [0, 0, 10.4, 5], 2.4), 130.2, -441.2, 0.12); }   // a second floor over its centre: a hypothesis of the excavators, its size ours
  const moved = L.filter((t) => t.id === 'cq'), touch = (E, x, z, W, D, c, s) => { for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const u = a * (W / 2 + 1), v = b * (D / 2 + 1); if (poly(E, x + u * c + v * s, z - u * s + v * c) > -0.2) return true; } return false; };
  const A = new Int16Array(bytes(CITY.at).buffer), S = bytes(CITY.size);
  for (let i = 0; i < CITY.n; i++) {
    const x = A[i * 3] / 10, z = A[i * 3 + 1] / 10, turn = A[i * 3 + 2] / 1000, W = S[i * 3] / 10, D = S[i * 3 + 1] / 10, r = Math.hypot(W, D) / 2, c = Math.cos(turn), s = Math.sin(turn), hx = (Math.abs(c) * W + Math.abs(s) * D) / 2, hz = (Math.abs(s) * W + Math.abs(c) * D) / 2;
    if (moved.some((q) => x > q.box[0] - hx - 1.4 && x < q.box[2] + hx + 1.4 && z > q.box[1] - hz - 1.4 && z < q.box[3] + hz + 1.4 && touch(q.B.env[0], x, z, W, D, c, s))) continue;   // (inferred houses where the compound stands now, known.js; the others keep their numbers)
    // the floor lies by the ground before the door, but no more than 35 cm off the middle of the plot: what is higher at the back is dug in, what is lower stands on a deeper wall
    const m = (then(x, z, 9) * 2 + then(x - s * D / 3, z + c * D / 3, 9) + then(x + s * D / 3, z - c * D / 3, 9)) / 4, sd = S[i * 3 + 2], du = sd === 1 ? W / 2 + 0.8 : sd === 3 ? -W / 2 - 0.8 : 0, dv = sd === 0 ? D / 2 + 0.8 : sd === 2 ? -D / 2 - 0.8 : 0, dl = then(x + du * c + dv * s, z - du * s + dv * c, 9), base = Math.min(m + 0.35, Math.max(m - 0.35, dl)) + 0.08 + 0.1 * hash(i, 5), T = { id: 'h' + i, i, base, known: false, box: [x - hx, z - hz, x + hx, z + hz], x, z, r, seed: i + 1, turn, W, D, c, s, side: S[i * 3 + 2], ox: x - c * W / 2 - s * D / 2, oz: z + s * W / 2 - c * D / 2, get B() { const B = house(i + 1, W, D, S[i * 3 + 2]); if (B.up) T.up = hut(i + 1, B.up.q, B.up.H); Object.defineProperty(T, 'B', { value: B, configurable: true, writable: true }); return B; } }; L.push(T); put(T, [T.box[0] - 2.4, T.box[1] - 2.4, T.box[2] + 2.4, T.box[3] + 2.4]);
  }
  const local = (T, x, z) => { if (T.known) return [x, z]; const u = x - T.ox, v = z - T.oz; return [u * T.c - v * T.s, u * T.s + v * T.c]; };
  const near = (x, z) => grid.get(Math.floor(x / C) * 4096 + Math.floor(z / C)) || [];
  // the building at a point, and how far inside its outer edge (m) for a plain house
  const over = (x, z, m = 0) => { for (const T of near(x, z)) { const b = T.box; if (x < b[0] - m || x > b[2] + m || z < b[1] - m || z > b[3] + m) continue; if (T.known) { if (T.B.env.some((r) => poly(r, x, z) > -m)) return T; } else { const [u, v] = local(T, x, z); if (u > -m && v > -m && u < T.W + m && v < T.D + m) return T; } } return null; };
  const inside = (T, x, z) => { if (T.known) { let e = -9; for (const r of T.B.env) e = Math.max(e, poly(r, x, z)); return e; } const [u, v] = local(T, x, z); return Math.min(u, v, T.W - u, T.D - v); };
  // the outer doorways of a building: where the ground is brought up (or down) to the threshold: [x, z, outward x, z, half its width, length of the ramp]
  const mouth = (T) => T.mouth ||= T.B.doors.filter((d) => d.out).map((d) => { const s = T.known ? (inside(T, d.c[0] + d.u[0], d.c[1] + d.u[1]) > inside(T, d.c[0] - d.u[0], d.c[1] - d.u[1]) ? -1 : 1) : T.side === 0 || T.side === 1 ? 1 : -1, out = (x, z) => (T.known ? [x, z] : [T.ox + x * T.c + z * T.s, T.oz - x * T.s + z * T.c]), a = out(d.c[0] + d.u[0] * s * d.t / 2, d.c[1] + d.u[1] * s * d.t / 2), b = out(d.c[0] + d.u[0] * s * (d.t / 2 + 1), d.c[1] + d.u[1] * s * (d.t / 2 + 1)), nx = b[0] - a[0], nz = b[1] - a[1]; return [...a, nx, nz, d.w / 2, Math.min(T.known ? 6 : 2.3, 1.1 + 3.2 * Math.abs(T.base - then(a[0] + nx * 1.5, a[1] + nz * 1.5, 1)))]; });
  // how far a building's walls go down below its floor: past the lowest ground round it
  const foot = (T) => { if (T.foot) return T.foot; let lo = T.base; for (const r of T.known ? T.B.env : [[[0, 0], [T.W, 0], [T.W, T.D], [0, T.D]].map(([u, v]) => [T.ox + u * T.c + v * T.s, T.oz - u * T.s + v * T.c])]) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) lo = Math.min(lo, then(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 3)); } return T.foot = Math.max(0.8, T.base - lo + 0.5); };
  return { list: L, near, over, inside, local, mouth, foot, cell: C };
}
export function poly(R, x, z) { let e = 1e9, s = -1; for (let a = 0, b = R.length - 1; a < R.length; b = a++) { const dx = R[b][0] - R[a][0], dz = R[b][1] - R[a][1], px = x - R[a][0], pz = z - R[a][1], t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, (px - dx * t) ** 2 + (pz - dz * t) ** 2); if (R[a][1] > z !== R[b][1] > z && px < dx * pz / dz) s = -s; } return Math.sqrt(e) * s; }
