import { CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Matrix4, Shape, Vector2, Vector3 } from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { BASIN, FRONT, HALL, houseGroup, inHouse, K, LANTERN_Z, PLATFORM, STAIR, TURN, WING } from './plan.js';
import { recess, voussoirs, latticeMaterial, balconyRail, sash, door, steps, chandelier, cornice } from './facade-kit.js';
import { returnBay, wing, endBlock } from './wings.js';

export { FRONT };
export { cornice, door, recess, sash } from './facade-kit.js';
const TOP = 10.65;
const BALCONY = 5.04;

// The glazed middle door of the Mirror Hall: coloured lights over and beside a way
// through, whose leaves (their own mesh) swing open as a visitor comes near.
function hallDoor(b, m, leaves, z) {
  sash(b, m, 0, BALCONY + 2.3, 2.72, 0.7, z, 'amber', true, false, 0.225);
  for (const s of [-1, 1]) {
    sash(b, m, s * 0.94, BALCONY + 0.62, 0.82, 1.66, z, 'amber', false);
    b.box(m.wood, s * 0.94, BALCONY + 0.31, z + 0.02, 0.82, 0.62, 0.1);
    b.box(m.wood, s * 0.94, BALCONY + 0.31, z + 0.075, 0.6, 0.4, 0.02, 0xb6a48f);
    b.box(m.wood, s * 0.52, BALCONY + 1.15, z + 0.03, 0.06, 2.3, 0.12);
    const leaf = new Masonry(leaves.group(s), K);
    const x = -s * 0.245;
    for (const e of [-1, 1]) leaf.box(m.wood, x + e * 0.205, 1.0, 0, 0.07, 1.98, 0.05);
    for (const y of [0.05, 0.62, 1.08, 1.53, 1.96]) leaf.box(m.wood, x, y, 0, 0.48, 0.07, 0.05);
    leaf.box(m.wood, x, 0.33, 0, 0.36, 0.5, 0.025, 0xb6a48f);
    for (const [j, y] of [0.85, 1.3, 1.74].entries()) leaf.box(m.glass[(j + (s > 0 ? 1 : 0)) % 4], x, y, 0, 0.36, 0.38, 0.012, 0xcdbea7);
    leaf.finish(false);
  }
}

function centralFront(b, m, lattice, leaves) {
  const z = FRONT;
  const lower = [
    { x: -6.14, y: 0.055, w: 2.16, spring: 2.33, rise: 0.62, depth: 3.2 },
    { x: 0, y: 0.05, w: 3.9, spring: 3.77, rise: 1.12, depth: 2.18 },
    { x: 6.14, y: 0.055, w: 2.16, spring: 2.33, rise: 0.62, depth: 3.2 },
    { x: -6.14, y: 3.12, w: 2.11, spring: 4.04, rise: 0.63, depth: 0.6 },
    { x: 6.14, y: 3.12, w: 2.11, spring: 4.04, rise: 0.63, depth: 0.6 },
  ];
  const upper = [
    { x: -6.13, w: 2.16, spring: 9.19, rise: 0.67 },
    { x: -3.31, w: 1.68, spring: 9.05, rise: 0.68 },
    { x: 0, w: 3.95, spring: 8.93, rise: 0.88 },
    { x: 3.31, w: 1.68, spring: 9.05, rise: 0.68 },
    { x: 6.13, w: 2.16, spring: 9.19, rise: 0.67 },
  ];
  const openings = [lower, upper].map((arr, n) => arr.map(a => arch(a.x, a.y ?? BALCONY, a.w, a.spring, a.rise)));
  // The three middle upper arches open into one gallery: only round columns stand
  // between them, under small spandrels.
  const [, second, middle, third] = openings[1];
  const crown = o => o.slice(2).reverse();
  const merged = [
    [-4.15, BALCONY], ...crown(second), ...crown(middle), ...crown(third), [4.15, BALCONY],
  ];
  b.face(m.brick, rectangle(0, 0, 16.0, TOP), [...openings[0], openings[1][0], merged, openings[1][4]], z);
  for (let i = 0; i < lower.length; i++) {
    const a = lower[i];
    const shape = openings[0][i];
    const hasDoor = i < 3;
    const material = i === 1 ? m.plaster : i < 3 ? m.galleryVault : m.brick;
    // The entrance vault is deep and in shade. Its side walls are the stairs' brick
    // arches (stairs.js), so only its white soffit and back wall are made here; the
    // stair windows over the side portals are open behind their lattice.
    if (i === 1) {
      const crownPts = shape.slice(2);
      for (let j = 0; j < crownPts.length - 1; j++) {
        const [p, y] = crownPts[j], [q, h] = crownPts[j + 1];
        b.quad(m.plaster, [p, y, z], [q, h, z], [q, h, z - a.depth], [p, y, z - a.depth], 0xb4aea4);
      }
      b.face(m.coolVault, shape, [], z - a.depth, 0xa39d92);
    } else recess(b, shape, material, z, a.depth, hasDoor ? material : null, 0x9b8b79);
    voussoirs(b, m, shape, a.x, a.spring, z + 0.030, 0.19);
    if (i === 1) {
      // Five steps, half of them out in the court (persiantrips-04), then the landing.
      steps(b, m, z + 0.62, 3.3, 5, 0.15, 0.31);
      b.box(m.stone, 0, STAIR.landing - 0.06, (z - 0.77 + STAIR.back) / 2, 3.94, 0.12, z - 0.77 - STAIR.back, 0xd9d0c2);
      // Two arched windows with a framed notice between them (img-09, other-01).
      for (const x of [-0.95, 0.95]) {
        sash(b, m, x, 1.72, 1.0, 1.42, z - a.depth + 0.036, 'red');
        b.box(m.stone, x, 1.7, z - a.depth + 0.05, 1.14, 0.05, 0.1, 0xb8b0a4);
      }
      b.box(m.wood, 0, 2.42, z - a.depth + 0.03, 0.48, 0.78, 0.04);
      b.box(m.plaster, 0, 2.42, z - a.depth + 0.052, 0.4, 0.7, 0.01, 0xd8d2c6);
    } else if (hasDoor) {
      // a deep open passage: a dark way through in its white end wall (img-09, persiantrips-04, gardesh-05)
      const s = Math.sign(a.x), on = arch(a.x - s * 0.32, 0.06, 1.02, 1.86, 0.42);
      b.face(m.dark, on, [], z - a.depth + 0.02);
      for (let j = 1; j < on.length - 1; j++) b.add(tubeBetween(new CylinderGeometry(0.035, 0.035, 1, 5), [...on[j], z - a.depth + 0.03], [...on[j + 1], z - a.depth + 0.03]), m.plaster);
    } else {
      b.face(lattice, shape, [], z - a.depth + 0.017);
    }
  }

  // One continuous gallery, 2.65 m deep, behind the front wall.
  const wall = 0.55, deep = 2.65;
  const soffit = (outline, sides) => {
    const crownPts = outline.slice(2);
    for (let j = 0; j < crownPts.length - 1; j++) {
      const [a, y] = crownPts[j], [c, h] = crownPts[j + 1];
      b.quad(m.brick, [a, y, z], [c, h, z], [c, h, z - wall], [a, y, z - wall], 0xb9a690);
    }
    if (sides) {
      const [l, r] = [outline[0], outline[1]];
      const top = outline[2][1];
      b.quad(m.brick, [r[0], r[1], z], [r[0], top, z], [r[0], top, z - wall], [r[0], r[1], z - wall], 0x9d8b78);
      b.quad(m.brick, [l[0], top, z], [l[0], l[1], z], [l[0], l[1], z - wall], [l[0], top, z - wall], 0x9d8b78);
    }
  };
  // Piers between the outer arches and the merged span carry engaged round columns.
  for (const s of [-1, 1]) {
    b.box(m.brick, s * 4.6, (BALCONY + 9.05) / 2, z - wall / 2 - 0.01, 0.9, 9.05 - BALCONY, wall, 0xcdb79d);
    b.box(m.brick, s * 7.76, (BALCONY + 9.2) / 2, z - wall / 2 - 0.01, 1.1, 9.2 - BALCONY, wall, 0xcdb79d);
  }
  const ceiling = 9.84;
  b.box(m.boards, 0, ceiling + 0.12, z - (wall + deep) / 2, 15.3, 0.24, deep - wall + 0.02, 0xe8d6bd);
  b.box(m.stone, 0, ceiling - 0.05, z - wall - 0.06, 15.3, 0.1, 0.12, 0xc9b9a4);
  // The ends of the gallery stand two steps higher, over the vaults of the stairs (lastsecond-17).
  for (const s of [-1, 1]) {
    const zm = z - (wall + deep) / 2, d = deep - wall;
    b.box(m.stone, s * (PLATFORM.x0 + 0.17), BALCONY + PLATFORM.step / 2, zm, 0.36, PLATFORM.step, d, 0xc3ad93);
    b.box(m.stone, s * (PLATFORM.x0 + 0.34 + PLATFORM.x1) / 2, PLATFORM.top - 0.05, zm, PLATFORM.x1 - PLATFORM.x0 - 0.34, 0.1, d, 0xcdb89d);
    b.box(m.stone, s * (PLATFORM.x0 + 0.38), (BALCONY + PLATFORM.top) / 2, zm, 0.08, PLATFORM.top - BALCONY - 0.02, d, 0xc3ad93);
  }
  b.box(m.stone, 0, BALCONY - 0.04, z - (wall + deep) / 2, PLATFORM.x0 * 2 + 0.7, 0.08, deep - wall + 0.02, 0xb4a691);
  for (const s of [-1, 1]) b.box(m.plaster, s * 7.24, (BALCONY + ceiling) / 2, z - (wall + deep) / 2, 0.06, ceiling - BALCONY, deep - wall, 0xb7ad9f);
  const way = arch(0, BALCONY + 0.002, 1.02, BALCONY + 2.3, 0.02);
  // The outer doors stand in tall pointed niches whose heads are ribbed like shells (itto-04, other-01).
  const shells = [-6.13, 6.13].map((x) => arch(x, BALCONY + 0.2, 1.5, BALCONY + 2.55, 1.0, true, 16));
  b.face(m.galleryVault, rectangle(0, BALCONY, 15.3, ceiling - BALCONY), [way, ...shells], z - deep, 0xe2ddd1);
  for (const n of shells) {
    const x = (n[0][0] + n[1][0]) / 2, y0 = BALCONY + 2.55, zb = z - deep - 0.2;
    recess(b, n, m.galleryVault, z - deep, 0.2, m.galleryVault, 0xb5a995, [], 0xd6cdbf);
    for (let j = 3; j < n.length - 1; j += 2) b.add(tubeBetween(new CylinderGeometry(0.014, 0.014, 1, 5), [x + (n[j][0] - x) * 0.8, y0 + (n[j][1] - y0) * 0.8, zb + 0.03], [x + (n[j][0] - x) * 0.97, y0 + (n[j][1] - y0) * 0.96, zb + 0.14]), m.plaster, true, 0xc9bda9);
    for (let j = 2; j < n.length - 1; j++) b.add(tubeBetween(new CylinderGeometry(0.035, 0.035, 1, 5), [...n[j], z - deep + 0.02], [...n[j + 1], z - deep + 0.02]), m.plaster, true, 0xbfb29e);
  }
  // Moulded plaster frieze along the back wall, under the vault springing.
  b.face(m.frieze, rectangle(0, 8.15, 7.6, 0.56), [], z - deep + 0.05);
  b.box(m.plaster, 0, 8.13, z - deep + 0.05, 7.6, 0.06, 0.1, 0xc9c1b3);
  b.box(m.plaster, 0, 8.74, z - deep + 0.05, 15.0, 0.08, 0.1, 0xc9c1b3);
  // tall cartouches between the openings, each under a round flower (img-09)
  for (const [x, w] of [[-4.16, 0.54], [4.16, 0.54], [-6.99, 0.36], [6.99, 0.36]]) {
    const y0 = BALCONY + 0.75, y1 = 7.72, h = w / 2, zf = z - deep + 0.012;
    b.face(m.plaster, [[x - h, y0], [x + h, y0], [x + h, y0 + 0.75], [x + h * 0.72, y0 + 0.95], [x + h * 0.72, y1 - 0.5], [x + h, y1 - 0.3], [x + h, y1 - 0.12], [x + h * 0.35, y1], [x, y1 + 0.16], [x - h * 0.35, y1], [x - h, y1 - 0.12], [x - h, y1 - 0.3], [x - h * 0.72, y1 - 0.5], [x - h * 0.72, y0 + 0.95], [x - h, y0 + 0.75]], [], zf, 0xa08d78);
    for (const [q, t] of [[0.23, 0xa08d78], [0.17, 0xe4dccd], [0.1, 0xa89680], [0.05, 0xe4dccd]]) b.face(m.plaster, Array.from({ length: 16 }, (_, k) => { const a = k / 8 * Math.PI, R = q * (w / 0.54) * (1 + 0.08 * Math.cos(a * 8)); return [x + Math.cos(a) * R, 8.18 + Math.sin(a) * R * 1.1]; }), [], zf + 0.004 + (0.23 - q) * 0.02, t);
  }
  for (const s of [-1, 1]) {
    const x = s * 2.22;
    b.add(new CylinderGeometry(0.2, 0.22, 8.86 - BALCONY - 0.3, 14).translate(x, (BALCONY + 0.3 + 8.86) / 2, z - 0.28), m.brick, true, 0xe9d3b6);
    b.box(m.stone, x, BALCONY + 0.15, z - 0.28, 0.5, 0.3, 0.5, 0xcbbca6);
    b.box(m.stone, x, 8.93, z - 0.28, 0.58, 0.14, 0.56, 0xd8cab5);
    b.box(m.brick, x, 8.88 + 0.13, z - 0.28, 0.5, 0.12, wall, 0xc5ad91);
  }
  for (const [i, a] of upper.entries()) {
    const shape = openings[1][i];
    soffit(shape, false);
    voussoirs(b, m, shape, a.x, a.spring, z + 0.029, 0.15);
    balconyRail(b, m, lattice, a.x, a.w, BALCONY + 0.022, z - 0.07, 0.79);
    const inner = arch(a.x, BALCONY + 0.27, a.w * 0.83, 6.88, a.w * 0.19, i !== 2);
    if (i !== 0 && i !== 4) b.face(m.galleryVault, inner.map(([x, y]) => [a.x + (x - a.x) * 1.13, BALCONY + (y - BALCONY) * 1.18]), i === 2 ? [arch(0, BALCONY + 0.325, 1.02, BALCONY + 2.3, 0.02)] : [], z - 2.62, 0xa89784);
    if (i === 2) hallDoor(b, m, leaves, z - 2.59);
    else if (i === 0 || i === 4) door(b, m, a.x, BALCONY + 0.47, 1.28, 2.45, z - deep - 0.17);
    else door(b, m, Math.sign(a.x) * HALL.door.x, BALCONY + 0.02, 0.9, 2.36, z - 2.59);
  }
  // a thin raised frame round the head of each outer arch and a course over the middle three (other-01)
  for (const s of [-1, 1]) { for (const e of [-1, 1]) b.box(m.brick, s * 6.13 + e * 1.42, 7.55, z + 0.02, 0.09, 4.8, 0.05, 0xe9d3b8); b.box(m.brick, s * 6.13, 9.96, z + 0.02, 2.93, 0.09, 0.05, 0xe9d3b8); }
  b.box(m.brick, 0, 9.98, z + 0.02, 8.7, 0.08, 0.05, 0xe9d3b8);
  b.box(m.brick, 0, BALCONY - 0.07, z + 0.038, 16.0, 0.095, 0.18, 0xc3a78e);
  // Engaged round columns of shaped brick on the two broad piers.
  for (const x of [-4.6, 4.6]) {
    b.add(new CylinderGeometry(0.19, 0.2, 3.62, 14, 1, false, -Math.PI / 2, Math.PI).translate(x, 7.08, z), m.brick, true, 0xf0dcc0);
    b.box(m.stone, x, 8.97, z + 0.06, 0.5, 0.14, 0.26, 0xd8cab5);
    b.box(m.brick, x, 5.2, z + 0.06, 0.46, 0.22, 0.24, 0xcfb89c);
  }
  for (const x of [-7.7, 7.7]) b.box(m.brick, x, 7.88, z + 0.028, 0.44, 4.47, 0.095, 0xf2d9bd);
  for (const x of [-6.1, 0, 6.1]) chandelier(b, m, x, x === 0 ? 8.62 : 8.42, z - 1.51, x === 0 ? 1.1 : 0.48, x === 0 ? 8 : 5);
  b.box(m.stone, 2.61, 2.5, z + 0.039, 0.39, 0.24, 0.057, 0x565042);
  b.box(m.clay, 0, TOP - 0.12, z - 3.92, 16.59, 0.24, 8.15);
  // The roof runs back over the domed room; its walls close the block to the south.
  // It is open under the lantern.
  const eye = 1.09, back = z - 14.85, front = z - 7.95;
  for (const s of [-1, 1]) b.box(m.clay, s * (8.295 + eye) / 2, TOP - 0.06, (front + back) / 2, 8.295 - eye, 0.12, front - back);
  b.box(m.clay, 0, TOP - 0.06, (front + LANTERN_Z + eye) / 2, eye * 2, 0.12, front - LANTERN_Z - eye);
  b.box(m.clay, 0, TOP - 0.06, (back + LANTERN_Z - eye) / 2, eye * 2, 0.12, LANTERN_Z - eye - back);
  b.transform.makeRotationY(Math.PI).setPosition(0, 0, z - 14.85);
  // the way in to the basin room, under a brick arch and up two steps
  const exit = arch(0, 0.0, BASIN.gap * 2, 2.62, 0.5);
  b.face(m.brick, rectangle(0, 0, 16.6, TOP), [exit], 0, 0xe0cdb4); voussoirs(b, m, exit, 0, 2.62, 0.03, 0.19);
  b.box(m.brick, 0, BASIN.y / 2, -0.28, BASIN.gap * 2, BASIN.y, 0.56, 0xcdc2b2); b.box(m.brick, 0, BASIN.y / 4, 0.2, 2.1, BASIN.y / 2, 0.4, 0xcdc2b2);
  cornice(b, m, 16.6, TOP, 0);
  for (const s of [-1, 1]) {
    b.transform.makeRotationY(s * Math.PI / 2).setPosition(s * 8.3, 0, 0);
    b.face(m.brick, rectangle(s * 8.6 - s * z, 0, 12.4, TOP), [], 0, 0xdcc8ae);
  }
  b.transform.identity();
  cornice(b, m, 16.0, TOP, z);
}

function lantern(b, m) {
  const z = LANTERN_Z;
  b.add(new CylinderGeometry(1.48, 1.55, 0.25, 8, 1, true, Math.PI / 8).translate(0, TOP + 0.10, z), m.stone);
  b.add(new CylinderGeometry(1.41, 1.41, 1.18, 8, 1, true, Math.PI / 8).translate(0, TOP + 0.79, z), m.brick);
  const roof = [[1.49, 0], [1.46, 0.15], [1.31, 0.28], [1.11, 0.43], [0.84, 0.53], [0.45, 0.61], [0.025, 0.64]];
  b.add(new CylinderGeometry(1.49, 1.54, 0.11, 8, 1, true, Math.PI / 8).translate(0, TOP + 1.32, z), m.stone);
  b.add(new LatheGeometry(roof.map(([x, y]) => new Vector2(x, y)), 32).translate(0, TOP + 1.36, z), m.clay, true, 0xe7d7c2);
  b.add(new CylinderGeometry(0.017, 0.023, 0.45, 8).translate(0, TOP + 2.2, z), m.rail);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    b.transform.makeRotationY(a);
    b.transform.setPosition(Math.sin(a) * 1.31, TOP + 0.37, z + Math.cos(a) * 1.31);
    sash(b, m, 0, 0, 0.49, 0.73, 0.014);
    b.box(m.stone, 0, -0.045, 0.025, 0.62, 0.10, 0.16);
  }
  b.transform.identity();
}

export function mansion(m) {
  const group = houseGroup(new Group());
  group.name = 'Garden elevation of the mansion';
  const b = new Masonry(group, K);
  const lattice = latticeMaterial(m);
  const doors = [];
  centralFront(b, m, lattice, { group(s) {
    const leaf = new Group();
    leaf.position.set(s * 0.49, BALCONY, FRONT - 2.61); leaf.scale.y = 1.14;
    leaf.name = 'Mirror Hall door leaf';
    group.add(leaf); doors.push([leaf, s]);
    return leaf;
  } });
  for (const side of [-1, 1]) {
    // The front turns back on a rounded brick corner into a narrow bay; from its far edge the wing comes forward again
    // at about 40 degrees, to the end block (plan; other-01, img-09).
    b.transform = new Matrix4().makeRotationY(side * TURN.a).setPosition(side * TURN.at[0], 0, TURN.at[1]);
    returnBay(b, m, lattice, TURN.w);
    b.transform.makeRotationY(-side * WING.a).setPosition(side * WING.at[0], 0, WING.at[1]);
    wing(b, m, side, WING.w);
    if (side < 0) { b.box(m.rail, -3.6, WING.h + 0.32, 0.05, 0.3, 0.2, 0.2, 0x8e9496); b.box(m.eaveLight, -3.6, WING.h + 0.32, 0.16, 0.24, 0.14, 0.03); }
    b.transform.identity();
    endBlock(b, m, side);
    const { cx, r, a } = TURN, from = side > 0 ? 0 : -a;
    for (const [R, y, h, mat, tint] of [[r, TOP / 2, TOP, m.brick, 0xf2dfc6], [r + 0.23, TOP - 0.055, 0.083, m.stone, 0xd6caba], [r + 0.15, TOP - 0.137, 0.088, m.clay, 0x9f8c7b], [r + 0.16, TOP - 0.223, 0.087, m.brick, 0xdac1a1], [r + 0.13, BALCONY - 0.07, 0.095, m.brick, 0xc3a78e]]) {
      b.add(new CylinderGeometry(R, R, h, 14, 1, mat === m.brick && R === r, from, a).translate(side * cx, y, FRONT - r), mat, true, tint);
    }
    // the mass between the middle block and the wing
    const c = Math.cos(WING.a), q = Math.sin(WING.a), [ex, ez] = TURN.end, out = [[8.2, FRONT - 3.6], [ex - 0.7, ez - 1.25], [ex + 0.05, ez - 0.12], [ex + q * WING.deep, ez - c * WING.deep], [8.2, FRONT - 14.85]];
    const shape = new Shape(out.map(([x, z]) => ({ x: side * x, y: -z })));
    b.add(new ExtrudeGeometry(shape, { depth: TOP - 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2), m.mud, true, 0xf0dcc4);
  }
  b.transform.identity();
  for (const [x, base, z] of [[-6.87, TOP, FRONT - 1.3], [4.39, TOP, FRONT - 2.2], [-16.6, 10.02, FRONT + 0.2]]) {
    b.box(m.brick, x, base + 0.12, z, 0.28, 0.26, 0.24, 0xbbab9a);
    b.box(m.stone, x, base + 0.245, z, 0.34, 0.07, 0.31, 0xa49a8a);
  }
  lantern(b, m);
  b.finish();
  // The hall door opens as a visitor comes near it, from either side.
  let swing = 0;
  const at = new Vector3();
  group.userData.update = (t, dt, world) => {
    const eye = inHouse(world, at);
    const near = Math.abs(eye.x) < 2.6 && Math.abs(eye.z - FRONT + 2.6) < 3.4 && Math.abs(eye.y - BALCONY - 1.6) < 2;
    const want = near ? 1 : 0;
    if (Math.abs(want - swing) < 0.002) return;
    swing += (want - swing) * (1 - Math.exp(-dt * 4));
    for (const [leaf, s] of doors) leaf.rotation.y = s * swing * 1.5;
  };
  return group;
}
