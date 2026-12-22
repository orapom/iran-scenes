// The entrance court west of the garden (plan; lastsecond-06): cobbles and a flagged walk between beds of yellow
// wallflowers, tall arborvitae, the gateway with its two cone-topped piers up to the mansion's court, the mud walls and
// the rooms beside the west gate. And the walk along the arcade with its long beds (lastsecond-16, itto-09).
import { ConeGeometry, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Object3D, Color, SphereGeometry, Vector2, Vector3 } from 'three';
import { arch, Masonry } from './geometry.js';
import { WALL, WEST as W } from './layout.js';
import { cards } from './trees.js';
import { door, recess } from './mansion.js';
import { leafTexture, windMaterial } from './planting.js';
import { kit } from './kit.js';
import { portal } from './portal.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/entrance-court', name: { fa: 'میان‌سرای ورودی و سردر غربی', en: 'Entrance court and west gate' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 48, d: 29, h: 6 },
  sources: ['places/akbarieh-garden/NOTES.md#the-west-side', 'refs/lastsecond-06.jpg', 'refs/lastsecond-11.jpg', 'refs/lastsecond-16.jpg'],
  budget: { tris: 60000 },
};
const Y = W.court.y;
// beds: outline, the soil's height, and which flowers
const BEDS = [
  { p: [[49.2, 6.3], [48.6, -9.7], [67.3, -9.7], [79.4, 3.9], [79.4, 6.3]], y: Y, band: 1.5 },
  { p: [[70.5, -15.9], [84.2, -15.9], [84.2, -4.5]], y: Y, band: 1.2 },
  { p: [[51.3, -16.9], [61.8, -16.9], [61.8, -15.3], [51.3, -15.3]], y: Y, band: 9 },
  { p: [[27.6, -13.9], [36.4, -13.9], [36.4, -12.3], [27.6, -12.3]], y: 0, band: 9 },
  { p: [[38.0, -13.3], [44.6, -13.3], [44.6, -11.7], [38.0, -11.7]], y: 0, band: 9 },
];
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const rim = (p, x, z) => Math.min(...p.map(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); }));

export function entranceCourt(m, { rng, clock, lampGlass }) {
  const group = new Group(), walk = new Group(), walls = new Group(), posts = [], lamps = [], b = new Masonry(group), g = new Masonry(walk), r = rng(5150), C = W.court, G = W.gate;
  group.name = 'Entrance court'; walk.name = 'Entrance court ground'; walls.name = 'Entrance court walls';
  // ground: the forecourt's cobbles go on to the gateway; three low risers down to the entrance court
  g.box(m.cobble, (33 + G.x) / 2, -0.17, (W.back - 4.55) / 2, G.x - 33, 0.34, -4.55 - W.back, 0xf2ece4);
  g.box(m.cobble, (G.x + 91) / 2, Y - 0.12, (W.back + C.north) / 2, 91 - G.x, 0.24, C.north - W.back, 0xf2ece4);
  for (let i = 0; i < 2; i++) { g.box(m.brick, G.x + 0.2 + i * 0.4, (-0.14 * (i + 1) + Y) / 2, (G.z0 + G.z1) / 2, 0.4, -0.14 * (i + 1) - Y, G.z1 - G.z0, 0xe4d2b8); }
  // the flagged walk through the court to the gateway, in two bands
  for (let x = G.x + 1.1; x < 69; x += 0.92) for (const z of [-13.9, -12.98, -12.06, -11.14]) g.box(m.path, x + r() * 0.02, Y + 0.012, z, 0.88 + r() * 0.03, 0.03, 0.88, r() > 0.7 ? 0xcfc4b2 : 0xe9dfcd);
  // beds
  for (const q of BEDS) {
    for (let i = 0; i < q.p.length; i++) {
      const [x0, z0] = q.p[i], [x1, z1] = q.p[(i + 1) % q.p.length], L = Math.hypot(x1 - x0, z1 - z0);
      g.transform.makeRotationY(-Math.atan2(z1 - z0, x1 - x0)).setPosition((x0 + x1) / 2, 0, (z0 + z1) / 2);
      g.box(m.brick, 0, q.y + 0.04, 0, L + 0.1, 0.1, 0.11, 0xd6bd9e); g.transform.identity();
    }
    const [a, ...rest] = q.p; for (let i = 0; i < rest.length - 1; i++) for (const t of [[a, rest[i], rest[i + 1]]]) {
      const v = ([x, z]) => [x, q.y + 0.045, z], up = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) < 0, [u, w, y] = up ? t : [t[0], t[2], t[1]];
      g.quad(m.earth, v(u), v(w), v(y), v(y), 0xffffff);
    }
  }
  g.finish(false);
  // wallflowers: leafy clumps with yellow heads, thick in the narrow beds, a band along the edge of the wide ones
  const white = 0xffffff, up = new Vector3(0, 1, 0), clump = cards([[new Vector3(0, 0.24, 0), 0.56, 0.3, white, up, 1, 0.95]], 3), head = cards([[new Vector3(0, 0.5, 0), 0.34, 0.9, white, up, 1, 0.8], [new Vector3(0.12, 0.43, 0.1), 0.24, 2.1, white, up, 1, 0.8]], 2);
  const spots = [];
  for (const q of BEDS) {
    const xs = q.p.map((p) => p[0]), zs = q.p.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let i = 0; i < (x1 - x0) * (z1 - z0) * 13; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inside(q.p, x, z)) continue; const d = rim(q.p, x, z); if (d > 0.14 && d < q.band) spots.push([x, q.y + 0.03, z, 0.8 + r() * 0.5, r() * 6.3]); }
  }
  const tex = leafTexture(r), leaf = windMaterial(tex, clock, 0xffffff, 0.05, true), gold = windMaterial(tex, clock, 0xffffff, 0.05, true), o = new Object3D(), c = new Color();
  leaf.alphaTest = gold.alphaTest = 0.3; leaf.color.setRGB(1.5, 1.6, 1.3); gold.color.setRGB(2.6, 2.2, 1.2);
  for (const [geo, mat, tones, keep] of [[clump, leaf, [0x7f9a4e, 0x6f8a45, 0x93a95a], 1], [head, gold, [0xffb81c, 0xf8a410, 0xffc832, 0xe89410], 0.8]]) {
    const list = spots.filter((_, i) => (i * 0.618) % 1 < keep), mesh = new InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z, s, t], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(0, t, 0); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, c.set(tones[Math.floor(r() * tones.length)])); });
    mesh.receiveShadow = true; mesh.computeBoundingSphere(); mesh.layers.set(1); group.add(mesh);
  }

  // the gateway: two brick piers with stepped heads and cones (itto-09), the plastered wall north of it
  for (const z of [G.z0 - 0.38, G.z1 + 0.38]) {
    b.box(m.brick, G.x, 1.45, z, 0.76, 3.8, 0.76, 0xf0dfc6); b.box(m.brick, G.x, 0.1, z, 0.9, 1.05, 0.9, 0xdcc7aa);
    for (let k = 0; k < 4; k++) b.box(m.brick, G.x, 3.39 + k * 0.08, z, 0.9 - k * 0.14, 0.085, 0.9 - k * 0.14, 0xd8c1a2);
    b.add(new CylinderGeometry(0.2, 0.22, 0.12, 14).translate(G.x, 3.74, z), m.plaster, true, 0xd8cdbb); b.add(new ConeGeometry(0.25, 0.62, 14).translate(G.x, 4.1, z), m.plaster, true, 0xd2c6b2);
    box(walls, G.x - 0.42, G.x + 0.42, -0.5, 3.4, z - 0.42, z + 0.42);
  }
  const wall = (x0, x1, z0, z1, h = 2.75) => {
    const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    b.box(m.stone, X, Y + 0.2, Z, w + 0.05, 0.6, d + 0.05, 0xbfb09a); b.box(m.mud, X, (h + Y) / 2 + 0.1, Z, w, h - Y - 0.2, d, 0xf6e4cf); b.box(m.mud, X, h + 0.05, Z, w + 0.14, 0.09, d + 0.14, 0xdcc3a7);
    box(walls, x0, x1, -0.6, h, z0, z1);
  };
  const t = 0.4;
  wall(G.x - t / 2, G.x + t / 2, G.z1 + 0.76, WALL.south + 0.2);
  wall(WALL.west - 0.27, G.x - t / 2, WALL.south - t + 0.2, WALL.south + 0.2);
  wall(WALL.west + 0.28, 87.2, C.north, C.north + t);
  // the rooms on both sides of the west gate: low plastered fronts with arched doors (plan; no photograph found)
  const P = W.portal;
  for (const [z0, z1, doors] of [[W.back, P.z - 2.6, [-17.9, -14.3, -10.7, -6.7]], [P.z + 2.6, C.north, [5.3]]]) {
    b.transform.makeRotationY(-Math.PI / 2).setPosition(P.x, Y, 0);
    const L = z1 - z0, holes = doors.map((z) => arch(z, 0.02, 1.3, 1.95, 0.5, false, 12));
    b.face(m.plaster, [[z0, 0], [z1, 0], [z1, 3.7], [z0, 3.7]], holes, 0, 0xe9dcc6);
    holes.forEach((h, i) => { recess(b, h, m.plaster, 0, 0.35, null, 0xd9cbb4); door(b, m, doors[i], 0.03, 1.28, 2.4, -0.33, false, i % 2 === 0); });
    b.box(m.brick, (z0 + z1) / 2, 3.75, 0.02, L, 0.14, 0.2, 0xe0c8ab); b.box(m.brick, (z0 + z1) / 2, 0.2, 0.02, L, 0.02, 0.05, 0xcbb296);
    b.transform.identity();
    b.box(m.mud, P.x + 3.5, Y + 3.72, (z0 + z1) / 2, 7, 0.12, L, 0xe3cbb0); b.box(m.mud, P.x + 6.95, Y + 1.8, (z0 + z1) / 2, 0.1, 3.7, L, 0xeed9c1);
    box(walls, P.x, P.x + 7, -0.6, 3, z0, z1);
  }
  // white urns with green tufts by the niches and doors (itto-09)
  const urn = [[0.02, 0], [0.16, 0.02], [0.07, 0.12], [0.08, 0.24], [0.22, 0.36], [0.26, 0.5], [0.29, 0.52], [0.24, 0.52], [0.02, 0.48]].map(([x, y]) => new Vector2(x, y)), pots = [];
  for (const [x, y, z] of [[45.5, 0, -16.7], [38.0, W.stair.land, -15.6], ...[0, 2, 4, 6, 8, 10].map((i) => [W.gate.x + 1.6 + i * 3.33 + 0.9, Y, W.back + 0.55])]) {
    b.add(new LatheGeometry(urn, 16).translate(x, y, z), m.gateSteel); pots.push([x, y + 0.42, z]); if (y < 0.5) posts.push([x, z, 0.3]);
  }
  const green = new InstancedMesh(clump, leaf, pots.length); pots.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.scale.setScalar(1.15); o.rotation.set(0, i, 0); o.updateMatrix(); green.setMatrixAt(i, o.matrix); green.setColorAt(i, c.set(0x7f9a4e)); });
  green.computeBoundingSphere(); green.layers.set(1); group.add(green);
  for (const [x, z] of [[48.0, -10.6], [58, -10.6], [68, -10.9], [80.6, -2.7], [37, -10.9]]) {
    const y = x < G.x ? 0 : Y;
    b.add(new CylinderGeometry(0.03, 0.045, 2.6, 8).translate(x, y + 1.3, z), m.rail, true, 0xd8d8d8); b.add(new SphereGeometry(0.15, 14, 10).translate(x, y + 2.72, z), lampGlass);
    lamps.push(new Vector3(x, y + 2.7, z - 0.5)); posts.push([x, z, 0.12]);
  }
  b.finish(true);
  const gate = portal(m, { open: [0, 1.35] }); gate.name = 'West gate'; gate.rotation.y = -Math.PI / 2; gate.position.set(P.x + 1.2, Y, P.z); group.add(gate);
  box(walls, P.x - 0.1, P.x + 2.5, -0.6, 3, P.z - 2.6, P.z - 1.75); box(walls, P.x - 0.1, P.x + 2.5, -0.6, 3, P.z + 1.75, P.z + 2.6); box(walls, P.x + 1.1, P.x + 1.3, -0.6, 3, P.z - 1.75, P.z);
  const trees = {
    arborvitae: [[50.4, -7.9], [53.2, -8.2], [56.1, -7.8], [58.9, -8.1], [51.5, -5.1], [55, -4.9]].map(([x, z]) => [x, Y, z, 0.88 + r() * 0.25]),
    pine: [[43.6, -7.5], [41.2, -4.9], [35.4, -5.7], [62.5, -3.5]].map(([x, z]) => [x, x < G.x ? -0.05 : Y, z, 0.9 + r() * 0.12]),
    apricot: [[66, -5.3], [70, -0.8], [74.5, 3.2], [62, 2.9], [80.5, -12.8]].map(([x, z]) => [x, Y, z, 0.95 + r() * 0.2]),
  };
  for (const [k, l] of Object.entries(trees)) for (const [x, , z] of l) posts.push([x, z, k === 'arborvitae' ? 1.0 : 0.4]);
  return { group, walk, walls, posts, lamps, trees };
}

export function build(ctx) {
  const m = kit(ctx).m, e = entranceCourt(m, { rng: ctx.rng, clock: { value: 0 }, lampGlass: m.plainGlass }), h = new Group(), k = new Group();
  k.add(e.group, e.walk); k.position.set(-66, -Y, 8); k.traverse((q) => q.layers.enable(0)); h.add(k); return h;
}
