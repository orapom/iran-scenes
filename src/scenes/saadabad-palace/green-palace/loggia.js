// The two corner loggias of the Green Palace, each open on two sides over the dado (green-palace-006, 010, 019-023, 064, 118, 123, 124, 162, 170, 184): on the side three many-cusped arches on single columns,
// on the garden two arches with a pair of columns between them; flower-knobbed hood mouldings, a frieze of rings, the floor at the ledge's height, the back walls of the same
// stone with narrow ogee-headed glazed doors, a black ceiling of hexagonal coffers. The north-east loggia mirrors the south-west one: it was never photographed close.
import { whole } from '../slices.js';
import { materials } from './stone.js';
import { placed, HL, ZS, ZG, DADO, TOP, FRIEZE, ARC, LOG } from './plan.js';
import { soups, meshes, meshSteps, cusped, arched, band, ball, shift, spiral } from './kit.js';
import { wallAt } from '../white-palace/geo.js';
import { column } from './portal.js';
import { grille } from './window.js';

export const meta = {
  id: 'saadabad-palace/green-palace-loggia', name: { fa: 'ایوان‌های گوشهٔ کاخ سبز', en: 'Green Palace: corner loggias' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 10.8, d: 12.0, h: 7.2 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace (006, 010, 019, 020, 021, 022, 118, 123, 124, 162, 170, 184)'], budget: { tris: 120000 },
};
// a door with an ogee head of tracery, w wide, its foot at DADO, on the wall's face `at`
function door(B, at, w, h = 3.05) {
  const y0 = DADO + 0.05, sp = y0 + h, top = 0.95, K = B.bars, S = B.trim, og = (k, e) => Array.from({ length: 17 }, (_, i) => { const t = i / 16, s = t < 0.5 ? -1 : 1, q = Math.abs(t - 0.5) * 2; return [s * (w / 2 + e) * k * Math.sin(Math.min(1, q * 1.12) * 1.5708) ** 0.8, sp + (top + e) * k * (1 - q ** 1.5)]; });
  B.glass.pane(at, -w / 2, w / 2, y0, sp, 0.012); const O = og(1, 0); for (let i = 0; i < 16; i++) B.glass.tri(at(0, sp, 0.012), at(...O[i + 1], 0.012), at(...O[i], 0.012), [0, sp], O[i + 1], O[i]); for (const s of [-1, 1]) K.slab(at, Math.min(s * w / 2, s * (w / 2 - 0.07)), Math.max(s * w / 2, s * (w / 2 - 0.07)), y0, sp, 0, 0.06); K.slab(at, -0.035, 0.035, y0, sp, 0, 0.06); K.slab(at, -w / 2, w / 2, sp - 0.05, sp + 0.05, 0, 0.07); K.slab(at, -w / 2, w / 2, y0, y0 + 0.1, 0, 0.06);
  band(K, at, O, 0.07, 0, 0.06); for (const s of [-1, 1]) band(K, at, spiral(s * w * 0.2, sp + 0.26, w * 0.17, 0, 1, s, 12, 0.9), 0.035, 0.01, 0.05); band(K, at, spiral(0, sp + 0.58, w * 0.13, 0, 1, 1, 12, 0.95), 0.035, 0.01, 0.05); grille(K, at, w - 0.12, y0 + 0.05, () => sp - 0.05, 0.09, { rows: 3, n: Math.round(w / 0.16) });
  band(S, at, [[-w / 2 - 0.11, y0], [-w / 2 - 0.11, sp], ...og(1, 0.12).slice(1, 16), [w / 2 + 0.11, sp], [w / 2 + 0.11, y0]], 0.14, 0, 0.06); for (const s of [-1, 1]) for (const [u, v, r] of [[0.36, 0.72, 0.1], [0.2, 0.98, 0.09], [0.5, 0.42, 0.09]]) band(S, at, spiral(s * u * (w / 1.1), sp + v + 0.1, r, s > 0 ? 3.14 : 0, 1.2, -s, 12, 0.15), 0.035, 0, 0.07); ball(S, at, 0, sp + top + 0.27, 0.03, 0.08, 10);
}
export function* steps() {
  const M = materials(), g = placed('green-palace-loggias'), B = soups(), T = LOG.t, y1 = ARC.cap1, h = ARC.crown, r = ARC.r, S = B.trim, W = B.wall, C = B.warm;
  for (const m of [1, -1]) { yield;
    // m = 1: the south-west corner; the frames run from left to right as seen from outside
    const side = m > 0 ? wallAt([HL, 0], [1, 0]) : wallAt([-HL, 0], [-1, 0]), gar = wallAt([0, ZG], [0, -1]), U = (z) => (m > 0 ? -z : z), V = (x) => -m * x;
    const line = (c, w) => cusped(w, y1, h, 7, 0.17, 7).map(([a, v]) => [c + a, v]), A = ARC.side, G = ARC.garden, wS = [A.ends[0] - A.cols[0] - 0.34, A.cols[0] - A.cols[1] - 0.34, A.cols[1] - A.ends[1] - 0.34], cS = [(A.ends[0] + A.cols[0]) / 2, (A.cols[0] + A.cols[1]) / 2, (A.cols[1] + A.ends[1]) / 2];
    const ls = cS.map((c, i) => line(U(c), wS[i])), pr = 0.42, wG = [G.pair - pr - G.ends[0] - 0.22, G.ends[1] - G.pair - pr - 0.22], cG = [(G.ends[0] + G.pair - pr) / 2, (G.ends[1] + G.pair + pr) / 2], lg = cG.map((c, i) => line(V(c), wG[i]));
    // the arcades from the capitals to the eave, the piers at their ends from the ledge up
    const s0 = Math.min(U(ZS), U(ZG)), s1 = Math.max(U(ZS), U(ZG)), g0 = Math.min(V(4.6), V(HL)), g1 = Math.max(V(4.6), V(HL)); yield; arched(W, side, s0, s1, y1, TOP, ls, T, { trim: S }); yield; arched(W, gar, g0, g1, y1, TOP, lg, T, { trim: S });
    const pier = (at, a, b) => { const p = Math.min(a, b), q = Math.max(a, b); W.pane(at, p, q, DADO, y1, 0); W.ao = 0.7; W.quad(at(q, DADO, 0), at(q, DADO, -T), at(q, y1, -T), at(q, y1, 0)); W.quad(at(p, DADO, -T), at(p, DADO, 0), at(p, y1, 0), at(p, y1, -T)); W.quad(at(q, DADO, -T), at(p, DADO, -T), at(p, y1, -T), at(q, y1, -T)); W.ao = 1; };
    yield; pier(side, U(ZS), U(A.ends[0] + 0.1)); yield; pier(side, U(A.ends[1] - 0.1), U(ZG)); yield; pier(gar, V(4.6), V(G.ends[0] - 0.1)); yield; pier(gar, V(G.ends[1] + 0.1), V(HL));
    // the columns, their feet on the ledge
    const px = m * (HL - T / 2), pz = ZG + T / 2, y0 = DADO + 0.06; for (const z of A.cols) { yield; column(C, px, z, y0, y1, r); } for (const z of [A.ends[0] - 0.02, A.ends[1] + 0.02]) { yield; column(C, px, z, y0, y1, r * 0.8, { seg: 6 }); } for (const x of [G.pair - 0.36, G.pair + 0.36]) { yield; column(C, m * x, pz, y0, y1, r * 0.92); } for (const x of [G.ends[0] + 0.02, G.ends[1] - 0.02]) { yield; column(C, m * x, pz, y0, y1, r * 0.8, { seg: 6 }); } yield; S.box(m > 0 ? G.pair - 0.8 : -G.pair - 0.8, y1 - 0.02, ZG, m > 0 ? G.pair + 0.8 : -G.pair + 0.8, y1 + 0.06, ZG + T);
    // the hoods: the arch's stones proud of the wall, a moulded edge, knobs at the crown; rings in the spandrels
    for (const [at, L, cs, ws] of [[side, ls, cS.map(U), wS], [gar, lg, cG.map(V), wG]]) { yield; L.forEach((ln, i) => { const c = cs[i], o = cusped(ws[i] + 0.44, y1, h + 0.24, 7, 0.05, 7).map(([a, v]) => [c + a, v]); for (let k = 0; k < ln.length - 1; k++) S.quad(at(...ln[k], 0.05), at(...ln[k + 1], 0.05), at(...o[k + 1], 0.05), at(...o[k], 0.05), [ln[k], ln[k + 1], o[k + 1], o[k]]); band(S, at, ln, 0.05, 0, 0.09); band(S, at, o, 0.07, 0, 0.11); for (const s of [-1, 0, 1]) ball(S, at, c + s * 0.17, h + 0.27 + (s ? 0 : 0.12), 0.08, s ? 0.075 : 0.1, 9); for (const s of [-1, 1]) band(S, at, spiral(c + s * 0.3, h + 0.2, 0.09, s > 0 ? 3.14 : 0, 1.2, -s, 10), 0.03, 0.02, 0.1); }); }
    const rings = (at, a, b, cs, ws) => { for (let v = y1 + 0.42; v < FRIEZE - 0.1; v += 0.2) for (let u = a + 0.12; u < b - 0.1; u += 0.215) { const uu = u + (Math.round((v - y1) / 0.2) % 2 ? 0.1 : 0); if (cs.some((c, i) => Math.hypot((uu - c) / (ws[i] / 2 + 0.36), Math.max(0, v - y1) / (h - y1 + 0.42)) < 1) || uu > b - 0.1) continue; band(S, at, spiral(uu, v, 0.075, 0, 1, 1, 8, 1), 0.022, 0, 0.022); } };
    yield; rings(side, Math.min(U(A.ends[0]), U(A.ends[1])), Math.max(U(A.ends[0]), U(A.ends[1])), cS.map(U), wS); yield; rings(gar, Math.min(V(G.ends[0]), V(G.ends[1])), Math.max(V(G.ends[0]), V(G.ends[1])), cG.map(V), wG);
    // inside: floor, ceiling, back walls, doors
    const X = (a, b) => (m > 0 ? [a, b] : [-b, -a]), top = FRIEZE - 0.25, [fx0, fx1] = X(LOG.bay, HL - 0.05), [lx0, lx1] = X(LOG.x, HL - 0.05); yield; B.paver.quad([fx0, DADO + 0.02, LOG.z], [fx1, DADO + 0.02, LOG.z], [fx1, DADO + 0.02, ZG + 0.05], [fx0, DADO + 0.02, ZG + 0.05]); yield; B.paver.quad([lx0, DADO + 0.02, ZS], [lx1, DADO + 0.02, ZS], [lx1, DADO + 0.02, LOG.z], [lx0, DADO + 0.02, LOG.z]);
    const Q = B.coffer; Q.ao = 0.55; yield; Q.quad([fx0, top, ZG + 0.05], [fx1, top, ZG + 0.05], [fx1, top, LOG.z], [fx0, top, LOG.z]); yield; Q.quad([lx0, top, LOG.z], [lx1, top, LOG.z], [lx1, top, ZS], [lx0, top, ZS]); Q.ao = 1;
    yield; B.iron.lathe(m * 11.6, -8.3, [[0.0, top - 0.42], [0.16, top - 0.36], [0.2, top - 0.2], [0.05, top - 0.12], [0.02, top]], 12); yield; B.lamp.lathe(m * 11.6, -8.3, [[0, top - 0.5], [0.1, top - 0.46], [0.13, top - 0.38]], 12); const back = wallAt([0, LOG.z], [0, -1]), wide = wallAt([m * LOG.x, 0], [m, 0]), bayw = wallAt([m * LOG.bay, 0], [m, 0]), end = wallAt([0, ZS], [0, -1]), pn = (at, a, b) => { W.ao = 0.72; W.pane(at, Math.min(a, b), Math.max(a, b), DADO, top, 0); W.ao = 1; S.ao = 0.7; S.slab(at, Math.min(a, b), Math.max(a, b), top - 0.12, top, 0, 0.08); S.ao = 1; };
    yield; pn(back, V(LOG.bay), V(LOG.x)); yield; pn(wide, U(ZS), U(LOG.z)); yield; pn(bayw, U(LOG.z), U(ZG)); yield; pn(end, V(LOG.x), V(HL)); for (const z of [-1.3, -3.95]) { yield; door(B, shift(wide, U(z)), 1.12); } yield; door(B, shift(back, V(7.4)), 1.12); yield; door(B, shift(bayw, U(-8.4)), 1.7);
  }
  g.add(...(yield* meshSteps(B, M, 'gp-loggia'))); return g;
}
export function build() { return whole(steps()); }
