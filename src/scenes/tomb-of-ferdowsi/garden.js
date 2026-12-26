// The garden round the tomb at its true plan (./plan.js): the plaza of patterned paving round the terrace and the long
// pool, the pool in its pale coping, the ring of flower beds round it (red gravel between scalloped lawns, each scallop
// with a cushion of white flowers, low box hedges along both edges), the walks, the three small square basins with
// their L-shaped beds on the other three sides of the terrace, lawns under the trees, benches.
import { Mesh, Group, InstancedMesh, Object3D, MeshStandardMaterial, Vector2, CircleGeometry, SphereGeometry, CylinderGeometry, Color } from 'three';
import { rng } from '../../tex.js';
import { pavingTexture, lawnTexture } from './tex.js';
import { box, flat, planar, merge } from './shapes.js';
import { shared, nightHook } from './context.js';
import { hedges } from './hedge.js';
import { build as plazaMaterial, lampPatch } from './paving.js';
import { TER, WELL, POOL, BED, PLAZA, POND } from './plan.js';
import { TREES } from './treeplan.js';
import { through } from '../../through.js';

export const meta = {
  id: 'tomb-of-ferdowsi/garden', name: { fa: 'باغ، استخر و باغچه‌ها', en: 'Garden, long pool and flower beds' },
  kind: 'terrain', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 600, d: 600, h: 1.2 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#site-plan', 'places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'], budget: { tris: 60000 },
};
const mir = [-1, 1];
// the walks beyond the plaza [x0, x1, z0, z1] (OSM highway=pedestrian ways, widths off the satellite view)
export const WALKS = [
  [-3.6, 3.6, 91, 146], [-108, -24, 65.4, 68.4], [24, 47.5, 65.4, 68.4], [-108, -24, -47.4, -44.6], [-11, 11, -47.4, -26.5], [24, 108, -47.4, -44.6], [-24, 24, -47.4, -44.6],
  [-79.4, -76.8, -80, -16], [-79.4, -76.8, 17, 143], [77.2, 79.8, -80, -12], [77.2, 79.8, 17, 143], [-36.4, -33.6, 68.4, 143], [36, 38.8, 68.4, 143],
  [-108, -36, 76.8, 79.4], [38, 109, 78.2, 80.8], [-109, -106, -80, 143], [108, 111, -112, 143], [-109, 109, 104.2, 107], [-109, 111, 141, 146],
  [-96, -61, 6, 17], [-61, -45, -2.8, 0.2], [70, 98, 11, 17], [47.6, 50.6, -44.6, 78], [50.6, 72, -1.2, 1.6], [47, 107, 44.6, 47.2], [-107, -47, 43.6, 46.2],
  [-49, -24, -9.5, 9.5], [24, 49, -9.5, 9.5],
];

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const S = shared(ctx); yield; const { U, marble } = S; const g = new Group(); yield;
  const add = (geo, mat, cast = false, name) => { const m = new Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; if (name) m.name = name; g.add(m); return m; }; yield;

  // ---- the plaza, open where the terrace, the sunken stairs, the pool and the beds are
  const h = TER.half, X = PLAZA.x, cw = POOL.hw + POOL.cope, z0 = POOL.zFar - POOL.cope, z1 = POOL.zNear + POOL.cope, wo = WELL.x0 - WELL.wall, we = WELL.z1; yield;
  const plaza = [
    flat(-X, X, PLAZA.z0, -h), flat(h, X, -h, h), flat(-X, wo, -h, h), flat(wo, -h, -WELL.z0 + 0.4, WELL.z0 - 0.4), ...mir.map((m) => flat(wo, -h, Math.min(m * we, m * h), Math.max(m * we, m * h))),
    flat(-X, X, h, z0), flat(-X, -cw, z0, z1), flat(cw, X, z0, z1), flat(-X, X, z1, PLAZA.z1), flat(X, POND.x0 - 0.35, 47.4, 65.4), flat(-POND.x0 + 0.35, -X, 47.4, 65.4),
  ]; yield;
  const pave = add(planar(merge(plaza, ['position', 'normal']), 1), plazaMaterial(ctx)); yield;
  // ---- the walks: plain slabs
  const pv = pavingTexture(); yield; const walkMat = lampPatch(new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.5, 0.5) }), U, 'walk'); yield;
  const walks = add(planar(merge(WALKS.map(([a, b, c, d], i) => flat(a, b, c, d, 0.004 + (i % 3) * 0.003)), ['position', 'normal']), 1), walkMat); yield;
  // ---- the lawns, all round the plaza
  const lawnMat = lampPatch(new MeshStandardMaterial({ map: lawnTexture(), roughness: 0.95, metalness: 0, color: 0xc4cab0 }), U, 'lawn', 0.7); yield;
  const pondHole = (s) => { const a = s > 0 ? POND.x0 : -POND.x1, b = s > 0 ? POND.x1 : -POND.x0; return [a, b]; }; yield;
  const L = [flat(-300, 300, -300, PLAZA.z0, -0.03), flat(-300, 300, PLAZA.z1, 300, -0.03)]; yield;
  for (const s of mir) { const [a, b] = pondHole(s), in0 = s > 0 ? X : -300, in1 = s > 0 ? 300 : -X; L.push(flat(in0, in1, PLAZA.z0, POND.z0, -0.03), flat(in0, in1, POND.z1, PLAZA.z1, -0.03), flat(in0, a, POND.z0, POND.z1, -0.03), flat(b, in1, POND.z0, POND.z1, -0.03));  yield; } yield;
  const lawn = add(planar(merge(L, ['position', 'normal']), 1), lawnMat); yield;

  // ---- the long pool: coping and inner walls
  const copeMat = lampPatch(new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 0.6, metalness: 0, color: 0xe8e4dc }), U, 'cope', 1.3); yield;
  const Q = POOL, cope = [
    box(-cw, -Q.hw, 0, Q.top, z0, z1), box(Q.hw, cw, 0, Q.top, z0, z1), box(-Q.hw, Q.hw, 0, Q.top, Q.zNear, z1), box(-Q.hw, Q.hw, 0, Q.top, z0, Q.zFar),
    box(-Q.hw - 0.02, -Q.hw + 0.01, -0.6, Q.top, Q.zFar, Q.zNear), box(Q.hw - 0.01, Q.hw + 0.02, -0.6, Q.top, Q.zFar, Q.zNear), box(-Q.hw, Q.hw, -0.6, Q.top, Q.zFar, Q.zFar + 0.02), box(-Q.hw, Q.hw, -0.6, Q.top, Q.zNear - 0.02, Q.zNear),
  ]; yield;
  // ---- the small square basins on the axes, 4.4 m, their coping a hand high (r034), and three benches' worth of stone seats
  const basins = [[0, -38], [-35, 0], [36.5, 0]], bw = 2.2; yield;
  for (const [x, z] of basins) { cope.push(box(x - bw - 0.35, x + bw + 0.35, 0, 0.3, z - bw - 0.35, z - bw), box(x - bw - 0.35, x + bw + 0.35, 0, 0.3, z + bw, z + bw + 0.35), box(x - bw - 0.35, x - bw, 0, 0.3, z - bw, z + bw), box(x + bw, x + bw + 0.35, 0, 0.3, z - bw, z + bw)); yield; } yield;
  const coping = add(planar(merge(cope, ['position', 'normal']), 1 / 6.4), copeMat, true); yield;
  const pondWater = new MeshStandardMaterial({ color: 0x3c4a2c, roughness: 0.12, metalness: 0.1 }); yield;
  add(merge(basins.map(([x, z]) => flat(x - bw, x + bw, z - bw, z + bw, 0.16)), ['position', 'normal']), pondWater); yield;

  // ---- the flower beds round the pool: red gravel, scalloped lawns from either side, white cushions, box edges
  const gravel = lampPatch(new MeshStandardMaterial({ color: 0xa8705a, roughness: 0.95, metalness: 0, normalMap: pv.normalMap, normalScale: new Vector2(0.3, 0.3) }), U, 'gravel'); yield;
  const beds = []; const segs = []; const scal = []; const blooms = []; const r = rng(27); yield;
  const strip = (along, u0, u1, v0, v1) => {   // a bed from u0 to u1 along z (or x), v0 the pool's side, v1 the outer
    const F = (u, v) => (along === 'z' ? [v, u] : [u, v]), vmin = Math.min(v0, v1), vmax = Math.max(v0, v1);
    beds.push(along === 'z' ? flat(vmin, vmax, u0, u1, 0.02) : flat(u0, u1, vmin, vmax, 0.02));
    for (const v of [v0, v1]) segs.push([...F(u0, v), ...F(u1, v), 0.3, 0.26]);
    segs.push([...F(u0, v0), ...F(u0, v1), 0.3, 0.26], [...F(u1, v0), ...F(u1, v1), 0.3, 0.26]);
    const n = Math.max(1, Math.round((u1 - u0) / 4.4)), p = (u1 - u0) / n;
    for (let k = 0; k < n; k++) { const u = u0 + (k + 0.5) * p, dir = Math.sign(v0 - v1); scal.push([...F(u, v1), Math.min(1.75, p * 0.42), along, dir]); blooms.push(F(u, v1 + dir * 0.85)); if (k) scal.push([...F(u - p / 2, v0), 1.0, along, -dir]); }
  }; yield;
  for (const s of mir) {
    const z = [BED.z0 + BED.w, ...BED.cuts.flat(), BED.z1 - BED.w];
    for (let i = 0; i < z.length; i += 2) strip('z', z[i], z[i + 1], s * BED.in, s * BED.out);
    for (const [v0, v1] of [[BED.z0 + BED.w, BED.z0], [BED.z1 - BED.w, BED.z1]]) strip('x', s > 0 ? BED.gapX : -BED.out, s > 0 ? BED.out : -BED.gapX, v0, v1);
   yield; } yield;
  add(planar(merge(beds, ['position', 'normal']), 1 / 3), gravel); yield;
  { const G = scal.map(([x, z, q, al, dir]) => { const c = new CircleGeometry(q, 18, 0, Math.PI); c.rotateX(-Math.PI / 2); c.scale(1, 1, 0.92); c.rotateY(al === 'x' ? (dir > 0 ? Math.PI : 0) : (dir > 0 ? -Math.PI / 2 : Math.PI / 2)); c.translate(x, 0.05, z); return c; }); yield;
    add(planar(merge(G, ['position', 'normal']), 1), lawnMat); yield;
    // their rims: a low curb of clipped box
    const po = new Object3D(); const rim = []; yield; for (const [x, z, q, al, dir] of scal) { for (let k = 0; k <= 9; k++) { const a = k / 9 * Math.PI, u = Math.cos(a) * q, v = Math.sin(a) * q * 0.92; rim.push(al === 'x' ? [x + u, z + dir * v] : [x + dir * v, z + u]); } yield; } yield;
    const rm = new InstancedMesh(new SphereGeometry(0.16, 7, 5), new MeshStandardMaterial({ color: 0x35511f, roughness: 0.95 }), rim.length); yield;
    rim.forEach(([x, z], i) => { po.position.set(x, 0.05, z); po.rotation.set(0, i, 0); po.scale.set(1.2, 0.9, 1.2); po.updateMatrix(); rm.setMatrixAt(i, po.matrix); }); yield; rm.receiveShadow = true; yield; rm.userData.noCollide = true; yield; g.add(rm); yield;
    // the cushions of white and yellow flowers
    const fl = []; yield; for (const [x, z] of blooms) { for (let k = 0; k < 46; k++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.42; fl.push([x + Math.cos(a) * q, z + Math.sin(a) * q, r()]); } yield; } yield;
    const fm = new InstancedMesh(new SphereGeometry(0.05, 5, 4), new MeshStandardMaterial({ roughness: 0.8 }), fl.length); const c = new Color(); yield;
    fl.forEach(([x, z, t], i) => { po.position.set(x, 0.14 + t * 0.07, z); po.scale.setScalar(0.8 + t * 0.6); po.updateMatrix(); fm.setMatrixAt(i, po.matrix); fm.setColorAt(i, c.set(t < 0.72 ? '#f4f2ea' : t < 0.86 ? '#e9d36a' : '#5d8138')); }); yield; fm.userData.noCollide = true; yield; g.add(fm); yield; } yield;
  // the L-shaped beds round the small basins: grass (aerial r034)
  const ls = []; yield;
  for (const [x, z] of basins) { for (const a of mir) for (const b of mir) { ls.push(flat(Math.min(x + a * 3.4, x + a * 6.4), Math.max(x + a * 3.4, x + a * 6.4), Math.min(z + b * 4.4, z + b * 6), Math.max(z + b * 4.4, z + b * 6), 0.02), flat(Math.min(x + a * 4.8, x + a * 6.4), Math.max(x + a * 4.8, x + a * 6.4), Math.min(z + b * 1.4, z + b * 4.4), Math.max(z + b * 1.4, z + b * 4.4), 0.02)); } yield; } yield;
  add(planar(merge(ls, ['position', 'normal']), 1), lawnMat); yield;
  // ---- the garden's wall: a brick base and piers, iron railings between them (OSM fence 187756493)
  { const WL = [], RL = [], x0 = -112.6, x1 = 113, z0w = -134, z1w = 146; yield; const side = (ax, c, a, b) => { const B = (p, q, y0, y1, t) => (ax === 'x' ? box(c - t, c + t, y0, y1, p, q) : box(p, q, y0, y1, c - t, c + t)); WL.push(B(a, b, 0, 0.8, 0.15)); for (let u = a; u <= b; u += 4) { WL.push(B(u - 0.22, u + 0.22, 0, 2.3, 0.22)); } RL.push(B(a, b, 2.0, 2.05, 0.02), B(a, b, 0.95, 1.0, 0.02)); for (let u = a + 0.4; u < b; u += 0.4) RL.push(B(u - 0.012, u + 0.012, 0.8, 2.2, 0.012)); }; yield;
    side('x', x0, z0w, z1w); yield; side('x', x1, z0w, z1w); yield; side('z', z0w, x0, x1); yield; side('z', z1w, x0, -5); yield; side('z', z1w, 5, x1); yield;
    const wl = add(planar(merge(WL, ['position', 'normal']), 1), new MeshStandardMaterial({ color: 0xa88a6c, roughness: 0.95 })); yield; const rl = add(merge(RL, ['position', 'normal']), new MeshStandardMaterial({ color: 0x2b2f31, roughness: 0.6, metalness: 0.4 })); yield; wl.receiveShadow = rl.receiveShadow = false; yield; } yield;
  // ---- hedges along the plaza's edges
  for (const s of mir) { segs.push([s * (X + 0.4), PLAZA.z0 + 1, s * (X + 0.4), -10.2, 0.55, 0.5], [s * (X + 0.4), 10.2, s * (X + 0.4), 46.8, 0.55, 0.5], [s * (X + 0.4), 69, s * (X + 0.4), 90.5, 0.55, 0.5], [s * 11.5, PLAZA.z0 - 0.4, s * (X + 0.4), PLAZA.z0 - 0.4, 0.55, 0.5], [s * 4.2, PLAZA.z1 + 0.4, s * (X + 0.4), PLAZA.z1 + 0.4, 0.55, 0.5]); yield; } yield;
  const hd = hedges(segs, U); yield; g.add(hd); yield;
  // ---- the white stone benches along the plaza (r034), and the two white bowls and red pots by the south stair (s143, r074)
  const bench = box(-0.9, 0.9, 0.34, 0.46, -0.24, 0.24); yield; const legs = merge([bench, box(-0.75, -0.5, 0, 0.34, -0.2, 0.2), box(0.5, 0.75, 0, 0.34, -0.2, 0.2)], ['position', 'normal']); yield;
  const B = []; yield; for (const s of mir) { for (const z of [-22, -14, 13, 22, 30, 40, 74, 82]) B.push([s * (X - 0.8), z]); yield; } yield;
  const po = new Object3D(); const bm = new InstancedMesh(planar(legs, 1 / 6.4), copeMat, B.length); yield;
  B.forEach(([x, z], i) => { po.position.set(x, 0, z); po.rotation.set(0, Math.PI / 2, 0); po.scale.setScalar(1); po.updateMatrix(); bm.setMatrixAt(i, po.matrix); }); yield; bm.castShadow = true; yield; g.add(bm); yield;
  const bowl = merge([new CylinderGeometry(0.62, 0.36, 0.42, 20, 1).translate(0, 0.39, 0), new CylinderGeometry(0.2, 0.3, 0.2, 14).translate(0, 0.1, 0)], ['position', 'normal']); yield;
  const bw2 = new InstancedMesh(planar(bowl, 1 / 6.4), copeMat, 2); yield; mir.forEach((s, i) => { po.position.set(s * 8.4, 0, h + 1.6); po.rotation.set(0, 0, 0); po.updateMatrix(); bw2.setMatrixAt(i, po.matrix); }); yield; bw2.castShadow = true; yield; g.add(bw2); yield;

  g.userData.walk = [pave, walks, lawn, coping]; yield;
  g.userData.solids = [hd, bm, bw2]; yield;
  g.userData.applyColors = nightHook(S); yield;
  return g;
}

// The plants: the big trees where the satellite view shows their crowns; clipped ball trees at the pool's corners and
// the beds' ends; roses along the pond gardens. [{kind, x, y, z, h, tint}]
export function plants() {
  const r = rng(1934), R = (a, b) => a + r() * (b - a), L = [];
  for (const q of TREES) {
    // the satellite view shows crowns; along the plaza they lean out over the paving from trunks a few metres back
    const t = { ...q }, ax = Math.abs(t.x); if (t.z > -26 && t.z < 92 && ax < 27) t.x = Math.sign(t.x) * (27 + (ax * 7.3 % 1.6));
    if (t.x > 0 && t.x < 34 && t.z > 32 && t.z < 50) t.x += (t.z - 32) * 0.28;   // the view past the pond to the tomb is open (r050)
    if (t.z > 40 && t.z < 50 && ax < 41 && t.x > 0) t.z = 40 + (t.z - 40) * 0.6;   // clear of the pond's hedge (r050)
    const far = Math.max(0, Math.hypot(t.x, t.z - 40) - 70), k = r();
    const kind = t.pale ? (k < 0.7 ? 'chenar' : 'ash') : k < 0.26 ? 'eldar' : k < 0.5 ? 'chenar' : k < 0.78 ? 'ash' : k < 0.95 ? 'elm' : 'cypress';
    const low = t.x > 24 && t.x < 62 && t.z > 18 && t.z < 52 ? 0.78 : 1;
    const pine = kind === 'eldar' || kind === 'cypress';
    L.push({ kind, x: t.x, y: 0, z: t.z, h: low * (kind === 'cypress' ? R(9, 13) : pine ? R(11, 16) : R(11, 16)), wk: R(0.95, 1.15), d: t.x > 24 && t.x < 60 && t.z > 28 && t.z < 66 ? 0.95 : far > 45 ? 0.28 : far > 15 ? 0.42 : 0.66,
      tint: pine ? [0.08, 0.14, 0.09] : t.pale ? [0.3, 0.33, 0.11] : r() < 0.5 ? [0.22, 0.27, 0.1] : [0.18, 0.24, 0.09] });
  }
  // beyond the garden's wall: the crowns of the streets and gardens round it, down to the ground
  for (let k = 0; k < 150; k++) { const a = k / 150 * 6.283 + R(-0.02, 0.02), q = R(1.02, 1.3), x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35, m = Math.max(Math.abs(x), Math.abs(z)); L.push({ kind: k % 4 ? 'hedgerow' : 'eldar', x: x / m * 122 * q, y: 0, z: 32 + z / m * 124 * q, h: R(8, 13), d: 0.28, tint: [0.13 + R(0, 0.05), 0.2 + R(0, 0.05), 0.09] }); }
  const ball = [0.18, 0.31, 0.12];
  L.push({ kind: 'ball', x: -10.6, y: 0, z: 30.5, h: 3.4, tint: ball }, { kind: 'ball', x: 11, y: 0, z: 30.4, h: 3.6, tint: ball }, { kind: 'elm', x: -4.6, y: 0, z: 80.6, h: 6.4, tint: ball, wk: 1.1 }, { kind: 'elm', x: 5, y: 0, z: 80.6, h: 6.6, tint: ball, wk: 1.1 });
  for (const [x, z] of [[-40.5, -5.2], [-40.5, 5.2], [-29.6, 5.4], [30.8, 5.2], [42, -5.2], [-6, -43], [6, -33]]) L.push({ kind: 'bush', x, y: -0.05, z, h: 1.5, tint: ball });
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) L.push({ kind: 'bush', x: s * R(25, 28.5), y: -0.08, z: 69 + R(0.4, 1.6), h: R(0.4, 0.6), tint: [0.2, 0.32, 0.13], flowers: r() < 0.6 ? 'red' : 'pink' });
  return L;
}
