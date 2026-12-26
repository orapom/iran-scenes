// The gilt doors at the back of the two side iwans (eitaa-336-1, near; c2017-4, from afar): a pointed opening in a twisted roll of turquoise glaze, all of it lined with beaten brass: a tympanum of leaves and
// peonies over a thin lintel, a strip on either side, two leaves parted by a turned column. On each leaf a cross and a long cartouche of blue enamel, below them a tall lobed shield. The east one's tympanum has
// a small even pattern (c2017-4, v-jKi5c). The leaves' lower third is on no picture: the shield goes on in the same way (C).
import { cable } from './porticos-kit.js';
import { LatheGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, moulding } from './kit.js';
import { sliced } from './slices.js';
import { heights, metalSteps } from './zarih-sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-gold-door', name: { fa: 'در طلاکوب ایوان‌های کناری', en: "The side iwans' gilt doors" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.4, d: 0.2, h: 4.1 },
  sources: ['reference photos eitaa-336-1, c2017-4 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md (P25-14, P25-18)'],
  budget: { tris: 6000, textures: 6 },
};
export const DOOR = { w: 2.2, y0: 0.02, spring: 2.78, apex: 4.0, pow: 2.3 };   // full shoulders, then nearly straight to the point, about 0.43 m a metre there (eitaa-4996-1); rise under 1.12 half breadths, or arch() draws it all but round
const LINTEL = 2.62, LEAF = [0.8, LINTEL - 0.03], TYM = [2.2, 1.4], BRASS = ['#5c3d14', '#ccaa60', '#fff5da'];
const BLUE = '#5476b8', PALE = '#d9deee';
// the shield's half breadth over its height, 0 at the foot, 1 at the tip
const lobe = (t) => (0.15 + 0.12 * Math.pow(Math.abs(Math.cos(t * Math.PI * 3.5)), 0.7)) * Math.pow(Math.min(1, Math.min(t * 1.4, (1 - t) * 1.05) / 0.16), 0.75);
const shield = (P, G, e) => { const [w] = LEAF, y0 = 0.14 - e, h = 1.62 + 2 * e, L = []; for (let i = 0; i <= 120; i++) L.push([lobe(i / 120) + e, y0 + i / 120 * h]); G.beginPath(); for (const [x, y] of L) G.lineTo(P.X(w / 2 + x), P.Y(y)); for (const [x, y] of L.reverse()) G.lineTo(P.X(w / 2 - x), P.Y(y)); G.closePath(); };
// a cross of four lobes, and a long cartouche with cusped ends
const cross = (P, G, x, y, r) => { G.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r * (0.56 + 0.44 * Math.pow(Math.abs(Math.cos(a * 2)), 1.4)); G.lineTo(P.X(x + Math.cos(a) * q), P.Y(y + Math.sin(a) * q)); } G.closePath(); };
const cart = (P, G, x, y, a, b) => { G.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); G.lineTo(P.X(x + Math.sign(c) * a * Math.pow(Math.abs(c), 0.8) * (1 - 0.1 * Math.abs(Math.sin(t * 4)))), P.Y(y + b * s * (0.72 + 0.28 * Math.pow(Math.abs(s), 2)))); } G.closePath(); };
// crowded foliage, no bare ground (eitaa-336-1): under it small leaves lying every way, over them curling sprigs with a rose in the eye, here and there a full rose; `s` a sprig's radius in metres
function* foliage(P, s, inside, m, seed = 5) {
  const R = rng(seed), { w, h } = P, both = (f, x, y, a) => { f(x, y, a, 1); if (m != null) f(2 * m - x, y, Math.PI - a, -1); }, pick = (n, d, S = []) => { for (let i = 0; i < n * 30 && S.length < n; i++) { const x = R() * w, y = R() * h; if ((m != null && x > m + d * 0.2) || !inside(x, y, d * 0.55) || S.some(([a, b]) => Math.hypot(a - x, b - y) < d)) continue; S.push([x, y]); } return S; };
  let n = 0; for (const [x, y] of pick(1600, s * 0.34)) { if (++n % 60 === 0) yield; both((X, Y, a) => P.petal(X, Y, a, s * 0.62, s * 0.2, 165, 62), x, y, R() * 6.28); }
  const rose = (x, y, a, q) => { for (const [n, l, b, hi] of [[6, 1, 0.5, 205], [5, 0.68, 0.38, 230], [3, 0.38, 0.22, 248]]) for (let i = 0; i < n; i++) P.petal(x, y, a + l * 2 + i / n * 6.283, q * l, q * b, hi, 78); P.boss(x, y, q * 0.14); };
  for (const [x, y] of pick(700, s * 1.35).sort(() => R() - 0.5)) { if (++n % 12 === 0) yield; const full = R() < 0.3, a0 = R() * 6.28, dir = R() < 0.5 ? 1 : -1; both((X, Y, a, g) => { const e = dir * g; if (full) { for (let i = 0; i < 7; i++) P.petal(X + Math.cos(a + i * 0.9) * s * 0.42, Y + Math.sin(a + i * 0.9) * s * 0.42, a + i * 0.9 + 0.35 * e, s * 0.72, s * 0.21, 190, 70); rose(X, Y, a, s * 0.6); return; }
    const at = (t) => { const v = a + e * t * 4.6, q = s * (1.05 - 0.72 * t); return [X + Math.cos(v) * q, Y + Math.sin(v) * q, v + e * Math.PI / 2]; }; P.stem(Array.from({ length: 22 }, (_, i) => at(i / 21).slice(0, 2)), s * 0.06, 205);
    for (let i = 0; i < 9; i++) { const t = i / 9, [x1, y1, v] = at(t), l = s * (0.62 - 0.3 * t); P.petal(x1, y1, v - e * (0.75 + 0.2 * (i & 1)), l, l * 0.3, 225, 80); if (i & 1) P.petal(x1, y1, v + e * 0.7, l * 0.6, l * 0.2, 205, 80); } rose(X, Y, a, s * 0.33); }, x, y, a0); }
}
export const leafSheet = sliced(function* (k = 1) {
  const [w, h] = LEAF, P = heights(Math.round(560 * k), Math.round(560 * k * h / w), w, h, 62), { g, X, Y, u } = P, m = w / 2; P.stipple(20000 * k);
  const E = [[cross, m, 2.31, 0.115], [cart, m, 2.05, 0.2, 0.085]], enamel = (G, e) => { for (const [f, x, y, ...r] of E) { f(P, G, x, y, ...r.map((q) => q + e)); G.fill(); } for (const x of [0.085, w - 0.085]) { G.beginPath(); G.rect(X(x - 0.04 - e), Y(2.41 + e), (0.08 + 2 * e) * u, (0.1 + 2 * e) * u); G.fill(); } };
  const out = (x, y, r) => { const t = (y - 0.14) / 1.62; return x > 0.05 + r && y > 0.05 + r && y < h - 0.05 - r && !(t > 0 && t < 1 && Math.abs(x - m) < lobe(t) + 0.03 + r) && !(Math.abs(x - m) < 0.24 + r && Math.abs(y - 2.05) < 0.11 + r) && Math.hypot(x - m, y - 2.31) > 0.14 + r && !(x < 0.14 + r && y > 2.28 - r); };
  yield* foliage(P, 0.056, out, m); for (const [v, e] of [[30, 0.03], [235, 0.02], [70, 0.004]]) { g.fillStyle = `rgb(${v},${v},${v})`; shield(P, g, e); g.fill(); }
  yield* foliage(P, 0.052, (x, y, r) => { const t = (y - 0.14) / 1.62; return t > 0.02 && t < 0.98 && Math.abs(x - m) < lobe(t) - r * 0.8; }, m); for (const [v, e] of [[30, 0.022], [240, 0.014], [90, 0]]) { g.fillStyle = `rgb(${v},${v},${v})`; enamel(g, e); }
  for (const x of [0.014, w - 0.014]) P.ridge(x, 0, x, h, 0.026); for (const y of [0.014, h - 0.014]) P.ridge(0, y, w, y, 0.026);
  yield; return yield* metalSteps(P, ...BRASS, { k: 2.2, beat: 0.09, paint(kg, ng) { ng.fillStyle = 'rgb(128,128,255)'; enamel(ng, 0); kg.fillStyle = BLUE; enamel(kg, 0); const blossom = (x, y, r, c = PALE) => { kg.fillStyle = c; for (let i = 0; i < 5; i++) { kg.beginPath(); kg.arc(X(x) + Math.cos(i * 1.257) * r * 0.6 * u, Y(y) + Math.sin(i * 1.257) * r * 0.6 * u, r * 0.45 * u, 0, 7); kg.fill(); } kg.fillStyle = '#d8b04a'; kg.beginPath(); kg.arc(X(x), Y(y), r * 0.32 * u, 0, 7); kg.fill(); };
    // a fine white vine on the blue, the same to the left and right
    kg.strokeStyle = PALE; kg.lineWidth = 0.0028 * u; for (const [f, x, y, a, b = a] of E) { kg.save(); for (const s of [-1, 1]) for (const e of [-1, 1]) { kg.beginPath(); const l = f === cross ? 0.72 : 0.8; for (let i = 0; i <= 40; i++) { const t = i / 40; kg.lineTo(X(x + s * a * l * t), Y(y + e * b * 0.42 * Math.sin(t * Math.PI * (f === cross ? 1 : 2.5)) * (1 - 0.3 * t))); } kg.stroke(); for (const t of f === cross ? [0.62] : [0.2, 0.5, 0.78]) blossom(x + s * a * l * t, y + e * b * 0.42 * Math.sin(t * Math.PI * (f === cross ? 1 : 2.5)) * (1 - 0.3 * t), 0.0085); if (f === cross) blossom(x, y + e * a * 0.6, 0.011); } blossom(x, y, 0.017); kg.restore(); } for (const x of [0.085, w - 0.085]) { blossom(x, 2.36, 0.018); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) blossom(x + i * 0.026, 2.36 + j * 0.034, 0.006); } } });
});
// even: the small regular pattern of the east one; else peonies and leaves by hand
export const tympanumSheet = sliced(function* (k = 1, even = false) {
  const [w, h] = TYM, P = heights(Math.round(1100 * k), Math.round(700 * k), w, h, 60), m = w / 2; P.stipple(20000 * k);
  if (even) { const d = 0.115; for (let j = -1; j < 16; j++) for (let i = -11; i <= 11; i++) { const x = m + (i + (j & 1) / 2) * d, y = j * d * 0.866; P.peony(x, y, d * 0.36, 0.3); for (let q = 0; q < 3; q++) P.petal(x + Math.cos(q * 2.094 + 0.524) * d * 0.36, y + Math.sin(q * 2.094 + 0.524) * d * 0.36, q * 2.094 + 0.524, d * 0.3, d * 0.09, 200, 80); } } else yield* foliage(P, 0.09, (x, y, r) => y > r * 0.6, m, 9);
  yield; return yield* metalSteps(P, ...BRASS, { k: 2.2, beat: 0.09 });
});
// z: the wall it stands before; x: its middle
export function goldDoor(B, M, N, x, z, east) {
  const o = { ...DOOR, x }, t = (g, d) => g.translate(0, 0, z + d), ty = arch({ ...o, y0: LINTEL }, 16), hw = DOOR.w / 2;
  B.add(east ? N.iwTymE : N.iwTymW, t(face(ty, [], { u0: x - hw, su: TYM[0], v0: LINTEL, sv: TYM[1] }), 0.03)); B.add(N.cable, t(cable(arch(o, 16), 0.12), 0.07)); B.add(N.gold, t(moulding(arch({ ...o, w: DOOR.w - 0.05, apex: DOOR.apex - 0.04 }, 16), 0.03, 0.09), 0));
  B.add(N.ledgeDark, box(x - hw, x + hw, 0.02, LINTEL, z, z + 0.025)); B.add(N.gold, box(x - hw, x + hw, LINTEL - 0.03, LINTEL + 0.05, z, z + 0.11));
  for (const s of [-1, 1]) { const a = x + s * 0.055, b = a + s * LEAF[0], [l, r] = s < 0 ? [b, a] : [a, b]; B.add(N.iwLeaf, t(face([[l, 0.03], [r, 0.03], [r, LINTEL], [l, LINTEL]], [], { u0: l, su: LEAF[0], v0: 0.03, sv: LEAF[1] }), 0.05)); const e = x + s * hw, [p, q] = s < 0 ? [e, b] : [b, e]; for (let i = 0; i < 2; i++) { const y0 = 0.02 + i * 1.3, y1 = i ? LINTEL : y0 + 1.3; B.add(N.iwTymW, t(face([[p, y0], [q, y0], [q, y1], [p, y1]], [], { u0: x - hw + (i ? 0.7 * s : 0.4 * s), su: TYM[0], v0: y0, sv: TYM[1] }), 0.035)); } B.add(N.gold, box(Math.min(b, b + s * 0.03), Math.max(b, b + s * 0.03), 0.02, LINTEL, z, z + 0.085)); }
  const col = new LatheGeometry([[0.055, 0], [0.055, 0.12], [0.034, 0.17], [0.03, 0.5], [0.042, 0.55], [0.03, 0.6], [0.03, 1.9], [0.046, 1.96], [0.03, 2.02], [0.03, 2.36], [0.055, 2.46], [0.055, 2.58]].map(([r, y]) => new Vector2(r, y)), 14).translate(x, 0.02, z + 0.075); { const q = col.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, 0.3 + q.getX(i) * 0.11, q.getY(i) * 1.84); } B.add(N.iwTymW, col);   // beaten like the leaves
}
export function build(ctx) { const { M } = inside(ctx), B = new Bag('iwan-gold-door'); goldDoor(B, null, M, 0, 0, false); return B.group(); }
