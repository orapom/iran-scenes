// The office signs toward the court, read on os0129 and os0124 (letters/office-notes.txt): the servants' office over the door in the clock tower's base, public relations and the office of gifts and vows on the
// cabin's eave beside it. Plates of dark blue sheet in a pale edge, heavy white letters, a golden line below.
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import FAR from './letters/office.far.js';
import FAR_LINES from './letters/office-lines.far.js';
import { box } from './kit.js';
import { CLOCK } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/office-signs', name: { fa: 'تابلوهای دفترها رو به صحن', en: 'The office signs toward the court' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.4, d: 0.05, h: 0.667 },
  sources: ['src/scenes/alaeddin-hossein-shrine/letters/office-notes.txt', 'reference photos os0129, os0124'], budget: { tris: 200 },
};
const W = 1.4, H = 0.6667, Z = CLOCK.base.z0 - 0.03;
// id, x and y of the plate's middle, z of its back, the golden line: id, breadth, its middle in shares of the plate from the left and from above
const SIGNS = [
  ['office-khoddam', -23.3, 3.09, Z, 'office-astan', 0.966, 0.49, 0.82],
  ['office-people', -17.75, 2.62, 33.86, 'office-ravabet', 1.13, 0.5, 0.86],
  ['office-gifts', -12.6, 2.62, 33.86, 'office-astan', 0.966, 0.49, 0.81],
];
export function sign(ctx, [id, x, y, z, line, w, u, v], mats) {
  const G = new Group(), o = { look: 'painted', ground: null, frame: [], near: 26, rough: 0.45, lit: { from: 'above', color: '#ffe8c8', strength: 0.5, out: 0.8, off: 0.5 } }; G.name = id;
  G.add(new Mesh(box(-W / 2 - 0.02, W / 2 + 0.02, -H / 2 - 0.02, H / 2 + 0.02, 0, 0.035), mats[0]), new Mesh(box(-W / 2, W / 2, -H / 2, H / 2, 0.03, 0.042), mats[1]));
  const a = inscription(ctx, { ...o, from: () => import('./letters/office.js'), far: FAR, id, ink: '#eef0f0', width: W, height: H }); a.position.z = 0.046;
  const b = inscription(ctx, { ...o, from: () => import('./letters/office-lines.js'), far: FAR_LINES, id: line, ink: '#e0a63c', width: w, height: w * (line === 'office-astan' ? 0.17 : 0.17 / 1.18) }); b.position.set((u - 0.5) * W, (0.5 - v) * H, 0.046);
  G.add(a, b); G.rotation.y = Math.PI; G.position.set(x, y, z); return G;
}
export function officeSigns(ctx) {
  const G = new Group(), mats = ['#c9ccd0', '#22306a'].map((color) => new MeshStandardMaterial({ color, roughness: 0.5 })); G.name = 'office-signs';
  for (const s of SIGNS) G.add(sign(ctx, s, mats)); return G;
}
export const build = officeSigns;
