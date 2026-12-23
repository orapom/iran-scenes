// The complete palace about 500 BC: walls at full height with their doorways, timber lintels, flat roofs on beams, stepped
// merlons, floors, and the friezes of glazed brick. Everything from the one plan (plan.js). Heights above the column line
// are inferred (README.md, "What is inferred").
import { Mesh, Group, InstancedMesh, Matrix4 } from 'three';
import { Geo } from './geo.js';
import { WALLS, ROOFS, roofAt, COLS, PORTICO, COURTS, TERRACE, inside } from './plan.js';
import { CAP_Y } from './column.js';
import { CAP_H } from './sculpt.js';
import { surf } from './materials.js';
import { hash } from './tex.js';
export const meta = { id: 'apadana-of-susa/palace', name: { fa: 'کاخ داریوش، بازسازی', en: 'Palace of Darius, complete' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 244, d: 224, h: 25 }, sources: ['NOTES.md#apadana', 'NOTES.md#residence'], budget: { tris: 60000 } };
const DOOR = { hall: 8.2, tower: 3.4, south: 5, link: 3.6, res: 3.6, king: 4.2, east: 3.2, store: 2.6, ec: 4.2, sh: 3.6, gate: 9.5, prop: 6.5 };
/** the height of the roof a wall carries: the highest beside or over it */
const topOf = (w) => { let h = 0; for (const [x, z] of [[(w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2], [w.x0 + 0.3, w.z0 + 0.3], [w.x1 - 0.3, w.z1 - 0.3]]) h = Math.max(h, roofAt(x, z)); return h; };
export function* build(env) {
  const G = new Group(), wall = new Geo(), wood = new Geo(), dado = new Geo(), roof = new Geo(), ceil = new Geo(), floor = new Geo(), pave = new Geo(), stone = new Geo(); G.name = 'palace';
  for (const w of WALLS) {
    const h = topOf(w); if (!h) continue; const inHall = w.g === 'hall' || w.g === 'tower'; wall.tint(1, 1, 1);
    if (w.door) {
      const d = w.wide ? DOOR[w.g] + (w.g === 'king' ? 2.2 : 0) : DOOR[w.g], ax = w.x1 - w.x0 < w.z1 - w.z0 ? 'z' : 'x'; wall.box(w.x0, d + 0.3, w.z0, w.x1, h, w.z1, '');
      wood.tint(1, 1, 1); const e = 0.45; if (ax === 'x' ? w.x1 - w.x0 < w.z1 - w.z0 : true) { /* the lintel's beams, resting a little way into the jambs */ } const door = doorAxis(w); if (door === 'x') wood.box(w.x0 - e, d, w.z0 - 0.04, w.x1 + e, d + 0.32, w.z1 + 0.04, ''); else wood.box(w.x0 - 0.04, d, w.z0 - e, w.x1 + 0.04, d + 0.32, w.z1 + e, '');
      stone.tint(0.60, 0.53, 0.44); stone.box(w.x0 - 0.02, -0.1, w.z0 - 0.02, w.x1 + 0.02, 0.05, w.z1 + 0.02);   // the stone sill
      const bw = door === 'x' ? w.x1 - w.x0 : w.z1 - w.z0; if (bw > 1.5) frame(dado, w, door, d);
      continue;
    }
    wall.box(w.x0, -0.2, w.z0, w.x1, h + 0.1, w.z1); dado.tint(1, 1, 1); dado.box(w.x0 - 0.035, -0.1, w.z0 - 0.035, w.x1 + 0.035, inHall ? 1.35 : 0.85, w.z1 + 0.035);
  } yield;
  // the great hall's upper windows (inferred): a row of high openings over the porticoes would need a raised roof; light comes through doors and slits instead
  for (const [g, x0, z0, x1, z1, h] of ROOFS) {
    roof.tint(1, 1, 1); roof.box(x0, h + 0.03, z0, x1, h + 0.75, z1, ''); ceil.tint(1, 1, 1); ceil.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]);
    floor.tint(...(g === 'store' ? [1.25, 1.35, 1.35] : g.startsWith('port') || g === 'gate' ? [1.2, 1.5, 1.6] : [1, 1, 1])); if (g !== 'prop') (g.startsWith('port') || g === 'gate' ? pave : floor).box(x0 + 0.05, -0.2, z0 + 0.05, x1 - 0.05, 0.03, z1 - 0.05);
  }
  // parapets and their stepped merlons round every roof that ends in the open or over a lower one
  const mer = [], S = 0.5; wall.tint(1, 1, 1);
  const edge = (g, h, fx, a0, a1, c, ax, out) => { let s = null; for (let a = a0; a < a1 + S; a += S) { const m = Math.min(a + S / 2, a1), [x, z] = ax === 'x' ? [m, c + out * 0.4] : [c + out * 0.4, m], open = a < a1 - 1e-6 && roofAt(x, z) < h - 0.6; if (open && s === null) s = a; if (!open && s !== null) { const e = Math.min(a, a1), t0 = 0.55; if (e - s > 0.9) { const [p, q] = out > 0 ? [c - t0, c + 0.12] : [c - 0.12, c + t0]; ax === 'x' ? wall.box(s, h - 0.5, p, e, h + 1.55, q) : wall.box(p, h - 0.5, s, q, h + 1.55, e); const n = Math.max(1, Math.round((e - s) / 1.75)), st = (e - s) / n; for (let k = 0; k < n; k++) { const u = s + (k + 0.5) * st; mer.push(ax === 'x' ? [u, h + 1.55, (p + q) / 2, 0] : [(p + q) / 2, h + 1.55, u, 1]); } } s = null; } } };
  for (const [g, x0, z0, x1, z1, h] of ROOFS) { edge(g, h, 0, x0, x1, z0, 'x', -1); edge(g, h, 0, x0, x1, z1, 'x', 1); edge(g, h, 0, z0, z1, x0, 'z', -1); edge(g, h, 0, z0, z1, x1, 'z', 1); } yield;
  // buttressed outer faces: shallow pilasters in a steady rhythm, on the towers, the residence's outer walls and the gate
  const pil = (ax, c, a, b, h, out, step = 4.2, w = 1.5, d = 0.42) => { const n = Math.max(1, Math.round((b - a) / step)), st = (b - a) / n, dh = h > 20 ? 1.35 : 0.85; for (let k = 0; k < n; k++) { const u = a + (k + 0.5) * st, [p, q] = out > 0 ? [c - 0.1, c + d] : [c - d, c + 0.1]; if (ax === 'x') { if (doorNear(u, c, 'x', w)) continue; wall.box(u - w / 2, -0.2, p, u + w / 2, h - 0.6, q, 'x-x+y-'); wall.tint(0.88, 0.87, 0.86); wall.box(u - w / 2, -0.2, p, u + w / 2, h - 0.6, q, 'y-y+z-z+'); wall.tint(1, 1, 1); dado.box(u - w / 2 - 0.035, -0.1, p - 0.035, u + w / 2 + 0.035, dh, q + 0.035); } else { if (doorNear(c, u, 'z', w) || (c === 158 && Math.abs(u - 140) < 6)) continue; wall.box(p, -0.2, u - w / 2, q, h - 0.6, u + w / 2, 'z-z+y-'); wall.tint(0.88, 0.87, 0.86); wall.box(p, -0.2, u - w / 2, q, h - 0.6, u + w / 2, 'y-y+x-x+'); wall.tint(1, 1, 1); dado.box(p - 0.035, -0.1, u - w / 2 - 0.035, q + 0.035, dh, u + w / 2 + 0.035); } } };
  for (const s of [-1, 1]) { const a = s < 0 ? -56.6 : 35.5, b = a + 21.1; pil('x', -55.5, a, b, 23, -1); pil('z', s * 56.6, -55.5, -35, 23, s); pil('z', s * 56.6, 32.5, 53, 23, s); pil('x', 53, a, b, 23, 1); }
  pil('x', 81.3, -105.5, -59, 9, -1, 3.6, 1.2, 0.3); pil('z', -105.5, 81.3, 124, 9, -1, 3.6, 1.2, 0.3); pil('z', -142.5, 125, 166, 6.5, -1, 3.6, 1.2, 0.3); pil('x', 168.7, -100, 77, 7, 1, 4.2, 1.3, 0.3); pil('z', 101, 47, 89, 9, 1, 4, 1.4, 0.35); pil('z', 101, 97, 139, 9, 1, 4, 1.4, 0.35); pil('x', 47, 85, 101, 9, -1, 3.6, 1.2, 0.3); pil('x', 66.5, 19, 76, 9, -1, 4, 1.3, 0.3); pil('x', 166, -142, -100, 6.5, 1, 3.6, 1.2, 0.3); pil('x', 139, 78, 101, 9, 1, 3.6, 1.2, 0.3);
  for (const s of [-1, 1]) { pil('z', 172 + s * 14, 120, 136.6, 13, s, 3.4, 1.3, 0.35); pil('z', 172 + s * 14, 143.4, 160, 13, s, 3.4, 1.3, 0.35); pil('x', 140 + s * 20, 158, 186, 13, s, 3.5, 1.3, 0.35); }
  // the hall's roof timbers: great beams in the bulls' saddles, cross beams over them; the porticoes' the same
  const y0 = CAP_Y + CAP_H + 0.93, ym = y0 + 0.62, y1 = 20.62, H = 21.2, two = (f) => { wood.tint(1.0, 0.94, 0.88); f(y0, ym - 0.03, 0.36); wood.tint(0.84, 0.78, 0.72); f(ym, y1, 0.31); };   // two timbers one over the other, clear of the heads
  const bz = (x, a, b) => two((l, h, w) => wood.box(x - w, l, a, x + w, h, b, '')), bx = (z, a, b) => two((l, h, w) => wood.box(a, l, z - w, b, h, z + w, ''));
  for (const x of COLS) { bz(x, -30, 30); bz(x, -55.3, -34); } for (const z of COLS) for (const [a, b] of [[-56.4, -34], [34, 56.4]]) bx(z, a, b);
  wood.tint(0.60, 0.55, 0.52); for (let z = -28; z < 29; z += 2.0) wood.box(-29.5, y1, z - 0.2, 29.5, H, z + 0.2, ''); for (let z = -55; z < -35; z += 2.0) wood.box(-35.5, y1, z - 0.2, 35.5, H, z + 0.2, ''); for (const [a, b] of [[-56.6, -35], [35, 56.6]]) for (let x = a + 1; x < b; x += 2.0) wood.box(x - 0.2, y1, -35, x + 0.2, H, 32.5, '');
  wood.box(-35.5, 20.0, -55.7, 35.5, 21.25, -54.6, ''); for (const [a, b] of [[-56.8, -55.7], [55.7, 56.8]]) wood.box(a, 20.0, -35, b, 21.25, 32.5, ''); yield;
  // ---- the ground of the terrace: baked paving in the courts and before the porticoes, beaten earth elsewhere
  for (const [a, b, c, e] of Object.values(COURTS)) pave.box(a, -0.2, b, c, 0.0, e); pave.box(-60, -0.2, -78, 60, 0.0, -55); pave.box(56, -0.2, -58, 86, 0.0, 47); pave.box(-86, -0.2, -58, -56, 0.0, 54); pave.box(101, -0.2, 128, 158.2, 0.0, 152); pave.box(-49, -0.2, 53, -11, 0.0, 81.5); pave.box(7, -0.2, 53, 85, 0.0, 66.6);
  // ---- friezes (where each hung is inferred, but for the lions, found at the foot of the east court's north wall)
  const F = {}, B = { guards: [1.44, 2.16], lions: [2.88, 2.16], winged: [2.88, 2.16], band: [1.44, 0.72] };
  const put = (k, ax, c, a, b, y, out, th = 0.05) => { for (const [p, q] of clear(ax, c, a, b, y < 4)) { const h = B[k][1], id = k + '@' + ((y % h) + h).toFixed(3), g = F[id] || (F[id] = new Geo()); g.tint(1, 1, 1); ax === 'x' ? g.box(p, y, Math.min(c, c + out * th), q, y + h, Math.max(c, c + out * th), '') : g.box(Math.min(c, c + out * th), y, p, Math.max(c, c + out * th), y + h, q, ''); } };
  put('lions', 'x', 71, 17.4, 73.6, 0.12, 1); put('guards', 'z', 17, 72, 132, 0.12 + 2.3, 1); put('guards', 'z', 74, 72, 132, 0.12 + 2.3, -1); put('winged', 'x', 133, 17.4, 73.6, 0.12 + 2.3, -1); put('band', 'x', 71, 17.4, 73.6, 5.6, 1); put('band', 'z', 17, 72, 132, 6.2, 1); put('band', 'z', 74, 72, 132, 6.2, -1); put('band', 'x', 133, 17.4, 73.6, 6.2, -1);
  put('guards', 'x', -35, -34.6, 34.6, 1.45, -1); put('guards', 'z', -35, -34.4, 32, 1.45, -1); put('guards', 'z', 35, -34.4, 32, 1.45, 1); put('band', 'x', -35, -34.6, 34.6, 9.2, -1); put('band', 'z', -35, -34.4, 32, 9.2, -1); put('band', 'z', 35, -34.4, 32, 9.2, 1); for (const s of [-1, 1]) { put('winged', 'x', -55.5 - 0.45, s < 0 ? -56.4 : 35.7, s < 0 ? -35.7 : 56.4, 1.45, -1); put('band', 'x', -55.95, s < 0 ? -56.4 : 35.7, s < 0 ? -35.7 : 56.4, 20.4, -1); put('band', 'z', s * 57.05, -55.3, -35.2, 20.4, s); }
  put('band', 'x', -55.7, -35.4, 35.4, 20.25, -1, 0.06); for (const s of [-1, 1]) put('band', 'z', s * 56.8, -34.9, 32.3, 20.25, s, 0.06);
  put('winged', 'x', 89.5, -86, -57.4, 1.6, 1); put('winged', 'x', 124.5, -86, -57.4, 1.6, -1); put('band', 'x', 89.5, -37.6, -6.4, 4.6, 1); put('band', 'x', 124.5, -37.6, -6.4, 4.6, -1); put('band', 'z', -38, 90, 124, 4.6, 1); put('band', 'z', -6, 90, 124, 4.6, -1); put('band', 'z', -86.5, 90, 124, 4.6, 1); put('band', 'z', -57, 90, 124, 4.6, -1); put('band', 'x', 121 + 35.6, 158.2, 185.8, 9.8, 1, 0.0);
  // painted bands round the rooms (inferred): a run of roundels at door height on every inner wall
  const pb = new Geo(); pb.tint(1, 1, 1); for (const w of WALLS) { if (w.door || !['king', 'res', 'link', 'ec', 'sh', 'east', 'south'].includes(w.g)) continue; const o = 0.014; for (const [ax, c, s, a, b] of [['z', w.x0, -1, w.z0, w.z1], ['z', w.x1, 1, w.z0, w.z1], ['x', w.z0, -1, w.x0, w.x1], ['x', w.z1, 1, w.x0, w.x1]]) { const m = (a + b) / 2, [px, pz] = ax === 'x' ? [m, c + s * 0.6] : [c + s * 0.6, m]; if (!roofAt(px, pz) || WALLS.some((q) => px > q.x0 && px < q.x1 && pz > q.z0 && pz < q.z1)) continue; ax === 'x' ? pb.box(a, 2.88, Math.min(c, c + s * o), b, 3.24, Math.max(c, c + s * o), '') : pb.box(Math.min(c, c + s * o), 2.88, a, Math.max(c, c + s * o), 3.24, b, ''); } }
  // ---- meshes
  const u = env.u, add = (g, m, n, o = {}) => { const x = new Mesh(g.build(), m); x.castShadow = o.cast !== false; x.receiveShadow = true; x.name = n; m.shadowSide = 2; if (o.free) x.userData.noCollide = true; G.add(x); return x; };
  const W = add(wall, surf(u, { tex: 'plaster', tile: [3.2, 3.2], stain: 0.26, color: 0xf0e2ca, far: true, streak: true }), 'walls'); add(dado, surf(u, { tex: 'plaster', tile: [2.1, 2.1], stain: 0.25, color: 0x8d8478 }), 'dado', { cast: false }); add(wood, surf(u, { tex: 'wood', tile: [1.6, 0.8], color: 0xffe2c4, bump: 1.2 }), 'timbers', { free: true }); add(roof, surf(u, { tex: 'kahgel', tile: [2.4, 2.4], color: 0xf4e6d0, far: true }), 'roofs', { free: true }); add(ceil, surf(u, { tex: 'ceiling', tile: [2.4, 2.4], color: 0xfff0dc }), 'ceilings', { free: true, cast: false }); add(stone, surf(u, { tex: 'limestone', tile: [2, 2] }), 'sills', { cast: false });
  for (const id in F) { const [k, y] = id.split('@'); add(F[id], surf(u, { tex: k, tile: B[k], off: [0, +y], stain: 0, rough: 0.55, vc: false }), 'frieze-' + id, { free: true, cast: false }); }   // one mesh for each height a frieze hangs at
  add(pb, surf(u, { tex: 'band', tile: [0.72, 0.36], stain: 0.3, rough: 1.1, vc: false, color: 0xe8c8a8 }), 'painted-bands', { free: true, cast: false });
  const red = add(floor, surf(u, { tex: 'plaster', tile: [3.4, 3.4], color: 0xa35540, rough: 0.62, stain: 0.5, bump: 0.5 }), 'red-floors', { cast: false }), pv = add(pave, surf(u, { tex: 'paving', tile: [2.88, 2.88], stain: 0.3, far: true }), 'paving', { cast: false });
  const m = new Geo(); m.tint(1, 1, 1); for (let k = 0; k < 4; k++) m.box(-0.72 + k * 0.18, k * 0.34 - (k ? 0.0 : 0.02), -0.27, 0.72 - k * 0.18, (k + 1) * 0.34, 0.27); const im = new InstancedMesh(m.build(), W.material, mer.length), M = new Matrix4(); mer.forEach(([x, y, z, r], k) => { M.makeRotationY(r ? Math.PI / 2 : 0).setPosition(x, y, z); im.setMatrixAt(k, M); }); im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; im.name = 'merlons'; im.computeBoundingSphere(); G.add(im);
  G.userData.floors = [red, pv]; return G;
}
/** which way a doorway is crossed: 'x' when its opening runs along x */
export const doorAxis = (w) => { const t = WALLS.find((q) => !q.door && Math.abs(q.z0 - w.z0) < 0.01 && Math.abs(q.z1 - w.z1) < 0.01 && (Math.abs(q.x1 - w.x0) < 0.01 || Math.abs(q.x0 - w.x1) < 0.01)); return t ? 'x' : 'z'; };
const doorNear = (x, z, ax, w) => WALLS.some((q) => q.door && x > q.x0 - w && x < q.x1 + w && z > q.z0 - 1 && z < q.z1 + 1);
function frame(g, w, ax, d) { const t = 0.28, o = 0.07; g.tint(1.5, 1.45, 1.35); if (ax === 'x') for (const x of [w.x0, w.x1]) { const s = x === w.x0 ? -1 : 1; g.box(Math.min(x, x + s * t) - (s > 0 ? 0.02 : 0), 0, w.z0 - o, Math.max(x, x + s * t) + (s < 0 ? 0.02 : 0), d, w.z1 + o, ''); } else for (const z of [w.z0, w.z1]) { const s = z === w.z0 ? -1 : 1; g.box(w.x0 - o, 0, Math.min(z, z + s * t) - (s > 0 ? 0.02 : 0), w.x1 + o, d, Math.max(z, z + s * t) + (s < 0 ? 0.02 : 0), ''); } }
/** the runs of a wall face between doorways */
function clear(ax, c, a, b, low) { if (!low) return [[a, b]]; const D = WALLS.filter((q) => q.door && (ax === 'x' ? c > q.z0 - 0.6 && c < q.z1 + 0.6 : c > q.x0 - 0.6 && c < q.x1 + 0.6)).map((q) => (ax === 'x' ? [q.x0 - 0.45, q.x1 + 0.45] : [q.z0 - 0.45, q.z1 + 0.45])).filter((q) => q[1] > a && q[0] < b).sort((p, q) => p[0] - q[0]), o = []; let s = a; for (const [p, q] of D) { if (p > s) o.push([s, p]); s = Math.max(s, q); } if (b > s) o.push([s, b]); return o; }
