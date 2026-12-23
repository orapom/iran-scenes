// The way into Al-Baqi from the mosque's court, by the satellite picture of 26 Sept 2025 (plan, +/-1 m), today-commons-imams and duas-baqee3:
// outside, a terrace along the wall behind a parapet, with long shallow steps at either end; the gate with two iron leaves standing open;
// inside, booths and shades, the pale forecourt with its lane, stairs, the rubble walls that hold the graves' ground, and the iron lattice fence
// along the way to the Imams. Estimated: every level (grade D), the terrace's height (1.2 m), the look of gate leaves, booths and shades (no close photo).
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, InstancedMesh, Matrix4, Shape, ShapeGeometry, PlaneGeometry, CanvasTexture, MeshLambertMaterial, RepeatWrapping, DoubleSide, CylinderGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GATE, PADS, RETAIN, height } from './plan.js';
import { shared } from './soil.js';
import { rubble } from './rubble.js';
export const meta = {
  id: 'baqi/entrance', name: { fa: 'ورودی بقیع', en: 'The entrance of Al-Baqi' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 78, d: 158, h: 6.7 },
  sources: ['places/baqi/NOTES.md#entrance'], budget: { tris: 130000 },
};
const box = (x0, x1, y0, y1, z0, z1) => new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), bar = (a, b, y0, y1, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return new BoxGeometry(l, y1 - y0, t).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (y0 + y1) / 2, (a[1] + b[1]) / 2); };
const T = 1.2, X0 = 229.8, X1 = 241.3;   // the terrace: its height, from its parapet to the wall
// heights above the foot of the walls in plan.js, RETAIN (their order)
const HIGH = [1.5, 1.5, 1.3, 1.35, 0.75, 0.75, 0.55, 0.9, 1.1, 1.05, 1.8, 1.8], FOOT = [0.8, 0.8, 1.75, 1.75, 1.2, 1.2, 2.0, 1.95, 1.9, 1.85, [0.75, 1.55], [0.7, 2.45]];
function lattice() {   // the iron pattern of today-commons-imams: crosses of ogee arms round eight-pointed stars
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round';
  for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2 + Math.PI / 8, q = i % 2 ? 46 : 34; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t;
}
export function build(ctx) {
  const M = shared(ctx), G = new Group(), S = { wall: [], slab: [], iron: [], white: [], roof: [] }, steps = [], iron = new MeshLambertMaterial({ color: '#17191b' }), net = new MeshLambertMaterial({ color: '#17191b', alphaMap: lattice(), alphaTest: 0.4, side: DoubleSide });
  const nets = [], sheet = (a, b, y0, y1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new PlaneGeometry(l, y1 - y0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * l / 0.62, u.getY(i) * (y1 - y0) / 0.62); nets.push(g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (y0 + y1) / 2, (a[1] + b[1]) / 2)); };
  // outside: the terrace and its steps (eight risers of 0.15 m on each side), the parapet following them down
  S.slab.push(box(X0, X1, -0.3, T, -17, 28)); for (let i = 1; i < 8; i++) { const h = T - i * 0.15, a = 23 / 8, b = 27 / 8; steps.push(box(X0, X1, -0.3, h, -17 - i * a, -17 - (i - 1) * a), box(X0, 237.6, -0.3, h, 28 + (i - 1) * b, 28 + i * b)); }
  for (const [z0, z1, h0, h1] of [[-17, 28, T, T], [-40, -17, 0.05, T], [28, 55, T, 0.05]]) for (let i = 0, n = Math.round((z1 - z0) / 3); i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, h = h0 + (h1 - h0) * (i + 0.5) / n; S.wall.push(box(X0 - 0.45, X0, -0.3, h + 0.95, a, b), box(X0 - 0.53, X0 + 0.08, h + 0.95, h + 1.07, a, b)); if (i % 2 === 0) S.wall.push(box(X0 - 0.55, X0 + 0.1, -0.3, h + 1.2, a - 0.25, a + 0.25)); }
  S.wall.push(box(X0 - 0.45, X1, -0.3, 0.2, -40.4, -40)); S.wall.push(box(237.6, 238, -0.3, T, 28, 82.4), box(X1 - 0.1, X1 + 0.1, -0.3, T, -40, 28));
  // the gallery on the wall's south part: twelve bays on piers either side of it under one flat roof with a low dome over each
  const top = T + 5.2, zs = Array.from({ length: 13 }, (_, i) => 28.4 + i * 4.47); S.slab.push(box(238, X1, -0.3, T, 28, 82.4));
  for (const z of zs) for (const x of [238.4, 244.3]) S.wall.push(box(x - 0.4, x + 0.4, T - 0.6, top - 0.2, z - 0.35, z + 0.35), box(x - 0.5, x + 0.5, T, T + 0.5, z - 0.45, z + 0.45), box(x - 0.48, x + 0.48, top - 1.5, top - 1.3, z - 0.43, z + 0.43));
  for (const x of [238.4, 244.3]) for (let i = 0; i < 12; i++) { const a = zs[i] + 0.35, b = zs[i + 1] - 0.35, m = (a + b) / 2, s = new Shape(), r = (b - a) / 2; s.moveTo(-r, 1.3); s.lineTo(-r, 0); for (let k = 0; k <= 12; k++) { const t = Math.PI - k / 12 * Math.PI; s.lineTo(Math.cos(t) * r, Math.sin(t) * 0.95); } s.lineTo(r, 1.3); s.lineTo(-r, 1.3); const q = new ShapeGeometry(s, 8); for (const e of [-1, 1]) S.wall.push(q.clone().rotateY(e * Math.PI / 2).translate(x + e * 0.3, top - 1.3, m)); }
  S.wall.push(box(237.8, 244.9, top - 0.2, top + 0.25, 27.9, 82.5), box(237.6, 245.1, top + 0.25, top + 0.4, 27.7, 82.7)); for (let i = 0; i < 12; i++) S.wall.push(new SphereGeometry(2.6, 16, 5, 0, Math.PI * 2, 0, 0.62).translate(241.4, top - 1.75, (zs[i] + zs[i + 1]) / 2));
  // the gate's two leaves, open inwards
  const y0 = height(GATE.x, GATE.z) + 0.06; for (const e of [-1, 1]) { const a = [GATE.x + 0.5, GATE.z + e * GATE.half], b = [a[0] + 4.05, a[1] + e * 0.75], P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (const [u, v] of [[0.06, 0.2], [1.2, 1.28], [3.35, 3.47]]) S.iron.push(bar(a, b, y0 + u, y0 + v, 0.08)); for (const t of [0, 0.5, 1]) { const [x, z] = P(t); S.iron.push(box(x - 0.05, x + 0.05, y0 + 0.02, y0 + 3.6, z - 0.05, z + 0.05)); } sheet(a, b, y0 + 0.2, y0 + 3.35); }
  // booths (white boxes under a flat roof, a counter's opening to the way), shades on thin posts, the wall across the lane's end
  for (const [a, b, c, d, h] of [[244.4, 247.2, -13.4, -6.2, 2.7], [244.4, 247.2, 16.6, 24.4, 2.7], [244.9, 247.6, -50.8, -46.2, 2.5]]) { const f = height((a + b) / 2, (c + d) / 2); S.white.push(box(a, b, f - 0.3, f + h, c, d)); S.roof.push(box(a - 0.25, b + 0.45, f + h, f + h + 0.16, c - 0.2, d + 0.2)); S.iron.push(box(b, b + 0.03, f + 1.05, f + 2.05, c + 0.5, d - 0.5)); S.slab.push(box(b, b + 0.35, f + 0.95, f + 1.03, c + 0.4, d - 0.4)); }
  for (const [a, b, c, d, h, slats] of [[248.8, 257.2, -8.2, -4.8, 2.9, 1], [253.6, 263.8, 6.5, 8.6, 2.7, 0], [262.6, 266, -1.2, 2.2, 2.9, 0]]) { const f = height((a + b) / 2, (c + d) / 2); S.roof.push(...(slats ? Array.from({ length: 14 }, (_, i) => box(a + (b - a) * i / 14 + 0.1, a + (b - a) * (i + 0.72) / 14, f + h, f + h + 0.07, c, d)) : [box(a, b, f + h, f + h + 0.12, c, d)])); for (const z of [c + 0.1, d - 0.1]) S.iron.push(box(a, b, f + h - 0.14, f + h, z - 0.05, z + 0.05)); for (const x of [a + 0.12, (a + b) / 2, b - 0.12]) for (const z of [c + 0.12, d - 0.12]) S.iron.push(box(x - 0.05, x + 0.05, f - 0.2, f + h, z - 0.05, z + 0.05)); }
  S.wall.push(box(244.7, 257, 0, T + 2.1, 67.5, 67.8), box(244.7, 257.1, T + 2.1, T + 2.22, 67.42, 67.88));
  // the forecourt and the lane, a kerb between them
  const flat = (P, y, mat) => { const m = new Mesh(new ShapeGeometry(new Shape(P.map(([x, z]) => ({ x, y: -z })))).rotateX(-Math.PI / 2).translate(0, y, 0), mat); m.receiveShadow = true; return m; }, pads = new Group(); pads.add(flat(PADS[0], T + 0.075, M.pale), flat([[X0, -17], [X1, -17], [X1, 28], [X0, 28]], T + 0.012, M.pale), flat(PADS[1], T + 0.06, M.paving)); { const P = PADS[0].slice(0, 6); for (let i = 1; i < P.length; i++) S.slab.push(bar(P[i - 1], P[i], T - 0.1, T + 0.2, 0.22)); }
  // stairs: at the west end of the northern path, and down to the strip along the wall
  for (let i = 0; i < 5; i++) steps.push(box(256.2 + i * 0.42, 258.9, 1.1, 1.38 + i * 0.16, -26.9, -23.1)); for (let i = 0; i < 3; i++) steps.push(box(247.4, 253.8, 0.6, 0.93 + i * 0.13, -39.2 + i * 0.4, -37.4));
  // the rubble walls that hold the ground
  const walls = [[0, 1], [2, 3], [4, 5], [6, 7, 8, 9], [10], [11]].map((L, k) => rubble(ctx, L.map((i) => { const [a, b] = RETAIN[i], f = FOOT[i]; return { a, b, y: f.length ? f : [f - 0.05, f - 0.05], h: [HIGH[i], i === 10 ? 1.0 : i === 11 ? 0.35 : HIGH[i + ([0, 2, 4].includes(i) ? 1 : 0)]], t: i < 2 ? 0.7 : 0.5 }; }), 50 + k)); G.add(...walls);
  // the lattice fence along the western side of the way to the Imams, with a gap for a gate left open
  { const L = [[269.4, 9.6], [276.6, 22.4], [281.4, 34.6], [284.2, 39.6]]; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.6); for (let k = 0; k < n; k++) { if (i === 1 && k === 1) continue; const p = [0, 1].map((e) => [a[0] + (b[0] - a[0]) * (k + e) / n, a[1] + (b[1] - a[1]) * (k + e) / n]), f = height(...p[0]) + 0.12; S.iron.push(bar(...p, f + 0.1, f + 0.16, 0.05), bar(...p, f + 1.44, f + 1.5, 0.05)); sheet(...p, f + 0.16, f + 1.44); for (const [x, z] of p) S.iron.push(new CylinderGeometry(0.035, 0.035, 1.75, 6).translate(x, f + 0.72, z), new SphereGeometry(0.06, 8, 6).translate(x, f + 1.62, z)); } } }
  const clean = (L) => mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; })), add = (g, m, no = false) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData.noCollide = no; G.add(o); return o; };
  const slabs = add(clean([...S.slab, ...steps.filter((_, i) => i < 14)]), M.slab), stairs = add(clean(steps.slice(14)), M.slab, true); add(clean(S.wall), M.wall).material.side = 0; add(clean(S.iron), iron); add(clean(S.white), new MeshLambertMaterial({ color: '#d9d2c6' })); add(clean(S.roof), new MeshLambertMaterial({ color: '#c4c0b6' })); add(mergeGeometries(nets), net); G.add(pads);
  G.userData = { ground: [slabs, pads], stairs, solids: G, update: (cam) => walls.map((w) => w.userData.update(cam)).some(Boolean) }; return G;
}
