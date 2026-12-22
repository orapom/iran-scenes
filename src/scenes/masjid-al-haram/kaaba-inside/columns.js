// The three wooden columns in a row down the middle of the room (0.44 m thick, dark brown, 9 m to the ceiling): a green
// marble plinth, a square wooden block with gilt corners, octagonal steps, a gilt ring, a fluted lower shaft with a
// moulded cap and a wide chased gold band, then the plain shaft with the rail's ring, two gold bands with drop-shaped
// plates between them, and a gilt cap under the beam.
import { Group, LatheGeometry, Vector2, CylinderGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import { ROOM as R } from './dims.js';
import { asEnv } from './context.js';
import { box, merge, mat, instances, geom } from './geo.js';
import { inner } from './light.js';
import { bandTile } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-columns', name: { fa: 'ستون‌های چوبی کعبه', en: 'The wooden columns of the Kaaba' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.95, d: 6.6, h: 9 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#columns'], budget: { tris: 24000 },
};
const lathe = (p, n = 36) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n);

export function build(env) {
  env = asEnv(env);
  const { M, mats: m } = env, G = new Group(); G.name = 'kaaba-columns';
  const r = R.col.r, wood = [], gold = [], band = [], at = [-1, 0, 1].map((k) => mat(0, R.y0, k * R.col.dz));
  const plinth = merge([box(0.96, 0.09, 0.96, 0, 0.045, 0), box(0.9, 0.05, 0.9, 0, 0.115, 0)]);
  wood.push(box(0.78, 0.36, 0.78, 0, 0.32, 0), box(0.84, 0.04, 0.84, 0, 0.16, 0), box(0.84, 0.04, 0.84, 0, 0.5, 0));
  for (const [q, y, h] of [[0.41, 0.545, 0.05], [0.36, 0.6, 0.06], [0.31, 0.66, 0.06]]) wood.push(new CylinderGeometry(q - 0.02, q, h, 8).rotateY(Math.PI / 8).translate(0, y, 0));
  // gilt angle pieces on the block's corners: a slim L up each edge and a triangle at the top
  for (let k = 0; k < 4; k++) { const L = [box(0.03, 0.34, 0.008, 0.375, 0.32, 0.393), box(0.03, 0.34, 0.008, -0.375, 0.32, 0.393), geom([0.39, 0.5, 0.396, 0.2, 0.5, 0.396, 0.39, 0.36, 0.396], [0, 0, 1, 0, 0, 1], [0, 1, 2]), geom([-0.39, 0.5, 0.396, -0.39, 0.36, 0.396, -0.2, 0.5, 0.396], [0, 0, 1, 0, 0, 1], [0, 1, 2])]; for (const g of L) gold.push(g.applyMatrix4(mat(0, 0, 0, k * Math.PI / 2))); }
  gold.push(lathe([[r + 0.05, 0.69], [r + 0.075, 0.71], [r + 0.075, 0.76], [r + 0.04, 0.79], [r + 0.01, 0.81]]));
  // the fluted lower shaft: 20 flutes
  { const n = 20, seg = 6, ys = [0.8, 0.86, 2.02, 2.08], pos = [], uv = [], idx = [], N = n * seg;
    ys.forEach((y, j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, f = Math.sin((i % seg) / seg * Math.PI), q = r + 0.012 - (j === 1 || j === 2 ? 0.024 * f : 0); pos.push(Math.cos(a) * q, y, -Math.sin(a) * q); uv.push(i / N * 2, y); } });
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); } wood.push(geom(pos, uv, idx)); }
  wood.push(lathe([[r + 0.012, 2.07], [r + 0.03, 2.09], [r + 0.035, 2.12], [r + 0.07, 2.17], [r + 0.075, 2.21], [r + 0.03, 2.22]]));
  band.push(lathe([[r + 0.045, 2.22], [r + 0.05, 2.25], [r + 0.03, 2.27], [r + 0.03, 2.4], [r + 0.05, 2.42], [r + 0.05, 2.45], [r + 0.012, 2.52], [r, 2.54]]));
  { const s = new CylinderGeometry(r - 0.004, r, R.h - 0.2 - 2.5, 40, 6, true), U = s.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 2, U.getY(i) * 1.6); wood.push(s.translate(0, 2.5 + (R.h - 2.7) / 2, 0)); }
  gold.push(lathe([[r, R.rail - 0.05], [r + 0.016, R.rail - 0.045], [r + 0.016, R.rail + 0.045], [r, R.rail + 0.05]]));
  for (const y of [5.2, 5.98]) band.push(lathe([[r, y - 0.16], [r + 0.02, y - 0.15], [r + 0.012, y - 0.12], [r + 0.012, y + 0.12], [r + 0.02, y + 0.15], [r, y + 0.16]]));
  // the drop plates between the bands, upright and hanging in turn, bent to the shaft
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, up = k % 2 ? 1 : -1, pos = [], uv = [], idx = [], n = 10, y0 = 5.59;
    for (let i = 0; i <= n; i++) { const t = i / n, w = 0.075 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.9) + 0.002, y = y0 + up * (t - 0.5) * 0.42; for (const s of [-1, 0, 1]) { const q = a + s * w / r * up; pos.push(Math.cos(q) * (r + 0.008 + (s ? 0 : 0.012)), y, -Math.sin(q) * (r + 0.008 + (s ? 0 : 0.012))); uv.push(0, 0); } if (i < n) for (const s of [0, 1]) { const p = i * 3 + s; idx.push(p, p + 1, p + 4, p, p + 4, p + 3); } } gold.push(geom(pos, uv, idx)); }
  gold.push(lathe([[r, R.h - 0.52], [r + 0.03, R.h - 0.49], [r + 0.02, R.h - 0.45], [r + 0.045, R.h - 0.4], [r + 0.05, R.h - 0.36], [r + 0.01, R.h - 0.35]]), lathe([[r + 0.03, R.h - 0.26], [r + 0.075, R.h - 0.22], [r + 0.08, R.h - 0.16], [r + 0.02, R.h - 0.15]])); wood.push(lathe([[r + 0.012, R.h - 0.36], [r + 0.03, R.h - 0.26], [r + 0.03, R.h - 0.2]]));
  // chased bands: the vine sheet repeated round them
  const T = bandTile(); T.map.repeat.set(3, 1); T.bump.repeat.set(3, 1); const bm = inner(new MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 3, metalness: 1, roughness: 0.3 }), M);
  G.add(instances(plinth, m.green, at), instances(merge(wood), m.wood, at), instances(merge(gold), m.gold, at), instances(merge(band), bm, at));
  return G;
}
