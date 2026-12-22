// The two roofed stairs of the ceremonial building (ifilm-11, itto-07, other-03, travital-01): from the landing inside
// the entrance vault a flight climbs to each side behind a brick arch, under a white barrel vault, to a half landing
// lit by the blue lattice over the side portal; there it turns south and comes up into a small vestibule with a
// muqarnas dome, whose inner door opens into the Mirror Hall.
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4 } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';
import { FLOOR, FRONT, HALL, houseGroup, K, STAIR as S, VESTIBULE as V } from './plan.js';
import { roomLight, roomMaterials, tiled, indoor } from './kit.js';
import { netDome, outline, ring } from './muqarnas.js';
import { panelDoor } from './doors.js';

export const meta = {
  id: 'akbarieh-garden/entrance-stairs', name: { fa: 'پلکان‌های دوسویهٔ سردر و هشتی‌ها', en: 'Twin entrance stairs and vestibules' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 14.7, d: 7.9, h: 8.6 },
  sources: ['places/akbarieh-garden/NOTES.md#the-ceremonial-building-inside', 'refs/ifilm-11.jpg', 'refs/other-03.jpg'],
  budget: { tris: 60000 },
};

// A frame on a wall plane: x along the wall, y up, z out of it into the room.
export const wallN = (z) => new Matrix4().makeTranslation(0, 0, z);                                        // faces +z
export const wallS = (z) => new Matrix4().makeRotationY(Math.PI).setPosition(0, 0, z);                     // faces -z; x runs as -x
export const wallW = (x) => new Matrix4().makeRotationY(Math.PI / 2).setPosition(x, 0, 0);                 // faces +x; x runs as -z
export const wallE = (x) => new Matrix4().makeRotationY(-Math.PI / 2).setPosition(x, 0, 0);                // faces -x; x runs as +z

// The thickness of a wall seen in an opening, `depth` back from the wall's face.
export function reveal(b, mat, outlinePts, depth, tint = 0xffffff, skipSill = true) {
  for (let j = skipSill ? 1 : 0; j < outlinePts.length; j++) {
    const [a, y] = outlinePts[j], [c, h] = outlinePts[(j + 1) % outlinePts.length];
    b.quad(mat, [a, y, 0], [c, h, 0], [c, h, -depth], [a, y, -depth], tint);
  }
}

// a barrel vault along a sloping line: foot line from p to q (x or z run), across from side a to side b
function slopingVault(p, q, across, rise) {
  const pos = [], N = 10;
  const at = (e, k) => { const t = k / N, w = [e[0] + across[0] * t, e[1] + rise * Math.sin(Math.PI * t), e[2] + across[1] * t]; return w; };
  for (let k = 0; k < N; k++) { const A = at(p, k), B = at(q, k), C = at(q, k + 1), D = at(p, k + 1); pos.push(...A, ...B, ...C, ...A, ...C, ...D); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}

export function build(ctx) {
  const group = houseGroup(new Group()); group.name = 'Entrance stairs and vestibules';
  const rooms = [];
  for (const s of [-1, 1]) {
    const b = new Masonry(group, K);
    const well = roomLight({ lamp: [s * 4.2, 4.5, (S.z0 + S.z1) / 2], win: [s * 6.1, 4.0, FRONT - 0.5], glow: 0.2, day: 0.45 });
    const lobby = roomLight({ lamp: [s * 5.85, FLOOR + 2.6, (V.z0 + V.z1) / 2], win: [s * 5.9, FLOOR + 1.4, V.z0 + 0.6], glow: 0.36, day: 0.5 });
    rooms.push(well, lobby);
    const R = roomMaterials(ctx, well), L = roomMaterials(ctx, lobby);
    R.fine.name += ' (stair vault)';
    const X = (x) => s * x, zc = (S.z0 + S.z1) / 2, wide = S.z0 - S.z1;
    // the first flight: worn stone treads with a slight nosing
    for (let i = 0; i < S.count; i++) {
      const y = S.landing + S.rise * (i + 1), x = S.x0 + S.run * (i + 0.5);
      b.box(R.stone, X(x), y - S.rise / 2 - 0.02, zc, S.run, S.rise, wide, i % 3 ? 0xd8d2c8 : 0xc9c2b6);
      b.box(R.stone, X(x - 0.012), y - 0.022, zc, S.run + 0.03, 0.045, wide, 0xf0ebe2);
    }
    b.box(R.stone, X((S.halfX0 + S.halfX1) / 2), S.half - 0.07, (S.z0 + S.halfZ) / 2, S.halfX1 - S.halfX0, 0.14, S.z0 - S.halfZ, 0xddd6ca);
    for (let i = 0; i < S.count2; i++) {
      const y = S.half + S.rise2 * (i + 1), z = S.halfZ - S.run2 * (i + 0.5), w = S.x2b - S.x2a, x = (S.x2a + S.x2b) / 2;
      b.box(R.stone, X(x), y - S.rise2 / 2 - 0.02, z, w, S.rise2, S.run2, i % 2 ? 0xd8d2c8 : 0xccc5b9);
      b.box(R.stone, X(x), y - 0.022, z + 0.012, w, 0.045, S.run2 + 0.03, 0xf0ebe2);
    }
    // the arch in the vault's side wall, of radial bricks, and the brick wall round it (toward the landing)
    const Wv = s > 0 ? wallE(S.x0) : wallW(-S.x0), flip = s > 0 ? 1 : -1;
    b.transform = Wv;
    const door = arch(flip * S.arch.z, S.landing, S.arch.w, S.arch.spring, S.arch.rise);
    b.face(R.brick, [[flip * FRONT, 0], [flip * S.back, 0], [flip * S.back, 3.77], [flip * FRONT, 3.77]], [door], 0, 0xf2e6d8);
    reveal(b, R.brick, door, 0.34, 0xc9b7a4);
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (i + 0.5) / 26, hw = S.arch.w / 2, px = Math.cos(a) * (hw + 0.13), py = Math.sin(a) * (S.arch.rise + 0.13);
      b.transform = Wv.clone().multiply(new Matrix4().makeRotationZ(Math.atan2(py * hw, px * S.arch.rise)).setPosition(flip * S.arch.z + px, S.arch.spring + py, 0.012));
      b.box(R.brick, 0, 0, 0, 0.24, 0.062, 0.03, [0xffffff, 0xe6d4c2, 0xf6e8d8, 0xd9c3ae][i % 4]);
    }
    // stairwell walls: the front wall with the lattice opening, the back wall, the end wall
    b.transform = wallS(S.z0);
    const lattice = arch(-X(6.14), 3.16, 2.05, 4.04, 0.6);
    const span = [S.x0 + 0.3, S.halfX1].map((x) => -X(x)).sort((p, q) => p - q);
    b.face(R.brick, [[span[0], S.landing], [span[1], S.landing], [span[1], 5.42], [span[0], 5.42]], [lattice], 0, 0xeadccb);
    reveal(b, R.brick, lattice, 0.6, 0xd2c0ad, false);
    b.transform = wallN(S.z1);
    const back = [S.x0 + 0.3, S.halfX0].map(X).sort((p, q) => p - q);
    b.face(R.brick, [[back[0], S.landing], [back[1], S.landing], [back[1], 5.42], [back[0], 5.42]], [], 0, 0xeadccb);
    b.transform = wallN(S.halfZ);
    for (const [p, q, y0] of [[S.halfX0, S.x2a, S.half], [S.x2b, S.halfX1, S.half]]) { const [u, v] = [X(p), X(q)].sort((i, j) => i - j); b.face(R.plaster, [[u, y0], [v, y0], [v, 5.42], [u, 5.42]], [], 0); }
    const strip = (T, z0, z1, y0, y1, mat, tint) => { b.transform = T; const f = T === null ? 1 : 1; void f; b.face(mat, [[z0, y0], [z1, y0], [z1, y1], [z0, y1]], [], 0, tint); };
    // end wall (faces the axis) and the short return at the back
    const inw = (x) => (s > 0 ? wallE(x) : wallW(-x)), outw = (x) => (s > 0 ? wallW(x) : wallE(-x));
    const zi = (z) => (s > 0 ? z : -z), zo = (z) => (s > 0 ? -z : z);
    const pair = (f, a, c) => [f(a), f(c)].sort((p, q) => p - q);
    let [u, v] = pair(zi, S.z0, S.halfZ); strip(inw(S.halfX1), u, v, S.half, 5.42, R.plaster, 0xffffff);
    [u, v] = pair(zo, S.z1, S.halfZ); strip(outw(S.halfX0), u, v, S.half - 0.2, 5.42, R.plaster, 0xf4efe6);
    // second flight's walls
    [u, v] = pair(zi, S.halfZ, V.z0); strip(inw(S.x2b), u, v, S.half, 7.9, R.plaster, 0xffffff);
    [u, v] = pair(zo, S.halfZ, V.z0); strip(outw(S.x2a), u, v, S.half, 7.9, R.plaster, 0xffffff);
    // the white vaults
    b.transform = new Matrix4();
    b.add(slopingVault([X(S.x0 + 0.3), 3.42, S.z0], [X(S.halfX0), 5.0, S.z0], [0, -wide], 0.16), R.fine);
    b.add(slopingVault([X(S.halfX0), 5.0, S.z0], [X(S.halfX1), 5.0, S.z0], [0, S.halfZ - S.z0], 0.36), R.fine);
    b.add(slopingVault([X(S.x2a), 5.3, S.halfZ], [X(S.x2a), 7.2, V.z0], [X(S.x2b - S.x2a), 0], 0.3), R.fine);

    // ---- the vestibule
    const cx = X((V.x0 + V.x1) / 2), cz = (V.z0 + V.z1) / 2, hx = (V.x1 - V.x0) / 2, wallTop = FLOOR + 2.55;
    tiled(L.floor, 0.28);
    b.box(L.floor, cx, FLOOR - 0.06, cz, hx * 2 + 0.02, 0.12, V.z0 - V.z1);
    const up = arch(-X((S.x2a + S.x2b) / 2), FLOOR, 1.5, FLOOR + 1.62, 0.8, true);
    b.transform = wallS(V.z0);
    b.face(L.plaster, rectangle(-cx, FLOOR, hx * 2, 2.55), [up], 0);
    b.transform = wallN(V.z1);
    const blind = [-0.86, 0.86].map((q) => arch(cx + q, FLOOR + 0.9, 0.62, FLOOR + 1.75, 0.45, true));
    b.face(L.plaster, rectangle(cx, FLOOR, hx * 2, 2.55), [...blind, rectangle(cx, FLOOR, 0.96, 2.4)], 0);
    for (const n of blind) { reveal(b, L.plaster, n, 0.2, 0xded7ca, false); b.face(L.plaster, n, [], -0.2, 0xd8d0c3); }
    reveal(b, L.plaster, rectangle(cx, FLOOR, 0.96, 2.4), 0.12, 0xded7ca);
    panelDoor(b, L, { x: cx, y: FLOOR, w: 0.96, h: 2.4, z: -0.08 });
    // the outer wall: a shut door to the wing's corridor
    b.transform = inw(V.x1);
    const oz = zi(cz);
    b.face(L.plaster, rectangle(oz, FLOOR, V.z0 - V.z1, 2.55), [rectangle(oz, FLOOR, 0.96, 2.4)], 0);
    reveal(b, L.plaster, rectangle(oz, FLOOR, 0.96, 2.4), 0.12, 0xded7ca);
    panelDoor(b, L, { x: oz, y: FLOOR, w: 0.96, h: 2.4, z: -0.08 });
    // the inner wall, with the way into the Mirror Hall
    b.transform = outw(V.x0);
    const iz = zo((HALL.z0 + HALL.z1) / 2), way = rectangle(iz, FLOOR, 0.98, 2.34);
    b.face(L.plaster, rectangle(zo(cz), FLOOR, V.z0 - V.z1, 2.55), [way], 0);
    reveal(b, L.plaster, way, 0.6, 0xe6dfd3);
    b.transform = new Matrix4();
    const place = (g) => g.translate(cx, 0, cz);
    const o0 = outline(hx, 1.2, 0), o1 = outline(hx, 1.24, 0.6), o2 = outline(hx, 1.12, 1);
    b.add(place(ring({ cells: 24, y0: wallTop, y1: wallTop + 0.42, lo: o0, hi: o1 })), L.fine, true);
    b.add(place(ring({ cells: 24, y0: wallTop + 0.42, y1: wallTop + 0.78, lo: o1, hi: o2, shift: 0.5 })), L.fine, true);
    b.add(place(netDome({ r0: 1.12, r1: 0.05, y0: wallTop + 0.78, y1: wallTop + 1.65, ribs: 12, tiers: 5, relief: 0.035 })), L.fine, true);
    b.finish(false);
    void indoor;
  }
  group.userData.applyColors = (col, night) => { for (const r of rooms) r.set(night); };
  return group;
}
