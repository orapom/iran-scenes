// The houses of Hormuz town: one-storey, flat-roofed blocks in sand and cream render behind yard walls, with parapets, metal
// doors, small windows, water tanks and coolers on the roofs (r39, the satellite view). Their lots line the real streets
// (OpenStreetMap); each house's own size, colour and door is made up. Not entered yet.
import { BoxGeometry, CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Group, Float32BufferAttribute, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ROADS, AREAS } from '../island-data.js';
import { roadHalf } from '../terrain.js';
import { lightPanes } from './windows.js';
import { inPoly } from '../castle/site.js';

export const meta = {
  id: 'hormuz-island/town-house', name: { fa: 'خانه‌های شهر هرمز', en: 'Hormuz town houses' }, kind: 'building', place: 'hormuz-island', made: 'code',
  size: { w: 12, d: 11, h: 4 }, sources: ['places/hormuz-island/NOTES.md#town'], budget: { tris: 700 },
};
const pairs = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const TOWN = pairs(AREAS.find((a) => a.id === '262112459').p);
// geometry in a 12 x 11 m lot, street side at z = 0 (+z into the lot); white is taken by the house's colour
function house(kind) {
  const G = [], add = (g, c) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); const k = new Color(c), n = f.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); f.setAttribute('color', new Float32BufferAttribute(a, 3)); G.push(f); };
  const box = (w, h, d, x, y, z, c = '#ffffff') => add(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), c);
  const W = 12, D = 11, y0 = -1.2, wall = 2.3;
  const block = (x0, x1, z0, z1, h) => { box(x1 - x0, h - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2); for (const [w, d, x, z] of [[x1 - x0, 0.2, (x0 + x1) / 2, z0 + 0.1], [x1 - x0, 0.2, (x0 + x1) / 2, z1 - 0.1], [0.2, z1 - z0, x0 + 0.1, (z0 + z1) / 2], [0.2, z1 - z0, x1 - 0.1, (z0 + z1) / 2]]) box(w, 0.45, d, x, h, z, '#f0ece4'); };
  const win = (x, z, side, w = 1.2) => { const s = side === 'z' ? [w, 0.06] : [0.06, w]; box(s[0] + 0.16, 1.26, s[1] + 0.02, x, 0.98, z, '#c8c0b4'); box(s[0], 1.1, s[1] + 0.07, x, 1.06, z, '#2a2e33'); };
  const door = (x, z, w, c) => { box(w + 0.2, 2.35, 0.1, x, 0, z, '#bdb4a6'); box(w, 2.2, 0.16, x, 0.02, z, c); };
  // yard walls round the lot
  if (kind === 0) { block(-6, 6, 5, 11, 3.4); box(12, wall - y0, 0.2, 0, y0, 0.1); box(0.2, wall - y0, 5, -5.9, y0, 2.5); box(0.2, wall - y0, 5, 5.9, y0, 2.5); door(-2, 0.05, 2.4, '#4a7a96'); win(-3.5, 5, 'z'); win(3.2, 5, 'z', 1.6); door(0.4, 4.97, 1, '#7a5a40'); }
  if (kind === 1) { block(-6, 0.5, 0, 11, 3.5); block(0.5, 6, 6.5, 11, 3.2); box(5.5, wall - y0, 0.2, 3.25, y0, 0.1); box(0.2, wall - y0, 6.5, 5.9, y0, 3.25); win(-4.2, 0, 'z'); win(-1.4, 0, 'z'); door(3.4, 0.05, 2.6, '#7d8a5a'); win(3, 6.5, 'z', 1.5); door(0.52, 4, 0.12, '#6a4a38'); }
  if (kind === 2) { block(-6, 6, 0, 7.5, 3.6); box(12, wall - y0, 0.2, 0, y0, 10.9); box(0.2, wall - y0, 3.4, -5.9, y0, 9.2); box(0.2, wall - y0, 3.4, 5.9, y0, 9.2); win(-4.3, 0, 'z'); win(4.2, 0, 'z'); win(1.8, 0, 'z', 0.7); door(-1.2, -0.02, 1.2, '#8a3f34'); win(6, 3.5, 'x'); win(-6, 3, 'x'); }
  // on the roof: a water tank on its stand, a cooler
  const rz = kind === 2 ? 3 : 8.5; add(new CylinderGeometry(0.62, 0.62, 1.3, 14).translate(-3.8, 4.7, rz), kind === 1 ? '#e8e8ea' : '#cfd8de'); box(1.1, 0.5, 1.1, -3.8, 3.5, rz, '#8a8178'); box(0.95, 0.95, 0.95, 2.6, 3.6, rz + 0.6, '#b9bdb8');
  return mergeGeometries(G);
}
const TINT = ['#d9c4a4', '#cfb795', '#e2d3bb', '#c9b08e', '#e6dccb', '#d3bba0', '#e9e2d6', '#c8a98c', '#d8b9a0', '#b9c4c0'];
// lots: [e, n, angle, kind, along, tint]
export function lots() {
  const L = [], S = [], grid = new Map(), C = 16, key = (e, n) => Math.floor(e / C) * 9999 + Math.floor(n / C); let s = 4711; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const segs = []; for (const q of ROADS) { const P = pairs(q.p); for (let i = 0; i + 1 < P.length; i++) segs.push([...P[i], ...P[i + 1], roadHalf(q.k), q.k]); }
  const nearRoad = (e, n, gap) => { for (const [a, b, c, d, h] of segs) { if (Math.min(a, c) - 14 > e || Math.max(a, c) + 14 < e || Math.min(b, d) - 14 > n || Math.max(b, d) + 14 < n) continue; const x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y || 1))); if (Math.hypot(e - a - x * t, n - b - y * t) < h + gap) return true; } return false; };
  const free = (P) => P.every(([e, n]) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get(key(e + i * C, n + j * C)) || []) { const [u, v] = [(e - q.e) * q.ax + (n - q.n) * q.ay, (e - q.e) * q.bx + (n - q.n) * q.by]; if (Math.abs(u) < 6.05 * q.k && v > -0.05 && v < 11.05) return false; } return true; });
  for (const [a, b, c, d, h, k] of segs) {
    if (k === 'track' || k === 'path' || k === 'footway') continue; const l = Math.hypot(c - a, d - b); if (l < 9) continue; const ax = (c - a) / l, ay = (d - b) / l;
    for (const side of [1, -1]) for (let u = 7; u < l - 5; u += 12.3) {
      const wide = k.startsWith('tertiary'), off = h + (wide ? 3.5 : 0.8), bx = -ay * side, by = ax * side, e = a + ax * u + bx * off, n = b + ay * u + by * off; if (r() < (wide ? 0.35 : 0.07)) continue;
      const at = (x, y) => [e + ax * x + bx * y, n + ay * x + by * y], P = [at(-5.8, 0.3), at(5.8, 0.3), at(-5.8, 10.8), at(5.8, 10.8), at(0, 5.5), at(-5.8, 5.5), at(5.8, 5.5), at(0, 0.3), at(0, 10.8)];
      if (!P.every(([x, y]) => inPoly(TOWN, x, y) && !nearRoad(x, y, 0.4)) || n > 7245 || !free(P)) continue;
      const q = { e, n, ax: ax * side, ay: ay * side, bx, by, k: 1, kind: Math.floor(r() * 3), tint: TINT[Math.floor(r() * TINT.length)], h: 0.92 + 0.22 * r() }; L.push(q); const kk = key(e + bx * 5.5, n + by * 5.5); if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(q);
    }
  }
  const hit = (e, n, m = 0) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get(key(e + i * C, n + j * C)) || []) { const u = (e - q.e) * q.ax + (n - q.n) * q.ay, v = (e - q.e) * q.bx + (n - q.n) * q.by; if (Math.abs(u) < 6 + m && v > -m && v < 11 + m) return true; } return false; };
  return { L, hit };
}
// the houses, in blocks of the town so that what is out of sight is left out
export function town(K, { L }, U) {
  const geos = [0, 1, 2].map(house), mat = lightPanes(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), U), cells = new Map(), o = new Object3D(), out = [], c = new Color();
  for (const q of L) { const k = Math.floor(q.e / 220) + ':' + Math.floor(q.n / 220) + ':' + q.kind; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  for (const [k, Q] of cells) out.push(() => {
    const m = new InstancedMesh(geos[+k.split(':')[2]], mat, Q.length);
    // the street side (z = 0) faces the street: +z runs into the lot, x along the street
    Q.forEach((q, i) => { o.position.set(-q.n, K.land(-(q.n + q.by * 5), -(q.e + q.bx * 5)) + 0.1, -q.e); o.rotation.set(0, Math.atan2(-q.by, -q.bx), 0); o.scale.set(1, q.h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.tint)); });
    m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
  });
  return out;
}
export function build() { const m = new Mesh(house(0), new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color: TINT[0] })); m.castShadow = true; return m; }
