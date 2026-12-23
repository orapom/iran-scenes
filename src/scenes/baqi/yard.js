// The yard south-west of Al-Baqi with the house where the dead are washed (the map's words: OpenStreetMap way 346500326), by the satellite
// picture of 26 Sept 2025: a stepped plan on two directions round an eight-sided hall, dark flat roofs edged with pale parapets, two
// blocks of tent shades for cars, parked cars, small buildings at the yard's gate in the south-east. Seen from above only: its height (10 m) is
// read from its shadow, +/-20 %; its fronts, windows and doors are a GUESS.
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, ExtrudeGeometry, Shape, ShapeGeometry, Mesh, Group, InstancedMesh, Matrix4, Color, MeshLambertMaterial, DoubleSide, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared, material } from './soil.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/yard', name: { fa: 'غسالخانه و حیاطش', en: 'House for washing the dead, and its yard' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 118, d: 98, h: 13 },
  sources: ['places/baqi/NOTES.md#yard'], budget: { tris: 30000 },
};
// picture points (15.55 to the metre) to metres, the lean of the picture taken out for a height h
const at = ([a, b], h) => [240 + (a - 63) / 15.55 - 0.49 * h, 70 + (b - 157) / 15.55 + 0.065 * h];
const H = 10, MAIN = [[437, 662], [600, 662], [795, 860], [795, 915], [965, 915], [965, 1075], [1010, 1075], [1335, 1412], [1150, 1605], [1090, 1555], [965, 1558], [925, 1605], [875, 1560], [790, 1560], [790, 1583], [575, 1583], [575, 1560], [490, 1560], [445, 1605], [400, 1560], [312, 1560], [312, 1470], [268, 1427], [402, 1290], [290, 1297], [290, 1077], [400, 1077], [268, 940], [312, 895], [312, 812], [395, 812], [437, 770]];
const UP = [[[[585, 1155], [735, 970], [812, 970], [915, 1078], [915, 1150], [725, 1305], [680, 1305]], 12.6], [[[505, 835], [612, 940], [530, 1010], [440, 900]], 12], [[[400, 1385], [487, 1470], [430, 1528], [343, 1443]], 12], [[[975, 1255], [1005, 1300], [925, 1385], [885, 1335]], 11.8], [[[497, 1205], [627, 1330], [578, 1378], [447, 1245]], 11.2]];
export function build(ctx) {
  const M = shared(ctx), G = new Group(), r = rng(71), roof = material('stone', { color: '#77777a' }), glass = new MeshLambertMaterial({ color: '#20262b' }), walls = [], roofs = [], dark = [];
  const poly = (P, h, k = 0) => { const Q = P.map((p) => at(p, h)), s = new Shape(Q.map(([x, z]) => ({ x, y: -z }))); roofs.push(new ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, h, 0));
    Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, y0 = k ? H : -0.2, put = (g, L, y) => L.push(g.rotateY(an).translate(mx, y, mz));
      put(new BoxGeometry(l + 0.3, h + 0.7 - y0, 0.4), walls, (h + 0.7 + y0) / 2); put(new BoxGeometry(l + 0.5, 0.16, 0.6), walls, h + 0.76); if (k) return; put(new BoxGeometry(l + 0.42, 0.9, 0.52), walls, 0.35); put(new BoxGeometry(l + 0.42, 0.18, 0.5), walls, 5.0);
      const n = Math.floor(l / 3.4); for (let j = 0; j < n; j++) for (const [y, hh] of [[2.6, 1.7], [7.2, 1.9]]) { const o = (j - (n - 1) / 2) * 3.4; for (const e of [-1, 1]) dark.push(new BoxGeometry(1.0, hh, 0.04).translate(o, 0, e * 0.21).rotateY(an).translate(mx, y, mz)); } }); };
  poly(MAIN, H); for (const [P, h] of UP) poly(P, h, 1);
  // plant on the roof
  for (let i = 0; i < 70; i++) { const p = at([300 + r() * 900, 700 + r() * 860], H), s = 0.7 + r() * 0.9; const Q = MAIN.map((q) => at(q, H)); let c = false; for (let a = 0, b = Q.length - 1; a < Q.length; b = a++) if ((Q[a][1] > p[1]) !== (Q[b][1] > p[1]) && p[0] < (Q[b][0] - Q[a][0]) * (p[1] - Q[a][1]) / (Q[b][1] - Q[a][1]) + Q[a][0]) c = !c; if (c) walls.push(new BoxGeometry(s, 0.8, s * 0.7).rotateY(r() * 3).translate(p[0], H + 0.4, p[1])); }
  // small buildings at the yard's gate
  for (const [a, b, c, d, h] of [[1603, 1290, 1720, 1395, 3.4], [1722, 1240, 1790, 1420, 3.6], [1640, 1625, 1800, 1720, 4], [1812, 1620, 1960, 1715, 4]]) { const p = at([a, b], h), q = at([c, d], h); walls.push(new BoxGeometry(q[0] - p[0], h + 0.3, q[1] - p[1]).translate((p[0] + q[0]) / 2, h / 2, (p[1] + q[1]) / 2)); dark.push(new BoxGeometry(0.05, 2.1, 1).translate(p[0] - 0.02, 1.1, (p[1] + q[1]) / 2)); }
  // tent shades: four slopes to a low peak on posts, 3.1 m at the edge
  const V = [], posts = [], tent = (A, B, C, D) => { const h = 3.1, Q = [A, B, C, D].map((p) => at(p, h)), m = [0, 1].map((i) => Q.reduce((s, q) => s + q[i], 0) / 4); for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], u = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; V.push(a[0], h, a[1], u[0], h + 0.22, u[1], m[0], h + 1.0, m[1], u[0], h + 0.22, u[1], b[0], h, b[1], m[0], h + 1.0, m[1]); posts.push(new CylinderGeometry(0.07, 0.07, h, 6).translate(a[0], h / 2, a[1])); } };
  const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], block = (A, B, C, D, n, m, skip = () => false) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (skip(i, j)) continue; const g = 0.012, p = (u, v) => L(L(A, B, u), L(D, C, u), v); tent(p(i / n + g, j / m + g), p((i + 1) / n - g, j / m + g), p((i + 1) / n - g, (j + 1) / m - g), p(i / n + g, (j + 1) / m - g)); } };
  block([318, 252], [708, 335], [670, 515], [285, 430], 3, 2); block([840, 372], [1292, 1088], [1175, 1138], [708, 468], 7, 2, (i, j) => j === 1 && i > 4);
  // cars
  const s = new Shape(); [[-2.25, 0.3], [2.2, 0.3], [2.3, 0.75], [1.35, 0.92], [0.75, 1.42], [-1.0, 1.45], [-1.75, 0.98], [-2.3, 0.9]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const body = new ExtrudeGeometry(s, { depth: 1.6, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1 }).translate(0, 0, -0.8), trim = mergeGeometries([...[-1.4, 1.4].flatMap((x) => [-0.82, 0.82].map((z) => new CylinderGeometry(0.32, 0.32, 0.22, 12).rotateX(Math.PI / 2).translate(x, 0.32, z))), new BoxGeometry(1.75, 0.36, 1.78).translate(-0.12, 1.16, 0), new BoxGeometry(0.05, 0.3, 1.4).rotateZ(-0.86).translate(1.08, 1.2, 0)].map((g) => g.toNonIndexed()));
  const CAR = [[1063, 520, 56], [1165, 676, 60], [1200, 768, 62], [1247, 845, 62], [1280, 905, 62], [1305, 985, 64], [1345, 1080, 66], [1037, 1000, 55], [765, 585, 58], [830, 690, 56], [1290, 1490, -52], [1040, 1665, 0], [1110, 1668, 180], [1240, 1665, 0], [1340, 1662, 180], [1425, 1660, 0], [1020, 850, 56], [1065, 915, 56], [1130, 1030, 57]], PAINT = ['#e9e9e6', '#e9e9e6', '#2a2c30', '#c9cbcc', '#6d1f1f', '#4b5560'], m = new Matrix4(), cars = new InstancedMesh(body, new MeshLambertMaterial({ color: '#ffffff' }), CAR.length), wheels = new InstancedMesh(trim, new MeshLambertMaterial({ color: '#16181a' }), CAR.length);
  CAR.forEach(([a, b, d], i) => { const [x, z] = at([a, b], 0.7); m.makeRotationY(-d * Math.PI / 180).setPosition(x, -0.02, z); cars.setMatrixAt(i, m); wheels.setMatrixAt(i, m); cars.setColorAt(i, new Color(PAINT[i % PAINT.length])); });
  const add = (g, mat) => { const o = new Mesh(g, mat); o.castShadow = o.receiveShadow = true; G.add(o); return o; }, clean = (q) => mergeGeometries(q.map((g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }));
  add(clean(walls), M.wall); add(clean(roofs), roof); add(clean(dark), glass); add(clean(posts), new MeshLambertMaterial({ color: '#8f8f8a' })); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.computeVertexNormals(); add(g, new MeshLambertMaterial({ color: '#cbb995', side: DoubleSide }));
  for (const o of [cars, wheels]) { o.castShadow = o.receiveShadow = true; G.add(o); } return G;
}
