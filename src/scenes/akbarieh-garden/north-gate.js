// The garden's first gate, on the axis in the north wall: a plain white-plastered portal twice as high as the walls
// (nomination file p. 295; no photograph found, so its details follow the same garden's west gate, lastsecond-11).
import { Group } from 'three';
import { GATE as G, level } from './layout.js';
import { kit } from './kit.js';
import { portal } from './portal.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/north-gate', name: { fa: 'سردر شمالی', en: 'North gate' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 5.2, d: 2.6, h: 6.2 },
  sources: ['places/akbarieh-garden/NOTES.md#the-garden-beyond-the-court', 'refs/lastsecond-11.jpg'],
  budget: { tris: 9000 },
};

export function gate(m) {
  const walls = new Group(), y0 = level(G.z), group = portal(m, { w: G.w, h: G.h, door: G.door });
  group.name = 'North gate'; group.position.set(0, y0, G.z);
  box(walls, -G.w / 2, G.w / 2, y0 - 0.4, y0 + 2.9, G.z - 0.4, G.z + 0.4);
  for (const s of [-1, 1]) box(walls, ...[s * 1.75, s * G.w / 2].sort((a, c) => a - c), y0 - 0.4, y0 + 2.9, G.z - 1.3, G.z + 1.3);
  return { group, walls };
}

export function build(ctx) { const g = gate(kit(ctx).m).group; g.position.set(0, 0, 0); return g; }
