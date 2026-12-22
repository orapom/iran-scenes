// The teahouse on the roof above the shrine's yard: a long shed of pale new timber open to the valley, plain tables with
// bright cloths, slatted benches with backs, flower boxes of geraniums along the rail and pots hanging from the beams
// (flickr026, flickr021). Which roof it stands on is our reading of the satellite view (the big concrete roof below the
// bazaar, where photo page188 shows tents and awnings).
import { Vector3, Mesh } from 'three';
import { Geo } from './geo.js';
import { rooms } from './rooms.js';
import { writers, group, materials } from './context.js';

export const meta = {
  id: 'masuleh/teahouse', name: { fa: 'قهوه‌خانهٔ روی بام', en: 'The teahouse on the roof' }, kind: 'building', place: 'masuleh', made: 'code',
  size: { w: 17, d: 6, h: 3 }, sources: ['places/masuleh/NOTES.md#teahouse'], budget: { tris: 17000 },
};
const PINE = [0.62, 0.4, 0.2], CLOTH = [[0.42, 0.05, 0.05], [0.5, 0.3, 0.08], [0.12, 0.05, 0.04], [0.45, 0.12, 0.06]];

export function teahouse(env, h, { roofMat, timberMat = roofMat, bake = (g) => g } = {}) {
  const { kit, wins, r, lampList } = env, y = h.topRel + 0.16, W = h.w - 1.6, x0 = -W / 2, z1 = -0.35, z0 = z1 - 5.4, Uv = new Vector3(0, 1, 0);
  const Q = rooms(kit, new Vector3(h.x, h.yb, h.z), new Vector3(h.rx, 0, h.rz), Uv, new Vector3(h.fx, 0, h.fz), wins, r); Q.frame();
  const f = Q.wood, over = new Geo(); over.setFrame(new Vector3(h.x, h.yb, h.z), new Vector3(h.rx, 0, h.rz), Uv, new Vector3(h.fx, 0, h.fz));
  const c = (k = 0.25) => Q.mul(PINE, 1 - k / 2 + r() * k), n = Math.round(W / 3.2), H = 2.35, seats = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + W * i / n;
    for (const z of [z0, z1]) { Q.box(f, x - 0.07, x + 0.07, y, y + H + (z === z0 ? 0.35 : 0), z - 0.07, z + 0.07, c(), 'fblr'); }
    Q.box(over, x - 0.05, x + 0.05, y + H + 0.02, y + H + 0.16, z0 - 0.2, z1 + 0.5, c(), 'lrdf');
    for (const s of [-1, 1]) if (x + s * 0.5 > x0 - 0.1 && x + s * 0.5 < x0 + W + 0.1) Q.pole([x, y + H - 0.55, z1], [x + s * 0.5, y + H, z1], 0.04, PINE, over, 4);
    if (i < n) for (const dx of [0.9, 2.1]) if (r() < 0.8) { const px = x + dx; Q.pole([px, y + H - 0.5, z1 + 0.05], [px, y + H, z1 + 0.05], 0.008, [0.1, 0.1, 0.1], over, 4); Q.geranium(px, y + H - 0.72, z1 + 0.05, 0.8); }
  }
  Q.box(over, x0 - 0.2, x0 + W + 0.2, y + H, y + H + 0.12, z1 - 0.06, z1 + 0.06, PINE); Q.box(over, x0 - 0.2, x0 + W + 0.2, y + H + 0.33, y + H + 0.45, z0 - 0.06, z0 + 0.06, PINE);
  // the roof: grey corrugated sheet over purlins
  const A = [x0 - 0.4, y + H + 0.55, z0 - 0.35], B = [x0 + W + 0.4, y + H + 0.2, z1 + 0.7], m = 60;
  for (let i = 0; i < m; i++) { const a = A[0] + (B[0] - A[0]) * i / m, b = A[0] + (B[0] - A[0]) * (i + 1) / m, k = i % 2 ? 0.52 : 0.64; kit.quadN(over, [a, B[1], B[2]], [b, B[1], B[2]], [b, A[1], A[2]], [a, A[1], A[2]], [0, 1, 0.06], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], [k * 0.96, k, k * 1.03]); kit.quadN(over, [a, B[1] - 0.02, B[2]], [b, B[1] - 0.02, B[2]], [b, A[1] - 0.02, A[2]], [a, A[1] - 0.02, A[2]], [0, -1, 0], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], [k * 0.62, k * 0.62, k * 0.6]); }
  for (let z = z0 + 0.5; z < z1 + 0.5; z += 0.9) Q.box(over, x0 - 0.3, x0 + W + 0.3, y + H + 0.14, y + H + 0.2, z - 0.04, z + 0.04, PINE, 'fbd');
  // the rail, and the flower boxes on it
  Q.box(f, x0, x0 + W, y + 0.78, y + 0.86, z1 - 0.05, z1 + 0.05, PINE); Q.box(f, x0, x0 + W, y + 0.38, y + 0.44, z1 - 0.03, z1 + 0.03, PINE);
  for (let x = x0 + 0.5; x < x0 + W - 0.6; x += 1.15) { Q.box(f, x - 0.3, x + 0.3, y + 0.86, y + 1.04, z1 - 0.11, z1 + 0.11, [0.42, 0.08, 0.06]); for (const d of [-0.2, 0, 0.2]) Q.geranium(x + d, y + 0.84, z1, 0.8); }
  // tables, each between two benches
  for (let i = 0; i < Math.floor(W / 2.35); i++) for (const zc of [z1 - 1.25, z1 - 3.75]) {
    const x = x0 + 1.25 + i * 2.35, cl = CLOTH[Math.floor(r() * 4)], cl2 = CLOTH[Math.floor(r() * 4)]; if (x + 1 > x0 + W) continue;
    Q.box(f, x - 0.36, x + 0.36, y + 0.7, y + 0.74, zc - 0.62, zc + 0.62, cl); Q.box(f, x - 0.22, x + 0.22, y + 0.735, y + 0.746, zc - 0.48, zc + 0.48, cl2, 't'); for (const a of [-0.3, 0.3]) for (const b of [-0.52, 0.52]) Q.box(f, x + a - 0.035, x + a + 0.035, y, y + 0.7, zc + b - 0.035, zc + b + 0.035, PINE, 'fblr');
    for (const s of [-1, 1]) { const bx = x + s * 0.72; for (let k = 0; k < 3; k++) Q.box(f, bx - 0.17 + k * 0.12, bx - 0.07 + k * 0.12, y + 0.42, y + 0.45, zc - 0.65, zc + 0.65, c()); for (const k of [0.62, 0.78]) Q.box(f, bx + s * 0.19 - 0.015, bx + s * 0.19 + 0.015, y + k, y + k + 0.09, zc - 0.65, zc + 0.65, c()); for (const b of [-0.58, 0.58]) { Q.box(f, bx + s * 0.2 - 0.03, bx + s * 0.2 + 0.03, y, y + 0.88, zc + b - 0.03, zc + b + 0.03, PINE, 'fblr'); Q.box(f, bx - s * 0.14 - 0.03, bx - s * 0.14 + 0.03, y, y + 0.42, zc + b - 0.03, zc + b + 0.03, PINE, 'fblr'); } if (r() < 0.42) seats.push({ p: f.w(bx, y + 0.45, zc + (r() - 0.5) * 0.6), dir: [-s * h.rx, -s * h.rz] }); }
    if (r() < 0.6) { Q.turned(x + 0.1, y + 0.745, zc, [[0.04, 0], [0.07, 0.05], [0.05, 0.1], [0, 0.12]], [0.55, 0.56, 0.58], f, 7); Q.turned(x - 0.12, y + 0.745, zc + 0.2, [[0.022, 0], [0.028, 0.07], [0, 0.06]], [0.4, 0.12, 0.03], f, 6); }
  }
  for (let x = x0 + 1.5; x < x0 + W; x += 3.1) lampList.push([...f.w(x, y + H - 0.1, (z0 + z1) / 2), 0.55, 1]);
  const furn = new Mesh(bake(f.build()), timberMat), roof = new Mesh(bake(over.build()), timberMat);
  return { meshes: [furn, roof], furn, roof, seats, stand: f.w(0, 0, z0 - 0.9) };
}

export function build() {
  const env = writers(79), mats = materials(), s = teahouse(env, { x: 0, z: 0, w: 19, D: 12, rx: 1, rz: 0, fx: 0, fz: 1, yb: 0, topRel: -0.16 }, { timberMat: mats.timber }), g = group(env, mats); for (const m of s.meshes) g.add(m); return g;
}
