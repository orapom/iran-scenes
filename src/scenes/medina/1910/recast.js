// Parts of today's mosque that already stood about 1910, taken over with the surfaces of that time: a part of ../../prophets-mosque/ is
// made of the mosque's kinds (surface.js); here each becomes one of ours (materials.js), so that all of 1910 is one light and one material.
import { Float32BufferAttribute } from 'three';
import { K } from '../../prophets-mosque/surface.js';
import { KIND } from './materials.js';
const W = [KIND.wash, 0.15], TO = { [K.CREAM]: W, [K.WHITE]: W, [K.GREENLIT]: W, [K.PIERCE]: W, [K.SHADE]: [KIND.wash, 0.4], [K.CHEVRON]: [KIND.zigzag, 0], [K.GREEN]: [KIND.green, -1], [K.LEAD]: [KIND.green, 52], [K.SPIRE]: [KIND.lead, 12], [K.SILVER]: [KIND.lead, 40], [K.GOLD]: [KIND.brass, 0], [K.BRONZE]: [KIND.brass, 0], [K.GLASS]: [KIND.black, 0], [K.HOLE]: [KIND.black, 0], [K.OCHRE]: [KIND.pale, 0], [K.WOOD]: [KIND.wood, 0], [K.IRON]: [KIND.dark, 0] };
// (the whole part of a kind only: today's minarets keep a lamp level in its fraction)
export function recast(g, x = 0, y = 0, z = 0) {
  if (g.index) g = g.toNonIndexed(); const k = g.attributes.aK, A = new Float32Array(k.count * 3); for (let i = 0; i < k.count; i++) { const [a, b] = TO[Math.floor(k.getX(i) + 1e-3)] || W; A[i * 3] = a; A[i * 3 + 1] = b; A[i * 3 + 2] = -99; }   // (-99: no earth stain at the foot, these stand on a roof)
  for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); g.setAttribute('aK', new Float32BufferAttribute(A, 3)); return g.translate(x, y, z);
}
