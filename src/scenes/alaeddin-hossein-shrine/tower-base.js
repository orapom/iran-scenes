// The clock tower's base: a low block as deep as the shaft that stands on its west end (bl07 solved, mh-01, mh-16), rendered in white over a foot of stone, a row of rose
// dentils under the roof. South, to the square: black ashlar with a pale coping, one pointed window of white bars (c2017-3). East: a grey air cooler. North, to the court:
// rough grey-brown stone, a grey iron door under the office's plate (office-signs.js), a grilled white one, two windows of the same grille under the shaft, a downpipe, a sheet-iron
// box in the corner (mh-01, mh-16; straight on os0124, near os0129). Not seen: the doors' sills behind the crowd (taken at the ground) and the west side (plain).
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { CLOCK } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tower-base', name: { fa: 'پایهٔ برج ساعت', en: "The clock tower's base" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 8.9, d: 4.35, h: 5.38 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-clock-towers-base', 'reference photos bl07, c2017-3, mh-01, mh-16, os0124, os0129'], budget: { tris: 5000 },
};
const b = CLOCK.base, FOOT = 2.42, REAR = 2.64, DENT = [4.48, 4.95];
export const WIN = { x: -22.86, w: 0.9, y0: 2.62, spring: 3.2, apex: 3.68 };   // the south window
// to the court: x of the middle, breadth, from, to
export const COURT = { door: [-21.75, 1.1, 0, 4.15], grille: [-23.35, 1.14, 0.3, 4.0], windows: [[-26.45, 0.88, 2.4, 4.1], [-27.92, 0.88, 2.4, 4.1]] };
const place = (B, S, ry, x, z) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z)); };
const rect = (x, w, y0, y1) => [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1], [x - w / 2, y1]];
// a white iron grille of square tube, x0..x1, y0..y1: uprights and rails broken round slanting pieces, one figure over the other (os0129)
const FRET = [[0, 0.5, 0.2, 0.5], [0.8, 0.5, 1, 0.5], [0.2, 0.26, 0.2, 0.74], [0.8, 0.26, 0.8, 0.74], [0.2, 0.74, 0.5, 0.97], [0.8, 0.74, 0.5, 0.97], [0.2, 0.26, 0.5, 0.03], [0.8, 0.26, 0.5, 0.03], [0.36, 0.14, 0.36, 0.86], [0.64, 0.14, 0.64, 0.86], [0.36, 0.36, 0.64, 0.36], [0.36, 0.64, 0.64, 0.64], [0, 0.86, 0.36, 0.86], [0.64, 0.86, 1, 0.86], [0, 0.14, 0.36, 0.14], [0.64, 0.14, 1, 0.14], [0, 0, 1, 0]];
function fret(S, M, x0, x1, y0, y1, z) {
  const w = x1 - x0, n = Math.max(1, Math.round((y1 - y0) / w / 1.05)), h = (y1 - y0) / n, t = 0.013;
  for (const [p, q] of [[x0, x0 + 0.045], [x1 - 0.045, x1]]) S.add(M.cabin, box(p, q, y0, y1, z - 0.02, z + 0.02)); for (const y of [y0, y1 - 0.045]) S.add(M.cabin, box(x0, x1, y, y + 0.045, z - 0.02, z + 0.02));
  for (let k = 0; k < n; k++) for (const [a, b, c, d] of FRET) { const X = x0 + a * w, Y = y0 + (k + b) * h, U = (c - a) * w, V = (d - b) * h, L = Math.hypot(U, V) / 2; S.add(M.cabin, box(-L - t, L + t, -t, t, -t, t).rotateZ(Math.atan2(V, U)).translate(X + U / 2, Y + V / 2, z)); }
}
export function towerBase(B, M) {
  const W = b.x1 - b.x0, D = b.z1 - b.z0, xm = (b.x0 + b.x1) / 2, zm = (b.z0 + b.z1) / 2, h = b.h, dent = (S, x, w = 0.24) => S.add(M.rose, box(x - w / 2, x + w / 2, ...DENT, 0, 0.02));
  { // south
    const S = new Bag(), o = { ...WIN, x: WIN.x - xm }, a = arch(o, 14); S.add(M.towerBase, face([[-W / 2, FOOT], [W / 2, FOOT], [W / 2, h], [-W / 2, h]], [a])); S.add(M.basalt, box(-W / 2, W / 2, 0, FOOT, -0.05, 0.05)); S.add(M.towerBase, box(-W / 2 - 0.1, W / 2 + 0.1, FOOT, FOOT + 0.08, -0.05, 0.11));
    S.add(M.towerBase, moulding(arch({ ...o, w: o.w + 0.16, y0: o.y0 - 0.05, apex: o.apex + 0.1 }, 14), 0.1, 0.018)); S.add(M.towerBase, reveal(a, 0, -0.16, true)); S.add(M.glass, face(a).translate(0, 0, -0.15));
    const top = (x) => { const t = Math.abs(x - o.x) / (o.w / 2); return o.spring + (o.apex - o.spring) * Math.pow(Math.max(0, 1 - t), 0.62); }; for (let i = 0; i <= 8; i++) { const x = o.x + (i / 4 - 1) * (o.w / 2 - 0.02), t = i % 4 === 0 ? 0.026 : 0.012; S.add(M.cabin, box(x - t, x + t, o.y0, Math.max(o.spring, top(x) - 0.03), -0.09, -0.06)); } for (const y of [o.y0 + 0.02, o.y0 + 0.42, o.y0 + 0.82]) S.add(M.cabin, box(o.x - o.w / 2, o.x + o.w / 2, y, y + 0.03, -0.09, -0.06)); S.add(M.cabin, moulding(a, -0.045, 0.04).translate(0, 0, -0.1));
    for (let x = W / 2 - 0.16; x > -W / 2 + 0.1; x -= 0.49) dent(S, x); S.add(M.white, box(W / 2 - 1.05, W / 2 - 0.78, 4.93, 5.07, 0.05, 0.36)); S.add(M.white, box(W / 2 - 0.96, W / 2 - 0.88, 5.0, 5.1, 0, 0.1)); place(B, S, 0, xm, b.z1); }
  { // east, with the cooler near the court's corner; there local x runs to the north
    const S = new Bag(); S.add(M.towerBase, face([[-D / 2, 0], [D / 2, 0], [D / 2, h], [-D / 2, h]])); S.add(M.rubble, box(-D / 2, D / 2, 0, FOOT - 0.12, 0, 0.09)); for (let i = 0; i < 9; i++) dent(S, -D / 2 + 0.3 + i * 0.47);
    const x = D / 2 - 0.85; S.add(M.louvreGrey, box(x - 0.42, x + 0.42, 3.02, 4.1, 0.04, 0.5)); for (let i = 0; i < 9; i++) S.add(M.shade, box(x - 0.34, x + 0.34, 3.14 + i * 0.1, 3.17 + i * 0.1, 0.49, 0.506)); S.add(M.iron, box(x - 0.46, x + 0.46, 2.94, 3.02, 0, 0.5)); place(B, S, Math.PI / 2, b.x1, zm); }
  { const S = new Bag(); S.add(M.towerBase, face([[-D / 2, 0], [D / 2, 0], [D / 2, h], [-D / 2, h]])); place(B, S, -Math.PI / 2, b.x0, zm); }
  { // north, seen from the court: local x = xm - x
    const S = new Bag(), X = (x) => xm - x, { door: d, grille: g, windows: V } = COURT, hole = ([x, w, y0, y1]) => rect(X(x), w, y0, y1), all = [d, g, ...V];
    S.add(M.towerBase, face([[-W / 2, 0], [W / 2, 0], [W / 2, h], [-W / 2, h]], all.map((q) => hole([q[0], q[1], Math.max(0.001, q[2]), q[3]])))); for (const q of all) S.add(M.towerBase, reveal(hole(q), 0, -0.4, q[2] > 0)); for (const [x, w, , y] of all) S.add(M.concrete, box(X(x) - w / 2 - 0.12, X(x) + w / 2 + 0.12, y, y + 0.06, 0, 0.1));
    // the foot between the doors, its blocks rising a little beside them; under the windows whole
    const cut = [d, g].map(([x, w]) => [X(x) - w / 2, X(x) + w / 2]).sort((p, q) => p[0] - q[0]); let a = -W / 2; for (const [p, q] of [...cut, [W / 2, W / 2]]) { if (p - a > 0.05) { S.add(M.rubble, box(a, p, 0, REAR, 0, 0.11)); S.add(M.rubble, box(a, p, REAR, REAR + 0.08, 0, 0.15)); } a = q; } S.add(M.rubble, box(X(g[0]) - g[1] / 2, X(g[0]) + g[1] / 2, 0, g[2], -0.4, 0.3));
    { // the iron door: frame, a light with crossed bars over it, one leaf swung inward
      const x = X(d[0]), w = d[1] / 2, z = -0.12; for (const s of [-1, 1]) S.add(M.louvreGrey, box(x + s * w - 0.05, x + s * w + 0.05, 0, d[3], z - 0.05, z + 0.05)); for (const y of [2.5, 3.24, d[3] - 0.07]) S.add(M.louvreGrey, box(x - w, x + w, y, y + 0.07, z - 0.05, z + 0.05)); S.add(M.glass, face(rect(x, 2 * w, 2.5, d[3])).translate(0, 0, z - 0.01)); S.add(M.louvreGrey, box(x - w, x + w, 2.55, 3.26, z - 0.01, z + 0.01));
      for (const s of [-1, 1]) S.add(M.louvreGrey, box(-0.55, 0.55, -0.016, 0.016, -0.01, 0.01).rotateZ(s * 0.46).translate(x, 3.54, z + 0.02)); S.add(M.louvreGrey, box(x + w - 0.05, x + w - 0.01, 0.04, 2.5, z - 1.05, z - 0.02)); }
    { const x = X(g[0]), w = g[1] / 2; S.add(M.shade, face(rect(x, 2 * w, g[2], g[3])).translate(0, 0, -0.3)); fret(S, M, x - w, x + w, g[2], g[3] - 0.4, -0.1); S.add(M.louvreGrey, box(x - w, x + w, g[3] - 0.38, g[3], -0.13, -0.11)); for (let i = 0; i < 5; i++) S.add(M.cabin, box(x - w, x + w, g[3] - 0.36 + i * 0.075, g[3] - 0.335 + i * 0.075, -0.115, -0.09)); }
    for (const [x, w, y0, y1] of V) { const c = X(x); S.add(M.glass, face(rect(c, w, y0, y1)).translate(0, 0, -0.22)); fret(S, M, c - w / 2, c + w / 2, y0, y1 - 0.06, -0.1); S.add(M.cabin, box(c - w / 2, c + w / 2, y1 - 0.06, y1, -0.12, -0.08)); }
    // dentils and the ochre panel between them, as os0124 shows them straight on; none behind the plate
    for (const x of [-20.72, -22.68, -23.12, -23.56, -24.0, -24.46, -25.02, -25.43, -27.16, -27.58, -28.02, -28.46, -28.9]) dent(S, X(x), 0.21); S.add(M.honey, box(X(-26.28) - 0.545, X(-26.28) + 0.545, ...DENT, 0, 0.015));
    S.add(M.louvreGrey, box(X(-24.12) - 0.04, X(-24.12) + 0.04, 2.8, h, 0.02, 0.1)); S.add(M.louvreGrey, box(W / 2 - 1.15, W / 2 - 0.05, 0, 2.95, 0.05, 0.95)); S.add(M.iron, box(W / 2 - 1.18, W / 2 - 0.02, 2.95, 2.98, 0.02, 1.0)); place(B, S, Math.PI, xm, b.z0); }
  // the flat roof, open under the shaft, its lip a hand over the walls
  { const e = 0.09, q = [CLOCK.x0 + 0.5, CLOCK.x1 - 0.5, CLOCK.z0 + 0.5, CLOCK.z1 - 0.5]; for (const [x0, x1, z0, z1] of [[b.x0, q[0], b.z0, b.z1], [q[1], b.x1 + e, b.z0 - e, b.z1 + e], [q[0], q[1], b.z0, q[2]], [q[0], q[1], q[3], b.z1]]) B.add(M.towerBase, box(x0, x1, h - 0.1, h + 0.05, z0, z1)); }
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('tower-base'); towerBase(B, M); return B.group(); }
