import {
  CanvasTexture, CylinderGeometry, DoubleSide, Group, LatheGeometry, Matrix4, RepeatWrapping,
  Vector2, Vector3, MeshStandardMaterial,
} from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';

export const FRONT = -23;
const TOP = 10.65;
const BALCONY = 5.04;

function recess(b, outline, mat, z, depth, backMat, tint = 0xffffff) {
  for (let j = 0; j < outline.length; j++) {
    const [a, y] = outline[j], [c, h] = outline[(j + 1) % outline.length];
    const shade = j === 0 ? 0xa89b8f : tint;
    b.quad(mat, [a, y, z], [c, h, z], [c, h, z - depth], [a, y, z - depth], shade);
  }
  if (backMat) b.face(backMat, outline, [], z - depth, tint);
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
  d.lineWidth = 10;
  d.lineJoin = 'round';
  for (const [x, y] of [[48, 48], [0, 0], [96, 0], [0, 96], [96, 96]]) {
    d.beginPath();
    d.moveTo(x, y - 34);
    d.bezierCurveTo(x + 6, y - 9, x + 9, y - 6, x + 34, y);
    d.bezierCurveTo(x + 9, y + 6, x + 6, y + 9, x, y + 34);
    d.bezierCurveTo(x - 6, y + 9, x - 9, y + 6, x - 34, y);
    d.bezierCurveTo(x - 9, y - 6, x - 6, y - 9, x, y - 34);
    d.closePath();
    d.stroke();
  }
  for (const x of [0, 48, 96]) {
    d.fillRect(x - 3, 0, 6, 96);
    d.fillRect(0, x - 3, 96, 6);
  }
  const mask = new CanvasTexture(c);
  mask.wrapS = mask.wrapT = RepeatWrapping;
  mask.repeat.set(5.25, 5.25);
  return new MeshStandardMaterial({
    name: 'Perforated balcony ironwork', color: m.rail.color, metalness: 0.1,
    roughness: 0.63, alphaMap: mask, alphaTest: 0.44, side: DoubleSide,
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

function sash(b, m, x, y, w, h, z, colored = false, curved = true, lit = false) {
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
      const glazing = colored ? m.glass[tint] : lit ? m.warmGlass : m.plainGlass;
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
  const fan = arch(x, spring, w * 0.93, spring + 0.002, head * 0.9, false, 12).slice(2);
  for (let j = 0; j < fan.length - 1; j++) {
    if (j % 2 === 0) b.face(colored ? m.glass[j % 3] : m.plainGlass, [[x, spring + 0.002], fan[j], fan[j + 1]], [], z + 0.019, 0xb7a58d);
    const [u, v] = fan[j];
    if (j % 2 === 0) b.add(tubeBetween(new CylinderGeometry(0.022, 0.022, 1, 5), [x, spring, z + 0.052], [u, v, z + 0.052]), m.wood);
  }
}

function door(b, m, x, y, w, h, z, colored = false, lit = false) {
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

function cornice(b, m, width, y, z) {
  b.box(m.stone, 0, y - 0.055, z + 0.066, width + 0.17, 0.083, 0.33, 0xd6caba);
  b.box(m.clay, 0, y - 0.137, z + 0.036, width + 0.11, 0.088, 0.22, 0x9f8c7b);
  b.box(m.brick, 0, y - 0.223, z + 0.041, width + 0.09, 0.087, 0.24, 0xdac1a1);
  const n = Math.floor(width / 0.18);
  for (let i = 0; i < n; i++) {
    b.box(m.brick, (i + 0.5) * width / n - width / 2, y - 0.288, z + 0.059, 0.109, 0.066, 0.16, 0xb9a68f);
  }
}

function centralFront(b, m, lattice) {
  const z = FRONT;
  const lower = [
    { x: -6.14, y: 0.055, w: 2.16, spring: 2.33, rise: 0.62, depth: 3.2 },
    { x: 0, y: 0.05, w: 3.9, spring: 3.77, rise: 1.12, depth: 2.18 },
    { x: 6.14, y: 0.055, w: 2.16, spring: 2.33, rise: 0.62, depth: 3.2 },
    { x: -6.14, y: 3.12, w: 2.11, spring: 4.04, rise: 0.63, depth: 0.36 },
    { x: 6.14, y: 3.12, w: 2.11, spring: 4.04, rise: 0.63, depth: 0.36 },
  ];
  const upper = [
    { x: -6.13, w: 2.16, spring: 9.19, rise: 0.67 },
    { x: -3.31, w: 1.68, spring: 9.05, rise: 0.68 },
    { x: 0, w: 3.95, spring: 8.93, rise: 0.88 },
    { x: 3.31, w: 1.68, spring: 9.05, rise: 0.68 },
    { x: 6.13, w: 2.16, spring: 9.19, rise: 0.67 },
  ];
  const openings = [lower, upper].map((arr, n) => arr.map(a => arch(a.x, a.y ?? BALCONY, a.w, a.spring, a.rise)));
  b.face(m.brick, rectangle(0, 0, 16.6, TOP), openings.flat(), z);
  for (let i = 0; i < lower.length; i++) {
    const a = lower[i];
    const shape = openings[0][i];
    const hasDoor = i < 3;
    const material = i === 1 ? m.plaster : i < 3 ? m.warmVault : m.brick;
    recess(b, shape, material, z, a.depth, hasDoor ? material : m.dark, i === 1 ? 0xc9c5bb : 0x9b8b79);
    voussoirs(b, m, shape, a.x, a.spring, z + 0.030, 0.19);
    if (i === 1) {
      steps(b, m, z + 0.16, 3.1, 5, 0.15, 0.34);
      for (const x of [-0.91, 0.91]) sash(b, m, x, 1.19, 0.81, 1.52, z - a.depth + 0.036, true);
    } else if (hasDoor) {
      door(b, m, a.x, 0.08, 1.58, 2.56, z - a.depth + 0.028, false, true);
    } else {
      b.face(lattice, shape, [], z - a.depth + 0.017);
    }
  }

  for (const [i, a] of upper.entries()) {
    const shape = openings[1][i];
    recess(b, shape, m.plaster, z, 2.65, m.plaster, 0xe2ddd1);
    voussoirs(b, m, shape, a.x, a.spring, z + 0.029, 0.15);
    balconyRail(b, m, lattice, a.x, a.w, BALCONY + 0.022, z - 0.07, 0.79);
    const inner = arch(a.x, BALCONY + 0.27, a.w * 0.83, 6.88, a.w * 0.19, i !== 2);
    b.face(m.plaster, inner.map(([x, y]) => [a.x + (x - a.x) * 1.13, BALCONY + (y - BALCONY) * 1.18]), [], z - 2.62, 0xa89784);
    if (i === 2) door(b, m, a.x, BALCONY + 0.3, 2.72, 2.66, z - 2.59, true);
    else if (i === 0 || i === 4) door(b, m, a.x, BALCONY + 0.22, 1.28, 2.8, z - 2.59);
    else door(b, m, a.x, BALCONY + 0.4, 0.88, 2.09, z - 2.59);
  }
  b.box(m.brick, 0, BALCONY - 0.07, z + 0.038, 16.6, 0.095, 0.18, 0xc3a78e);
  for (const x of [-4.5, -2.17, 2.17, 4.5]) {
    b.box(m.brick, x, 7.17, z + 0.06, 0.26, 4.2, 0.14, 0xf5e1c6);
    b.box(m.stone, x, 9.12, z + 0.09, 0.39, 0.11, 0.21);
    b.box(m.brick, x, 5.13, z + 0.07, 0.36, 0.15, 0.20);
  }
  for (const x of [-7.88, 7.88]) b.box(m.brick, x, 7.88, z + 0.028, 0.44, 4.47, 0.095, 0xf2d9bd);
  for (const x of [-6.1, 0, 6.1]) chandelier(b, m, x, x === 0 ? 8.62 : 8.42, z - 1.51, x === 0 ? 1.1 : 0.48, x === 0 ? 8 : 5);
  b.box(m.stone, 2.61, 2.5, z + 0.039, 0.39, 0.24, 0.057, 0x565042);
  b.box(m.clay, 0, TOP - 0.12, z - 3.92, 16.59, 0.24, 8.15);
  cornice(b, m, 16.6, TOP, z);
}

function returnBay(b, m, lattice, width) {
  const upper = arch(0, BALCONY, width - 0.59, 8.65, 0.71);
  const lower = arch(0, 0.055, width - 0.71, 3.58, 0.64);
  b.face(m.brick, rectangle(0, 0, width, TOP - 0.65), [upper, lower], 0);
  recess(b, upper, m.plaster, 0, 1.91, m.brick, 0xb7a99a);
  recess(b, lower, m.brick, 0, 2.25, m.plaster, 0x8d8177);
  door(b, m, 0, BALCONY + 0.16, 1.19, 2.63, -1.875);
  b.face(m.dark, arch(0, 0.07, 1.35, 2.54, 0.42), [], -2.23);
  balconyRail(b, m, lattice, 0, width - 0.56, BALCONY + 0.018, -0.045, 0.78);
  cornice(b, m, width, TOP - 0.65, 0);
}

function wing(b, m, side, width) {
  const here = x => x * side;
  const height = 10.02;
  const doors = [here(0.1), here(3.05)];
  const tall = doors.flatMap(x => [
    arch(x, 0.12, 1.91, 2.57, 0.83, true),
    arch(x, 5.17, 1.89, 8.09, 0.83, true),
  ]);
  const small = [-4.73, -1.95].map(x => here(x)).flatMap(x => [rectangle(x, 1.43, 0.84, 1.08), rectangle(x, 6.06, 0.78, 1.15)]);
  const woodDoor = rectangle(here(-3.32), 4.94, 0.94, 2.52);
  b.face(m.bond, rectangle(0, 0, width, height), [...tall, ...small, woodDoor], 0);
  for (const [i, hole] of tall.entries()) {
    const x = doors[Math.floor(i / 2)], y = i % 2 === 0 ? 0.12 : 5.17;
    const vault = i === 0 ? m.wingVault : m.coolVault;
    recess(b, hole, vault, 0, 0.77, vault, 0xe5dfd2);
    voussoirs(b, m, hole, x, i % 2 === 0 ? 2.57 : 8.09, 0.027, 0.11);
    door(b, m, x, y + 0.10, 1.11, 2.21, -0.73, false, i === 0);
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
  const pilasters = [here(-5.37), here(-1.02), here(1.56), here(4.45), here(5.36)];
  for (const p of pilasters) {
    b.box(m.brick, p, 5, -0.004, 0.18, 9.93, 0.06, 0xeadac8);
    b.box(m.brick, p, 0.22, 0.029, 0.27, 0.43, 0.12, 0xb09c8b);
  }
  b.box(m.brick, 0, 4.88, 0.022, width, 0.105, 0.15, 0xccb69f);
  b.box(m.clay, 0, height - 0.14, -3.34, width, 0.27, 6.9);
  cornice(b, m, width, height, 0);
}

function lantern(b, m) {
  const z = FRONT - 4.85;
  b.add(new CylinderGeometry(1.48, 1.55, 0.25, 8, 1, false, Math.PI / 8).translate(0, TOP + 0.10, z), m.stone);
  b.add(new CylinderGeometry(1.41, 1.41, 1.18, 8, 1, false, Math.PI / 8).translate(0, TOP + 0.79, z), m.brick);
  const roof = [[1.49, 0], [1.46, 0.15], [1.31, 0.28], [1.11, 0.43], [0.84, 0.53], [0.45, 0.61], [0.025, 0.64]];
  b.add(new CylinderGeometry(1.49, 1.54, 0.11, 8, 1, false, Math.PI / 8).translate(0, TOP + 1.32, z), m.stone);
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
  m.fixture = m.solid('Chandelier glass', 0x7b694a, { emissive: 0xffb447, emissiveIntensity: 0 });
  m.eaveLight = m.solid('Cool roof floodlight glass', 0xb9bbba, { emissive: 0xc7e9ff, emissiveIntensity: 0 });
  centralFront(b, m, lattice);
  for (const side of [-1, 1]) {
    const a = side * -0.67;
    b.transform = new Matrix4().makeRotationY(a).setPosition(side * 9.43, 0, FRONT + 0.9);
    returnBay(b, m, lattice, 2.94);
    b.transform.makeRotationY(side * -0.079).setPosition(side * 16.16, 0, FRONT + 2.27);
    wing(b, m, side, 11.14);
    b.transform.makeRotationY(side * 0.43).setPosition(side * 23.45, 0, FRONT + 1.9);
    b.box(m.brick, 0, 4.92, -0.45, 4, 9.84, 0.9);
    for (const y of [1.23, 5.77]) sash(b, m, side * -0.19, y, 1.02, 1.83, 0.052, false, false);
    cornice(b, m, 4, 9.85, 0);
  }
  b.transform.identity();
  b.box(m.clay, 0, 4.52, FRONT - 8.4, 39.5, 9.04, 8.6);
  for (const [x, z, high] of [[-28.8, FRONT + 3.3, 5.84], [28.3, FRONT + 1.9, 5.44]]) {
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
  return group;
}
