// The city beyond the mapped quarter (Nasir al-Mulk): so that no alley runs out into nothing, a ring of plain flat-roofed houses, 78 to 190 m from the
// mosque, with a few poplars and plane trees over the walls (r32 shows a tree across the lane), and far off the bare ridges that stand round Shiraz.
// Made up, not mapped: only the kind of building, the height and the colours follow the old quarter (NOTES.md#site).
import { Group, InstancedMesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial, MeshBasicMaterial, Matrix4, Vector3, Color, Mesh, BufferGeometry, Float32BufferAttribute, Shape, Path, ShapeGeometry } from 'three';
import { shell, material } from './plants/foliage.js';
import { glassPatch, lightUniforms } from './light.js';
import { BLOCKS } from './quarter-data.js';
import { SITE } from './layout.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'nasir-al-mulk/quarter-far', name: { fa: 'شهر دورتر و کوه‌ها', en: 'The city beyond, the hills' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 380, d: 380, h: 9 }, sources: ['NOTES.md#site', 'SOURCES.md r32'], budget: { tris: 12000 },
};
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export function build() {
  const g = new Group(), R = rng(311), U = lightUniforms(), M = new Matrix4(), y0 = SITE.CY.y, cx = -2, cz = -19, put = [], col = new Color(), tone = [0xcbbb9f, 0xbfae92, 0xd6cab5, 0xb7a68a, 0xc9b48f];
  // houses in rows that turn a little from ring to ring, lanes left between
  for (let r = 66; r < 190; r += 15) { const n = Math.floor(2 * Math.PI * r / 15); for (let i = 0; i < n; i++) { const a = (i + 0.3 * R()) / n * Math.PI * 2, x = cx + Math.cos(a) * (r + R() * 4), z = cz + Math.sin(a) * (r + R() * 4); if (R() < 0.05 || [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [6, 6], [-6, -6], [6, -6], [-6, 6]].some(([u, v]) => BLOCKS.some(([, p]) => inside(p, x + u, z + v)))) continue; put.push([x, z, 11 + R() * 4.5, 10 + R() * 3.5, R() < 0.6 ? 3.6 + R() * 1.4 : 6.4 + R() * 1.8, -a + (R() - 0.5) * 0.3, tone[(R() * 5) | 0]]); } }
  const wall = glassPatch(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), U, { key: 'house-far', out: true, sky: 0.95 }), box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const H = new InstancedMesh(box, wall, put.length * 2); H.name = 'houses-far';
  put.forEach(([x, z, w, d, h, a, c], i) => {
    M.makeRotationY(a).setPosition(x, y0, z).multiply(new Matrix4().makeScale(d, h - y0, w)); H.setMatrixAt(i * 2, M); H.setColorAt(i * 2, col.set(c));
    M.makeRotationY(a).setPosition(x, h, z).multiply(new Matrix4().makeTranslation((R() - 0.5) * 4, 0, (R() - 0.5) * 4)).multiply(new Matrix4().makeScale(2.6, R() < 0.5 ? 2.2 : 0.4, 2.4)); H.setMatrixAt(i * 2 + 1, M); H.setColorAt(i * 2 + 1, col.set(c).multiplyScalar(0.9));
  });
  // trees in the yards: a trunk and a crown of leaf cards (./plants/foliage.js)
  const at = []; for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = 58 + R() * 110, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!BLOCKS.some(([, p]) => inside(p, x, z))) at.push([x, z, 0.8 + R() * 0.6, R() * 6]); }
  const T = new InstancedMesh(shell(150, [2.1, 2.5, 2.1], 5.6, 1.7, { seed: 9, lo: -0.75, inner: 0.35, tilt: 0.7, color: (q) => { const b = 0.7 + q() * 0.6; return [0.16 * b, 0.25 * b, 0.09 * b]; } }), material('shrub'), at.length), K = new InstancedMesh(new CylinderGeometry(0.13, 0.22, 5, 7).translate(0, 2.3, 0), wall, at.length); T.name = 'trees-far'; K.name = 'trunks-far';
  at.forEach(([x, z, s, a], i) => { M.makeRotationY(a).scale(new Vector3(s, s, s)).setPosition(x, y0, z); T.setMatrixAt(i, M); K.setMatrixAt(i, M); K.setColorAt(i, col.set(0x5a4a3a)); });
  // the ridges, pale with distance
  const P = [], N = 120, ridge = (r, h, s) => { for (let i = 0; i < N; i++) { const f = (j) => { const a = j / N * Math.PI * 2, q = Math.sin(a * 3 + s) * 0.35 + Math.sin(a * 7 + s * 2) * 0.22 + Math.sin(a * 17 + s) * 0.12 + Math.sin(a * 41) * 0.06; return [cx + Math.cos(a) * r, h * (0.75 + q), cz + Math.sin(a) * r]; }, A = f(i), B = f(i + 1); P.push(A[0], y0 - 2, A[2], ...B, ...A, A[0], y0 - 2, A[2], B[0], y0 - 2, B[2], ...B); } }; ridge(330, 26, 0.6);
  const rg = new BufferGeometry(); rg.setAttribute('position', new Float32BufferAttribute(P, 3)); const hills = new Mesh(rg, new MeshBasicMaterial({ color: 0xa9a7a8, fog: false, side: 2 })); hills.name = 'hills'; hills.userData.noCollide = true;
  // the ground under them, a ring outside the mapped land
  const sh = new Shape().moveTo(-335, -350).lineTo(330, -350).lineTo(330, 315).lineTo(-335, 315).closePath(); sh.holes.push(new Path().moveTo(-99, -94).lineTo(-99, 69).lineTo(94, 69).lineTo(94, -94).closePath());
  const land = new Mesh(new ShapeGeometry(sh).rotateX(Math.PI / 2).translate(0, y0 - 0.03, 0), glassPatch(new MeshStandardMaterial({ color: 0x8f8472, roughness: 1, side: 2 }), U, { key: 'house-far', out: true, sky: 0.95 })); land.name = 'land-far'; land.userData.noCollide = true; g.add(land);
  for (const m of [H, T, K]) { m.castShadow = false; m.receiveShadow = false; m.userData.noCollide = true; g.add(m); } g.add(hills); g.userData = { hills }; g.name = 'quarter-far'; return g;
}
