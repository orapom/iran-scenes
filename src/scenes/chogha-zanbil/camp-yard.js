// The yard that a few families of the camp share: ash round the hearth, a reed screen against the wind, firewood, a quern, a pen for the
// animals, straw and mats on the trodden ground. All inferred: only that people camped here is told (NOTES.md#camp).
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/camp-yard', name: { fa: 'حیاط مشترک چند خانوار', en: 'A yard shared by a few households' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 9, d: 9, h: 1.6 }, sources: ['NOTES.md#camp'], budget: { tris: 5000 },
};
// where the groups lie: [x, z, how many shelters]
export const YARDS = [[43, 117, 4], [66, 119, 5], [91, 113, 4], [116, 112, 4], [53, 140, 5], [79, 141, 4], [102, 137, 4], [44, 162, 3], [68, 163, 4], [92, 162, 4]];
// a screen of upright reeds tied with two ropes, along a bent line of points
function screen(m, pts, R, h) {
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.16)); m.at(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
    for (let k = 0; k < n; k++) { const x = l * k / n, y = h * (0.86 + 0.2 * R()); m.box(x, x + l / n + 0.02, -0.1, y, -0.02 - 0.02 * R(), 0.02 + 0.02 * R(), { mat: M.reed, faces: 'NSt', ao: 0.8 + 0.2 * R(), foot: -9 }); }
    for (const y of [0.35, 0.78]) m.box(0, l, h * y, h * y + 0.045, -0.055, 0.055, { mat: M.hair, faces: 'NSt' }); m.back(); m.each((g, f) => g.box(f, Math.min(a[0], b[0]) - 0.05, Math.max(a[0], b[0]) + 0.05, Math.min(a[1], b[1]) - 0.05, Math.max(a[1], b[1]) + 0.05, h)); }
}
const blot = (m, x, z, r, mat, y, R, H) => { const n = 13, Y = (p, k) => H(...p) + y * k, P = Array.from({ length: n }, (_, i) => { const a = -i / n * 6.283, q = r * (0.7 + 0.5 * R()); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; m.quad([[x, Y([x, z], 1), z], [a[0], Y(a, 0.8), a[1]], [b[0], Y(b, 0.8), b[1]], [x, Y([x, z], 1), z]], [0, 1, 0], [[x, z], a, b, [x, z]], { mat, foot: -9, ao: 1 }); } };
export function yard(m, R, k, land = () => m.dy) {
  const q = m.quiet, d0 = m.dy, H = (x, z) => land(...m.world(x, z)) - d0, on = (x, z) => { m.dy = d0 + H(x, z) - 0.015; }; m.quiet = true;   // (each thing stands on the ground under it)
  blot(m, 0.2, 0.1, 1.5, M.clay, 0.03, R, H); blot(m, 0, 0, 0.85, M.stone, 0.045, R, H); blot(m, 2.7, -1.6, 0.7, M.stone, 0.03, R, H);
  for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = 1.2 + 5.5 * R(), x = Math.cos(a) * r, z = Math.sin(a) * r, l = 0.08 + 0.2 * R(); on(x, z); m.at(x, z, R() * 180); m.box(0, l, 0, 0.03, 0, 0.012, { mat: M.reed, faces: 'NSt' }); m.back(); }   // straw
  on(-2.6, 2.0); for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { m.at(-2.6, 2.0, 28 + (R() - 0.5) * 12); m.box(-0.6 + R() * 0.2, 0.6 + R() * 0.3, r * 0.085, r * 0.085 + 0.08, i * 0.1 + r * 0.05, i * 0.1 + r * 0.05 + 0.08, { mat: M.wood, ao: 0.7 }); m.back(); }   // firewood
  on(1.5, 1.4); m.at(1.5, 1.4, 40); m.box(-0.28, 0.28, 0, 0.13, -0.17, 0.17, { mat: M.stone }); m.box(-0.08, 0.08, 0.13, 0.21, -0.2, 0.2, { mat: M.stone }); m.back();   // a saddle quern
  on(-1.8, -1.9); jar(m, -1.8, -1.9, 0.5); on(-1.3, -2.2); jar(m, -1.3, -2.2, 0.36); m.quiet = q; on(k % 2 ? 4.1 : -1.4, k % 2 ? 3.6 : -4);
  if (k % 2) { const c = [], a0 = 0.6; for (let i = 0; i <= 9; i++) { const a = a0 + i / 9 * 5.2; c.push([4.1 + Math.cos(a) * 1.7, 3.6 + Math.sin(a) * 1.5]); } screen(m, c, R, 0.95); m.dy = d0; blot(m, 4.1, 3.6, 1.35, M.mud, 0.035, R, H); }   // the pen
  else screen(m, [[-3.6, -3.4], [-2.2, -4.0], [-0.7, -4.2], [0.8, -4.0]], R, 1.55);
  m.dy = d0;
}
export function build() { const c = solo('complete'), m = new Mason(c.feet, 61); yard(m, c.R, 1); return m.mesh(c.brick, 'camp-yard'); }
