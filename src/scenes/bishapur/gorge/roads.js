// The ways through the gorge today: the asphalt road along the S bank, the Kazerun road with its bridge, the low concrete weir one can walk
// over and the bank behind it, the steps down to relief II, the pipe across the river (all OpenStreetMap and the satellite picture).
// In the complete state there are none: a trodden path, and a row of boulders to cross on where the weir is now.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Mesh, Group, BoxGeometry, CylinderGeometry, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY } from '../site.js';
import { stoneMat } from '../mats.js';
import { ROAD, HIGHWAY, WEIR, WEIR_Y, CAUSEWAY, STEPS, PIPE, BUND, floorY, bedY, deck, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-roads', name: { fa: 'جاده، پل، آب‌بند و پله‌های تنگ چوگان', en: 'Gorge road, bridge, weir and steps' },
  kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 660, d: 400, h: 6 },
  sources: ['OpenStreetMap (ODbL)', 'satellite picture z18', 'f156', 'f153'], budget: { tris: 16000 },
};
const dense = (P, step) => { const L = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / step); for (let k = 0; k < n; k++) L.push([mix(P[i][0], P[i + 1][0], k / n), mix(P[i][1], P[i + 1][1], k / n)]); } L.push(P[P.length - 1].slice(0, 2)); return L; };
const smooth = (L, r) => L.map((p, i) => { let x = 0, z = 0, n = 0; for (let k = -r; k <= r; k++) { const q = L[Math.min(L.length - 1, Math.max(0, i + k))]; x += q[0]; z += q[1]; n++; } return [x / n, z / n]; });
// a strip laid on the ground (or at y(x, z)); skirt: its sides go down that far
function strip(L, w, y, skirt = 0, flare = 0.15) {
  const pos = [], I = [], M = 4, R = M + 1 + (skirt ? 2 : 0);
  L.forEach(([x, z], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    const row = []; for (let k = 0; k <= M; k++) { const e = (k / M - 0.5) * w; row.push([x + nx * e, y(x + nx * e, z + nz * e, e), z + nz * e]); } if (skirt) { row.unshift([row[0][0] - nx * flare, row[0][1] - skirt, row[0][2] - nz * flare]); row.push([row[M + 1][0] + nx * flare, row[M + 1][1] - skirt, row[M + 1][2] + nz * flare]); }
    for (const p of row) pos.push(...p); if (i) for (let k = 0; k < R - 1; k++) { const q = i * R + k; I.push(q - R, q - R + 1, q, q, q - R + 1, q + 1); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const box = (w, h, d, x, y, z, turn = 0) => { const g = new BoxGeometry(w, h, d); g.rotateY(turn); g.translate(x, y, z); g.deleteAttribute('uv'); return g; };
export function build(ctx = {}) {
  const G = new Group(); G.name = 'gorge-roads'; if (ctx.era === 'complete') return G;
  const over = (o) => (x, z) => groundY(x, z) + o, add = (g, m, name) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = name; G.add(o); return o; };
  const asphalt = Object.assign(ctx.detail ? stoneMat(ctx.detail, '#8d8983', { scale: 0.35, bump: 0.12, amp: 0.8 }) : new MeshStandardMaterial({ color: 0x8d8983, roughness: 0.95 }), { side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), concrete = ctx.concrete || new MeshStandardMaterial({ color: 0xb0a89a, roughness: 0.95 }), steel = new MeshStandardMaterial({ color: 0x8b9290, roughness: 0.55, metalness: 0.4 });
  const S = smooth(dense(ROAD.filter((p) => p[0] < 1500), 2), 4), high = smooth(dense([...HIGHWAY].slice(1), 3), 3), W = 616;
  const road = add(strip(S, 6.6, (x, z, e) => groundY(x, z) + 0.1 - 0.0035 * e * e), asphalt, 'gorge-road'); road.castShadow = false;
  const crown = (x, z) => Math.max(deck(x, z, groundY(x, z), false), groundY(x + 3, z), groundY(x - 3, z));
  for (const L of [high, dense([HIGHWAY[0], [571, -533], [548, -592]], 3)]) add(strip(L, 8, (x, z, e) => crown(x, z) + 0.16 - 0.002 * e * e, 0.75, 1.7), asphalt, 'kazerun-road').castShadow = false;
  // the bridge over the river: a plain concrete deck on piers with parapets
  const [a, b] = HIGHWAY, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, turn = Math.atan2(-uz, ux), dy = floorY(600) + 0.45, cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, C = [box(l + 3, 0.7, 10.2, cx, dy - 0.36, cz, turn)];
  for (const s of [-1, 1]) C.push(box(l + 3, 0.85, 0.3, cx - uz * 4.95 * s, dy + 0.4, cz + ux * 4.95 * s, turn));
  for (const k of [0.2, 0.4, 0.6, 0.8]) { const x = mix(a[0], b[0], k), z = mix(a[1], b[1], k), h = dy - bedY(x, z) + 1.4; C.push(box(1.1, h, 8.6, x, dy - 0.6 - h / 2, z, turn)); }
  // the weir and the bank behind it, the steps to relief II
  C.push(strip(dense(WEIR, 2), 1.5, () => WEIR_Y, 2.2)); const [p, q] = STEPS, sl = Math.hypot(q[0] - p[0], q[1] - p[1]), top = groundY(...p) + 0.05, foot = groundY(...q), n = Math.max(4, Math.round((top - foot) / 0.17)), sa = Math.atan2(q[0] - p[0], q[1] - p[1]);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; C.push(box(2.2, 0.8, sl / n + 0.04, mix(p[0], q[0], k), mix(top, foot, k) - 0.33, mix(p[1], q[1], k), sa)); }
  for (let i = 0; i < BUND.length - 1; i++) { const [u, v] = [BUND[i], BUND[i + 1]], d = Math.hypot(v[0] - u[0], v[1] - u[1]), m = Math.ceil(d / 6); for (let k = 0; k < m; k++) { const x = mix(u[0], v[0], (k + 0.5) / m), z = mix(u[1], v[1], (k + 0.5) / m); C.push(box(d / m + 0.1, 2, 0.4, x, groundY(x + 2, z - 2) - 0.75, z, Math.atan2(-(v[1] - u[1]), v[0] - u[0]))); } }
  add(mergeGeometries(C.map((g) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), concrete, 'gorge-concrete');
  add(strip(dense(CAUSEWAY, 2), 2.8, (x, z) => deck(x, z, groundY(x, z), false) + 0.03, 1.2), ctx.gravel || concrete, 'gorge-causeway');
  // the pipe over the river on its piers
  { const [u, v] = PIPE, d = Math.hypot(v[0] - u[0], v[1] - u[1]), y = Math.max(groundY(...u), groundY(...v)) + 1.7, g = new CylinderGeometry(0.55, 0.55, d, 18); g.rotateZ(Math.PI / 2); g.rotateY(Math.atan2(-(v[1] - u[1]), v[0] - u[0])); g.translate((u[0] + v[0]) / 2, y, (u[1] + v[1]) / 2); add(g, steel, 'gorge-pipe');
    const K = []; for (let i = 0; i <= 7; i++) { const x = mix(u[0], v[0], i / 7), z = mix(u[1], v[1], i / 7), h = y - 0.4 - groundY(x, z) + 1; K.push(box(0.7, h, 1.8, x, y - 0.4 - h / 2, z, Math.atan2(-(v[1] - u[1]), v[0] - u[0]))); } add(mergeGeometries(K), concrete, 'gorge-pipe-piers'); }
  return G;
}
