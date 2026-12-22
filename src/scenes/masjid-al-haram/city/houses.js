// The houses of Mecca round the mosque (blocks.js): the mapped outlines and boxes of OpenStreetMap, and invented houses on the free
// lots along the mapped streets, standing on the land's real slopes. Each has its own front, colour, height and lit
// windows; near ones have a parapet, a stair head and tanks on the roof; the tall mapped ones are towers (towers.js).
import { Group, InstancedMesh, Mesh, BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, Object3D, Color, Sphere, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { hookNight } from '../gates/materials.js';
import { onWall, arch, voussoirs } from '../gates/kit.js';
import { cityMaterial, LIGHT } from './material.js';
import { L } from './textures.js';
import { CityKit, orient, offset } from './kit.js';
import { BOXES, SHAPES } from './blocks.js';
import { BOUNDS, inside } from '../gates/bounds.js';
import { ints, heightAt } from './land.js';
import { tower } from './towers.js';

export const meta = {
  id: 'masjid-al-haram/houses', name: { fa: 'خانه‌ها و برج‌های شهر', en: 'Houses and towers of the city' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 5800, d: 5800, h: 145 }, sources: ['places/masjid-al-haram/notes/city.md#houses'], budget: { tris: 330000 },
};
const TINTS = ['#fff6e6', '#ffffff', '#f3e2c8', '#e8d3b4', '#ddd6ca', '#f7ead6', '#d9bfa0', '#e6cdb6', '#cfc6b8', '#fdf3e2'].map((c) => new Color(c));
// a unit house: x, z -0.5..0.5, y 0..1; aK 0 wall, 1 roof, 2 plain
function unit(full, bare) {
  const p = [], n = [], u = [], k = [], c = [], q = (a, b, d, e, N, kind, col = 1) => { for (const [v, t] of [[a, [0, 0]], [b, [1, 0]], [d, [1, 1]], [a, [0, 0]], [d, [1, 1]], [e, [0, 1]]]) { p.push(...v); n.push(...N); u.push(...t); k.push(kind); c.push(col, col, col); } };
  const box = (x0, x1, y0, y1, z0, z1, kind, col, top = kind) => { q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], kind, col); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], kind, col); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], kind, col); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], kind, col); if (top !== null) q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], top, 1); };
  const e = 0.5;
  if (!full) { box(-e, e, 0, 1, -e, e, 0, 1, 1); if (!bare) box(-0.4, -0.08, 1, 1.13, -0.42, -0.1, 2, 0.85, 1); }
  else {
    box(-e, e, 0, 1, -e, e, 0, 1, null); const i = 0.475, y = 0.945;
    q([-i, y, i], [i, y, i], [i, y, -i], [-i, y, -i], [0, 1, 0], 1);
    q([i, y, i], [-i, y, i], [-i, 1, i], [i, 1, i], [0, 0, -1], 2, 0.8); q([-i, y, -i], [i, y, -i], [i, 1, -i], [-i, 1, -i], [0, 0, 1], 2, 0.8); q([-i, y, i], [-i, y, -i], [-i, 1, -i], [-i, 1, i], [1, 0, 0], 2, 0.8); q([i, y, -i], [i, y, i], [i, 1, i], [i, 1, -i], [-1, 0, 0], 2, 0.8);
    q([-e, 1, e], [e, 1, e], [i, 1, i], [-i, 1, i], [0, 1, 0], 2); q([e, 1, -e], [-e, 1, -e], [-i, 1, -i], [i, 1, -i], [0, 1, 0], 2); q([-e, 1, -e], [-e, 1, e], [-i, 1, i], [-i, 1, -i], [0, 1, 0], 2); q([e, 1, e], [e, 1, -e], [i, 1, -i], [i, 1, i], [0, 1, 0], 2);
    box(-0.4, -0.06, y, 1.15, -0.42, -0.1, 2, 0.9, 1); box(0.12, 0.26, y, 1.05, 0.08, 0.24, 2, 1.0); box(0.2, 0.4, y, 1.02, -0.34, -0.2, 2, 0.6);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setAttribute('aK', new Float32BufferAttribute(k, 1)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g;
}
// the city is drawn in square blocks `T` metres wide, so what lies behind the eye is left out
const block = (list, x, z, T, make) => { const n = Math.ceil(3000 / T), i = (Math.floor(z / T) + n) * n * 2 + Math.floor(x / T) + n; return list[i] || (list[i] = make()); };
function front(r, h) { return h > 38 ? ['west', 'fins', 'strip', 'beige'][r() * 4 | 0] : h > 13 ? ['balconies', 'small', 'strip', 'balconies', 'small', 'beige'][r() * 6 | 0] : ['house', 'house', 'small', 'balconies'][r() * 4 | 0]; }

export function build(ctx) {
  const mat = cityMaterial(ctx), g = new Group(), r = rng(515), B = ints(BOXES), S = [], N = [], FAR = [], o = new Object3D(); g.name = 'houses';
  const put = (x, z, w, d, h, a, y, sink, st) => { const R = Math.hypot(x, z); (inside(BOUNDS, x, z) ? [] : R < 560 ? block(N, x, z, 1000, () => []) : block(R < 1500 ? S : FAR, x, z, 1500, () => [])).push({ x, z, w, d, h, a, y, sink, st, seed: r(), lit: r() < 0.12 ? 0.02 : 0.1 + r() * 0.28, c: TINTS[r() * TINTS.length | 0], v: 0.78 + r() * 0.3 }); };
  for (let i = 0; i < B.length; i += 6) {
    const x = B[i] / 5, z = B[i + 1] / 5, w = B[i + 2] / 10, d = B[i + 3] / 10, h = B[i + 4] / 10, a = B[i + 5] / 1e4, c = Math.cos(a), s = Math.sin(a); let lo = 1e9; const mid = heightAt(x, z);
    for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lo = Math.min(lo, heightAt(x + (c * p * w - s * q * d) / 2, z + (s * p * w + c * q * d) / 2)); lo -= 2.5;
    const st = front(r, h), sink = mid - lo; put(x, z, w, d, h + sink, a, lo, sink, st);
    if (h > 9 && r() < 0.34 && w > 11) { const f = 0.5 + r() * 0.25, e = (1 - f) * w / 2 * (r() < 0.5 ? 1 : -1); put(x + c * e, z + s * e, w * f, d * 0.8, 3.4 + (r() < 0.3 ? 3.3 : 0), a, lo + h + sink - 0.6, 0, st); }
  }
  const fine = unit(true), plain = unit(false);
  for (const [lists, geo, nm] of [[N, fine, 'near'], [S, plain, 'far'], [FAR, unit(false, true), 'farthest']]) lists.forEach((list, q) => {
    if (!list.length) return; const G = geo.clone(), m = new InstancedMesh(G, mat, list.length), iS = new Float32Array(list.length * 4), col = new Color();
    list.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(0, -b.a, 0); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.copy(b.c).multiplyScalar(b.v)); iS.set([L[b.st], b.seed, b.lit, b.sink], i * 4); });
    G.setAttribute('iS', new InstancedBufferAttribute(iS, 4)); m.computeBoundingSphere(); m.name = `houses:${nm}:${q}`; g.add(m);
  });
  // the mapped outlines
  const K = [], P = ints(SHAPES);
  for (let i = 0; i < P.length;) {
    const n = P[i], known = P[i + 2], P0 = P[i + 1] / 10; let p = []; for (let j = 0; j < n; j++) p.push([P[i + 3 + j * 2] / 10, P[i + 4 + j * 2] / 10]); i += 3 + n * 2; p = orient(p);
    const cx = p.reduce((a, q) => a + q[0], 0) / n, cz = p.reduce((a, q) => a + q[1], 0) / n, h = Math.hypot(cx - 376, cz - 180) < 34 ? 8.5 : P0, k = inside(BOUNDS, cx, cz) ? new CityKit() : block(K, cx, cz, 1500, () => new CityKit()), R = Math.hypot(cx, cz), G = p.map((q) => heightAt(...q)), lo = Math.min(...G) - 2.5, y1 = Math.max(...G) * 0.5 + (lo + 2.5) * 0.5 + h, c = '#' + col2(TINTS[r() * TINTS.length | 0], 0.8 + r() * 0.25);
    k.seed(r()); const A = Math.abs(p.reduce((a, q, j) => { const b = p[(j + 1) % n]; return a + q[0] * b[1] - b[0] * q[1]; }, 0)) / 2;
    if (cx > 280 && cx < 460 && cz < -250 && cz > -520 && A > 8000) { k.set('beige', 'street', 0.15); const q = offset(p, -1.6); k.walls(q, 0, 23.5, '#e9e2d4', 3.4).roof(q, 23.5, '#ddd6c8'); continue; }   // behind the crescent's front, which gates/ draws
    if (known && Math.abs(h - 145) < 1) { twin(k, p, lo, y1); continue; }
    if (known && h > 60 && R < 2200) { tower(k, p, lo, y1, { sheet: R < 780 && cz > -260 ? 'west' : cz < -260 && R < 900 ? 'fins' : ['west', 'fins', 'beige', 'strip'][r() * 4 | 0], tint: R < 780 ? '#fff4e4' : c, lit: 0.3, seed: r(), sink: 2.5 }); continue; }
    if (known && h === 40) { tower(k, p, lo, y1, { sheet: 'west', tint: '#fff2de', lit: 0.4, arcade: true, seed: r(), low: true, sink: 2.5 }); continue; }
    k.set(front(r, h), 'street', 0.1 + r() * 0.25).walls(p, lo, y1, c, 3.4); k.set('plain', 'street', 0).roof(offset(p, -0.4), y1 - 0.9); k.walls(offset(p, -0.4).reverse(), y1 - 0.9, y1, '#bdb3a2', 6); k.band(p, [[0, y1], [-0.4, y1]], '#ddd3c2');
    if (R < 1500 && A > 160) { k.set('plain', 'dark', 0); k.block(cx, cz, 5, 4, y1 - 0.9, 3.4, '#cfc4b2', r() * 3); }
  }
  K.forEach((k, q) => { if (!k.b.fronts) return; const m = new Mesh(k.geometry('fronts'), mat); m.geometry.computeBoundingSphere(); m.name = 'houses:mapped:' + q; g.add(m); });
  return hookNight(g, ctx);
}
// the pair of towers joined high up by a great pointed arch (city-16): one mapped outline, its two ends the towers
function twin(k, p, y0, y1) {
  let e = [0, 0, 0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > e[0]) e = [l, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const [, tx, tz] = e, U = p.map((q) => q[0] * tx + q[1] * tz), V = p.map((q) => -q[0] * tz + q[1] * tx), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), w = u1 - u0, at = (u, v) => [u * tx - v * tz, u * tz + v * tx], a = 0.36 * w;
  for (const [c, d] of [[u0, u0 + a], [u1 - a, u1]]) tower(k, [at(c, v0), at(d, v0), at(d, v1), at(c, v1)], y0, y1, { sheet: 'fins', tint: '#f6e8d2', trim: '#e3d1b2', lit: 0.26, seed: 0.42, sink: 2.5, pier: 14.4 });
  const g = (w - 2 * a) / 2, s = Math.min(0.32, 6 / (v1 - v0)) * (v1 - v0) / 2 + 2, m = at((u0 + u1) / 2, (v0 + v1) / 2), f0 = y1 - 74, f1 = y1 - 28, hole = arch(g * 1.72, f0, f0 + 18, f0 + 33, 10);
  for (const o of [1, -1]) { k.at(onWall(m[0] - tz * o * s, m[1] + tx * o * s, -tz * o, tx * o)); k.set('plain', 'flood', 0).plate('fronts', [[-g, f0], [hole[0][0], f0], ...hole.slice(1, -1), [-hole[0][0], f0], [g, f0], [g, f1], [-g, f1]], 0, '#dcc8a6'); voussoirs(k, 'fronts', g * 1.72, f0 + 18, f0 + 33, 1.6, 0, 0.6, ['#efe0c4', '#b99e78'], 12); k.set('arches', 'flood', 0.8).box('fronts', -g, g, f1 - 7, f1, 0, 0.5, '#f4e6cc', 'bdlr'); }
  k.at(onWall(m[0], m[1], -tz, tx)); k.set('plain', 'flood', 0).box('fronts', -g, g, f1, f1 + 1.4, -s - 1, s + 1, '#ead9ba', ''); for (let i = 1; i < hole.length; i++) { const [x0, h0] = hole[i - 1], [x1, h1] = hole[i]; k.quad('fronts', [x1, h1, s], [x0, h0, s], [x0, h0, -s], [x1, h1, -s], '#c9b28e'); } k.at(null);
}
const col2 = (c, v) => c.clone().multiplyScalar(v).getHexString();
