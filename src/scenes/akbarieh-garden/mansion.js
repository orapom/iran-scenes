import {
  CanvasTexture, CylinderGeometry, DoubleSide, Group, LatheGeometry, Matrix4, RepeatWrapping,
  Vector2, Vector3, MeshStandardMaterial,
} from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { FRONT, HALL, LANTERN_Z, PLATFORM, STAIR } from './plan.js';

export { FRONT };
const TOP = 10.65;
const BALCONY = 5.04;

export function recess(b, outline, mat, z, depth, backMat, tint = 0xffffff, holes = [], backTint = tint) {
  for (let j = 0; j < outline.length; j++) {
    const [a, y] = outline[j], [c, h] = outline[(j + 1) % outline.length];
    const shade = j === 0 ? 0xa89b8f : tint;
    b.quad(mat, [a, y, z], [c, h, z], [c, h, z - depth], [a, y, z - depth], shade);
  }
  if (backMat) b.face(backMat, outline, holes, z - depth, backTint);
}

function voussoirs(b, mat, outline, x, spring, z, depth = 0.17) {
  for (let j = 2; j < outline.length - 1; j++) {
    const p = outline[j], q = outline[j + 1];
    const offset = ([a, y], t) => {
      const l = Math.hypot(a - x, (y - spring) * 1.3);
      return [a + (a - x) / l * t, y + (y - spring) / l * t * 1.5];
    };
    b.face(mat.stone, [p, q, offset(q, depth), offset(p, depth)], [], z, 0xf4ede3);
    const inset = (a, c) => [a[0] * 0.943 + c[0] * 0.057, a[1] * 0.943 + c[1] * 0.057];
    const a = inset(p, q), c = inset(q, p);
    b.face(mat.brick, [a, c, offset(c, depth), offset(a, depth)], [], z + 0.003, j % 3 === 0 ? 0xe4d4c1 : 0xf7eddf);
  }
}

function latticeMaterial(m) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const d = c.getContext('2d');
  d.fillStyle = '#000000';
  d.fillRect(0, 0, 96, 96);
  d.strokeStyle = '#ffffff';
  d.lineWidth = 6;
  d.lineCap = 'round';
  // paired iron scrolls back to back, held by thin rods (lastsecond-18)
  for (const x of [0, 48]) for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    d.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = k / 40 * Math.PI * 2.6, q = 2 + 10.5 * (k / 40);
      const X = x + 24 + sx * (12 + Math.cos(a) * q), Y = 48 + sy * (24 + Math.sin(a) * q);
      if (k) d.lineTo(X, Y); else d.moveTo(X, Y);
    }
    d.stroke();
  }
  d.fillStyle = '#ffffff';
  for (const x of [0, 48, 91]) d.fillRect(x, 0, 5, 96);
  for (const y of [0, 46, 91]) d.fillRect(0, y, 96, 5);
  const mask = new CanvasTexture(c);
  mask.wrapS = mask.wrapT = RepeatWrapping;
  mask.repeat.set(2.6, 2.6);
  return new MeshStandardMaterial({
    name: 'Perforated balcony ironwork', color: 0x5b6d76, metalness: 0.1,
    roughness: 0.63, alphaMap: mask, alphaTest: 0.36, side: DoubleSide,
  });
}

function balconyRail(b, m, lattice, center, width, y, z, height) {
  b.face(lattice, rectangle(center, y, width, height), [], z);
  for (const level of [y, y + height]) b.box(m.rail, center, level, z, width + 0.06, 0.045, 0.055);
  const count = Math.ceil(width / 0.95);
  for (let j = 0; j <= count; j++) {
    b.box(m.rail, center + (j / count - 0.5) * width, y + height / 2, z, 0.045, height + 0.025, 0.055);
  }
}

export function sash(b, m, x, y, w, h, z, colored = false, curved = true, lit = false) {
  const frame = 0.073 + 0.013 * w;
  const head = curved ? w * 0.27 : 0;
  const spring = y + h - head;
  const opening = curved ? arch(x, y, w, spring, head) : rectangle(x, y, w, h);
  b.face(m.dark, opening, [], z);
  const cols = w > 1.8 ? 6 : 3;
  const rows = w > 1.8 ? 4 : 3;
  const glassW = (w - 2 * frame) / cols;
  const glassH = (h - head - 2 * frame - 0.12) / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const tint = [0, 1, 0, 3, 0, 2][(i * 2 + j) % 6];
      const glazing = colored ? m.glass[colored === 'amber' ? 0 : colored === 'red' ? (j < rows - 1 ? 1 : 0) : tint] : lit ? m.warmGlass : m.plainGlass;
      b.face(glazing, rectangle(x - w / 2 + frame + glassW * (i + 0.5),
        y + frame + j * glassH, glassW - frame * 0.56, glassH - frame * 0.55), [],
      z + 0.013, colored ? 0xcdbea7 : 0x817467);
    }
    b.box(m.wood, x - w / 2 + frame + glassW * i, (y + spring) / 2, z + 0.038, frame * 0.6, spring - y, 0.08);
  }
  b.box(m.wood, x, spring, z + 0.045, w, frame, 0.09);
  b.box(m.wood, x, y + frame * 0.25, z + 0.045, w, frame, 0.09);
  for (const s of [-1, 1]) b.box(m.wood, x + s * (w - frame) / 2, y + (h - head) / 2, z + 0.045, frame, h - head, 0.1);
  if (!curved) return;
  // The head keeps the upright mullions running into the curve, with a cross bar
  // half way up, instead of a radiating fan.
  const half = w / 2 - frame * 0.5;
  const rise = head * 0.94;
  const curve = u => spring + rise * Math.sqrt(Math.max(0, 1 - (u / half) ** 2));
  for (let i = 0; i < cols; i++) {
    const a = -half + (2 * half) * i / cols, c = -half + (2 * half) * (i + 1) / cols;
    const pts = [[x + a, spring + 0.01], [x + c, spring + 0.01]];
    for (let k = 0; k <= 6; k++) {
      const u = c + (a - c) * k / 6;
      pts.push([x + u, curve(u) - 0.01]);
    }
    const tint = [2, 0, 1, 0, 3, 2][i % 6];
    b.face(colored ? m.glass[colored === 'amber' || colored === 'red' ? 0 : tint] : lit ? m.warmGlass : m.plainGlass, pts, [], z + 0.019, colored ? 0xcdbea7 : 0x817467);
    if (i > 0) {
      const top = curve(a);
      b.box(m.wood, x + a, (spring + top) / 2, z + 0.045, frame * 0.55, top - spring, 0.07);
    }
  }
  const bar = spring + rise * 0.5;
  const reach = half * Math.sqrt(1 - 0.25);
  b.box(m.wood, x, bar, z + 0.047, reach * 2, frame * 0.5, 0.06);
  const ring = arch(x, spring, w - frame, spring, rise, false, 16).slice(2);
  for (let j = 0; j < ring.length - 1; j++) {
    b.add(tubeBetween(new CylinderGeometry(0.03, 0.03, 1, 5), [...ring[j], z + 0.05], [...ring[j + 1], z + 0.05]), m.wood);
  }
}

export function door(b, m, x, y, w, h, z, colored = false, lit = false) {
  sash(b, m, x, y + h * 0.32, w, h * 0.68, z, colored, true, lit);
  b.box(m.wood, x, y + h * 0.16, z + 0.02, w, h * 0.32, 0.1);
  for (const sign of [-1, 1]) {
    b.box(m.wood, x + sign * w * 0.23, y + h * 0.15, z + 0.082, w * 0.39, h * 0.22, 0.022, 0xb6a48f);
  }
}

function steps(b, m, z, width, count, rise, run) {
  for (let n = 0; n < count; n++) {
    b.box(m.stone, 0, rise * (n + 1) / 2, z - n * run, width - n * 0.035, rise * (n + 1), run + 0.06);
  }
}

function chandelier(b, m, x, y, z, width, bulbs) {
  b.add(new CylinderGeometry(0.018, 0.018, 0.83, 5).translate(x, y + 0.42, z), m.rail);
  b.add(new CylinderGeometry(width * 0.29, width * 0.17, 0.10, 10).translate(x, y, z), m.rail);
  for (let j = 0; j < bulbs; j++) {
    const a = Math.PI * 2 * j / bulbs;
    const end = [x + width * Math.cos(a) / 2, y + 0.06, z + width * Math.sin(a) / 2];
    b.add(tubeBetween(new CylinderGeometry(0.022, 0.022, 1, 5), [x, y - 0.07, z], end), m.rail);
    b.add(new LatheGeometry([new Vector2(0.024, 0), new Vector2(0.055, 0.063), new Vector2(0.043, 0.135)], 8)
      .translate(end[0], end[1], end[2]), m.fixture);
  }
}

export function cornice(b, m, width, y, z) {
  b.box(m.stone, 0, y - 0.055, z + 0.066, width + 0.17, 0.083, 0.33, 0xd6caba);
  b.box(m.clay, 0, y - 0.137, z + 0.036, width + 0.11, 0.088, 0.22, 0x9f8c7b);
  b.box(m.brick, 0, y - 0.223, z + 0.041, width + 0.09, 0.087, 0.24, 0xdac1a1);
  const n = Math.floor(width / 0.18);
  for (let i = 0; i < n; i++) {
    b.box(m.brick, (i + 0.5) * width / n - width / 2, y - 0.288, z + 0.059, 0.109, 0.066, 0.16, 0xb9a68f);
  }
}

// The glazed middle door of the Mirror Hall: coloured lights over and beside a way
// through, whose leaves (their own mesh) swing open as a visitor comes near.
function hallDoor(b, m, leaves, z) {
  sash(b, m, 0, BALCONY + 2.02, 2.72, 0.94, z, 'amber');
  for (const s of [-1, 1]) {
    sash(b, m, s * 0.94, BALCONY + 0.62, 0.82, 1.38, z, 'amber', false);
    b.box(m.wood, s * 0.94, BALCONY + 0.31, z + 0.02, 0.82, 0.62, 0.1);
    b.box(m.wood, s * 0.94, BALCONY + 0.31, z + 0.075, 0.6, 0.4, 0.02, 0xb6a48f);
    b.box(m.wood, s * 0.52, BALCONY + 1.01, z + 0.03, 0.06, 2.02, 0.12);
    const leaf = new Masonry(leaves.group(s));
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
  b.face(m.brick, rectangle(0, 0, 16.6, TOP), [...openings[0], openings[1][0], merged, openings[1][4]], z);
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
  const way = arch(0, BALCONY + 0.002, 1.02, BALCONY + 2.02, 0.02);
  b.face(m.galleryVault, rectangle(0, BALCONY, 15.3, ceiling - BALCONY), [way], z - deep, 0xe2ddd1);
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
    b.face(m.galleryVault, inner.map(([x, y]) => [a.x + (x - a.x) * 1.13, BALCONY + (y - BALCONY) * 1.18]), i === 2 ? [arch(0, BALCONY + 0.325, 1.02, BALCONY + 2.02, 0.02)] : [], z - 2.62, 0xa89784);
    if (i === 2) hallDoor(b, m, leaves, z - 2.59);
    else if (i === 0 || i === 4) door(b, m, a.x, BALCONY + 0.22, 1.28, 2.8, z - 2.59);
    else door(b, m, Math.sign(a.x) * HALL.door.x, BALCONY + 0.02, 0.9, 2.36, z - 2.59);
  }
  b.box(m.brick, 0, BALCONY - 0.07, z + 0.038, 16.6, 0.095, 0.18, 0xc3a78e);
  // Engaged round columns of shaped brick on the two broad piers.
  for (const x of [-4.6, 4.6]) {
    b.add(new CylinderGeometry(0.19, 0.2, 3.62, 14, 1, false, -Math.PI / 2, Math.PI).translate(x, 7.08, z), m.brick, true, 0xf0dcc0);
    b.box(m.stone, x, 8.97, z + 0.06, 0.5, 0.14, 0.26, 0xd8cab5);
    b.box(m.brick, x, 5.2, z + 0.06, 0.46, 0.22, 0.24, 0xcfb89c);
  }
  for (const x of [-7.88, 7.88]) b.box(m.brick, x, 7.88, z + 0.028, 0.44, 4.47, 0.095, 0xf2d9bd);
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
  b.face(m.brick, rectangle(0, 0, 16.6, TOP), [], 0, 0xe0cdb4);
  cornice(b, m, 16.6, TOP, 0);
  for (const s of [-1, 1]) {
    b.transform.makeRotationY(s * Math.PI / 2).setPosition(s * 8.3, 0, 0);
    b.face(m.brick, rectangle(s * 7.4 - s * z, 0, 14.9, TOP), [], 0, 0xdcc8ae);
  }
  b.transform.identity();
  cornice(b, m, 16.6, TOP, z);
}

function returnBay(b, m, lattice, width) {
  const upper = arch(0, BALCONY, width - 0.59, 8.65, 0.71);
  const lower = arch(0, 0.055, width - 0.71, 3.58, 0.64);
  b.face(m.brick, rectangle(0, 0, width, TOP - 0.65), [upper, lower], 0);
  recess(b, upper, m.galleryVault, 0, 1.91, m.galleryVault, 0xb7a99a);
  recess(b, lower, m.brick, 0, 2.25, m.warmVault, 0x8d8177);
  door(b, m, 0, BALCONY + 0.16, 1.19, 2.63, -1.875);
  b.face(m.dark, arch(0, 0.07, 1.35, 2.54, 0.42), [], -2.23);
  balconyRail(b, m, lattice, 0, width - 0.56, BALCONY + 0.018, -0.045, 0.78);
  cornice(b, m, width, TOP - 0.65, 0);
}

function wing(b, m, side, width) {
  const here = x => x * side;
  const height = 10.02;
  // Two tall pointed niches above and two squarer round-headed recesses below,
  // on the outer half of each wing (gardesh-00, itto-13).
  const doors = [here(0.7), here(3.95)];
  const tall = doors.flatMap(x => [
    arch(x, 0.12, 1.86, 3.12, 0.2, false),
    arch(x, 5.17, 1.89, 7.5, 1.45, true),
  ]);
  const small = [-4.73, -1.95].map(x => here(x)).flatMap(x => [rectangle(x, 1.43, 0.84, 1.08), rectangle(x, 6.06, 0.78, 1.15)]);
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
    sash(b, m, (hole[0][0] + hole[1][0]) / 2, hole[0][1] + 0.035, 0.77, 0.99, -0.233, false, false, hole[0][1] < 2);
  }
  recess(b, woodDoor, m.brick, 0, 0.28, m.dark);
  door(b, m, here(-3.32), 4.97, 0.87, 2.44, -0.257);
  const x = here(-3.32), y = 7.84;
  b.face(m.brick, [[x - 0.84, y], [x + 0.84, y], [x, y + 1.24]], [], 0.09, 0xede0d1);
  b.face(m.dark, [[x - 0.66, y + 0.14], [x + 0.66, y + 0.14], [x, y + 1.05]], [], 0.105);
  b.face(m.brick, [[x - 0.43, y + 0.23], [x + 0.43, y + 0.23], [x, y + 0.89]], [], 0.12);
  b.face(m.dark, [[x - 0.26, y + 0.31], [x + 0.26, y + 0.31], [x, y + 0.69]], [], 0.135);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.86 + i * 0.116);
      const d = Math.PI * 0.12 + a;
      const point = (t, r) => [x + sign * (1.05 + Math.cos(t) * r), y + 0.32 + Math.sin(t) * r, 0.096];
      b.quad(m.stone, point(a, 0.266), point(d, 0.266), point(d, 0.302), point(a, 0.302), 0xc5aa8a);
    }
  }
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
  for (const x of [-4.73, -1.95]) {
    for (const [y0, y1] of [[0.75, 4.35], [5.45, 9.3]]) strip(here(x - 0.78), here(x + 0.78), y0, y1);
  }
  for (const y of [0.42, 4.7, 5.12, 9.56]) b.box(m.brick, 0, y, 0.02, width, 0.07, 0.05, 0xe7d3ba);
  b.box(m.brick, 0, 4.88, 0.022, width, 0.105, 0.15, 0xccb69f);
  b.box(m.clay, 0, height - 0.14, -3.34, width, 0.27, 6.9);
  cornice(b, m, width, height, 0);
}

// The end bay stands forward of the wing like a short tower: a tall recessed
// panel of patterned brick with a small window high up and a door below.
function endBay(b, m, side) {
  const w = 3.5, h = 10.55, front = 0.85;
  b.box(m.brick, 0, h / 2, (front - 0.15 - 3.2) / 2, w, h, 3.2 + front - 0.15, 0xd7c0a3);
  b.face(m.bond, rectangle(0, 0.5, w - 0.8, h - 1.25), [], front - 0.148);
  for (const s of [-1, 1]) b.box(m.brick, s * (w / 2 - 0.2), h / 2, front - 0.075, 0.4, h, 0.15, 0xe6d2b8);
  b.box(m.brick, 0, 0.25, front - 0.075, w - 0.8, 0.5, 0.15, 0x9f8a76);
  b.box(m.brick, 0, h - 0.375, front - 0.075, w - 0.8, 0.75, 0.15, 0xe6d2b8);
  const win = rectangle(0, 7.7, 0.82, 1.05);
  b.face(m.dark, win, [], front - 0.146);
  sash(b, m, 0, 7.72, 0.76, 1.0, front - 0.14, false, false, true);
  const gate = arch(0, 0.5, 1.15, 2.6, 0.32);
  b.face(m.dark, gate, [], front - 0.146);
  door(b, m, 0, 0.52, 1.05, 2.35, front - 0.14);
  for (let i = 0; i < 5; i++) b.box(m.brick, 0, 4.3 + i * 0.5, front - 0.12, 1.6 - i * 0.22, 0.07, 0.06, 0xf0dfc8);
  cornice(b, m, w, h, front);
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
  const group = new Group();
  group.name = 'Garden elevation of the mansion';
  const b = new Masonry(group);
  const lattice = latticeMaterial(m);
  const doors = [];
  centralFront(b, m, lattice, { group(s) {
    const leaf = new Group();
    leaf.position.set(s * 0.49, BALCONY, FRONT - 2.61);
    leaf.name = 'Mirror Hall door leaf';
    group.add(leaf); doors.push([leaf, s]);
    return leaf;
  } });
  for (const side of [-1, 1]) {
    const a = side * -0.67;
    b.transform = new Matrix4().makeRotationY(a).setPosition(side * 9.43, 0, FRONT + 0.9);
    returnBay(b, m, lattice, 2.94);
    b.transform.makeRotationY(side * -0.079).setPosition(side * 16.16, 0, FRONT + 2.27);
    wing(b, m, side, 11.14);
    const wingFrame = b.transform.clone();
    b.transform = wingFrame.clone().multiply(new Matrix4().makeTranslation(side * 7.32, 0, 0));
    endBay(b, m, side);
    b.transform = wingFrame;
  }
  b.transform.identity();
  // The centre block's front turns into the angled returns on rounded corners
  // of shaped brick, with the cornice wrapping round them (itto-13).
  for (const side of [-1, 1]) {
    const x = side * 8.0, z = FRONT - 0.42;
    b.add(new CylinderGeometry(0.5, 0.5, TOP - 0.35, 20, 1, false, side > 0 ? 0 : -Math.PI / 2, Math.PI / 2 + 0.66)
      .rotateY(side > 0 ? 0 : -0.66).translate(x, (TOP - 0.35) / 2, z), m.brick, true, 0xe2ccb0);
    b.add(new CylinderGeometry(0.66, 0.66, 0.2, 20, 1, false, side > 0 ? 0 : -Math.PI / 2, Math.PI / 2 + 0.66)
      .rotateY(side > 0 ? 0 : -0.66).translate(x, TOP - 0.1, z), m.stone, true, 0xd6caba);
    b.add(new CylinderGeometry(0.58, 0.58, 0.24, 20, 1, false, side > 0 ? 0 : -Math.PI / 2, Math.PI / 2 + 0.66)
      .rotateY(side > 0 ? 0 : -0.66).translate(x, TOP - 0.3, z), m.brick, true, 0xdac1a1);
    b.add(new CylinderGeometry(0.56, 0.56, 0.12, 20, 1, false, side > 0 ? 0 : -Math.PI / 2, Math.PI / 2 + 0.66)
      .rotateY(side > 0 ? 0 : -0.66).translate(x, BALCONY - 0.07, z), m.brick, true, 0xc3a78e);
  }
  // The core of the two wings; the centre block's own rooms stand between them.
  const coreZ = FRONT - 8.4, coreD = 8.6;
  for (const s of [-1, 1]) b.box(m.clay, s * (8.2 + 19.75) / 2, 4.52, coreZ, 19.75 - 8.2, 9.04, coreD);
  for (const [x, z, high] of [[-28.8, FRONT + 3.3, 5.84]]) {
    b.transform.makeTranslation(x, 0, z);
    const openings = [-2.55, 0, 2.55].map(x => arch(x, 0.10, 1.54, 2.28, 0.54, true));
    b.face(m.clay, rectangle(0, 0, 8.3, high), openings, 0);
    for (const [i, opening] of openings.entries()) {
      const x = (i - 1) * 2.55;
      recess(b, opening, m.plaster, 0, 0.48, m.plaster, 0xb39c83);
      door(b, m, x, 0.12, 1.1, 2.35, -0.425);
      b.box(m.brick, x - 1.03, 2.09, 0.027, 0.18, 4.18, 0.14, 0xe0cab0);
    }
    b.box(m.clay, 0, high - 0.19, -2.53, 8.3, 0.38, 5.2);
    cornice(b, m, 8.3, high, 0);
  }
  b.transform.identity();
  for (const [x, base, z] of [[-6.87, TOP, FRONT - 1.3], [4.39, TOP, FRONT - 2.2], [-17.25, 10.02, FRONT + 0.48]]) {
    b.box(m.brick, x, base + 0.12, z, 0.28, 0.26, 0.24, 0xbbab9a);
    b.box(m.stone, x, base + 0.245, z, 0.34, 0.07, 0.31, 0xa49a8a);
  }
  b.box(m.rail, -20.94, 9.84, FRONT + 2.72, 0.23, 0.14, 0.185, 0x8e9496);
  b.box(m.eaveLight, -20.94, 9.823, FRONT + 2.82, 0.16, 0.084, 0.032);
  lantern(b, m);
  b.finish();
  // The hall door opens as a visitor comes near it, from either side.
  let swing = 0;
  group.userData.update = (t, dt, eye) => {
    const near = Math.abs(eye.x) < 2.6 && Math.abs(eye.z - FRONT + 2.6) < 3.4 && Math.abs(eye.y - BALCONY - 1.6) < 2;
    const want = near ? 1 : 0;
    if (Math.abs(want - swing) < 0.002) return;
    swing += (want - swing) * (1 - Math.exp(-dt * 4));
    for (const [leaf, s] of doors) leaf.rotation.y = s * swing * 1.5;
  };
  return group;
}
