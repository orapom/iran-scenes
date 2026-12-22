// The Green Palace's entrance stair: ten risers of honey-coloured wood up to the columns, two crimson runners held by brass rods, a bare strip with pale nosings between them, stepped
// plinths along the sides (green-palace-099, 107, 156, 182); and its balustrade of dark carved wood: guards of the Achaemenid reliefs in linked ovals, rosettes and lotus flowers
// between them, under a moulded rail that ends in square newels (107, 216, 217).
import { solo } from '../../white-palace/rooms/props/kit.js';
import { ST, HALL } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-stair', name: { fa: 'پلکان و نردهٔ کنده‌کاری', en: 'Green Palace: stair and carved balustrade' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 4.16, d: 3.4, h: 2.8 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (099, 107, 156, 182, 216, 217)'], budget: { tris: 60000 },
};
const HONEY = 0x9a6230, PALE = 0xb7ab96, DARK = 0x2c160c, MID = 0x45220f, RED = 0x561022;
const stepY = (i) => -i * ST.rise, noseZ = (i) => ST.nose + i * ST.t;
export function stair(B) {
  const W = B.wood, R = B.velvet, G = B.gilt, X = HALL.x; for (let i = 0; i < ST.n; i++) {
    const y = stepY(i), y1 = y - ST.rise, z = noseZ(i), zb = i ? z - ST.t : z - 0.24; const strip = (a, b, hex) => { W.paint(hex); W.box(a, y1, zb - 0.05, b, y, z, 'zy'); W.box(a, y - 0.035, z, b, y, z + 0.022, 'z'); };
    strip(-ST.edge, -ST.carpet[0], HONEY); strip(ST.carpet[0], ST.edge, HONEY); strip(-ST.carpet[0], ST.carpet[0], 0x8e5730); W.paint(PALE).box(-0.43, y - 0.032, z - 0.02, 0.43, y + 0.006, z + 0.03, 'z');
    for (const s of [-1, 1]) { const a = s > 0 ? ST.carpet[0] + 0.03 : -ST.carpet[1], b = s > 0 ? ST.carpet[1] : -ST.carpet[0] - 0.03, uv = [[a, 0], [b, 0], [b, 0.2], [a, 0.2]]; R.paint(RED); R.quad([a, y + 0.008, z + 0.03], [b, y + 0.008, z + 0.03], [b, y + 0.008, zb], [a, y + 0.008, zb], uv); R.ao = 0.78; R.quad([a, y1, z + 0.008], [b, y1, z + 0.008], [b, y, z + 0.03], [a, y, z + 0.03], uv); R.ao = 1; G.paint(0xa8854a).tube([[a - 0.03, y1 + 0.014, z + 0.02], [b + 0.03, y1 + 0.014, z + 0.02]], 0.007, 5); }
    // the plinth blocks beside the steps, and the wall behind the balustrade
    for (const s of [-1, 1]) { const a = Math.min(s * ST.edge, s * (ST.rail - 0.02)), b = Math.max(s * ST.edge, s * (ST.rail - 0.02)); W.paint(MID); W.box(a, y1 - 0.02, z - ST.t, b, y + 0.1, z + 0.02, 'zy'); W.paint(0x5a2e15).box(a - (s < 0 ? 0 : 0.012), y + 0.1, z - ST.t, b + (s < 0 ? 0.012 : 0), y + 0.13, z + 0.032, 'z'); }
  }
}
// a guard in the manner of the Persepolis reliefs, in profile, 1 high and centred at 0: robe with folds, crown or cap, spear, bow case; f: which way he looks
export function guard(S, at, f = 1, kind = 0, k = 1) { const T = (P, R, n = 6) => S.tube(P.map(([u, v, d]) => at(f * u, v - 0.5, d)), Array.isArray(R) ? R.map((r) => r * k) : R * k, n);
  T([[0, 0.03, 0.02], [0.01, 0.25, 0.035], [0, 0.45, 0.04], [-0.01, 0.62, 0.045], [0, 0.75, 0.04]], [0.155, 0.135, 0.105, 0.125, 0.07], 8); for (let i = -2; i <= 2; i++) T([[i * 0.05, 0.05, 0.135], [i * 0.03 + 0.02, 0.4, 0.13]], 0.012, 4); T([[-0.12, 0.42, 0.09], [0.12, 0.44, 0.1]], 0.02, 5);
  T([[0.005, 0.76, 0.05], [0.015, 0.83, 0.055], [0.015, 0.89, 0.05]], [0.05, 0.068, 0.055], 7); T([[0.05, 0.8, 0.06], [0.075, 0.755, 0.055]], [0.035, 0.018], 5); T([[0.06, 0.845, 0.06], [0.095, 0.83, 0.055]], [0.014, 0.008], 5); T([[-0.045, 0.82, 0.05], [-0.075, 0.775, 0.045]], [0.04, 0.03], 5); T([[0, 0.89, 0.05], [0, kind ? 0.99 : 0.95, 0.05]], kind ? [0.06, 0.075] : [0.068, 0.055], 8);
  T([[-0.06, 0.66, 0.11], [0.05, 0.55, 0.14], [0.17, 0.58, 0.12]], [0.045, 0.036, 0.025], 6); T([[0.17, 0.05, 0.1], [0.17, 1.0, 0.1]], 0.012, 5); T([[0.17, 0.98, 0.1], [0.17, 1.03, 0.1], [0.17, 1.1, 0.1]], [0.012, 0.028, 0.004], 5); if (kind) T([[-0.13, 0.5, 0.07], [-0.2, 0.72, 0.06], [-0.13, 0.86, 0.05]], [0.03, 0.035, 0.015], 5); for (const k of [-0.05, 0.09]) T([[k - 0.05, 0.015, 0.05], [k + 0.07, 0.012, 0.06]], [0.035, 0.018], 5); }
const oval = (a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * 6.2832) * a, Math.sin((i / n) * 6.2832) * b]);
// the carved panel along the slope: at(u, v, d), u along the rail (0..L), v up from the lower rail; both faces carved
export function balustrade(B, x, s) {
  const S = B.wood, z0 = noseZ(0) + 0.1, z1 = noseZ(9) - 0.02, k = -ST.rise / ST.t, L = z1 - z0, y0 = 0.16, H = 0.74, at = (u, v, d) => [x - s * d, y0 + k * (u + 0.1) + v, z0 + u], T = (P, R, n = 6, hex = DARK) => { S.paint(hex); S.tube(P.map((p) => at(...p)), R, n); };
  const bar = (v, w, h, hex) => { S.paint(hex); for (const [a, b] of [[-w, w]]) { const q = (u, vv, d) => at(u, vv, d); S.quad(q(0, v + h, a), q(0, v + h, b), q(L, v + h, b), q(L, v + h, a)); S.quad(q(0, v, b), q(L, v, b), q(L, v + h, b), q(0, v + h, b)); S.quad(q(L, v, a), q(0, v, a), q(0, v + h, a), q(L, v + h, a)); S.quad(q(0, v, a), q(L, v, a), q(L, v, b), q(0, v, b)); } };
  bar(-0.06, 0.05, 0.09, MID); bar(H - 0.02, 0.05, 0.05, DARK); bar(H + 0.03, 0.075, 0.03, MID); bar(H + 0.06, 0.06, 0.03, 0x4e2813);
  const n = 7, p = L / n; for (let i = 0; i < n; i++) { const c = (i + 0.5) * p, m = 0.03 + H / 2, A = p * 0.335, C = H * 0.44; for (const [q, r, hex] of [[1, 0.021, DARK], [0.84, 0.010, MID]]) T(oval(A * q, C * q).map(([u, v]) => [c + u, m + v, 0]), r, 6, hex); 
    // the oval's ground, pale guard on both faces
    S.paint(0x1e0e07); const O = oval(A * 0.82, C * 0.82, 20); for (let j = 0; j < 20; j++) for (const d of [0.008, -0.008]) S.tri(at(c, m, d), at(c + O[j][0], m + O[j][1], d), at(c + O[j + 1][0], m + O[j + 1][1], d)); for (const e of [1, -1]) { S.paint(0x5c2f15); const h = C * 1.42; guard(S, (u, v, d) => at(c + u * h, m + v * h, e * (0.004 + d * h * 0.5)), 1, i % 2, h * 0.92); }
    // between two ovals: a rosette, a lotus over it and one under it
    if (i < n - 1) { const u = (i + 1) * p; for (const e of [1, -1]) { S.paint(DARK); const R = 0.062, N = 20; for (let j = 0; j < N; j++) { const a = (j / N) * 6.2832, b = ((j + 1) / N) * 6.2832, P = (t, r, d) => at(u + Math.cos(t) * r, m + Math.sin(t) * r, e * d); S.quad(P(a, R, 0.0), P(b, R, 0.0), P(b, R * 0.9, 0.034), P(a, R * 0.9, 0.034)); S.quad(P(a, R * 0.9, 0.034), P(b, R * 0.9, 0.034), P(b, R * 0.55, 0.022), P(a, R * 0.55, 0.022)); S.tri(P(a, R * 0.55, 0.022), P(b, R * 0.55, 0.022), P(a, 0, 0.042)); } }
      for (const g of [1, -1]) { T([[u, m + g * 0.055, 0], [u, m + g * 0.15, 0]], [0.028, 0.016], 6, MID); for (const j of [-1, 0, 1]) T([[u, m + g * 0.14, 0], [u + j * 0.05, m + g * 0.21, 0], [u + j * 0.085, m + g * (j ? 0.27 : 0.33), 0]], [0.018, 0.024, 0.006], 6, DARK); } } }
  for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.02, Math.max(0.02, i * p)); if (i === 0 || i === n) T([[u, 0, 0], [u, H, 0]], 0.03, 6, DARK); }
}
// a square newel: plinth, carved shaft with corner half-balusters, broad cap; its foot at y
function newel(B, x, z, y, h, w = 0.135) { const S = B.wood; S.paint(MID).box(x - w * 1.12, y, z - w * 1.12, x + w * 1.12, y + 0.16, z + w * 1.12); S.paint(DARK).box(x - w * 0.8, y + 0.16, z - w * 0.8, x + w * 0.8, y + h - 0.14, z + w * 0.8); for (const a of [-1, 1]) for (const b of [-1, 1]) S.lathe(x + a * w * 0.8, z + b * w * 0.8, [[0.03, y + 0.16], [0.042, y + 0.2], [0.022, y + 0.26], [0.045, y + 0.4], [0.03, y + h * 0.55], [0.05, y + h * 0.66], [0.028, y + h - 0.2], [0.045, y + h - 0.14]], 10);
  S.paint(MID).box(x - w * 1.1, y + h - 0.14, z - w * 1.1, x + w * 1.1, y + h - 0.09, z + w * 1.1); S.box(x - w * 1.35, y + h - 0.09, z - w * 1.35, x + w * 1.35, y + h - 0.045, z + w * 1.35); S.paint(0x4e2813).box(x - w * 1.45, y + h - 0.045, z - w * 1.45, x + w * 1.45, y + h, z + w * 1.45); }
export function rails(B) { for (const s of [-1, 1]) { const x = s * (ST.rail + 0.02); balustrade(B, x, s); newel(B, x - s * 0.03, noseZ(0) + 0.09, -0.35, 1.0, 0.1); newel(B, x - s * 0.1, noseZ(9) + 0.09, HALL.y, 1.4, 0.13); } }
export const NEWEL = [-1, 1].map((s) => [s * (ST.rail - 0.08), noseZ(9) + 0.09]);
export function build() { return solo((B) => { stair(B); rails(B); }, 2); }
