// The few furnishings of the west prayer hall (Nasir al-Mulk; r11, r13 show chairs and a low bookcase by the west wall near the
// qibla): two bookcases of Korans, a row of wooden chairs, folding book stands (rahle) on the rugs before the mihrab.
import { Group, Matrix4 } from 'three';
import { box, Parts } from './arch.js';
import { woodDoorMat } from './door.js';
import { triMat } from './mat/tri.js';
import { stoneTexture } from './tex.js';
import { HALL } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/hall-furnishings', name: { fa: 'اثاث شبستان', en: 'Prayer hall furnishings' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 6, d: 1, h: 1.2 }, sources: ['SOURCES.md r11 r13', 'NOTES.md#hall'], budget: { tris: 2600 },
};
const cloth = {}, col = (c) => (cloth[c] ||= triMat(stoneTexture(), 0.8, { key: 'cloth', color: c, roughness: 0.8 }));
export function build() {
  const P = new Parts(), w = woodDoorMat(), W = HALL.WALL_Y, put = (g, x, z, a) => g.applyMatrix4(new Matrix4().makeRotationY(a).setPosition(x, 0, z));
  for (const x of [10.1, 11.5]) { P.add(w, box(1.2, 0.05, 0.32, x, 1.08, W - 0.22), box(1.2, 0.05, 0.32, x, 0.06, W - 0.22), box(1.2, 0.04, 0.3, x, 0.56, W - 0.22), box(0.04, 1.1, 0.32, x - 0.6, 0, W - 0.22), box(0.04, 1.1, 0.32, x + 0.6, 0, W - 0.22), box(1.2, 1.1, 0.02, x, 0, W - 0.07));
    for (const y of [0.11, 0.6]) for (let k = 0; k < 22; k++) { const h = 0.24 + ((k * 7) % 5) * 0.025; P.add(col([0x1f4a34, 0x6d1a22, 0x1f2f5a, 0x8a6a30][(k * 3 + (y > 0.3 ? 1 : 0)) % 4]), box(0.042, h, 0.2, x - 0.53 + k * 0.05, y, W - 0.24)); } }
  for (let k = 0; k < 4; k++) { const a = Math.PI + 0.1 * (k % 2), x = 5.6 + k * 0.62, z = W - 0.55, c = [box(0.42, 0.03, 0.42, 0, 0.44, 0), box(0.42, 0.1, 0.025, 0, 0.8, -0.2), box(0.42, 0.06, 0.025, 0, 0.64, -0.2)]; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.push(box(0.035, j < 0 ? 0.92 : 0.44, 0.035, i * 0.19, 0, j * 0.19)); c.forEach((q) => P.add(w, put(q, x, z, a))); }
  for (const [x, z, a] of [[11.8, -1.1, 0.2], [11.6, 1.2, -0.3], [9.4, 0.4, 0.1]]) for (const s of [-1, 1]) P.add(w, put(box(0.24, 0.34, 0.015, 0, -0.17, 0).rotateX(s * 0.62).translate(0, 0.16, 0), x, z, a - Math.PI / 2));
  const g = new Group(); g.name = 'hall-furnishings'; g.add(P.build('hall-furnishings-mesh')); return g;
}
