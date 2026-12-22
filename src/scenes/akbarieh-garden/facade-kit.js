// The mansion's repeated details: brick arches and reveals, sash windows, doors, the balcony's iron scrolls, steps,
// chandeliers and the cornice. Each draws into a Masonry batch.
import { Group, CanvasTexture, CylinderGeometry, DoubleSide, LatheGeometry, RepeatWrapping, Vector2, MeshStandardMaterial } from 'three';
import { Masonry, arch, rectangle, tubeBetween } from './geometry.js';
import { kit } from './kit.js';

export const meta = {
  id: 'akbarieh-garden/facade-details', name: { fa: 'پنجره و در و نردهٔ نما', en: 'Window, door and railing of the front' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 4, d: 0.4, h: 3.2 },
  sources: ['places/akbarieh-garden/NOTES.md#the-mansions-true-size-and-plan', 'refs/itto-04.jpg', 'refs/other-01.jpg'], budget: { tris: 6000 },
};

export function recess(b, outline, mat, z, depth, backMat, tint = 0xffffff, holes = [], backTint = tint) {
  for (let j = 0; j < outline.length; j++) {
    const [a, y] = outline[j], [c, h] = outline[(j + 1) % outline.length];
    const shade = j === 0 ? 0xa89b8f : tint;
    b.quad(mat, [a, y, z], [c, h, z], [c, h, z - depth], [a, y, z - depth], shade);
  }
  if (backMat) b.face(backMat, outline, holes, z - depth, backTint);
}

export function voussoirs(b, mat, outline, x, spring, z, depth = 0.17) {
  for (let j = 2; j < outline.length - 1; j++) {
    const p = outline[j], q = outline[j + 1];
    const offset = ([a, y], t) => {
      const l = Math.hypot(a - x, (y - spring) * 1.3);
      return [a + (a - x) / l * t, y + (y - spring) / l * t * 1.5];
    };
    b.face(mat.plaster, [p, q, offset(q, depth), offset(p, depth)], [], z, 0xfffaf0);
    const inset = (a, c) => [a[0] * 0.87 + c[0] * 0.13, a[1] * 0.87 + c[1] * 0.13];
    const a = inset(p, q), c = inset(q, p);
    b.face(mat.brick, [a, c, offset(c, depth), offset(a, depth)], [], z + 0.003, j % 3 === 0 ? 0xe4d4c1 : 0xf7eddf);
  }
}

export function latticeMaterial(m) {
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
  const iron = new MeshStandardMaterial({
    name: 'Perforated balcony ironwork', color: 0x5b6d76, metalness: 0.1,
    roughness: 0.63, alphaMap: mask, alphaTest: 0.36, side: DoubleSide,
  });
  iron.userData.ownUV = true; return iron;
}

export function balconyRail(b, m, lattice, center, width, y, z, height) {
  b.face(lattice, rectangle(center, y, width, height), [], z);
  for (const level of [y, y + height]) b.box(m.rail, center, level, z, width + 0.06, 0.045, 0.055);
  const count = Math.ceil(width / 0.95);
  for (let j = 0; j <= count; j++) {
    b.box(m.rail, center + (j / count - 0.5) * width, y + height / 2, z, 0.045, height + 0.025, 0.055);
  }
}

export function sash(b, m, x, y, w, h, z, colored = false, curved = true, lit = false, arc = 0.27) {
  const frame = 0.073 + 0.013 * w;
  const head = curved ? w * arc : 0;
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

export function steps(b, m, z, width, count, rise, run) {
  for (let n = 0; n < count; n++) {
    b.box(m.stone, 0, rise * (n + 1) / 2, z - n * run, width - n * 0.035, rise * (n + 1), run + 0.06);
  }
}

export function chandelier(b, m, x, y, z, width, bulbs) {
  b.add(new CylinderGeometry(0.018, 0.018, 0.83, 5).translate(x, y + 0.42, z), m.rail);
  b.add(new CylinderGeometry(width * 0.29, width * 0.17, 0.10, 10).translate(x, y, z), m.rail);
  for (let j = 0; j < bulbs; j++) {
    const a = Math.PI * 2 * j / bulbs;
    const end = [x + width * Math.cos(a) / 2, y + 0.06, z + width * Math.sin(a) / 2];
    b.add(tubeBetween(new CylinderGeometry(0.014, 0.014, 1, 5), [x, y - 0.07, z], end), m.rail);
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

export function build(ctx) {
  const m = kit(ctx).m, g = new Group(), b = new Masonry(g);
  sash(b, m, -1.4, 0.4, 1, 1.5, 0); door(b, m, 0, 0, 1.2, 2.5, 0); balconyRail(b, m, latticeMaterial(m), 1.4, 1.3, 0, 0, 0.8);
  b.finish(true);
  return g;
}
