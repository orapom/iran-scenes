// The start of North Shohada Street, north of the square (com-north-shohada-street-of-kazerun, -1, -2): the three-storey corner building of pale stone
// whose front bends inwards, with its grey metal band; the glass block beyond it, still in scaffolding and green net; orange trees on both kerbs, cars
// nose to tail; two planted triangles (their outlines from OpenStreetMap). The depth and exact place of both buildings are INFERRED to about 8 m; all signs are blank.
import { Group, ShapeUtils, Vector2, Vector3, CatmullRomCurve3 } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { STREETS, LANES, ALLEYS, distTo } from './layout.js';
import { rng } from '../../tex.js';
import { park } from './fleet.js';
import { COLS } from './car.js';
import { pole } from './square-street.js';
import { draw as moto } from './motorbike.js';
export const meta = {
  id: 'kazerun-bazaar/north-street', name: { fa: 'آغاز خیابان شهدای شمالی', en: 'Start of North Shohada Street' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 70, d: 50, h: 21 }, sources: ['places/kazerun-bazaar/NOTES.md#north-shohada-street'], budget: { tris: 30000 },
};
const en = (L) => L.map(([e, n]) => [e, -n]);
// fronts from left to right as seen from the street
const smooth = (P, n) => new CatmullRomCurve3(P.map(([x, z]) => new Vector3(x, 0, z))).getSpacedPoints(n).map((p) => [p.x, p.z]);
const BANK = smooth(en([[-125, 152.5], [-119, 155.5], [-113, 157], [-107, 157.4], [-101, 157.8], [-95, 158.9], [-89, 161.2], [-84, 164.8], [-79.3, 168.9], [-75.8, 174.2]]), 34), GLASS = en([[-68, 178], [-52.5, 195.5]]);
const back = (F, d) => { const a = F[0], b = F[F.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; return [[b[0] + n[0] * d, b[1] + n[1] * d], [a[0] + n[0] * d, a[1] + n[1] * d]]; };
export const BB = [...BANK, ...en([[-84.5, 182.5], [-128.6, 165]])], GG = [...GLASS, ...back(GLASS, 26)];
const YARD = en([[-68, 178], [-61.6, 172.3], [-45.4, 189.2], [-52.5, 195.5]]), FRAME = en([[-111, 183], [-98, 185], [-100, 197], [-113, 195]]), MOUTH = en([[-75.8, 174.2], [-66.5, 165.5], [-60.5, 171.5], [-68, 178], [-87.5, 195.2], [-93, 190.5], [-84.5, 182.5]]);   // MOUTH: the alley between the two buildings   // the ground before the glass block; the concrete frame behind the corner building
const isIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const inNorth = (x, z, pad = 0) => [BB, GG, YARD, MOUTH, FRAME].some((P) => isIn(P, x, z) || (pad && distTo([...P, P[0]], x, z) < pad));
const NS = STREETS.find((s) => s.id === 'shohada-north');
const clear = (x, z, r) => !LANES.some((l) => distTo(l.pts, x, z) < l.w / 2 + r) && !ALLEYS.some((l) => distTo(l.pts, x, z) < l.w / 2 + r) && !STREETS.some((s) => s !== NS && distTo(s.pts, x, z) < s.w / 2 + r - 1);
export const northPosts = [];
export const NORTH_TREES = (() => { const L = [], r = rng(31); for (const e of [-1, 1]) for (let u = e > 0 ? 40 : 48; u < NS.path.len - 6; u += 5.2 + r() * 2.2) { const p = NS.path.at(u, e * (NS.w / 2 - 2.35)); if (clear(p[0], p[1], 2) && r() < 0.9) L.push([p[0], p[1], 'broad', 0.5 + r() * 0.16]); } return L; })();
export const ISLES = [en([[-89, 138], [-100, 133], [-112, 128], [-94, 115], [-91, 127]]), en([[-86, 149], [-98, 143], [-110, 138], [-122, 137], [-133, 138], [-127, 143], [-120, 146], [-111, 149], [-101, 150]])];
export const ISLE_TREES = en([[-93, 131], [-97.5, 126], [-104, 128.5], [-126, 140.5], [-116, 142.5], [-106, 144.5], [-97, 146.5], [-79, 158], [-74.5, 161.5], [-70, 167]]).map(([x, z], i) => [x, z, 'broad', 0.5 + (i % 3) * 0.07]);

// a flat front between a and b (left to right seen from outside): f(material, u0, y0, u1, y1, out, options)
function front(B, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-r[1], r[0]], P = (u, y, d = 0) => [a[0] + r[0] * u + n[0] * d, y, a[1] + r[1] * u + n[1] * d], yaw = Math.atan2(n[0], n[1]);
  return { L, P, yaw, q: (m, u0, y0, u1, y1, d, o) => B.of(m).quad(P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), o), bx: (m, u, y, w, h, d0, d1, o) => { const c = P(u, 0, (d0 + d1) / 2); B.of(m).box(c[0], y, c[2], w, h, d1 - d0, { yaw, skip: '', ...o }); } };
}
function roof(B, P, y, col) { const v = P.map((q) => new Vector2(q[0], -q[1])), b = B.of('house'), i0 = b.count; for (const q of P) b.v(q[0], y, q[1], 0, 1, 0, q[0], q[1], col, 1, 0); for (const t of ShapeUtils.triangulateShape(v, [])) { const [a, c, d] = t.map((k) => v[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; b.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); } }
const STONE = [0.93, 0.86, 0.73], GL = [0.03, 0.045, 0.045], GREY = [0.34, 0.35, 0.35];
function corner(B) {
  const H = 10.9, dark = { col: GL, lamp: 0.15 }, FR = { col: [0.2, 0.17, 0.14], lamp: 0.2 }, r = rng(12), n = BANK.length - 1, total = BANK.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - BANK[i][0], p[1] - BANK[i][1]), 0);
  const at = (u) => { const k = Math.max(0, Math.min(n - 1e-6, u / total * n)), i = Math.floor(k), t = k - i, a = BANK[i], b = BANK[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }, ON = (u, w) => {   // a straight frame set just before the curved wall, however it bends
    const a = at(u - w / 2), b = at(u + w / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], out = Math.max(0, ...[0.15, 0.3, 0.5, 0.7, 0.85].map((t) => { const c = at(u + (t - 0.5) * w); return (c[0] - a[0]) * m[0] + (c[1] - a[1]) * m[1]; })); return front(B, [a[0] + m[0] * out, a[1] + m[1] * out], [b[0] + m[0] * out, b[1] + m[1] * out]);
  };
  for (let i = 0; i < n; i++) {   // slabs of pale stone, no two of quite the same colour, on the smooth curve
    const f = front(B, BANK[i], BANK[i + 1]); for (let j = 0; j < 9; j++) { const k = 0.94 + r() * 0.1; f.q('white', 0, j ? j * H / 9 : -0.05, f.L, (j + 1) * H / 9, 0, { col: STONE.map((v, q) => v * (k + (q === 2 ? (r() - 0.5) * 0.04 : 0))), lamp: 0.35 }); } for (let j = 1; j < 9; j++) f.q('paint', 0, j * H / 9 - 0.006, f.L, j * H / 9 + 0.006, 0.004, { col: [0.55, 0.5, 0.42] }); if (i % 2) f.q('paint', -0.006, 0, 0.006, H, 0.004, { col: [0.55, 0.5, 0.42] });
  }
  const win = (u, y, w, h) => {   // broad sliding panes, pale blinds drawn behind some of them
    const f = ON(u, w), m = Math.max(2, Math.round(w / 1.25)), L = f.L; f.bx('body', L / 2, y, L, h, -0.1, 0.05, dark); for (let i = 0; i < m; i++) { const d = r() < 0.62 ? 1 : r() * 0.6; if (d > 0.15) f.q('paint', i * L / m, y + h * (1 - d), (i + 1) * L / m, y + h, 0.056, { col: ((k) => [0.3 * k, 0.31 * k, 0.28 * k])(0.75 + r() * 0.4), lamp: 0.35 }); }
    for (let i = 0; i <= m; i++) f.bx('paint', i * L / m, y, 0.055, h, 0, 0.09, FR); for (const v of [0, h]) f.bx('paint', L / 2, y + v - 0.03, L + 0.06, 0.06, 0, 0.09, FR); f.bx('white', L / 2, y - 0.1, L + 0.3, 0.07, 0, 0.16, { col: STONE, lamp: 0.3 });
  };
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) * total / 8; for (const y of [4.55, 8.0]) win(u, y, i === 1 || i === 6 ? 1.4 : i === 0 || i === 7 ? 2.4 : 4.9, 1.6);
    if (i === 2 || i === 3) { const f = ON(u, 4.6), L = f.L; f.bx('metal', L / 2, 0, L, 2.7, -0.1, 0.08, { col: [0.6, 0.6, 0.58], lamp: 0.4 }); for (let k = 0; k < 18; k++) f.bx('paint', L / 2, 0.08 + k * 0.146, L, 0.02, 0.08, 0.1, { col: [0.32, 0.32, 0.31], lamp: 0.4 }); const g = ON(u, 6); f.bx('paint', L / 2, 2.8, g.L, 0.62, 0, 0.4, { col: GREY, lamp: 0.5 }); f.bx('paint', L / 2, 2.72, g.L, 0.16, 0, 0.43, { col: [0.02, 0.2, 0.42], lamp: 0.7 }); } else win(u, 0.95, 2.4, 1.6);
  }
  // the grey metal band that hangs far out under the roof, its thin yellow and blue lines; the real one carries a firm's name
  const O = BANK.map((p, i) => { const a = BANK[Math.max(0, i - 1)], b = BANK[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), K = B.of('paint'), T = (i, y, d) => [BANK[i][0] + O[i][0] * d, y, BANK[i][1] + O[i][1] * d], D = 1.45;
  for (let i = 0; i < n; i++) { const strip = (y0, y1, d0, d1, o) => K.quad(T(i, y0, d0), T(i + 1, y0, d0), T(i + 1, y1, d1), T(i, y1, d1), o); strip(9.95, 11.5, D, D + 0.1, { col: GREY, lamp: 0.35 }); strip(9.93, 10.07, D + 0.02, D + 0.03, { col: [0.7, 0.66, 0.02], lamp: 0.8 }); strip(10.07, 10.42, D + 0.03, D + 0.05, { col: [0.03, 0.27, 0.42], lamp: 0.7 }); strip(9.75, 9.95, 0, D, { col: [0.5, 0.5, 0.48], sky: 0.35, lamp: 0.4 }); strip(11.5, 11.5, D + 0.1, -0.3, { col: [0.5, 0.5, 0.49] }); if (i % 4 === 2) K.bar(T(i, 10.45, D + 0.04), T(i, 11.48, D + 0.11), 0.02, { col: [0.2, 0.2, 0.2] }); }
  for (const i of [0, n]) { const q = [T(i, 9.75, 0), T(i, 9.95, D), T(i, 11.5, D + 0.1), T(i, 11.5, 0)]; if (!i) q.reverse(); K.quad(...q, { col: GREY, lamp: 0.3 }); }
  for (let i = n; i < BB.length; i++) { const f = front(B, BB[i], BB[(i + 1) % BB.length]); f.q('white', 0, -0.05, f.L, H + 0.3, 0, { col: STONE.map((v) => v * 0.92) }); if (i !== n + 1) for (let k = 0; k < 3; k++) for (const y of [1.2, 4.6, 8.1]) { f.bx('body', (k + 0.5) * f.L / 3, y, 1.4, 1.4, 0, 0.03, dark); f.bx('paint', (k + 0.5) * f.L / 3, y - 0.05, 1.55, 0.05, 0, 0.08, FR); } }
  roof(B, BB, H, [0.7, 0.68, 0.62]);
  for (const [e, k] of [[-112, 163], [-106, 165], [-97, 166]]) { B.of('paint').box(e, H, -k, 1.1, 1, 1, { yaw: 0.4, col: [0.5, 0.52, 0.5] }); }
}
// the concrete frame of an unfinished building above the corner building's roof, and the lattice mast far down the street (com-north-shohada-street-of-kazerun-1); how far off they stand is INFERRED
function behind(B) {
  const W = B.of('white'), c = { col: [0.66, 0.65, 0.62], lamp: 0.1 }, [a, b, , d] = FRAME, P = (u, v, y) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, y, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  for (const u of [0.03, 0.35, 0.65, 0.97]) for (const v of [0.03, 0.5, 0.97]) W.bar(P(u, v, 0), P(u, v, u > 0.5 ? 21.4 : 18.2), 0.42, c); const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = P(0.5, 0.5, 0); for (let i = 1; i < 6; i++) W.box(m[0], i * 3.2, m[2], 13.6, 0.34, 12.6, { yaw, skip: '', ...c }); const t = P(0.8, 0.5, 0); W.box(t[0], 18.9, t[2], 5.4, 0.3, 12.6, { yaw, skip: '', ...c }); for (const [i, u] of [[2, 0.2], [3, 0.5], [4, 0.2]]) W.quad(P(u - 0.15, 0.03, i * 3.2 + 0.34), P(u + 0.13, 0.03, i * 3.2 + 0.34), P(u + 0.13, 0.03, i * 3.2 + 3.2), P(u - 0.15, 0.03, i * 3.2 + 3.2), { col: [0.62, 0.42, 0.3] });
  const K = B.of('paint'), [x, z] = [18, -290], h = 44, w = (y) => 1.5 - 1.05 * y / h, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let y = 0; y < h; y += 4) for (let i = 0; i < 4; i++) { const Q = (k, v) => [x + C[k % 4][0] * w(v), v, z + C[k % 4][1] * w(v)], o = { col: Math.floor(y / 8) % 2 ? [0.6, 0.6, 0.6] : [0.45, 0.08, 0.05] }; K.bar(Q(i, y), Q(i, y + 4), 0.16, o); K.bar(Q(i, y), Q(i + 1, y + 4), 0.08, o); K.bar(Q(i, y), Q(i + 1, y), 0.08, o); } for (let i = 0; i < 6; i++) K.box(x + Math.cos(i * 1.05) * 0.95, 34 + (i % 3) * 3, z + Math.sin(i * 1.05) * 0.95, 0.35, 2.1, 0.35, { yaw: i, col: [0.75, 0.75, 0.75], skip: '' });
}
function glass(B) {
  for (const P of [YARD, MOUTH]) { const v = P.map((q) => new Vector2(q[0], -q[1])), b = B.of('paver'), i0 = b.count; for (const q of P) b.v(q[0], 0.03, q[1], 0, 1, 0, q[0], q[1], [0.75, 0.72, 0.68], 1, 0.4); for (const t of ShapeUtils.triangulateShape(v, [])) { const [a, c, d] = t.map((k) => v[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; b.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); } }
  const f = front(B, ...GLASS), g2 = front(B, GG[1], GG[2]), g3 = front(B, GG[3], GG[0]), H = 17.4, Y = 7.2, TEAL = [0.022, 0.07, 0.082], ST = { col: [0.62, 0.6, 0.55], lamp: 0.3 };
  for (const [w, o] of [[f, 1], [g2, 0], [g3, 0]]) {
    const n = Math.round(w.L / 1.55); w.q('white', 0, -0.05, w.L, Y, 0, ST); for (let j = 1; j < 9; j++) w.bx('paint', w.L / 2, j * 0.8, w.L, 0.02, 0, 0.008, { col: [0.4, 0.39, 0.36] });
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const t = ((i * 7 + j * 13) % 9) / 9; w.q('body', i * w.L / n, Y + j * 1.7, (i + 1) * w.L / n, Y + (j + 1) * 1.7, 0, { col: TEAL.map((v) => v * (0.7 + 0.75 * t)), lamp: 0.08 }); } for (let i = 0; i <= n; i++) w.bx('paint', i * w.L / n, Y, 0.06, H - Y, 0, 0.05, { col: [0.05, 0.09, 0.1] }); for (let j = 0; j <= 6; j++) w.bx('paint', w.L / 2, Y + j * 1.7 - 0.03, w.L, 0.07, 0, 0.05, { col: [0.05, 0.09, 0.1] });
    if (o) for (let i = 0; i < 5; i++) { w.bx('metal', (i + 0.5) * w.L / 5, 0, w.L / 5 - 0.6, 3, 0, 0.05, { col: [0.45, 0.46, 0.46], lamp: 0.3 }); for (let k = 0; k < 20; k++) w.bx('paint', (i + 0.5) * w.L / 5, 0.06 + k * 0.147, w.L / 5 - 0.6, 0.02, 0.05, 0.065, { col: [0.25, 0.25, 0.25] }); }
  }
  const bk = front(B, GG[2], GG[3]); bk.q('white', 0, -0.05, bk.L, H, 0, ST); roof(B, GG, H, [0.7, 0.68, 0.64]);
  const RU = { col: [0.13, 0.07, 0.045], lamp: 0.2 }, K = B.of('metal');   // scaffolding: rusty tubes in two rows, boards, green net over the middle
  for (const w of [f, g3]) { const n = Math.round(w.L / 2); for (let i = 0; i <= n; i++) for (const d of [0.35, 1.3]) K.bar(w.P(i * w.L / n, -0.05, d), w.P(i * w.L / n, 19 + ((i * 5 + (d > 1 ? 3 : 0)) % 4) * 0.45, d), 0.055, RU); for (let y = 1.9; y < 19.5; y += 1.9) { for (const d of [0.35, 1.3]) K.bar(w.P(-0.4, y, d), w.P(w.L + 0.4, y, d), 0.05, RU); for (let i = 0; i <= n; i += 2) K.bar(w.P(i * w.L / n, y, 0.35), w.P(i * w.L / n, y, 1.3), 0.045, RU); } for (let i = 0; i < n - 2; i += 3) K.bar(w.P(i * w.L / n, 1.9, 1.33), w.P((i + 2) * w.L / n, 5.7, 1.33), 0.045, RU);
    const N = 26, C = B.of('cloth'), NET = [0.025, 0.06, 0.05]; for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { if ((w !== f && i < 12) || ((i * 11 + j * 7) % 23 < 2) || (j === 4 && i % 9 > 6)) continue; const u = (k) => w.L * (0.03 + 0.94 * k / N), y = (k) => 3.4 + k * 1.36, d = (a, b) => 1.42 + 0.1 * Math.sin(a * 1.3 + b * 0.8) + 0.05 * Math.sin(a * 2.9); const v = [w.P(u(i), y(j), d(i, j)), w.P(u(i + 1), y(j), d(i + 1, j)), w.P(u(i + 1), y(j + 1), d(i + 1, j + 1)), w.P(u(i), y(j + 1), d(i, j + 1))]; C.quad(...v, { col: NET.map((q) => q * (0.8 + 0.5 * (((i * 3 + j * 5) % 7) / 7))), lamp: 0.2 }); }
    for (let i = 0; i < Math.round(w.L); i++) { const e = 4.35 + 0.12 * Math.sin(i * 2.3), a = i * w.L / Math.round(w.L), b = a + 0.93 * w.L / Math.round(w.L), q = [w.P(a, 3.35, 1.4), w.P(b, 3.35, 1.4), w.P(b, e, 3.7), w.P(a, e, 3.7)], o = { col: [0.32, 0.26, 0.18].map((v) => v * (0.7 + 0.5 * ((i * 5 % 7) / 7))), lamp: 0.2 }; B.of('wood').quad(...q, o); B.of('wood').quad(...q.reverse(), { ...o, sky: 0.4 }); if (i % 2 === 0) K.bar(w.P(a, 1.9, 1.35), w.P(a, e, 3.6), 0.05, RU); } }   // the sloping roof that catches what falls
  { const h = front(B, YARD[1], YARD[2]), n = Math.round(h.L / 1.1); for (let i = 0; i < n; i++) if (i % 13 !== 6) { const c = [[0.62, 0.61, 0.54], [0.5, 0.5, 0.46], [0.66, 0.63, 0.53]][(i * 5) % 3]; h.bx('metal', (i + 0.5) * h.L / n, 0, h.L / n - 0.02, 2.05 + 0.12 * Math.sin(i * 3.1), -3.45, -3.4, { col: c, lamp: 0.2 }); } }   // sheet-metal hoarding before the building site
}
function isles(B) {
  { const P = en([[-124, 152], [-119, 155], [-113, 156.6], [-107, 157], [-101, 157.4], [-95, 158.5], [-89, 160.8], [-84, 164], [-75, 168], [-70, 161], [-85, 152], [-101, 151.6], [-120, 147.5]]), v = P.map((q) => new Vector2(q[0], -q[1])), b = B.of('terrazzo'), i0 = b.count;   // the reddish forecourt of the corner building
    for (const q of P) b.v(q[0], 0.04, q[1], 0, 1, 0, q[0], q[1], [0.95, 0.72, 0.64], 1, 0.4); for (const t of ShapeUtils.triangulateShape(v, [])) { const [a, c, d] = t.map((k) => v[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; b.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); } }
  const w = B.of('paint'), l = B.of('lawn');
  for (const P of ISLES) {
    const v = P.map((q) => new Vector2(q[0], -q[1])), L = ShapeUtils.isClockWise(v) ? [...P].reverse() : P, vv = L.map((q) => new Vector2(q[0], -q[1])), i0 = l.count;
    for (const q of L) l.v(q[0], 0.22, q[1], 0, 1, 0, q[0], q[1], [1.05, 0.96, 0.8], 1, 0.35); for (const t of ShapeUtils.triangulateShape(vv, [])) { const [a, c, d] = t.map((k) => vv[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; l.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); }
    let k = 0; L.forEach((a, i) => { const b = L[(i + 1) % L.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9)); for (let j = 0; j < n; j++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], c = p((j + 0.5) / n), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]); w.box(c[0], -0.06, c[1], Math.hypot(b[0] - a[0], b[1] - a[1]) / n - 0.012, 0.34, 0.24, { yaw, col: k++ % 2 ? [0.09, 0.25, 0.42] : [0.72, 0.72, 0.7], lamp: 0.4 }); } });   // kerb stones in blue and white
  }
}
function snacks(B) {   // the snack stand at the tip of the island with its giant ice cream and maize cob; its lettering is left out
  const p = B.of('paint'), [x, z] = [-91.6, -134.8], yaw = 0.5, c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], bx = (a, y, b, w, h, d, col, lamp = 0.5) => { const q = P(a, b); p.box(q[0], y, q[1], w, h, d, { yaw, col, lamp, skip: '' }); };
  bx(0, 0.2, 0, 2.2, 1, 1.4, [0.72, 0.72, 0.7]); bx(0, 1.2, 0, 2.3, 0.05, 1.6, [0.45, 0.45, 0.45]); for (const a of [-1.05, 1.05]) for (const b of [-0.65, 0.65]) bx(a, 1.2, b, 0.05, 1.3, 0.05, [0.8, 0.3, 0.03]); bx(0, 2.5, 0, 2.6, 0.12, 1.9, [0.55, 0.05, 0.03]); bx(-0.2, 2.62, 0.6, 1.5, 1.7, 0.08, [0.75, 0.16, 0.03], 0.8); for (let i = 0; i < 4; i++) bx(-0.7 + i * 0.45, 1.25, 0.2, 0.3, 0.28, 0.35, [[0.7, 0.55, 0.1], [0.5, 0.05, 0.04], [0.8, 0.8, 0.78], [0.1, 0.3, 0.1]][i]);
  const a = P(1.75, 0.3), m = P(-0.4, 0.3); p.lathe(a[0], 0.2, a[1], [[0.16, 0], [0.34, 1.6], [0.38, 1.7]], 14, { col: [0.55, 0.12, 0.03], lamp: 0.6 }); p.lathe(a[0], 1.9, a[1], [[0.42, 0], [0.5, 0.18], [0.36, 0.42], [0.42, 0.55], [0.26, 0.85], [0.28, 0.95], [0.004, 1.35]], 14, { col: [0.85, 0.83, 0.78], lamp: 0.6 });
  p.lathe(m[0], 4.3, m[1], [[0.16, 0], [0.24, 0.3], [0.22, 0.8], [0.12, 1.15], [0.004, 1.3]], 12, { col: [0.8, 0.5, 0.04], lamp: 0.6 }); for (const e of [-1, 1]) p.bar([m[0], 4.25, m[1]], [m[0] + e * 0.42 * c, 5, m[1] - e * 0.42 * s], 0.14, { col: [0.12, 0.35, 0.05], lamp: 0.5 });
}
function lines(B) {   // concrete and lattice poles on the west kerb, their sagging cables, and strings of bulbs across the street
  const W = [12, 34, 58, 84, 112, 142].map((u, i) => { const c = i === 1 ? [-77.5, -156.5] : NS.path.at(u, -(NS.w / 2 - 1.1)), d = NS.path.dir(u); return clear(c[0], c[1], 1) || i < 2 ? pole(B, c[0], c[1], Math.atan2(-d[1], d[0]) + Math.PI, i % 2) : null; }).filter(Boolean), sag = (p, q, k, w, lamps) => { let o = p; for (let j = 1; j <= 12; j++) { const t = j / 12, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - k * Math.sin(t * Math.PI), p[2] + (q[2] - p[2]) * t]; B.of('paint').bar(o, m, w, { col: [0.03, 0.03, 0.03] }); if (lamps && j < 12) B.of('glow').box(m[0], m[1] - 0.17, m[2], 0.09, 0.14, 0.09, { col: [1, 0.9, 0.7] }); o = m; } };
  for (let i = 1; i < W.length; i++) { for (let a = 0; a < 3; a++) sag(W[i - 1][a], W[i][a], 0.5, 0.022); for (const h of [2.6, 3]) sag([W[i - 1][1][0], W[i - 1][1][1] - h, W[i - 1][1][2]], [W[i][1][0], W[i][1][1] - h, W[i][1][2]], 0.8, 0.05); }
  for (const u of [50, 66, 82]) { const a = NS.path.at(u, -9), b = NS.path.at(u + 5, 9); sag([a[0], 6.2, a[1]], [b[0], 6.2, b[1]], 0.9, 0.018, true); }
}
function traffic(B) {   // both ways, nose to tail near the square, thinner further on; and kerbside cars
  const r = rng(47), p = NS.path; northPosts.length = 0;
  for (const e of [-1, 1]) for (const [t, step, u0] of [[3.4, 6.2, 30], [6.6, 5.6, 40]]) for (let u = u0 + r() * 3; u < p.len - 8; u += step + r() * (t < 5 ? 2 + u * 0.05 : 1.6)) { const c = p.at(u, e * t), d = p.dir(u); if (!clear(c[0], c[1], 3) || r() < (t < 5 ? 0.05 : 0.2)) continue; park(c[0], c[1], Math.atan2(d[0] * e, d[1] * e) + (r() - 0.5) * 0.05, COLS[[0, 2, 0, 6, 3, 5, 0, 2, 1, 7][Math.floor(r() * 10)]], -0.05); }
  for (const [u, t] of [[46, 5], [58, -1.4], [74, -5.1], [81, 5.1], [97, 1.2]]) { const c = p.at(u, t), d = p.dir(u), s = Math.sign(t); moto(B, c[0], c[1], Math.atan2(d[0] * s, d[1] * s), { col: u % 2 ? [0.3, 0.02, 0.02] : [0.02, 0.02, 0.025] }); northPosts.push([c[0], c[1], 0.5]); }
}
export function northStreet(B) { corner(B); glass(B); behind(B); isles(B); snacks(B); lines(B); traffic(B); }
export function northStreetAt(M) { const B = new Bufs(), g = new Group(); g.name = 'north street'; northStreet(B); return B.meshes(M, g, { tile: 60 }); }
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); corner(B); glass(B); isles(B); B.meshes(mats(ctx), g); g.position.set(95, 0, 155); o.add(g); return o; }
