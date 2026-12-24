// What stands on the great halls' roofs (satellite picture with a metre grid; drone frames ap-air-052, ap-air-262): the hut under a
// blue and white sheet behind the dome, four white ridged canopies near the east edge, round and square air coolers, two tanks,
//  the low parapet between the two halls. Places by the pictures (1 m), heights judged from their shadows (D).
import { CylinderGeometry } from 'three';
import { Bag, box, quads } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/roof-plant', name: { fa: 'تأسیسات بام شبستان‌ها', en: "What stands on the halls' roofs" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 40, d: 40, h: 3 },
  sources: ['satellite picture with a metre grid (SOURCES.md)', 'reference photos ap-air-052, ap-air-262 (SOURCES.md)', 'reference photos v-jKi5c-12, v-jKi5c-282 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#over-the-roofs'],
  budget: { tris: 16000 },
};
const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('roof-plant'), y = 12.35, Y = 12.6;
  // the hut: brick, half of it under a sheet of blue with a white stripe
  B.add(M.brick, box(-3.0, 3.6, y, y + 2.3, -24.2, -20.0)); B.add(M.roof, box(-3.1, 3.7, y + 2.3, y + 2.42, -24.3, -19.9)); B.add(M.obsBlue, box(-3.4, 1.1, y + 2.62, y + 2.68, -24.6, -19.6)); B.add(M.cabin, box(-2.2, -1.5, y + 2.68, y + 2.7, -24.6, -19.6)); for (const x of [-3.3, 1.0]) for (const z of [-24.5, -19.7]) B.add(M.iron, box(x - 0.03, x + 0.03, y, y + 2.62, z - 0.03, z + 0.03)); B.add(M.semDoor, box(2.0, 2.9, y, y + 2.0, -20.0, -19.95));
  // the four white canopies, their ridges along x
  for (let i = 0; i < 4; i++) { const z = -30 + i * 2.35, x0 = 12.9, x1 = 17.0, h0 = y + 1.7, h1 = y + 2.45; for (const s of [-1, 1]) B.add(M.sail, quads([[[x0, h0, z + s * 1.05], [x1, h0, z + s * 1.05], [x1, h1, z], [x0, h1, z], [0, 1, s], uv]])); for (const x of [x0, x1]) B.add(M.sail, quads([[[x, h0, z - 1.05], [x, h0, z + 1.05], [x, h1, z], [x, h1, z], [x === x0 ? -1 : 1, 0, 0], uv]])); for (const x of [x0 + 0.05, x1 - 0.05]) for (const s of [-1, 1]) B.add(M.iron, box(x - 0.025, x + 0.025, y, h0, z + s * 1.02 - 0.025, z + s * 1.02 + 0.025)); }
  // the air coolers of the halls, laid out by the drone pictures v-jKi5c-12 and -282 (four known points on the roof give the rest within a metre): round drums of grey-green sheet with a fan on top, on legs;
  // between them square ones, two lying tanks, and the ducts that go down into the vaults
  const P = Math.PI, drum = (x, z, r) => { const h = 0.62 + r * 0.62, g = Y + 0.5, L = B; L.add(M.obsGrey, new CylinderGeometry(r, r * 1.04, h, 28, 1, true).translate(x, g + h / 2, z)); for (const q of [0.06, 0.5, 0.94]) L.add(M.obsSteelDark, new CylinderGeometry(r * 1.045, r * 1.05, 0.05, 28, 1, true).translate(x, g + h * q, z)); L.add(M.obsDark, new CylinderGeometry(r * 0.97, r * 0.97, 0.02, 28).translate(x, g + h - 0.1, z)); L.add(M.obsGrey, new CylinderGeometry(r * 0.55, r * 0.7, 0.32, 24, 1, true).translate(x, g + h + 0.1, z));
    for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * P; L.add(M.obsSteelDark, box(-0.012, 0.012, g + h * 0.14, g + h * 0.44, r * 1.02, r * 1.05).rotateY(a).translate(x, 0, z)); } for (let i = 0; i < 4; i++) L.add(M.obsGrey, box(-0.1, 0.1, g + h + 0.12, g + h + 0.14, 0.05, r * 0.52).rotateY(i * P / 2 + x).translate(x, 0, z)); L.add(M.obsSteelDark, new CylinderGeometry(0.12, 0.12, 0.22, 10).translate(x, g + h + 0.12, z));
    for (let i = 0; i < 6; i++) L.add(M.iron, box(-0.03, 0.03, Y, g + 0.02, r * 0.86, r * 0.92).rotateY(i * P / 3).translate(x, 0, z)); L.add(M.iron, new CylinderGeometry(0.05, 0.05, 2.4, 8).rotateZ(P / 2).translate(x + r + 1.1, Y + 0.2, z)); };
  for (const q of [[-1.8, -37.6, 1.65], [-2.6, -53, 1.45], [9.1, -37.4, 0.95], [20, -37.4, 1.15], [-12.2, -36.4, 0.9], [-10.1, -50.6, 0.9], [11.5, -53.6, 1.05], [19.1, -53.8, 0.85], [21.4, -54, 0.95], [22, -62, 1.05], [22.6, -78, 1.05], [-13, -77.8, 1.0], [-21.2, -37.1, 1.0]]) drum(...q);
  for (const [x, z] of [[-7.6, -34.6], [-14.2, -35.6], [13.4, -55], [22.2, -36.4], [7.7, -36], [-8, -50.9], [-19.6, -36.6], [18.6, -78.4]]) { B.add(M.obsGrey, box(x - 0.48, x + 0.48, Y + 0.25, Y + 1.25, z - 0.48, z + 0.48)); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { B.add(M.obsSteelDark, box(x - 0.42, x + 0.42, Y + 0.36 + i * 0.14, Y + 0.41 + i * 0.14, z + s * 0.485 - 0.006, z + s * 0.485 + 0.006)); B.add(M.obsSteelDark, box(x + s * 0.485 - 0.006, x + s * 0.485 + 0.006, Y + 0.36 + i * 0.14, Y + 0.41 + i * 0.14, z - 0.42, z + 0.42)); } B.add(M.obsGrey, box(x - 0.24, x + 0.24, Y + 0.35, Y + 0.85, z + 0.48, z + 1.4)); for (const a of [-0.42, 0.42]) for (const b of [-0.42, 0.42]) B.add(M.iron, box(x + a - 0.025, x + a + 0.025, Y, Y + 0.25, z + b - 0.025, z + b + 0.025)); }
  for (const x of [2.5, 5.7]) { B.add(M.obsGrey, new CylinderGeometry(0.7, 0.7, 2.6, 24).rotateZ(P / 2).translate(x, Y + 1.15, -35.6)); for (const e of [-0.8, 0.8]) { B.add(M.obsSteelDark, new CylinderGeometry(0.715, 0.715, 0.05, 24, 1, true).rotateZ(P / 2).translate(x + e, Y + 1.15, -35.6)); for (const q of [-0.45, 0.45]) B.add(M.iron, box(x + e - 0.03, x + e + 0.03, Y, Y + 0.75, -35.6 + q - 0.03, -35.6 + q + 0.03)); } }
  B.add(M.render, box(-23.3, 21.2, Y, Y + 0.45, -33.15, -32.9));
  return B.group();
}
