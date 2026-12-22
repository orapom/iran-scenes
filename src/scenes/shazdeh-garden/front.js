// Before and beside the gatehouse (r43, r44, r48, r72, r75, r86, plan r46): the long front buildings either side, one
// storey, mud-plastered outside with low domes swelling through their roofs and a round tower at each corner, arcaded in
// brick toward the garden; the walls curving out from the gate; the court before it with its latticed brick side walls,
// the platform, the oval pool in its square, the steps and the walk down to the road between two beds; the car park.
import { Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, CanvasTexture, SRGBColorSpace, RepeatWrapping, RingGeometry, DoubleSide, PlaneGeometry } from 'three';
import { shared, stonework, nightGlow } from './context.js';
import { gather, wall, panel, planar, clean, frame } from './walls.js';
import { mudMaterial, wallAlong } from './boundary.js';
import { brickwork } from './gate-tiles.js';
import { flowerCards } from './beds.js';
import { worldUV } from './geo.js';
import { rng } from '../../tex.js';
import { CT, POOL } from './gate-plan.js';
import { BRK_M, PAVE_M, RUB_M, STONE_M } from './tex.js';

export const meta = {
  id: 'shazdeh-garden/front', name: { fa: 'ساختمان‌ها و میدان جلوی سردر', en: 'Front buildings and the court before the gate' }, kind: 'building-part', place: 'shazdeh-garden', made: 'code',
  size: { w: 128, d: 61, h: 6 }, sources: ['places/shazdeh-garden/NOTES.md#gatehouse'], budget: { tris: 40000 },
};

// a lattice of bricks on their corners, with the sky through it (r86, r56); 1 m a repeat
function lattice() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = rng(9), n = 8, q = 64;
  for (let j = 0; j < n * 2; j++) for (let i = -1; i < n; i++) { const x = i * q + (j % 2) * q / 2, y = j * q / 2, L = 0.82 + r() * 0.24; for (const o of [0, 512]) { g.fillStyle = `rgb(${Math.round(214 * L)},${Math.round(176 * L)},${Math.round(138 * L)})`; g.fillRect(x + o, y, 44, 19); g.fillStyle = `rgba(60,38,24,.55)`; g.fillRect(x + o, y + 19, 44, 5); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}

export function build(ctx) {
  const S = shared(ctx), M = stonework(S), mud = mudMaterial(S), W = gather(), group = new Group();
  const bw = brickwork(), brick = nightGlow(new MeshStandardMaterial({ map: bw, color: 0xffffff, roughness: 0.92, metalness: 0 }), S.U, 'frbr', 0.1, 'leaf');
  const lat = new MeshStandardMaterial({ map: lattice(), alphaTest: 0.5, side: DoubleSide, roughness: 0.95, metalness: 0 });
  const mats = { mud, brick, lat, deep: new MeshStandardMaterial({ color: 0x8d7258, roughness: 1, metalness: 0 }), wood: new MeshStandardMaterial({ color: 0x5b3823, roughness: 0.8, metalness: 0 }), dark: new MeshStandardMaterial({ color: 0x2a1f18, roughness: 1, metalness: 0 }),
    pave: M.pave, tread: M.tread, cope: M.cope, rubble: M.rubble, soil: M.soil, asphalt: new MeshStandardMaterial({ color: 0x77726b, roughness: 1, metalness: 0 }) };
  const H = 4.2, za = 11.4, zb = 18.4, r = rng(5);
  for (const s of [1, -1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    // the long building: mud outside, brick arcade to the garden
    W.box('mud', ...X(13.6, 57.5), -1.8, H, zb, zb - 0.6, 3.2); W.box('mud', ...X(13.6, 57.5), H - 0.35, H, zb, za + 0.3, 3.2); W.box('mud', ...X(57.0, 57.5), -1.5, H, zb, za, 3.2);
    const L = 57.5 - 13.6, n = 12, holes = Array.from({ length: n }, (_, i) => ({ c: (i + 0.5) * L / n, w: 2.35, y0: 0, top: 3.15, kind: 'point', rise: 1.05 }));
    const w = W.add(wall({ a: s > 0 ? [57.5, za] : [-13.6, za], b: s > 0 ? [13.6, za] : [-57.5, za], y0: 0, h: H, t: 0.55, holes }), 'brick', 'brick', 'brick');
    // behind each arch a niche with a small door and two windows, or an open bay (r75, r77)
    W.box('brick', ...X(13.6, 57.5), 0, H - 0.4, za + 2.0, za + 1.9, 1); holes.forEach((o, i) => { W.put('brick', ...frame(o, w, 0.12, 0.05)); const c = o.c; for (const [dx, ww, y0, top] of i % 3 === 1 ? [[0, 1.0, 0, 2.3]] : [[-0.62, 0.62, 0.9, 2.2], [0.62, 0.62, 0.9, 2.2]]) W.put('dark', panel({ c: c + dx, w: ww, y0, top }, w, 1.88, 0)); });
    for (let i = 0; i < n; i++) W.box('brick', ...X(13.6 + i * L / n - 0.25, 13.6 + i * L / n + 0.25), 0, H - 0.4, za + 1.95, za + 0.5, 1);
    for (let x = 16; x < 56; x += 3.65) { const g = new SphereGeometry(1.75, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.34 + r() * 0.08, 1); g.translate(s * (x + r() * 0.4), H - 0.03, zb - 3.4 + r() * 0.5); W.put('mud', planar(g.toNonIndexed(), 3.2)); }
    { const g = new CylinderGeometry(2.7, 3.1, 7.0, 22); g.translate(s * 60, 1.6, 16.2); W.put('mud', planar(g.toNonIndexed(), 3.2)); }
    W.put('mud', clean(worldUV(wallAlong(s > 0 ? [[57.4, 12], [60.4, 11], [61.2, 7]] : [[-61.2, 7], [-60.4, 11], [-57.4, 12]], 0.9, 3.9, () => 0), 3.2)));
    // the wall sweeping out from the gate to the court's side wall, with a blind lattice arch or two (r72, r86)
    const P = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI / 2; P.push([s * (10.7 + 2.5 * Math.sin(a)), 17.6 + 2.6 * (1 - Math.cos(a))]); } if (s < 0) P.reverse(); W.put('mud', clean(worldUV(wallAlong(P, 0.55, 4.1, () => 0), 3.2)));
    W.box('brick', ...X(10.7, 13.7), 0, H, za + 0.6, za, 1); W.box('mud', ...X(10.7, 13.7), H - 0.3, H, zb, za + 0.1, 3.2);
    // the court's side wall: arches filled with brick lattice between piers, stepping down with the ground
    for (const [z0, z1, y, h] of [[20.2, 40.5, -0.75, 4.35], [40.5, 64, -1.35, 3.6]]) { const l = z1 - z0, m = Math.round(l / 2.9), hs = Array.from({ length: m }, (_, i) => ({ c: (i + 0.5) * l / m, w: 1.95, y0: 0.75, top: h - 0.55, kind: 'point', rise: 0.85 }));
      const q = W.add(wall({ a: s > 0 ? [CT.hw, z0] : [-CT.hw, z1], b: s > 0 ? [CT.hw, z1] : [-CT.hw, z0], y0: y, h, t: 0.4, holes: hs }), 'brick', 'brick', 'brick'); for (const o of hs) { W.put('lat', panel(o, q, 0.2, 0)); } W.box('brick', ...X(CT.hw - 0.06, CT.hw + 0.46), y + h, y + h + 0.1, z1, z0, 1); }
  }
  // ------------------------------------------------------------------ the court: platform, pool court, steps, walk
  const y1 = CT.y1, y2 = CT.y2, hw = CT.hw, G = gather();
  // the lane between the front buildings and the garden's edge wall
  for (const s of [1, -1]) { const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]); G.box('pave', ...X(10.88, 60.6), -0.3, 0, 13.35, 2.6, PAVE_M); W.box('rubble', ...X(11.0, 60.6), -0.2, 0.8, 2.75, 2.3, RUB_M); W.box('cope', ...X(10.95, 60.6), 0.8, 0.89, 2.8, 2.25, STONE_M); }
  G.box('pave', -hw, hw, -1.4, 0, CT.z0, 18.68, PAVE_M); W.box('brick', -8.6, 8.6, -0.9, 0.02, CT.z0 + 0.3, CT.z0 - 0.02, 1);
  for (const s of [1, -1]) { const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]); for (let j = 1; j < 5; j++) G.box('tread', ...X(8.6, hw), -1.4, -0.15 * j, CT.z0 + j * 0.42, CT.z0 + (j - 1) * 0.42 - 0.01, BRK_M); }
  // the pool court, round the square of the oval pool; the pool's rim and water
  G.box('pave', -hw, hw, y1 - 0.8, y1, CT.zs, CT.z0, PAVE_M);
  { const ring = new RingGeometry(0.9, 1.0, 64, 1); ring.rotateX(-Math.PI / 2); ring.scale((POOL.rx + 0.45) / 1, 1, (POOL.rz + 0.45) / 1); ring.translate(0, y1 + 0.3, POOL.z); W.put('cope', planar(ring.toNonIndexed(), STONE_M));
    for (const [k, e, sgn] of [[POOL.rx + 0.45, POOL.rz + 0.45, 1], [(POOL.rx + 0.45) * 0.9, (POOL.rz + 0.45) * 0.9, -1]]) { const c = new CylinderGeometry(1, 1, 0.5, 64, 1, true); c.scale(sgn * k, 1, e); c.translate(0, y1 + 0.05, POOL.z); const g = c.toNonIndexed(); g.computeVertexNormals(); W.put('cope', planar(g, STONE_M)); }
}
  // steps and a fall of water down to the walk (r68, r76), the walk with its beds
  for (const s of [1, -1]) { const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]); for (let j = 1; j < 5; j++) G.box('tread', ...X(3.1, 7.4), y2 - 0.3, y1 - 0.12 * j, CT.zs + j * 0.38, CT.zs + (j - 1) * 0.38 - 0.01, BRK_M); W.box('rubble', ...X(7.4, hw), y2 - 0.3, y1, CT.zs + 0.35, CT.zs, RUB_M); W.box('cope', ...X(7.35, hw), y1, y1 + 0.08, CT.zs + 0.42, CT.zs - 0.05, STONE_M); W.box('soil', ...X(6.4, 11.2), y2 - 0.2, y2 + 0.12, 63, CT.zs + 3.4, 8);
    for (const [a, b, c, d] of [[6.25, 6.4, 63.15, CT.zs + 3.25], [11.2, 11.35, 63.15, CT.zs + 3.25], [6.25, 11.35, 63.15, 63], [6.25, 11.35, CT.zs + 3.4, CT.zs + 3.25]]) W.box('cope', ...X(a, b), y2 - 0.2, y2 + 0.2, c, d, STONE_M); W.box('cope', ...X(2.9, 3.15), y2 - 0.3, y1 + 0.1, CT.zs + 1.7, CT.zs - 0.1, STONE_M); }
  W.box('rubble', -3, 3, y2 - 0.3, y1 - 0.03, CT.zs + 0.3, CT.zs, RUB_M); G.box('pave', -hw, hw, y2 - 0.8, y2, CT.z1, CT.zs, PAVE_M);
  // the car park, to the right as one comes, and the road to it
  { const g = new PlaneGeometry(36, 40, 12, 12); g.rotateX(-Math.PI / 2); g.translate(31.5, 0, 42); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -0.036 * p.getZ(i) - 0.2); g.computeVertexNormals(); W.put('asphalt', planar(g.toNonIndexed())); }
  const shell = W.meshes(mats, new Group(), { cast: false }), floor = G.meshes(mats, new Group(), { cast: false });
  const L = []; const R = (a, b) => a + r() * (b - a); for (const s of [1, -1]) for (let z = 62.8; z > CT.zs + 3.6; z -= 0.55) for (let x = 6.7; x < 11; x += 0.55) L.push({ x: s * (x + R(-0.15, 0.15)), y: y2 + 0.12, z: z + R(-0.15, 0.15), s: R(0.5, 0.8), kind: r() < 0.75 ? 4 : 5 });
  group.add(shell, floor, flowerCards(S, L, r));
  shell.getObjectByName('asphalt').userData.noCollide = true;
  Object.assign(group.userData, { ground: [floor], solids: [shell] }); return group;
}
