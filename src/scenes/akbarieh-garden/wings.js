// Either side of the mansion's front: the bay that turns back, the wing that comes forward again and the square block at
// its end (plan; itto-04, other-01, itto-13). All in house units.
import { CylinderGeometry, Matrix4, Group } from 'three';
import { arch, rectangle, tubeBetween, Masonry } from './geometry.js';
import { BLOCK, WING, K } from './plan.js';
import { recess, voussoirs, balconyRail, sash, door, cornice } from './facade-kit.js';
import { kit } from './kit.js';
const TOP = 10.65;
const BALCONY = 5.04;

export const meta = {
  id: 'akbarieh-garden/wing', name: { fa: 'بال آجری عمارت', en: 'Brick wing of the mansion' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 8.7, d: 0.6, h: 7.8 },
  sources: ['places/akbarieh-garden/NOTES.md#the-mansions-true-size-and-plan', 'refs/itto-04.jpg', 'refs/other-01.jpg'], budget: { tris: 14000 },
};

export function returnBay(b, m, lattice, width) {
  const upper = arch(0, BALCONY, width - 0.59, 8.65, 0.71);
  const lower = arch(0, 0.055, width - 0.71, 3.58, 0.64);
  b.face(m.brick, rectangle(0, 0, width, TOP), [upper, lower], 0);
  recess(b, upper, m.galleryVault, 0, 1.12, m.galleryVault, 0xb7a99a);
  recess(b, lower, m.brick, 0, 1.3, m.warmVault, 0x8d8177);
  door(b, m, 0, BALCONY + 0.16, 1.19, 2.63, -1.085);
  b.face(m.dark, arch(0, 0.07, 1.35, 2.54, 0.42), [], -1.28);
  balconyRail(b, m, lattice, 0, width - 0.56, BALCONY + 0.018, -0.045, 0.78);
  cornice(b, m, width, TOP, 0);
}

export function wing(b, m, side, width) {
  const here = x => x * side;
  const height = 10.02;
  // Two tall pointed niches above and two squarer round-headed recesses below,
  // on the outer half of each wing (gardesh-00, itto-13).
  const doors = [here(0.7), here(3.95)];
  const tall = doors.flatMap(x => [
    arch(x, 0.12, 1.86, 3.12, 0.2, false),
    arch(x, 5.17, 1.89, 7.5, 1.45, true),
  ]);
  const small = [-4.6, -2.04].map(x => here(x)).flatMap(x => [rectangle(x, 1.43, 0.9, 1.2), rectangle(x, 6.12, 0.9, 1.3)]);
  const woodDoor = rectangle(here(-3.32), 4.94, 0.94, 2.52);
  b.face(m.bond, rectangle(0, 0, width, height), [...tall, ...small, woodDoor], 0);
  for (const [i, hole] of tall.entries()) {
    const x = doors[Math.floor(i / 2)], y = i % 2 === 0 ? 0.12 : 5.17;
    const vault = i % 2 === 0 ? m.wingVault : m.coolVault;
    recess(b, hole, vault, 0, 0.77, vault, 0xe5dfd2);
    voussoirs(b, m, hole, x, i % 2 === 0 ? 3.12 : 7.5, 0.027, 0.11);
    // Below: a door. Above: a small casement low in the tall white niche, with
    // bare plaster rising above it to the point (img-04, itto-04).
    if (i === 0) {   // the inner niche: a plain panelled door, a pale light over it (other-00, itto-04)
      b.box(m.wood, x, y + 1.12, -0.72, 1.06, 2.2, 0.08);
      for (const e of [-1, 1]) for (const [h, t] of [[0.55, 0.8], [1.55, 1.0]]) b.box(m.wood, x + e * 0.25, y + h, -0.67, 0.38, t, 0.03, 0xb6a48f);
    } else if (i === 2) {   // the outer one: a bare white wall, its door in the side cheek (persiantrips-04)
      b.box(m.wood, x - side * 0.915, y + 1.08, -0.42, 0.05, 2.1, 0.6);
    }
    else {
      b.box(m.stone, x, y + 0.31, -0.70, 1.0, 0.07, 0.16, 0xd8cdbd);
      sash(b, m, x, y + 0.34, 0.86, 1.62, -0.735, false, true, false);
    }
  }
  for (const hole of small) {
    recess(b, hole, m.brick, 0, 0.27, m.dark);
    sash(b, m, (hole[0][0] + hole[1][0]) / 2, hole[0][1] + 0.035, 0.83, 1.12, -0.233, false, false, hole[0][1] < 2);
  }
  recess(b, woodDoor, m.brick, 0, 0.28, m.dark);
  door(b, m, here(-3.32), 4.97, 0.87, 2.44, -0.257);
  horned(b, m, here(-3.32), 7.95, 1.62, 1.2);
  const pilasters = [here(-5.37), here(-0.6), here(2.32), here(5.3)];
  for (const p of pilasters) {
    b.box(m.brick, p, 5, 0.03, 0.3, 9.93, 0.09, 0xeadac8);
    b.box(m.brick, p, 0.22, 0.05, 0.38, 0.43, 0.14, 0xb09c8b);
  }
  // Raised stretcher frames round the patterned panels catch the low sun.
  const strip = (x0, x1, y0, y1) => {
    const t = 0.11, d = 0.045;
    b.box(m.brick, (x0 + x1) / 2, y0, d / 2, Math.abs(x1 - x0), t, d, 0xf2e2cc);
    b.box(m.brick, (x0 + x1) / 2, y1, d / 2, Math.abs(x1 - x0), t, d, 0xf2e2cc);
    for (const x of [x0, x1]) b.box(m.brick, x, (y0 + y1) / 2, d / 2, t, y1 - y0, d, 0xf2e2cc);
  };
  for (const [y0, y1] of [[0.75, 4.35], [5.45, 9.45]]) strip(here(-5.2), here(-1.44), y0, y1);
  for (const y of [4.7, 5.12, 9.56]) b.box(m.brick, 0, y, 0.02, width, 0.07, 0.05, 0xe7d3ba);
  b.box(m.brick, 0, 4.88, 0.022, width, 0.105, 0.15, 0xccb69f);
  // the mass behind the front, under its flat roof
  b.box(m.mud, 0, height / 2 - 0.1, -(WING.deep + 0.9) / 2, width, height - 0.2, WING.deep - 0.9, 0xf0dcc4);
  b.box(m.clay, 0, height - 0.14, -WING.deep / 2, width, 0.27, WING.deep);
  cornice(b, m, width, height, 0);
}

// The triangle over the wing doors and on the end blocks: brick mouldings one inside the other, with a scroll curling up
// from each foot (other-01, itto-04).
export function horned(b, m, x, y, w, h, scrolls = true) {
  const tri = (k, z, mat, tint) => { const q = h * (1 - k) * 0.36; b.face(mat, [[x - w / 2 * k, y + q], [x + w / 2 * k, y + q], [x, y + q + h * k]], [], z, tint); };
  tri(1, 0.09, m.brick, 0xf0e0cd); tri(0.84, 0.098, m.clay, 0x4a3a30); tri(0.62, 0.106, m.brick, 0xf6e8d6); tri(0.4, 0.114, m.clay, 0x3a2d26);
  const edge = [[x - w / 2, y], [x + w / 2, y], [x, y + h]];
  edge.forEach((p, i) => b.add(tubeBetween(new CylinderGeometry(0.05, 0.05, 1, 6), [...p, 0.06], [...edge[(i + 1) % 3], 0.06]), m.brick, true, 0xe2ccb2));
  if (scrolls) for (const s of [-1, 1]) {
    const at = (k) => { const a = (225 + 235 * k) * Math.PI / 180, r = 0.34 - 0.2 * k; return [x + s * (w / 2 + 0.3 + Math.cos(a) * r), y + 0.2 + Math.sin(a) * r, 0.05]; };
    for (let i = 0; i < 14; i++) b.add(tubeBetween(new CylinderGeometry(0.042, 0.042, 1, 6), at(i / 14), at((i + 1) / 14)), m.brick, true, 0xe2ccb2);
  }
}

// The end block closes the court on each side, square to the garden (plan; itto-04): on its garden face a tall sunk
// panel with a pointed head, the triangle and a small window, and a second window below; on the face to the court two
// narrow sunk panels over a white door; a pale plastered foot.
export function endBlock(b, m, side) {
  const { x0, x1, z0, z1, h } = BLOCK, w = x1 - x0, d = z1 - WING.end[1] + 0.3, sunk = 0.14;
  b.box(m.brick, side * (x0 + x1) / 2, h / 2, (z0 + z1) / 2 - sunk / 2, w - 2 * sunk, h, z1 - z0 - sunk, 0xe6d2b8);
  const front = (width, panels, fill) => {
    b.face(m.brick, rectangle(0, 0, width, h), panels, 0);
    for (const p of panels) { recess(b, p, m.brick, 0, sunk - 0.01, null, 0xd8c3a8); b.face(m.bond, p, [], -sunk + 0.012); }
    fill(-sunk + 0.02);
    b.box(m.stone, 0, 0.45, 0.015, width + 0.03, 0.9, 0.05, 0xb9ab98); b.box(m.brick, 0, 4.98, 0.02, width, 0.1, 0.1, 0xe3cfb4);
    cornice(b, m, width, h, 0);
  };
  const pane = (x, y, z, pw = 0.86, ph = 1.15, lit = false) => { b.face(m.dark, rectangle(x, y - 0.04, pw + 0.08, ph + 0.08), [], z); sash(b, m, x, y, pw, ph, z + 0.005, false, false, lit); b.box(m.stone, x, y - 0.06, z + 0.06, pw + 0.16, 0.06, 0.14, 0xc9b9a4); };
  b.transform.makeTranslation(side * (x0 + x1) / 2, 0, z1);
  front(w, [arch(0, 5.5, 2.35, 8.5, 0.85, true), rectangle(0, 1.35, 2.35, 3.1)], (z) => {
    pane(0, 6.75, z, 0.9, 1.25, true); pane(0, 2.0, z, 0.8, 1.05);
    b.transform.multiply(new Matrix4().makeTranslation(0, 0, z - 0.06)); horned(b, m, 0, 8.28, 0.95, 0.7, false); b.transform.multiply(new Matrix4().makeTranslation(0, 0, 0.06 - z));
    b.box(m.brick, 0, 5.42, 0.04, 2.6, 0.12, 0.16, 0xd6bfa2);
  });
  // toward the court: local x runs along the depth, `g` points to the garden
  b.transform.makeRotationY(-side * Math.PI / 2).setPosition(side * x0, 0, z1 - d / 2);
  const g = side;
  front(d, [rectangle(g * 0.75, 5.5, 1.05, 3.9), rectangle(-g * 0.75, 5.5, 1.05, 3.9)], (z) => {
    pane(-g * 0.75, 6.75, z, 0.78, 1.25);
    b.face(m.plaster, rectangle(-g * 0.72, 0.1, 1.12, 2.95), [], 0.045, 0xe9e2d5); door(b, m, -g * 0.72, 0.12, 0.92, 2.6, 0.05);
  });
  b.transform.identity();
  for (const s of [1]) { b.transform.makeRotationY(side * Math.PI / 2).setPosition(side * x1, 0, (z0 + z1) / 2); b.face(m.brick, rectangle(0, 0, z1 - z0, h), [], 0, 0xe0cbb0); cornice(b, m, z1 - z0, h, 0); void s; }
  b.transform.identity();
  b.box(m.clay, side * (x0 + x1) / 2, h - 0.12, (z0 + z1) / 2, w, 0.2, z1 - z0, 0xe0c9ac);
}

export function build(ctx) {
  const g = new Group(), b = new Masonry(g, K);
  wing(b, kit(ctx).m, 1, WING.w); b.finish(true); g.scale.setScalar(K);
  const h = new Group(); h.add(g); return h;
}
