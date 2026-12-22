// The long front of the bazaar on Shohada square (com-shohada-square-of-kazerun-1, -2): cream render over the shops, a strip of
// blue glass between two mouldings, boards on the roof, a wide ogee arch before each lane. The boards carry the names of
// firms in the photos, so they are blank here.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { LANES, PLACES, distTo } from './layout.js';

export const meta = {
  id: 'kazerun-bazaar/bazaar-front', name: { fa: 'نمای بازار در میدان شهدا', en: 'Front of the bazaar on Shohada Square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 60, d: 5, h: 10 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 6000 },
};
const CREAM = [0.84, 0.77, 0.62], GLASS = [0.03, 0.075, 0.17], BOARD = ['#2f7f78', '#a9c7bd', '#1f5a5c', '#8b3a40', '#7fb0ae', '#3f6f8f'].map(hex), TOP = 7.2, EDGE = [0.62, 0.68, 0.72];

// the upper storey over one shop front f, 4.24 m up
export function upper(B, f, seed) {
  const P = (u, y, d = 0) => [f.x + f.R[0] * u - f.out[0] * d, y, f.z + f.R[1] * u - f.out[1] * d], hw = f.w / 2, H = B.of('white'), K = B.of('paint'), w = { col: CREAM, lamp: 0.35 }, z = -0.3;
  const face = (b, y0, y1, d, o) => b.quad(P(-hw, y0, d), P(hw, y0, d), P(hw, y1, d), P(-hw, y1, d), o);
  face(H, 4.24, 5.15, z, w); face(H, 6.0, TOP, z, w); face(K, 5.15, 6.0, z + 0.1, { col: GLASS, lamp: 0.15 });
  for (const y of [5.02, 6.0, TOP - 0.12]) { const c = P(0, 0, z - 0.05); K.box(c[0], y, c[2], f.w, 0.13, 0.16, { yaw: Math.atan2(f.out[0], f.out[1]), col: EDGE, lamp: 0.3, skip: '' }); }
  for (let i = 0; i <= 3; i++) K.bar(P(-hw + i * f.w / 3, 5.15, z + 0.08), P(-hw + i * f.w / 3, 6.0, z + 0.08), 0.06, { col: EDGE, lamp: 0.3 });
  H.quad(P(-hw, 4.24, 0), P(hw, 4.24, 0), P(hw, 4.24, z), P(-hw, 4.24, z), { ...w, sky: 0.5 }); H.quad(P(-hw, TOP, z), P(hw, TOP, z), P(hw, TOP, 4.4), P(-hw, TOP, 4.4), w); H.quad(P(hw, 4, 4.4), P(-hw, 4, 4.4), P(-hw, TOP, 4.4), P(hw, TOP, 4.4), w);
  for (const e of [-1, 1]) { const q = [P(e * hw, 4, z), P(e * hw, 4, 4.4), P(e * hw, TOP, 4.4), P(e * hw, TOP, z)]; if (e < 0) q.reverse(); H.quad(...q, w); }
  if (seed % 4) { const c = P(0, 0, 0.5), h = 2.1 + (seed % 3) * 0.3; K.box(c[0], TOP + 0.35, c[2], f.w * 0.97, h, 0.12, { yaw: Math.atan2(f.out[0], f.out[1]), col: BOARD[seed % 6], lamp: 0.4, skip: '' }); for (const u of [-0.4, 0.4]) K.bar(P(u * f.w, TOP, 0.62), P(u * f.w, TOP + h, 0.62), 0.07, { col: [0.2, 0.2, 0.2] }); }
}
// a wide ogee gate before the mouth of every lane that opens on the square
export function gates(B) {
  const poly = PLACES.find((q) => q.id === 'shohada').poly, ring = [...poly, poly[0]];
  for (const l of LANES) for (const s of [0, l.path.len]) {
    const p = l.path.at(s, 0); if (distTo(ring, p[0], p[1]) > 5) continue; const d = l.path.dir(s), e = s ? 1 : -1, O = [d[0] * e, d[1] * e], R = [O[1], -O[0]], hw = l.w / 2 + 0.9, hi = l.w / 2 - 0.1, H = B.of('white'), w = { col: CREAM, lamp: 0.4 };
    const P = (u, y, q = 0) => [p[0] + R[0] * u + O[0] * (0.35 - q), y, p[1] + R[1] * u + O[1] * (0.35 - q)], ogee = (x) => { const a = Math.abs(x); return 2.9 + 1.25 * Math.sqrt(Math.max(0, 1 - a * a)) * (0.75 + 0.25 * a) + 0.75 * Math.max(0, 1 - a * 3.2) ** 2; };
    H.quad(P(-hw, 0), P(-hi, 0), P(-hi, TOP), P(-hw, TOP), w); H.quad(P(hi, 0), P(hw, 0), P(hw, TOP), P(hi, TOP), w);
    const n = 28; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, y0 = ogee(a), y1 = ogee(b); H.quad(P(a * hi, y0), P(b * hi, y1), P(b * hi, TOP), P(a * hi, TOP), w); H.quad(P(a * hi, y0, 0.6), P(b * hi, y1, 0.6), P(b * hi, y1), P(a * hi, y0), { ...w, sky: 0.5 }); H.quad(P(b * hi, y1, 0.6), P(a * hi, y0, 0.6), P(a * hi, TOP, 0.6), P(b * hi, TOP, 0.6), { ...w, sky: 0.7 }); B.of('paint').bar(P(a * hi, y0 + 0.06, -0.02), P(b * hi, y1 + 0.06, -0.02), 0.09, { col: [0.22, 0.13, 0.08], lamp: 0.4 }); }
    for (const e2 of [-1, 1]) { const q = [P(e2 * hi, 0, 0.6), P(e2 * hi, 0), P(e2 * hi, ogee(1)), P(e2 * hi, ogee(1), 0.6)]; if (e2 < 0) q.reverse(); H.quad(...q, { ...w, sky: 0.6 }); const o = [P(e2 * hw, 0), P(e2 * hw, 0, 0.6), P(e2 * hw, TOP, 0.6), P(e2 * hw, TOP)]; if (e2 < 0) o.reverse(); H.quad(...o, w); }
    H.quad(P(-hw, TOP), P(hw, TOP), P(hw, TOP, 0.6), P(-hw, TOP, 0.6), w);
  }
}
export function build(ctx) { const B = new Bufs(); for (let i = 0; i < 4; i++) upper(B, { x: i * 3.6 - 5.4, z: 0, w: 3.6, R: [1, 0], out: [0, 1] }, i + 1); return B.meshes(mats(ctx), new Group()); }
