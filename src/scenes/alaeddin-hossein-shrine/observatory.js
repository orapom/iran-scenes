// The shrine's observatory on the roof of the north hall (photo ap-observatory; its place by three pictures that agree: the glint of a
// steel dome at the west end of a long low building in the satellite picture, and the drone frames ap-air-262, ap-air-052): a drum of small
// tan bricks with a few brown ones, a ring of blue sheet, a steel dome of upright ribs with its shutter; beside it the low building of
// long stone courses with dark sunk slits, under a leaning edge of grey sheet. Founded 1390 solar. Its inside is on no picture: shut.
import { CylinderGeometry, SphereGeometry } from 'three';
import { Bag, box, quads } from './kit.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/observatory', name: { fa: 'رصدخانهٔ حرم', en: "The shrine's observatory" },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 20, d: 6.5, h: 6.3 },
  sources: ['reference photos ap-observatory, ap-air-262, ap-air-052 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#over-the-roofs'],
  budget: { tris: 6000, textures: 2 },
};
export const OBS = { x: -22.2, z: -57, r: 2.0, y: 12.6, drum: 3.0, ring: 0.85, house: [-20.4, -4.6, -60.5, -55.2, 3.1] };
// 'drum': bricks 20 x 10 cm with thick pale joints, 1.6 m; 'slab': courses of 10 cm in long stones, some sunk and dark, 2.8 m
export function obsSheet(kind) {
  const N = 512, [c, g] = canvas(N, N), R = rng(kind === "drum" ? 91 : 92); if (kind === 'drum') { g.fillStyle = '#cbb79a'; g.fillRect(0, 0, N, N); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const v = 0.86 + R() * 0.24, q = R(), t = q < 0.05 ? [138, 104, 92] : q < 0.16 ? [182, 142, 108] : q < 0.6 ? [190, 158, 118] : [200, 172, 132], x = i * 64 + (j % 2) * 8; for (const X of [x, x - N]) { g.fillStyle = `rgb(${t.map((e) => e * v | 0)})`; g.fillRect(X + 3, j * 32 + 3, 58, 26); g.fillStyle = 'rgba(60,40,24,0.35)'; g.fillRect(X + 3, j * 32 + 27, 58, 3); } } return tex(c); }
  // courses of 10 cm, the stones 40 cm long and set in upright columns, soft joints; here and there one sunk and dark, in loose slanting groups
  const row = 512 / 28, col = 512 / 7, dark = new Set(); for (const [a, b] of [[1, 3], [4, 12], [2, 20], [5, 24]]) for (let k = 0; k < 4; k++) dark.add(((a + (k % 3)) % 7) + ',' + ((b + k * 2 + (k > 2 ? 1 : 0)) % 28)); g.fillStyle = '#a98558'; g.fillRect(0, 0, N, N);
  for (let j = 0; j < 28; j++) for (let i = 0; i < 7; i++) { const v = 0.92 + R() * 0.12, w = R() * 10; g.fillStyle = `rgb(${186 * v | 0},${(156 - w) * v | 0},${(118 - w) * v | 0})`; g.fillRect(i * col, j * row, col, row); g.fillStyle = 'rgba(84,60,36,0.32)'; g.fillRect(i * col, (j + 1) * row - 1.6, col, 1.6); g.fillStyle = 'rgba(255,236,200,0.16)'; g.fillRect(i * col, j * row, col, 1.4); g.fillStyle = 'rgba(84,60,36,0.2)'; g.fillRect(i * col, j * row, 1.2, row); if (dark.has(i + ',' + j)) { g.fillStyle = '#1b1a20'; g.fillRect(i * col + 3, j * row + 1.5, col - 6, row - 3); g.fillStyle = 'rgba(120,130,150,0.25)'; g.fillRect(i * col + 3, j * row + 1.5, col - 6, 2); } } return tex(c);
}
export function build(ctx) {
  const { M } = shared(ctx), O = OBS, B = new Bag('observatory'), y1 = O.y + O.drum, y2 = y1 + O.ring, r = O.r, P = Math.PI, at = (g) => g.translate(O.x, 0, O.z);
  { const g = new CylinderGeometry(r + 0.1, r + 0.42, O.drum, 40, 1, true).translate(0, O.y + O.drum / 2, 0), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 7, (p.getY(i) - O.y) / 1.9); B.add(M.obsBrick, at(g)); B.add(M.plinth, at(new CylinderGeometry(r + 0.14, r + 0.14, 0.05, 40).translate(0, y1, 0))); }
  B.add(M.obsBlue, at(new CylinderGeometry(r, r, O.ring, 24, 1, true).translate(0, y1 + O.ring / 2, 0))); for (let i = 0; i < 24; i++) { const a = i / 24 * P * 2; B.add(M.obsBlue, at(box(-0.02, 0.02, y1, y2, r - 0.01, r + 0.03).rotateY(a))); }
  // the dome: 20 upright ribs, a lip, the slit's shutter on its two rails, turned to the north-west
  B.add(M.obsDome, at(new SphereGeometry(r + 0.1, 40, 14, 0, P * 2, 0, P / 2).scale(1, 0.94, 1).translate(0, y2 + 0.02, 0))); B.add(M.obsDome, at(new CylinderGeometry(r + 0.13, r + 0.13, 0.14, 40, 1, true).translate(0, y2, 0)));
  const arc = (a0, a1, n, rr, z0, z1) => { const L = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, p = (t) => [Math.cos(t) * rr, y2 + Math.sin(t) * rr * 0.94], [x, y] = p(a), [X, Y] = p(b), m = (a + b) / 2; L.push([[x, y, z0], [x, y, z1], [X, Y, z1], [X, Y, z0], [Math.cos(m), Math.sin(m), 0], [[0, i], [1, i], [1, i + 1], [0, i + 1]]]); for (const [z, s] of [[z0, -1], [z1, 1]]) L.push([[x, y, z], [X, Y, z], [X * (rr - 0.1) / rr, Y - 0.08, z], [x * (rr - 0.1) / rr, y - 0.08, z], [0, 0, s], [[0, 0], [1, 0], [1, 1], [0, 1]]]); } return quads(L); };
  for (let i = 0; i < 20; i++) { const a = i / 20 * P * 2; B.add(M.obsDome, at(arc(0.02, 1.45, 8, r + 0.125, -0.018, 0.018).rotateY(a))); } B.add(M.obsDome, at(arc(0.2, 1.95, 16, r + 0.2, -0.78, 0.78).rotateY(-1.85))); for (const s of [-1, 1]) { B.add(M.obsDark, at(arc(0.12, 2.0, 16, r + 0.17, s * 0.8 - 0.02, s * 0.8 + 0.02).rotateY(-1.85))); B.add(M.obsDome, at(arc(0.08, 2.05, 16, r + 0.25, s * 0.87 - 0.05, s * 0.87 + 0.05).rotateY(-1.85))); } B.add(M.obsDome, at(arc(0.1, 0.17, 1, r + 0.27, -0.92, 0.92).rotateY(-1.85))); B.add(M.obsDark, at(arc(0.175, 0.195, 1, r + 0.21, -0.78, 0.78).rotateY(-1.85)));   // the broad shutter between its two rails, turned to the south-west, as the photo's drum and wall stand to each other

  // the low building beside it
  const [a, b, c, d, h] = O.house, y = O.y, wall = (x0, x1, z0, z1, n) => { const L = Math.hypot(x1 - x0, z1 - z0); B.add(M.obsSlab, quads([[[x0, y, z0], [x1, y, z1], [x1, y + h, z1], [x0, y + h, z0], n, [[0, 0], [L, 0], [L, h], [0, h]]]])); }; wall(a, b, d, d, [0, 0, 1]); wall(b, a, c, c, [0, 0, -1]); wall(b, b, d, c, [1, 0, 0]); wall(a, a, c, d, [-1, 0, 0]);
  // the roof of grey sheet, its edge leaning out over the walls, pale boards beneath
  { const e = 0.55, f = 0.25, t = y + h, q = [[a - e, d + e], [b + e, d + e], [b + e, c - e], [a - e, c - e]], p = [[a - f, d + f], [b + f, d + f], [b + f, c - f], [a - f, c - f]], N = [[0, 0.3, 1], [1, 0.3, 0], [0, 0.3, -1], [-1, 0.3, 0]], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B.add(M.obsGrey, quads([[[q[i][0], t - 0.02, q[i][1]], [q[j][0], t - 0.02, q[j][1]], [p[j][0], t + 0.62, p[j][1]], [p[i][0], t + 0.62, p[i][1]], N[i], uv]])); } B.add(M.obsGrey, box(a - f, b + f, t + 0.56, t + 0.62, c - f, d + f)); B.add(M.soffit, box(a - e, b + e, t - 0.05, t - 0.02, c - e, d + e)); }
  { const x = -9.2; B.add(M.semDoor, box(x - 0.5, x + 0.5, y, y + 2.1, d, d + 0.05)); B.add(M.iron, box(x + 0.34, x + 0.38, y + 0.95, y + 1.1, d + 0.05, d + 0.09)); }   // its door: shut; that it stands here is a guess (D)
  return B.group();
}
