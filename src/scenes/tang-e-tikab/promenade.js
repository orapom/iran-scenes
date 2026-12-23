// The promenade of the boulevard, 474 m long and 17-20 m wide: along the park a raised strip with the lamps, below its kerb a dark gutter, a walk of
// washed-concrete tiles with smooth brown ones among them and a grooved strip for the blind, a broken row of beds, a second way, and on the town's side a
// long bed and a small open drain (taleghani-park-of-kazerun-6.jpg, walkingpathwayoftaleghanipark.jpg; outline, rows and widths from the satellite picture).
import { Group } from 'three';
import { Kit, offset } from './kit.js';
import { stone } from './stone-material.js';
import { PROM_NE, PROM } from './north-plan.js';
import { bedAt, promEnd, MID_BEDS, northG } from './north-field.js';
export const meta = {
  id: 'tang-e-tikab/promenade', name: { fa: 'پیاده‌راه بولوار آبشار', en: 'Promenade of Abshar Boulevard' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 316, d: 385, h: 22 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 60000 },
};
// the place a metres along the promenade's edge and d across it
let LN = null; const far = offset(PROM_NE, 20);
export function at(a, d) {
  if (!LN) { LN = [0]; for (let i = 1; i < PROM_NE.length; i++) LN.push(LN[i - 1] + Math.hypot(PROM_NE[i][0] - PROM_NE[i - 1][0], PROM_NE[i][1] - PROM_NE[i - 1][1])); }
  let i = 1; while (i < LN.length - 1 && a > LN[i]) i++; const t = (a - LN[i - 1]) / (LN[i] - LN[i - 1]), P = (L) => [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t], p = P(PROM_NE), q = P(far);
  return [p[0] + (q[0] - p[0]) * d / 20, p[1] + (q[1] - p[1]) * d / 20];
}
export const headingAt = (a) => { const p = at(Math.max(0, a - 1), 0), q = at(a + 1, 0); return Math.atan2(-(q[1] - p[1]), q[0] - p[0]); };
export function build(ctx) {
  const k = new Kit(), g = new Group(), L = promEnd(), A = new Set([0, L]); at(0, 0); for (let a = 0; a < L; a += 3) A.add(a); LN.forEach((v) => A.add(v)); MID_BEDS.forEach((b) => b.forEach((v) => A.add(v))); const S = [...A].sort((a, b) => a - b).filter((v, i, q) => !i || v - q[i - 1] > 0.02);
  const P = (a, d, h) => { const [x, z] = at(a, d); return [x, northG(x, z) + h, z]; };
  // a strip between two offsets (numbers or functions of the length), flat or as a face
  const strip = (a, b, d0, h0, d1, h1, kind, col, uv = 0) => { const D = (d, s) => (typeof d === 'function' ? d(s) : d), p = P(a, D(d0, a), h0), q = P(b, D(d0, b), h0), r = P(b, D(d1, b), h1), s = P(a, D(d1, a), h1), face = Math.abs(D(d1, a) - D(d0, a)) < 0.05; k.of(kind).color(col); k.quad(s, r, q, p); const n = k.u.length, u = (v, w) => (face ? [v, w] : [w, v]);
    // texture places by the promenade's own measure: across first, along second
    for (let i = n - 12; i < n; i += 2) { const x = k.p[i / 2 * 3], y = k.p[i / 2 * 3 + 1], z = k.p[i / 2 * 3 + 2], near = (e) => Math.abs(e[0] - x) + Math.abs(e[1] - y) + Math.abs(e[2] - z) < 1e-6, i0 = near(p) || near(s), out = near(p) || near(q), w = face ? (out ? h0 : h1) : D(out ? d0 : d1, i0 ? a : b) + uv, U = u(i0 ? a : b, w); k.u[i] = U[0]; k.u[i + 1] = U[1]; } };
  const B = bedAt, up = PROM.up + 0.05, walk = 0.05, B1 = (s) => B(s) + PROM.bed, B2 = (s) => B1(s) + PROM.ditch;
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], m = (a + b) / 2, bed = MID_BEDS.some((q) => m > q[0] && m < q[1]), r = PROM.row, r2 = r + PROM.rowW;
    strip(a, b, 0, -0.35, 0, up, 5, '#d8cdb8'); strip(a, b, 0, up, 0.3, up, 5, '#efe6d2'); strip(a, b, 0.3, up, PROM.strip - 0.42, up, 9, '#fffaf0', 0.2); strip(a, b, PROM.strip - 0.42, up, PROM.strip, up - 0.015, 7, '#e9e2d0'); strip(a, b, PROM.strip, up - 0.015, PROM.strip + 0.03, walk, 5, '#6d675c');
    strip(a, b, PROM.strip + 0.03, walk, PROM.gutter, walk, 11, '#ffffff'); strip(a, b, PROM.gutter, walk, 7.7, walk, 9, '#ffffff', 0.1); strip(a, b, 7.7, walk, 8.05, walk + 0.004, 10, '#ffffff'); strip(a, b, 8.05, walk, bed ? r : B, walk, 9, '#ffffff', -0.25); if (bed) strip(a, b, r2, walk, B, walk, 9, '#f6efe4', -0.25);
    if (bed) { strip(a, b, r, walk, r + 0.02, 0.4, 5, '#cfbf9d'); strip(a, b, r + 0.02, 0.4, r + 0.3, 0.4, 5, '#f5e6c4'); strip(a, b, r + 0.3, 0.4, r + 0.31, 0.28, 5, '#cfbf9d'); strip(a, b, r + 0.31, 0.28, r2 - 0.31, 0.28, 5, '#a8967a'); strip(a, b, r2 - 0.31, 0.28, r2 - 0.3, 0.4, 5, '#cfbf9d'); strip(a, b, r2 - 0.3, 0.4, r2 - 0.02, 0.4, 5, '#f5e6c4'); strip(a, b, r2 - 0.02, 0.4, r2, walk, 5, '#cfbf9d'); }
    strip(a, b, B, walk, (s) => B(s) + 0.02, 0.27, 5, '#cfbf9d'); strip(a, b, (s) => B(s) + 0.02, 0.27, (s) => B(s) + 0.28, 0.27, 5, '#f2e4c6'); strip(a, b, (s) => B(s) + 0.28, 0.2, B1, 0.2, 5, '#a8967a');
    strip(a, b, B1, 0.22, (s) => B1(s) + 0.2, 0.22, 5, '#d9ccb2'); strip(a, b, (s) => B1(s) + 0.2, 0.22, (s) => B1(s) + 0.24, -0.55, 5, '#a99c84'); strip(a, b, (s) => B1(s) + 0.24, -0.55, (s) => B2(s) - 0.22, -0.55, 5, '#7a6b52'); strip(a, b, (s) => B2(s) - 0.22, -0.55, (s) => B2(s) - 0.18, 0.18, 5, '#a99c84'); strip(a, b, (s) => B2(s) - 0.18, 0.18, B2, 0.18, 5, '#e6d9be'); strip(a, b, B2, 0.18, (s) => B2(s) + 4.4, -0.02, 5, '#e2cba6'); strip(a, b, (s) => B2(s) + 4.4, -0.02, (s) => B2(s) + 4.9, -0.4, 5, '#d6bd94');
  }
  // ends of the beds, of the raised strip and of the whole
  const wall = (a, d0, d1, h, e, col = '#efe2c6') => { const t = 0.28 * e, P2 = (d, y) => P(Math.min(L, Math.max(0, a + t)), d, y); k.of(5).color(col); const f = (v, y0, y1) => (e > 0 ? k.quad(v(d1, y0), v(d0, y0), v(d0, y1), v(d1, y1)) : k.quad(v(d0, y0), v(d1, y0), v(d1, y1), v(d0, y1))); f((d, y) => P(a, d, y), -0.35, h); if (e > 0) k.quad(P(a, d0, h), P(a, d1, h), P2(d1, h), P2(d0, h)); else k.quad(P(a, d1, h), P(a, d0, h), P2(d0, h), P2(d1, h)); };
  for (const [a, b] of MID_BEDS) { wall(a, PROM.row, PROM.row + PROM.rowW, 0.4, 1); wall(b, PROM.row, PROM.row + PROM.rowW, 0.4, -1); }
  for (const [a, e] of [[0, 1], [L, -1]]) { wall(a, 0, PROM.strip, up, e); wall(a, PROM.strip, B(a), walk, e); wall(a, B(a), B1(a) + 0.2, 0.27, e); }
  const m = k.mesh(stone(ctx), 'promenade'); g.add(m); return g;
}
