// Geometry for grounds and yards on crooked lines: flat fields inside an outline, ribbons between two lines (a road, a pavement), walls along a
// line, gable and lean-to roofs of corrugated sheet, the iron fence with heart scrolls (v-kwn93s7-48, -102), lamp posts, plain houses.
import { BoxGeometry, CylinderGeometry, Shape, ShapeGeometry } from 'three';
import { Bag, box, metreUV, quads } from './kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/yard-kit', name: { fa: 'ابزار حیاط و خیابان', en: 'Yard and street kit' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 6, d: 0.3, h: 1.4 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'night frames v-kwn93s7-* (SOURCES.md)'],
  budget: { tris: 2000 },
};
export function field(P, y = 0) { const s = new Shape(); P.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return metreUV(new ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0).toNonIndexed()); }
// between two lines of equally many points
export function ribbon(A, B, y = 0) { const L = []; for (let i = 0; i < A.length - 1; i++) { const q = [A[i], B[i], B[i + 1], A[i + 1]].map(([x, z]) => [x, y, z]); L.push([...q, [0, 1, 0], q.map(([x, , z]) => [x, z])]); } return quads(L); }
export function shift(L, d) { return L.map(([x, z], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, z + (b[0] - a[0]) / l * d]; }); }
// a wall t thick along a line, from y0 to y1
export function wall(B, m, L, y0, y1, t = 0.25, top = m) { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = box(0, l + t * 0.5, y0, y1, -t / 2, t / 2).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(a[0], 0, a[1]); B.add(m, g); if (top !== m) B.add(top, box(-0.04, l + t * 0.5, y1, y1 + 0.07, -t / 2 - 0.05, t / 2 + 0.05).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(a[0], 0, a[1])); } }
export const along = (L, step, f, from = 0) => { let s = from; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s <= l) { f(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, Math.atan2(b[0] - a[0], b[1] - a[1])); s += step; } s -= l; } };
export const at4 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// a roof on four corners [x, z] (0-1 and 3-2 are the eaves' ends): gable of height r along the middle, or a lean-to when `one`
export function sheetRoof(B, m, [p, q, r0, s], y, r, o = 0.35, one = false) {
  const c = [p, q, r0, s].reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4], [0, 0]), out = ([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / l * o, z + (z - c[1]) / l * o]; }, [a, b, d, e] = [p, q, r0, s].map(out), M1 = at4(a, b, 0.5), M2 = at4(e, d, 0.5), h = (v, k) => [v[0], k, v[1]], sl = Math.hypot(b[0] - a[0], b[1] - a[1]), ln = Math.hypot(e[0] - a[0], e[1] - a[1]), up = [0, 1, 0];
  if (one) { B.add(m, quads([[h(a, y), h(b, y + r), h(d, y + r), h(e, y), up, [[0, 0], [0, sl], [ln, sl], [ln, 0]]]])); return; }
  B.add(m, quads([[h(a, y), h(M1, y + r), h(M2, y + r), h(e, y), up, [[0, 0], [0, sl / 2], [ln, sl / 2], [ln, 0]]], [h(M1, y + r), h(b, y), h(d, y), h(M2, y + r), up, [[0, sl / 2], [0, sl], [ln, sl], [ln, sl / 2]]]]));
}
// the wall under a roof: the four sides of a building on four corners, with a row of windows
export function sides4(B, m, P, y0, y1, win, M) { for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = -Math.atan2(b[1] - a[1], b[0] - a[0]), put = (k, g) => B.add(k, g.rotateY(t).translate(a[0], 0, a[1])); put(m, box(0, l, y0, y1, -0.12, 0.12)); if (win && l > 3) { const n = Math.max(1, Math.round(l / win.gap)); for (let k = 0; k < n; k++) { const x = (k + 0.5) * l / n; for (const s of [-1, 1]) { put(M.dark, box(x - win.w / 2, x + win.w / 2, win.y, win.y + win.h, s * 0.13 - 0.01, s * 0.13 + 0.01)); put(M.cream2, box(x - win.w / 2 - 0.06, x + win.w / 2 + 0.06, win.y - 0.08, win.y, s * 0.14 - 0.03, s * 0.14 + 0.03)); put(M.cream2, box(x - 0.02, x + 0.02, win.y, win.y + win.h, s * 0.15 - 0.012, s * 0.15 + 0.012)); } } } } }
// the iron fence, 1.2 m a repeat: upright bars, and between them two scrolls that meet as a heart over an egg of thin bars
export function heartSheet() { const W = 512, H = 512, [c, g] = canvas(W, H); g.clearRect(0, 0, W, H); g.strokeStyle = '#d8d2c2'; g.lineCap = 'round'; const L = (w, f) => { g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
  L(15, () => { for (const y of [22, 470]) { g.moveTo(0, y); g.lineTo(W, y); } }); L(11, () => { for (const x of [6, 170, 341, 506]) { g.moveTo(x, 0); g.lineTo(x, H); } });
  for (const x of [88, 256, 424]) for (const s of [-1, 1]) { L(9, () => { g.moveTo(x, 452); g.bezierCurveTo(x + s * 96, 340, x + s * 74, 190, x + s * 40, 120); g.bezierCurveTo(x + s * 18, 74, x + s * 72, 48, x + s * 62, 96); g.bezierCurveTo(x + s * 58, 118, x + s * 40, 110, x + s * 46, 96); }); L(6, () => { g.moveTo(x, 440); g.quadraticCurveTo(x + s * 40, 330, x, 200); g.moveTo(x, 200); g.quadraticCurveTo(x + s * 4, 150, x, 110); }); }
  g.fillStyle = '#d8d2c2'; for (const x of [88, 256, 424]) { g.beginPath(); g.arc(x, 200, 11, 0, 7); g.fill(); } return tex(c); }
export function ironFence(B, M, L, y, h = 1.15) { wall(B, M.gateStone, L, 0, y, 0.34, M.render); for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = -Math.atan2(b[1] - a[1], b[0] - a[0]), g = quads([[[0, y + 0.08, 0], [l, y + 0.08, 0], [l, y + 0.08 + h, 0], [0, y + 0.08 + h, 0], [0, 0, 1], [[0, 0], [l / 1.5, 0], [l / 1.5, 1], [0, 1]]]]).rotateY(t).translate(a[0], 0, a[1]); B.add(M.heartFence, g); const n = Math.max(1, Math.round(l / 3)); for (let k = 0; k <= n; k++) B.add(M.soffit, new BoxGeometry(0.07, h + 0.16, 0.07).translate(a[0] + (b[0] - a[0]) * k / n, y + 0.08 + h / 2, a[1] + (b[1] - a[1]) * k / n)); } }
// a street lamp: a tapered post with one or two bent arms; `yaw` is the way the arm points
export function streetLamp(B, M, x, z, yaw, h = 8.5, two = false) { B.add(M.iron, new CylinderGeometry(0.06, 0.11, h, 8).translate(x, h / 2, z)); B.add(M.iron, new CylinderGeometry(0.16, 0.2, 0.5, 8).translate(x, 0.25, z)); for (const s of two ? [1, -1] : [1]) { const put = (m, g) => B.add(m, g.rotateY(yaw + (s < 0 ? Math.PI : 0)).translate(x, 0, z)); put(M.iron, new CylinderGeometry(0.035, 0.045, 1.9, 6).rotateX(Math.PI / 2 - 0.24).translate(0, h + 0.2, 0.9)); put(M.louvreGrey, new BoxGeometry(0.24, 0.12, 0.62).rotateX(-0.12).translate(0, h + 0.42, 1.95)); put(M.warmLamp, new BoxGeometry(0.18, 0.03, 0.46).rotateX(-0.12).translate(0, h + 0.35, 1.96)); } }
export function bin(B, M, x, z, yaw = 0) { for (const [m, g] of [[M.dark, new BoxGeometry(0.5, 0.86, 0.56).translate(0, 0.5, 0)], [M.dark, new BoxGeometry(0.56, 0.08, 0.64).translate(0, 0.96, 0.01)], [M.tyre, new CylinderGeometry(0.09, 0.09, 0.56, 8).rotateZ(Math.PI / 2).translate(0, 0.09, -0.26)]]) B.add(m, g.rotateY(yaw).translate(x, 0, z)); }
