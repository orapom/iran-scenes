// The guyed lattice mast that stands above the roofs west of Shohada Square (com-shohada-square-of-kazerun-10): three legs, laced, red and white
// by lengths, drums and rods on it. Its height (about 31 m) and place (about 150 m from the photographer) are read off the photo: INFERRED to some 20 m.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/radio-mast', name: { fa: 'دکل مخابراتی', en: 'Radio mast' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1.4, d: 1.4, h: 31 }, sources: ['places/kazerun-bazaar/NOTES.md#west-corner'], budget: { tris: 3000 },
};
export function radioMast(B, x, z, H = 31) {
  const K = B.of('metal'), leg = (i, y) => { const a = i * 2.094 + 0.4, R = 0.42; return [x + Math.cos(a) * R, y, z + Math.sin(a) * R]; }, st = 1.1;
  for (let y = 0, k = 0; y < H - 0.1; y += st, k++) { const o = { col: Math.floor(y / 4.4) % 2 ? [0.55, 0.54, 0.52] : [0.42, 0.07, 0.05], lamp: 0.05 }, y1 = Math.min(H, y + st); for (let i = 0; i < 3; i++) { K.bar(leg(i, y), leg(i, y1), 0.06, o); K.bar(leg(i, k % 2 ? y : y1), leg((i + 1) % 3, k % 2 ? y1 : y), 0.03, o); K.bar(leg(i, y1), leg((i + 1) % 3, y1), 0.03, o); } }
  for (const [y, r, a] of [[H - 3.5, 0.55, 0.6], [H - 4.6, 0.5, 2.8], [H - 8.5, 0.3, 1], [H - 11, 0.3, 4], [H - 14, 0.35, 2]]) { const c = [x + Math.cos(a) * 0.75, z + Math.sin(a) * 0.75]; B.of('paint').lathe(c[0], y, c[1], [[0.01, 0], [r, 0.02], [r, r * 1.1], [0.01, r * 1.2]], 10, { col: [0.6, 0.6, 0.58], lamp: 0.05 }); }
  K.bar([x, H, z], [x, H + 2, z], 0.05, { col: [0.5, 0.5, 0.5] });
}
export function build(ctx) { const B = new Bufs(); radioMast(B, 0, 0); return B.meshes(mats(ctx), new Group()); }
