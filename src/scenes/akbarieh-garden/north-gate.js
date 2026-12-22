// The garden's first gate, on the axis in the north wall: a plain white-plastered portal twice as high as the walls, a
// pointed arch on both faces over a pair of lattice leaves (nomination file p. 295; no photograph found, so its details
// follow the same garden's west gate, lastsecond-11).
import { Group, Matrix4 } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';
import { GATE as G, level } from './layout.js';
import { recess } from './mansion.js';
import { kit } from './kit.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/north-gate', name: { fa: 'سردر شمالی', en: 'North gate' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 5.2, d: 1.9, h: 6.2 },
  sources: ['places/akbarieh-garden/NOTES.md#the-garden-beyond-the-court', 'refs/lastsecond-11.jpg'],
  budget: { tris: 8000 },
};

export function gate(m) {
  const group = new Group(), walls = new Group(), b = new Masonry(group), y0 = level(G.z), half = 0.95;
  group.name = 'North gate';
  const big = arch(0, 0, 3.5, 3.1, 1.95, true, 22), way = arch(0, 0, G.door, 2.3, 0.75, false, 14);
  for (const s of [1, -1]) {
    b.transform.copy(new Matrix4().makeRotationY(s > 0 ? 0 : Math.PI)).setPosition(0, y0, G.z + s * half);
    b.face(m.plaster, rectangle(0, -0.4, G.w, G.h + 0.4), [big], 0, 0xf4f0e6);
    recess(b, big, m.plaster, 0, 0.7, m.plaster, 0xe6e0d4, [way]);
    // ribs of a shallow half vault in the head of the arch
    for (let k = -3; k <= 3; k++) for (const e of [-1, 1]) {
      const x = k * 0.46, t = 0.05, h0 = 3.12, h1 = 3.12 + 1.8 * (1 - (Math.abs(x) / 1.75) ** 1.4), dx = e * 0.42;
      if (h1 - h0 > 0.25) b.quad(m.plaster, [x - t, h0, -0.66], [x + t, h0, -0.66], [(x + dx) * 0.55 + t, h0 + (h1 - h0) * 0.92, -0.5], [(x + dx) * 0.55 - t, h0 + (h1 - h0) * 0.92, -0.5], 0xfbf8f1);
    }
    b.box(m.plaster, 0, 3.08, -0.64, 3.4, 0.1, 0.12, 0xfbf8f1);
    for (const x of [-2.18, 2.18]) {
      b.box(m.brick, x + Math.sign(x) * 0.22, G.h / 2, 0.05, 0.34, G.h, 0.12, 0xe9d3b6);
      b.box(m.brick, x + Math.sign(x) * 0.22, 0.35, 0.08, 0.44, 1.1, 0.16, 0xcbb296);
    }
    b.box(m.brick, 0, G.h - 0.2, 0.05, G.w, 0.12, 0.14, 0xe0c8ab);
    b.box(m.stone, 0, G.h + 0.02, 0, G.w + 0.2, 0.1, 0.3, 0xd6caba);
  }
  b.transform.identity().setPosition(0, y0, G.z);
  for (const s of [-1, 1]) b.box(m.plaster, s * (G.w / 2 - 0.01), G.h / 2 - 0.2, 0, 0.02, G.h + 0.4, half * 2, 0xece6da);
  b.box(m.mud, 0, G.h + 0.06, 0, G.w + 0.1, 0.1, half * 2 + 0.1, 0xe3cbb0);
  // the leaves, shut: white steel frames with a square lattice over a solid panel
  for (const s of [-1, 1]) {
    const w = G.door / 2 - 0.04, x = s * (w / 2 + 0.02);
    b.box(m.gateSteel, x, 0.42, 0, w - 0.06, 0.7, 0.03);
    for (const e of [-1, 1]) b.box(m.gateSteel, x + e * (w / 2 - 0.035), 1.45, 0, 0.07, 2.78, 0.06);
    for (const y of [0.09, 0.8, 2.3, 2.86]) b.box(m.gateSteel, x, y, 0, w, 0.07, 0.06);
    for (let i = 1; i < 6; i++) b.box(m.gateSteel, x - w / 2 + i * w / 6, 1.55, 0, 0.022, 1.5, 0.03);
    for (let j = 1; j < 8; j++) b.box(m.gateSteel, x, 0.8 + j * 0.1875, 0, w - 0.1, 0.022, 0.03);
  }
  b.finish(true);
  box(walls, -G.w / 2, G.w / 2, y0 - 0.4, y0 + 2.9, G.z - 0.4, G.z + 0.4);
  for (const s of [-1, 1]) box(walls, ...[s * 1.75, s * G.w / 2].sort((a, c) => a - c), y0 - 0.4, y0 + 2.9, G.z - half, G.z + half);
  return { group, walls };
}

export function build(ctx) {
  const g = gate(kit(ctx).m).group; g.position.set(0, -level(G.z), -G.z);
  const holder = new Group(); holder.add(g); return holder;
}
