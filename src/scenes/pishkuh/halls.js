// The buildings at the park's foot, on their traced outlines: the red-roofed sports hall, the long hall under a dark
// blue sheet roof and the school beside it, the grey-roofed restaurant hall by the west road, the small domed prayer
// house on its platform, and the white house on the east road. Outside only: plain walls, windows, ridged roofs.
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { heightAt, curve } from './grid.js';

export const meta = {
  id: 'pishkuh/halls', name: { fa: 'ساختمان‌های پایین پارک', en: "Buildings at the park's foot" }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 305, d: 800, h: 90 }, sources: ['places/pishkuh/NOTES.md#halls'], budget: { tris: 4000 },
};
// corners in order round the plan (ridge runs from the middle of side 0-1 to the middle of side 2-3); wall height; colours; ridge rise
export const HALLS = [
  { id: 'sports-hall', q: [[417, -536], [434, -561], [476, -533], [455, -505]], h: 8.5, w: 'plaster', r: 'red', up: 2.4 },
  { id: 'blue-hall', q: [[522, -544], [549, -570], [575, -551], [549, -518]], h: 7, w: 'plaster', r: 'roofBlue', up: 1.6 },
  { id: 'restaurant', q: [[417, -585], [434, -602], [449, -588], [432, -571]], h: 5.5, w: 'plaster', r: 'sheet', up: 1.0 },
  { id: 'restaurant-b', q: [[400, -588], [408, -595], [417, -586], [408, -580]], h: 4.2, w: 'plaster', r: 'roofPale', up: 0 },
  { id: 'school-a', q: [[588, -608], [594, -618], [610, -605], [604, -596]], h: 6.8, w: 'plaster', r: 'roofBlue', up: 0.8 },
  { id: 'school-b', q: [[566, -588], [584, -608], [590, -602], [573, -582]], h: 6.4, w: 'plaster', r: 'roofPale', up: 0 },
  { id: 'school-c', q: [[576, -577], [598, -598], [608, -590], [588, -569]], h: 6.4, w: 'plaster', r: 'roofPale', up: 0 },
  { id: 'gate-house', q: [[632, -722], [650, -742], [672, -724], [650, -702]], h: 7, w: 'plaster', r: 'roofPale', up: 0 },
  { id: 'gate-block', q: [[652, -752], [668, -770], [704, -738], [690, -722]], h: 10, w: 'concrete', r: 'roofPale', up: 0 },
  { id: 'gate-hall', q: [[752, -712], [782, -748], [826, -712], [798, -676]], h: 8, w: 'plaster', r: 'roofSky', up: 1.8 },
  { id: 'white-house', q: [[508, -14], [514, -1], [552, 9], [554, -7]], h: 7.2, w: 'farWhite', r: 'roofPale', up: 0 },
];
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(), gy = (x, z) => heightAt(x, z) - curve(x, z);
  for (const H of HALLS) {
    const y = Math.max(...H.q.map((p) => gy(...p))), lo = Math.min(...H.q.map((p) => gy(...p))) - 1.5, T = y + H.h, q = H.q, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], area = q.reduce((s, p, i) => s + p[0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * p[1], 0), P = area > 0 ? q.slice().reverse() : q;
    P.forEach((a, i) => {
      const b = P[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; K.face(H.w, [[a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], T, b[1]], [a[0], T, a[1]]]);
      const n = Math.floor(L / 4.2), fl = Math.max(1, Math.round(H.h / 3.6)), o = 0.05; for (let f = 0; f < fl; f++) for (let k = 0; k < n; k++) { const c = (k + 0.5) / n * L, y0 = y + H.h * (f + 0.38) / fl, y1 = y0 + H.h / fl * 0.38, p = (s, h) => [a[0] + ux * s - uz * o, h, a[1] + uz * s + ux * o]; const F = [p(c - 0.9, y0), p(c + 0.9, y0), p(c + 0.9, y1), p(c - 0.9, y1)]; K.face('glass', F); }
    });
    if (H.up) { const m0 = mid(P[0], P[1]), m1 = mid(P[2], P[3]), R = T + H.up; K.face(H.r, [[P[1][0], T, P[1][1]], [P[2][0], T, P[2][1]], [m1[0], R, m1[1]], [m0[0], R, m0[1]]]); K.face(H.r, [[P[3][0], T, P[3][1]], [P[0][0], T, P[0][1]], [m0[0], R, m0[1]], [m1[0], R, m1[1]]]); K.face(H.w, [[P[0][0], T, P[0][1]], [P[1][0], T, P[1][1]], [m0[0], R, m0[1]]]); K.face(H.w, [[P[2][0], T, P[2][1]], [P[3][0], T, P[3][1]], [m1[0], R, m1[1]]]); }
    else { K.flat(H.r, P, T - 0.3); K.wall(H.w, P, 0.3, T + 0.45, T - 0.4, true); const c = mid(P[0], P[2]); K.box(H.w, c[0], T - 0.3, c[1], 3.4, 2.7, 3.4, 0.7); }
  }
  // the domed prayer house on its walled platform
  const [x, z] = [500, -412], y = gy(x, z) + 1.4; K.flat('concrete', [[486, -400], [500, -431], [508, -431], [512, -416], [503, -394]], y - 0.2); K.wall('rubble', [[486, -400], [500, -431], [508, -431], [512, -416], [503, -394]], 0.4, y + 0.5, y - 5, true);
  K.box('farWhite', x, y - 1, z, 9, 5.6, 9, 0.5); let r0 = 4.1, h0 = y + 4.6; for (let i = 1; i <= 9; i++) { const t = i / 9, r1 = 4.1 * Math.pow(Math.max(0, 1 - t * t), 0.6), h1 = y + 4.6 + 4.6 * t; K.cyl('farWhite', x, h0, z, r0, r1, h1 - h0, 20, { cap: false }); r0 = r1; h0 = h1; }
  return K.group(M, { cast: true, receive: false });
}
