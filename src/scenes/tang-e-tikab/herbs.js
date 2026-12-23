// The wild plants of the ledges after rain: tufts of grass, low herbs, grey cushions; the baked places from rock-data.js, and the big
// tufts by the lip that the opening photo shows.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { foliage, uvOf } from './foliage.js';
import { plantPlaces } from './rock.js';
import { groundY, baseHeight, surface, padY, caveAt } from './field.js';
import { vn3 } from './noise.js';
import { EYE, POCKETS } from './site.js';
import { PLANTERS } from './steps.js';
export const meta = {
  id: 'tang-e-tikab/herbs', name: { fa: 'علف و گیاهان سنگلاخ', en: 'Grass and herbs of the ledges' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 340, d: 200, h: 110 }, sources: ['places/tang-e-tikab/research.md#wild-plants-recorded-near-the-town', 'tange-tikab-of-kazerun-1.jpg'], budget: { tris: 130000 },
};
export function tuft(cell, n, w, h, lean, flat, rng) {
  const p = [], nn = [], c = [], s = [], uv = [], I = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI + rng() * 0.5, X = [Math.cos(a), 0, Math.sin(a)], N = [-Math.sin(a), 0, Math.cos(a)], l = (rng() - 0.5) * lean, b = p.length / 3, ox = (rng() - 0.5) * w * 0.4, oz = (rng() - 0.5) * w * 0.4; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const e = (u - 0.5) * w, t = v * h; p.push(ox + X[0] * e + N[0] * t * l, flat ? 0.05 + v * h * 0.35 + rng() * 0.03 : t, oz + X[2] * e + N[2] * t * l + (flat ? (v - 0.5) * w * Math.cos(a) : 0)); if (flat) { p[p.length - 3] = (u - 0.5) * w * Math.cos(a * 2) - (v - 0.5) * w * Math.sin(a * 2) + ox; p[p.length - 1] = (u - 0.5) * w * Math.sin(a * 2) + (v - 0.5) * w * Math.cos(a * 2) + oz; p[p.length - 2] = 0.03 + i * 0.035 + (Math.abs(u - 0.5) + Math.abs(v - 0.5)) * h * 0.5; } nn.push(0.15 * X[0], 1, 0.15 * X[2]); const k = flat ? 0.9 : 0.5 + 0.6 * v; c.push(k, k, k); s.push(flat ? 0.05 : v * 0.55); uv.push(...uvOf(cell, u, v)); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(nn, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setAttribute('aSway', new Float32BufferAttribute(s, 1)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
// a small ragged plant: leaves lying on the ground and a few standing up, leaning outward
export function weed(rng) {
  const A = tuft('weed', 5, 0.46, 0.30, 1.5, false, rng), p = [], n = [], c = [], s = [], uv = [], I = [];
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + rng() * 0.6, l = 0.24 + rng() * 0.16, w = 0.2, X = [Math.cos(a), Math.sin(a)], b = p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const e = (u - 0.5) * w; p.push(X[0] * v * l - X[1] * e, 0.03 + v * (0.05 + 0.06 * (i % 3)), X[1] * v * l + X[0] * e); n.push(X[0] * 0.3, 1, X[1] * 0.3); const k = 0.55 + 0.45 * v; c.push(k, k, k); s.push(0.05); uv.push(...uvOf('weed', 0.25 + u * 0.5, 0.35 + v * 0.62)); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const g = new BufferGeometry(), O = A.attributes, at = O.position.count, cat = (k, B) => g.setAttribute(k, new Float32BufferAttribute([...O[k].array, ...B], O[k].itemSize)); cat('position', p); cat('normal', n); cat('color', c); cat('aSway', s); cat('uv', uv); g.setIndex([...A.index.array, ...I.map((i) => i + at)]); return g;
}
export function build(ctx) {
  const r = ctx.rng(66), P = plantPlaces(), mat = foliage(ctx), g = new Group(), col = [[[0.40, 0.37, 0.23], [0.55, 0.47, 0.30], [0.33, 0.35, 0.21]], [[0.17, 0.215, 0.085], [0.23, 0.28, 0.105], [0.31, 0.345, 0.15]], [[0.33, 0.35, 0.23], [0.40, 0.40, 0.28], [0.28, 0.31, 0.18]]];
  const at = (b, d, s) => { const a = b * Math.PI / 180, x = EYE.x + Math.sin(a) * d, z = EYE.z - Math.cos(a) * d; P.push([x, groundY(x, z), z, 0, 0.5, s * 0.72]); };
  for (const [b, d, s] of [[156, 11.5, 2.5], [158, 11.2, 2.0], [170, 12.5, 1.9], [181, 13.5, 2.1], [184, 12.8, 2.3], [187, 13.4, 2.0], [191.5, 13, 1.9], [150, 9.5, 1.5], [201, 17, 1.4], [141, 9, 1.8]]) at(b, d, s);
  // low green carpets on the slab, where the photo shows them: [bearing, distance, spread, how many]
  for (const [b, d, w, n] of [[214, 9.4, 1.3, 34], [221, 6.6, 1.1, 34], [208, 12.5, 1.6, 30], [228, 5.4, 0.9, 24], [203, 8.6, 0.8, 14], [193, 6.4, 0.5, 9], [183, 8.4, 0.9, 16], [172, 8.8, 0.9, 16], [163, 9.8, 1.2, 22], [198, 15.5, 2, 30], [211, 16.5, 2, 30]]) for (let i = 0; i < n; i++) { const a = b * Math.PI / 180, q = r() * 6.28, e = w * Math.sqrt(r()), x = EYE.x + Math.sin(a) * d + Math.cos(q) * e * 1.5, z = EYE.z - Math.cos(a) * d + Math.sin(q) * e; P.push([x, groundY(x, z), z, 1, 0.5, 0.2 + r() ** 2 * 0.62]); }
  for (const [x, z, l, w] of POCKETS) for (let i = 0; i < 9 + l * 34; i++) { const u = (r() * 2 - 1) * l * 0.95, v = (r() * 2 - 1) * w * 1.3, X = x + (u + v) * 0.7071, Z = z + (u - v) * 0.7071; if (r() < 0.25) continue; P.push([X, groundY(X, Z), Z, 1, 0.5, 0.16 + r() * r() * 0.4]); }
  // the grey apron under the big cave, full of tussocks, cushions and herbs in its cracks (tikab-cave-of-kazerun-2.jpg)
  const o = {}; for (let i = 0, n = 0; i < 16000 && n < 1500; i++) { const x = -8 + r() * 76, z = -52 + r() * 44, y0 = baseHeight(x, z); if (y0 > 47 || y0 < 31.5 || Math.hypot(x - EYE.x, z - EYE.z) < 9 || padY(x, z) !== undefined) continue; surface(x, z, o); if (o.rock < 0.5 || caveAt(x, z) !== null || r() > 0.25 + 1.5 * Math.max(0, vn3(x * 0.3, 6, z * 0.3) + 0.25)) continue; const q = r(); P.push([x, groundY(x, z), z, q < 0.26 ? 0 : q < 0.5 ? 1 : 2, 0.5, 0.28 + r() * r() * 0.75]); n++; }
  // dry tussocks and ferny growth on the lip and the ledges of the waterfall (tangetikabkazerun1.jpg)
  for (let i = 0, n = 0; i < 1500 && n < 95; i++) { const x = -61 + r() * 27, z = -31 + r() * 20, y = groundY(x, z); if (y < 26 || Math.abs(groundY(x + 0.35, z) - y) + Math.abs(groundY(x, z + 0.35) - y) > 0.75) continue; P.push([x, y, z, r() < 0.7 ? 0 : 1, 0.5, 0.7 + r() * 0.9]); n++; }
  for (const [x, z, y] of PLANTERS) for (let i = 0; i < 5; i++) P.push([x + (r() - 0.5) * 0.7, y + 0.34, z + (r() - 0.5) * 0.7, i ? 2 : 0, 0.5, 0.8 + r() * 0.5]);   // the planters on the steps
  const geo = [tuft('bent', 4, 1.15, 0.78, 0.5, false, r), weed(r), tuft('fine', 5, 0.6, 0.42, 0.9, false, r)], M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = new Vector3(), V = new Vector3(), C = new Color();
  geo.forEach((G, k) => { const L = P.filter((p) => p[3] === k), m = new InstancedMesh(G, mat, L.length); L.forEach((p, i) => { const s = p[5] || (k === 1 ? 0.3 + 0.55 * p[4] ** 2 : 0.35 + 0.5 * p[4] ** 1.8); E.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); M.compose(V.set(p[0], p[1] - 0.03, p[2]), Q.setFromEuler(E), S.set(s, s * (0.8 + r() * 0.5), s)); m.setMatrixAt(i, M); const c = col[k][Math.floor(r() * 3)], t = 0.85 + r() * 0.35; m.setColorAt(i, C.setRGB(c[0] * t, c[1] * t, c[2] * t)); }); m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); });
  return g;
}
