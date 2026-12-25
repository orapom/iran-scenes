// The back of the front porch's outer bay on either side, where the tiled portico begins (bl14 and mh-04, left bay: west; mh-04, right bay: east): a wide opening
// under a pointed arch of yellow brick, the brick pier with its strip of ten-petalled stars, and the tiled bracket on which the arch comes down without a pier
// under it, for the shoe desk stands there: a border of navy lozenges, a band of blue-petalled stars, a turquoise lip, a round sunk lamp in its underside.
// In the west the bracket runs along the outer wall; in the east it hangs beside the pier (mh-04). Its depth is by eye (C). Drawn for +x; front.js mirrors it.
import { CylinderGeometry } from 'three';
import { arch, box, face, moulding, quads, reveal } from './kit.js';
import { FRONT, PORTICO } from './plan.js';
import { dadoTop } from './dado.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porch-mouth', name: { fa: 'دهانهٔ رواق‌ها و طاقچهٔ کاشی', en: 'The mouths of the porticos and their tiled brackets' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.8, d: 2, h: 5.5 },
  sources: ['reference photos bl14, mh-04 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-porch-and-the-porticos-pass-11'], budget: { tris: 4000 },
};
export const MOUTH = { west: { x: 10.7, w: 2.4, low: [9.5, 12.58] }, east: { x: 11.1, w: 2.2, low: [8.3, 12.3] }, spring: 3.38, apex: 4.85, under: 2.95 };
const xi = 6.92;
export function mouth(B, M, east) {
  const Q = MOUTH, S = east ? Q.east : Q.west, F = FRONT, zb = PORTICO.z0 - F.z, xe = PORTICO.x1, t = F.tile0, o = { x: S.x, w: S.w, y0: Q.spring - 0.01, spring: Q.spring, apex: Q.apex }, a0 = S.x - S.w / 2, a1 = S.x + S.w / 2, [l0, l1] = S.low;
  const A = arch(o, 16), hole = [[l0, 0.02], [l0, Q.under], ...(a0 - l0 > 0.05 ? [[a0, Q.under]] : []), ...A, ...(l1 - a1 > 0.05 ? [[a1, Q.under]] : []), [l1, Q.under], [l1, 0.02]];
  B.add(M.pWall, face([[xi, 0], [xe, 0], [xe, 5.5], [xi, 5.5]], [hole]).translate(0, 0, zb)); B.add(M.pCourse, reveal(hole, zb + 0.05, zb - 0.32, false));
  B.add(M.pBrick, moulding(A, 0.2, 0.1).translate(0, 0, zb)); B.add(M.edging, moulding(arch({ ...o, w: o.w + 0.4, apex: o.apex + 0.24 }, 16), 0.05, 0.012).translate(0, 0, zb));
  // the pier: two flats of brick and between them the strip of stars, on a pale marble foot (bl14, right)
  { const p1 = l0, p0 = l0 - (east ? 0.74 : 0.78), y1 = 4.35, m = (p0 + p1) / 2; for (const [a, b, d] of [[p0, m - 0.16, 0.07], [m + 0.16, p1, 0.07]]) B.add(M.pCourse, box(a, b, t, y1, zb, zb + d)); B.add(M.pStar, face([[m - 0.15, t + 0.12], [m - 0.15, y1 - 0.06], [m + 0.15, y1 - 0.06], [m + 0.15, t + 0.12]], [], { u0: m - 0.15 }).translate(0, 0, zb + 0.03)); B.add(M.pCourse, box(p0, p1, y1, y1 + 0.08, zb, zb + 0.09)); const foot = (a, b, d) => { B.add(M.pStone, box(a, b, 0, t, zb, zb + d)); for (const [k, g] of dadoTop(a, b, t, zb, zb + d)) B.add(k === 'stone' ? M.pStone : M.pBrick, g); }; foot(p0 - 0.03, p1, 0.1); if (p0 - 0.03 > xi) foot(xi, p0 - 0.03, 0.06); }
  bracket(B, M, east ? 8.32 : 11.75, east ? 10.02 : xe, zb, zb + (east ? 1.15 : 1.95), Q.under, Q.spring);
}
function bracket(B, M, x0, x1, z0, z1, y0, y1) {
  const h = y1 - y0, band = [y0 + 0.055, y0 + 0.055 + 0.3], side = (m, a, b, n, y, w, k) => B.add(m, quads([[[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + w, b[1]], [a[0], y + w, a[1]], n, k === 'v' ? [[0, 0], [0, len(a, b)], [w, len(a, b)], [w, 0]] : [[0, 0], [len(a, b), 0], [len(a, b), w], [0, w]]]]));
  const E = [[[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z1], [x1, z0], [1, 0, 0]]];
  for (const [a, b, n] of E) { side(M.pStar, a, b, n, band[0], 0.3, 'v'); side(M.pCheck, a, b, n, y1 - (h - 0.355), h - 0.355, 'u'); }
  for (const [y, w, d] of [[y0, 0.055, 0.035], [y1 - 0.012, 0.03, 0.03]]) B.add(M.pLip, box(x0 - d, x1 + (x1 > 12.5 ? 0 : d), y, y + w, z0, z1 + d));
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, R = 0.27; B.add(M.pSunU, quads([[[x0, y0 - 0.002, z0], [x1, y0 - 0.002, z0], [x1, y0 - 0.002, z1], [x0, y0 - 0.002, z1], [0, -1, 0], [[0, 0], [x1 - x0, 0], [x1 - x0, z1 - z0], [0, z1 - z0]]]]));
  B.add(M.pLip, new CylinderGeometry(R + 0.035, R + 0.035, 0.012, 28).translate(cx, y0 - 0.006, cz)); B.add(M.shade, new CylinderGeometry(R, R, 0.006, 28).translate(cx, y0 - 0.014, cz)); B.add(M.pLip, new CylinderGeometry(0.08, 0.08, 0.02, 14).translate(cx, y0 - 0.022, cz));
  B.add(M.pWall, quads([[[x0, y1 + 0.018, z0], [x1, y1 + 0.018, z0], [x1, y1 + 0.018, z1], [x0, y1 + 0.018, z1], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
}
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
