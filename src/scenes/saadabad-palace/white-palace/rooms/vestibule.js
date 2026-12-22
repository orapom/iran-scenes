// The vestibule («پیش‌ورودی») between the porch doors and the entrance hall (white-palace-205, 208, 237; h39e16n 0:58-1:06): green
// panelled walls in blue and white bands, on each side a blue two-leaf door with oval panels between sconces, a grille over the
// radiator, a curved white console, gold drapery gathered over the glazed porch doors.
import { whole } from '../../slices.js';
import { wallAt } from '../geo.js';
import { Room } from './soup.js';
import { V, H } from './plan.js';
import { ZC, PORCH_DOORS, PORCH_BACK } from '../plan.js';
import { C, door, panelling, skirting, frame } from './joinery.js';
import { vestEnv, roomMaterials } from './index-light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-vestibule', name: { fa: 'پیش‌ورودی کاخ سفید', en: 'White Palace: vestibule' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 4.9, d: 6.2, h: 5.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (205, 208, 237)'], budget: { tris: 5000 },
};
export function* vestibuleSteps(M) {
  const s = new Room(), f = new Room(), d = new Room(), m = new Room(), cx = (V.x0 + V.x1) / 2, L = (V.x1 - V.x0) / 2, h = V.half, top = V.top;
  const vs = [0.42, 1.06, 4.0, top - 0.35], P = (at, u0, u1, v0, v1, c = C.blue) => { s.paint(c); s.pane(at, u0, u1, v0, v1, 0); };
  for (const k of [-1, 1]) { yield;   // the side walls; u runs so that the porch end is known on both
    const at = wallAt([cx, ZC + k * h], [0, -k]), e = -k, du = e * -0.1, a = 0.72, hd = 3.1;   // e: which way the porch lies along u
    yield; P(at, -L, du - a, 0, top); yield; P(at, du + a, L, 0, top); yield; P(at, du - a, du + a, hd, top); yield; door(s, (u, v, q) => at(u + du, v, q), a * 2, hd, { oval: true, over: 0.55 });
    yield; panelling(s, at, [-L, du - a - 0.14], vs); yield; panelling(s, at, [du + a + 0.14, L], vs); yield; panelling(s, at, [du - a - 0.14, du + a + 0.14], [3.26, 4.0, top - 0.35]); yield; skirting(s, at, -L, L, [[du - a - 0.14, du + a + 0.14]], 0.3);
    // the radiator's grille by the porch
    const g0 = e > 0 ? L - 1.35 : -L + 0.35, G = (u) => g0 + u; yield; frame(s, at, G(0), G(1), 0.44, 1.02, 0.06, 0.01, 0.045, C.blue, true); s.paint(0x3c3a30); yield; s.pane(at, G(0.06), G(0.94), 0.5, 0.96, 0.016); s.paint(0x8e8560); for (let i = 1; i < 11; i++) { yield; s.slab(at, G(0.06 + i * 0.08) - 0.006, G(0.06 + i * 0.08) + 0.006, 0.5, 0.96, 0.016, 0.026); } for (let i = 1; i < 6; i++) { yield; s.slab(at, G(0.06), G(0.94), 0.5 + i * 0.077 - 0.005, 0.5 + i * 0.077 + 0.005, 0.016, 0.024); }
    // the console on the hall's side: a marble top on two scrolled legs
    const c0 = e > 0 ? -L + 0.98 : L - 0.98; yield; m.at(cx + (k > 0 ? -1 : 1) * 0, 0, 0, 0, () => {}); const T = (u, v, q) => at(c0 + u, v, q); s.paint(0xdedccb); yield; s.slab(T, -0.62, 0.62, 0.86, 0.9, 0.02, 0.42); s.paint(0xc9cfae); yield; s.slab(T, -0.54, 0.54, 0.74, 0.86, 0.02, 0.36); for (const q of [-1, 1]) for (const z of [0.1, 0.33]) { yield; s.wire((u, v, w) => T(u, v, z + w), Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [q * (0.5 + 0.06 * Math.sin(t * 6.28) - 0.12 * t), 0.76 - 0.76 * t]; }), 0.055, -0.028, 0.028); } yield; s.wire((u, v, w) => T(u, v, 0.33 + w), Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [-0.42 + 0.84 * t, 0.66 - 0.1 * Math.sin(t * 3.14) + 0.03 * Math.sin(t * 18)]; }), 0.05, -0.02, 0.02);
  }
  // the wall to the hall (seen looking back) and the porch wall round the outer door
  const w = wallAt([V.x0, ZC], [1, 0]), o = wallAt([V.x1, ZC], [-1, 0]), e = H.eDoor, dh = H.eDoorH; yield; P(w, -h, -e, 0, top); yield; P(w, e, h, 0, top); yield; P(w, -e, e, dh, top); yield; frame(s, w, -e - 0.14, e + 0.14, 0, dh + 0.14, 0.14, -0.01, 0.05, C.white); for (const [a, b] of [[-h, -e - 0.14], [e + 0.14, h]]) { yield; panelling(s, w, [a, b], vs); } yield; skirting(s, w, -h, h, [[-e - 0.14, e + 0.14]], 0.3);
  const pw = PORCH_DOORS.centre.w / 2, ph = PORCH_DOORS.centre.h, q = V.x1 - PORCH_BACK + 0.24; yield; P(o, -h, -pw, 0, top); yield; P(o, pw, h, 0, top); yield; P(o, -pw, pw, ph, top); for (const [a, b] of [[-h, -pw], [pw, h]]) { yield; panelling(s, o, [a, b], vs); } s.paint(C.white); for (const k of [-1, 1]) { yield; s.quad(o(k * pw, 0, 0), o(k * pw, 0, q), o(k * pw, ph, q), o(k * pw, ph, 0)); } yield; s.quad(o(-pw, ph, 0), o(pw, ph, 0), o(pw, ph, q), o(-pw, ph, q));
  // the inner faces of the porch doors: the two side leaves and the barred top light (door.js has the outside)
  { const at = wallAt([PORCH_BACK - 0.3, ZC], [-1, 0]), T = ph * 0.66, lw = (2 * pw - 0.2) / 4; s.paint(C.white); yield; s.slab(at, -pw, pw, T - 0.07, T + 0.07, -0.03, 0.03); yield; s.slab(at, -pw, pw, ph - 0.1, ph, -0.03, 0.03); for (const k of [-1, 1]) { yield; const a = Math.min(k * pw, k * lw), b = Math.max(k * pw, k * lw), S = (u0, u1, v0, v1, e = 0.02) => s.slab(at, u0, u1, v0, v1, -0.03, e); yield; S(a, a + 0.13, 0, ph); yield; S(b - 0.13, b, 0, T); yield; S(a, b, 0, 0.78); yield; S(a, b, T - 0.2, T); yield; S(a + 0.22, b - 0.22, 0.2, 0.6, 0.035); yield; S(k * pw - (k > 0 ? 0.12 : 0), k * pw + (k > 0 ? 0 : 0.12), 0, ph); } for (let i = 1; i < 4; i++) { yield; s.slab(at, -pw + (i * pw) / 2 - 0.03, -pw + (i * pw) / 2 + 0.03, T, ph, -0.03, 0.02); } }
  // the drapery: a pole, three swags, a gathered tail at each side
  d.paint(0xa38450); for (let i = 0; i < 3; i++) { yield; const u0 = -pw - 0.1 + (i * (2 * pw + 0.2)) / 3, W = (2 * pw + 0.2) / 3; for (let a = 0; a < 12; a++) for (let b = 0; b < 5; b++) { yield; const Q = (x, y) => { const sag = Math.sin((x / 12) * Math.PI), v = 4.72 - (y / 5) * (0.16 + 0.62 * sag) , bulge = 0.1 + 0.12 * Math.sin((y / 5) * Math.PI) * sag; return [o(u0 + (x / 12) * W, v, bulge), [0.4 * (y / 5) * 3 + 0.02 * x, v]]; }, c = [Q(a, b), Q(a + 1, b), Q(a + 1, b + 1), Q(a, b + 1)]; yield; d.quad(...c.map((t) => t[0]), c.map((t) => t[1])); } }
  for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { yield; const v0 = 4.72 - i * 0.44, v1 = v0 - 0.44, W = (v) => 0.16 + 0.34 * Math.abs((v - 1.7) / 3.02) ** 0.8, u = k * (pw + 0.12), Q = (t, v) => o(u - k * t * W(v), v, 0.1 + 0.05 * Math.sin(t * 9)); for (let j = 0; j < 4; j++) { yield; d.quad(Q(j / 4, v1), Q((j + 1) / 4, v1), Q((j + 1) / 4, v0), Q(j / 4, v0), [[j * 0.09, v1], [(j + 1) * 0.09, v1], [(j + 1) * 0.09, v0], [j * 0.09, v0]]); } }
  // ceiling on a cove, floor
  s.paint(0xebe8dc); const X0 = V.x0, X1 = V.x1, za = ZC - h, zb = ZC + h, r = 0.25; yield; s.quad([X0 + r, top + 0.2, za + r], [X1 - r, top + 0.2, za + r], [X1 - r, top + 0.2, zb - r], [X0 + r, top + 0.2, zb - r]); const a4 = [[X0, za], [X1, za], [X1, zb], [X0, zb]], b4 = [[X0 + r, za + r], [X1 - r, za + r], [X1 - r, zb - r], [X0 + r, zb - r]]; for (let i = 0; i < 4; i++) { yield; const j = (i + 1) % 4; yield; s.quad([a4[i][0], top, a4[i][1]], [a4[j][0], top, a4[j][1]], [b4[j][0], top + 0.2, b4[j][1]], [b4[i][0], top + 0.2, b4[i][1]]); }
  f.paint(0xd8cdb6); yield; f.quad([X0, 0.002, zb], [PORCH_BACK, 0.002, zb], [PORCH_BACK, 0.002, za], [X0, 0.002, za], [[X0, zb], [PORCH_BACK, zb], [PORCH_BACK, za], [X0, za]]);
  const out = []; yield; out.push(s.mesh(M.paint, 'vestibule')); yield; out.push(f.mesh(M.floor, 'vestibule-floor')); yield; out.push(d.mesh(M.drape, 'vestibule-drapery')); return out;
}
export const vestibule = (M) => whole(vestibuleSteps(M));
export function build() { return vestibule(roomMaterials(vestEnv()))[0]; }
