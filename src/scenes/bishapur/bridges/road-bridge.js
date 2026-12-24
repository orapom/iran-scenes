// Today's bridge of the Kazerun road at the mouth of the gorge, and the road on both sides of it. A dark deck of steel plate girders with upright
// stiffeners between two abutments with sloping wings, as P1 fig. 12 shows it over the block building; its deck (65 m, 12 m wide, paler than the road,
// kerbs and rails at both edges) and the walls along the river off the satellite picture. Two piers in the bed, assumed: hidden on both pictures.
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY } from '../site.js';
import { stoneMat } from '../mats.js';
import { HIGHWAY, bedY, deck } from '../gorge/plan.js';
import { strip, dense, smooth } from '../gorge/roads.js';
import { BridgeWork } from './masonry.js';
import { ROADB } from './plan.js';

export const meta = {
  id: 'bishapur/road-bridge', name: { fa: 'پل امروزی جادهٔ کازرون (شاه‌تیر فولادی)', en: 'Today\'s bridge of the Kazerun road (steel girders)' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 65.2, d: 12.2, h: 4.9 }, sources: ['p1-fig12', 'sat-road-bridge', 'places/bishapur/NOTES.md#the-bridges'], budget: { tris: 90000 },
};
export function roadBridge({ detail, core, stone }) {
  const G = new Group(); G.name = 'road-bridge'; const { a, b, half, y, girder } = ROADB, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  const M = new Matrix4().set(ux, 0, -uz, a[0], 0, 1, 0, 0, uz, 0, ux, a[1], 0, 0, 0, 1), at = (u, w) => [a[0] + ux * u - uz * w, a[1] + uz * u + ux * w];   // u: along from the N end; w: to the W
  const bags = { steel: [], web: [], concrete: [], road: [], rail: [], line: [] }, box = (k, x0, x1, y0, y1, z0, z1) => { const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.deleteAttribute('uv'); bags[k].push(g.applyMatrix4(M)); };
  // ---- the steel: four plate girders, their flanges, stiffeners every 1.5 m, cross frames
  const yt = y - 0.3, yb = yt - girder;
  for (const w of [-4.7, -1.6, 1.6, 4.7]) { box('web', 0.4, L - 0.4, yb, yt, w - 0.015, w + 0.015); box('steel', 0.4, L - 0.4, yt - 0.045, yt, w - 0.24, w + 0.24); box('steel', 0.4, L - 0.4, yb, yb + 0.055, w - 0.29, w + 0.29); const n = Math.round(L / 1.5); for (let i = 0; i <= n; i++) { const u = 0.5 + (L - 1) * i / n; box('steel', u - 0.012, u + 0.012, yb + 0.05, yt - 0.04, w - 0.2, w + 0.2); } }
  for (let i = 0; i <= 11; i++) { const u = 0.5 + (L - 1) * i / 11; for (const h of [yb + 0.25, yt - 0.35]) box('steel', u - 0.06, u + 0.06, h - 0.06, h + 0.06, -4.7, 4.7); }
  // ---- the deck: slab with its drip edge, asphalt, raised walks and kerbs, joints
  box('concrete', 0, L, yt, y - 0.02, -half, half); for (const s of [-1, 1]) { const e = (p, q) => [Math.min(s * p, s * q), Math.max(s * p, s * q)]; box('concrete', 0, L, y - 0.05, y + 0.2, ...e(half - 1.3, half)); box('concrete', 0, L, y - 0.42, y + 0.24, ...e(half - 0.02, half + 0.14)); for (let u = 0.3; u < L; u += 2) box('line', u, u + 1, y + 0.02, y + 0.201, ...e(half - 1.31, half - 1.295));
    // rails: posts with two pipes and a hand rail
    for (let u = 0.6; u < L; u += 2) box('rail', u - 0.04, u + 0.04, y + 0.2, y + 1.22, ...e(half - 0.2, half - 0.12)); for (const [h, r] of [[1.22, 0.045], [0.88, 0.026], [0.56, 0.026]]) { const g = new CylinderGeometry(r, r, L - 0.4, 8); g.rotateZ(Math.PI / 2); g.translate(L / 2, y + h, s * (half - 0.16)); g.deleteAttribute('uv'); bags.rail.push(g.applyMatrix4(M)); } }
  box('road', 0.06, L - 0.06, y - 0.03, y + 0.035, -half + 1.3, half - 1.3); for (const u of [0, L]) box('steel', u - 0.05, u + 0.05, y - 0.02, y + 0.045, -half + 1.3, half - 1.3);
  // ---- two wall piers with rounded ends under a cross beam, bearings; the abutments
  for (const f of [1 / 3, 2 / 3]) { const u = L * f, [x, z] = at(u, 0), y0 = bedY(x, z) - 1.6, y1 = yb - 0.12; box('concrete', u - 0.8, u + 0.8, y1 - 0.75, y1, -5.6, 5.6); box('concrete', u - 0.5, u + 0.5, y0, y1 - 0.7, -4.4, 4.4); for (const s of [-1, 1]) { const g = new CylinderGeometry(0.5, 0.5, y1 - 0.7 - y0, 16); g.translate(u, (y1 - 0.7 + y0) / 2, s * 4.4); g.deleteAttribute('uv'); bags.concrete.push(g.applyMatrix4(M)); } for (const w of [-4.7, -1.6, 1.6, 4.7]) box('steel', u - 0.3, u + 0.3, y1, yb, w - 0.25, w + 0.25); }
  for (const [u, s] of [[0, 1], [L, -1]]) { box('concrete', Math.min(u - s * 1.1, u + s * 0.9), Math.max(u - s * 1.1, u + s * 0.9), 2.6, yb - 0.05, -half, half); box('concrete', Math.min(u - s * 1.1, u + s * 0.32), Math.max(u - s * 1.1, u + s * 0.32), 2.6, y - 0.03, -half, half); }
  const mat = { steel: stoneMat(detail, '#8a7a6d', { scale: 0.7, amp: 0.5, bump: 0.1, roughness: 0.72, bounce: true }), web: stoneMat(detail, '#4d4039', { scale: 0.7, amp: 0.6, bump: 0.1, roughness: 0.75, bounce: true }), concrete: stoneMat(detail, '#c3baa9', { scale: 0.55, amp: 0.65, bump: 0.16, roughness: 0.94, bounce: true }), road: stoneMat(detail, '#a7a19a', { scale: 0.4, amp: 0.7, bump: 0.12, roughness: 0.95 }), rail: new MeshStandardMaterial({ color: 0xa9aaa4, roughness: 0.55, metalness: 0.35 }), line: new MeshStandardMaterial({ color: 0xc9a63a, roughness: 0.8 }) };
  mat.concrete.userData.bounce.value.set(0.16, 0.13, 0.1);
  const mesh = (g, m, n) => { const o = new Mesh(g, m); o.name = n; o.castShadow = o.receiveShadow = true; G.add(o); return o; }; for (const [k, l] of Object.entries(bags)) mesh(mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g))), mat[k], 'road-bridge-' + k);
  // ---- the road on both sides, its lines
  const asphalt = Object.assign(stoneMat(detail, '#7c7872', { scale: 0.35, bump: 0.12, amp: 0.8 }), { side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), paint = new MeshStandardMaterial({ color: 0xd8d4c6, roughness: 0.85, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const crown = (x, z) => Math.max(deck(x, z, groundY(x, z), false), groundY(x + 3, z), groundY(x - 3, z)), N = dense([a, [566.5, -533], [548, -592]], 3), Sr = smooth(dense(HIGHWAY.slice(1), 3), 2), lines = [], earth = Object.assign(stoneMat(detail, '#cdbb9a', { scale: 0.5, bump: 0.2, amp: 0.7, roughness: 1 }), { side: 2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (const P of [Sr, N]) { mesh(strip(P, 8.4, (x, z, e) => crown(x, z) + 0.05 - 0.002 * e * e), asphalt, 'kazerun-road').castShadow = false; mesh(strip(P, 13.4, (x, z, e) => (Math.abs(e) > 5 ? Math.max(groundY(x, z) + 0.07, crown(x, z) - 0.35) : crown(x, z) - 0.03), 0.9, 1.6), earth, 'road-shoulder').castShadow = false; for (let i = 0; i < P.length - 1; i += 3) lines.push(strip(P.slice(i, i + 2), 0.13, (x, z) => crown(x, z) + 0.072)); for (const s of [-1, 1]) lines.push(strip(P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [p[0] - (r[1] - q[1]) / l * 3.75 * s, p[1] + (r[0] - q[0]) / l * 3.75 * s]; }), 0.11, (x, z) => crown(x, z) + 0.06)); }
  for (let u = 1.5; u < L - 2; u += 9) lines.push(strip([at(u, 0), at(u + 3, 0)], 0.13, () => y + 0.04)); const LM = mesh(mergeGeometries(lines.map((g) => g.toNonIndexed())), paint, 'road-lines'); LM.castShadow = false;
  // ---- the abutments' wings and the walls along the river, stone in mortar (satellite picture)
  const S = new BridgeWork(131), land = (x, z) => groundY(x, z) - 0.7, wall = (P, w, top) => { for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * w / 2, nz = (q[0] - p[0]) / l * w / 2; S.slab([[p[0] - nx, p[1] - nz], [q[0] - nx, q[1] - nz], [q[0] + nx, q[1] + nz], [p[0] + nx, p[1] + nz]], land, (s) => top(p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, i - 1 + s), { style: 'mixed', rag: 0.02, many: 0, rim: 0, step: 0.45, seed: i }); } };
  for (const [u, s] of [[0, -1], [L, 1]]) for (const w of [-1, 1]) wall([at(u + s * 0.2, w * (half - 0.3)), at(u + s * 7.5, w * (half + 3.6))], 0.55, (x, z, t) => y - 0.1 - 1.15 * t * (y - 0.2 - groundY(...at(u + s * 7.5, w * (half + 3.6)))) / 1.15);
  const low = (h) => (x, z) => groundY(x, z) + h;
  wall([[582, -475.5], [568, -466.5], [553, -456.5], [540, -448]], 0.7, low(0.55)); wall([[600.5, -479], [614, -484.5], [628, -489.5], [641, -494.5]], 0.7, low(0.55)); wall([[604.5, -418.5], [588, -409], [571, -399], [556, -390.5]], 0.45, low(2)); wall([[620, -424.5], [634, -421.5], [647, -419.5], [659, -418]], 0.45, low(1.7));
  const W = S.finish('road-bridge-walls', core, stone); G.add(W); G.userData.near = W.userData.near; G.userData.mats = [mat.concrete, mat.steel, mat.web]; return G;
}
export function build(ctx = {}) { const G = roadBridge({ detail: ctx.detail, core: ctx.mat, stone: ctx.mat }), R = new Group(); G.userData.near({ position: { x: ROADB.a[0], y: 8, z: ROADB.a[1] } }); G.position.set(-602, -3.6, 447.5); R.add(G); return R; }
