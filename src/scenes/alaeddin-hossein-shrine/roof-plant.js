// What stands on the great halls' roofs (satellite picture with a metre grid; drone frames ap-air-052, ap-air-262): the hut under a
// blue and white sheet behind the dome, four white ridged canopies near the east edge, two round cooling towers with their pipes, tanks
// and air ducts, the low parapet between the two halls. Places by the pictures (1 m), heights judged from their shadows (D).
import { CylinderGeometry } from 'three';
import { Bag, box, quads } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/roof-plant', name: { fa: 'تأسیسات بام شبستان‌ها', en: "What stands on the halls' roofs" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 40, d: 40, h: 3 },
  sources: ['satellite picture with a metre grid (SOURCES.md)', 'reference photos ap-air-052, ap-air-262 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#over-the-roofs'],
  budget: { tris: 4000 },
};
const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('roof-plant'), y = 12.35, Y = 12.6;
  // the hut: brick, half of it under a sheet of blue with a white stripe
  B.add(M.brick, box(-3.0, 3.6, y, y + 2.3, -24.2, -20.0)); B.add(M.roof, box(-3.1, 3.7, y + 2.3, y + 2.42, -24.3, -19.9)); B.add(M.obsBlue, box(-3.4, 1.1, y + 2.62, y + 2.68, -24.6, -19.6)); B.add(M.cabin, box(-2.2, -1.5, y + 2.68, y + 2.7, -24.6, -19.6)); for (const x of [-3.3, 1.0]) for (const z of [-24.5, -19.7]) B.add(M.iron, box(x - 0.03, x + 0.03, y, y + 2.62, z - 0.03, z + 0.03)); B.add(M.semDoor, box(2.0, 2.9, y, y + 2.0, -20.0, -19.95));
  // the four white canopies, their ridges along x
  for (let i = 0; i < 4; i++) { const z = -30 + i * 2.35, x0 = 12.9, x1 = 17.0, h0 = y + 1.7, h1 = y + 2.45; for (const s of [-1, 1]) B.add(M.sail, quads([[[x0, h0, z + s * 1.05], [x1, h0, z + s * 1.05], [x1, h1, z], [x0, h1, z], [0, 1, s], uv]])); for (const x of [x0, x1]) B.add(M.sail, quads([[[x, h0, z - 1.05], [x, h0, z + 1.05], [x, h1, z], [x, h1, z], [x === x0 ? -1 : 1, 0, 0], uv]])); for (const x of [x0 + 0.05, x1 - 0.05]) for (const s of [-1, 1]) B.add(M.iron, box(x - 0.025, x + 0.025, y, h0, z + s * 1.02 - 0.025, z + s * 1.02 + 0.025)); }
  // cooling towers, tanks, pipes
  for (const [x, z] of [[-2.6, -38.4], [-2.6, -53]]) { B.add(M.obsBlue, new CylinderGeometry(1.35, 1.5, 1.7, 24).translate(x, Y + 1.25, z)); B.add(M.obsGrey, new CylinderGeometry(0.95, 1.1, 0.4, 24, 1, true).translate(x, Y + 2.3, z)); B.add(M.obsDark, new CylinderGeometry(0.95, 0.95, 0.02, 24).translate(x, Y + 2.2, z)); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2; B.add(M.iron, box(-0.05, 0.05, Y, Y + 0.42, -0.05, 0.05).translate(x + Math.cos(a) * 1.2, 0, z + Math.sin(a) * 1.2)); } B.add(M.iron, new CylinderGeometry(0.09, 0.09, 5.2, 10).rotateZ(Math.PI / 2).translate(x + 3.8, Y + 0.35, z)); }
  for (const [x, z] of [[-13.4, -37.6], [9, -37.2], [19.4, -37.4], [-13.2, -50], [8.6, -53.6], [18, -53.4], [-13, -77.8], [18.8, -77.8]]) { B.add(M.obsGrey, box(x - 0.5, x + 0.5, Y, Y + 0.75, z - 0.35, z + 0.35)); B.add(M.obsGrey, box(x - 0.18, x + 0.18, Y + 0.75, Y + 1.15, z - 0.18, z + 0.18)); }
  B.add(M.render, box(-23.3, 21.2, Y, Y + 0.45, -33.15, -32.9));
  return B.group();
}
