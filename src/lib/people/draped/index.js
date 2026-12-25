// Who can be drawn as a draped figure (sculpted head and hands, clothes cut and draped beforehand: see README, "Draped figures"), and as which. Everybody else, and everybody farther than `near`, is made in the page as ever.
import { BufferAttribute, BufferGeometry } from 'three';
import { BODIES } from '../body.js';
import { OUTFITS } from '../outfits.js';
import { draped } from './load.js';
export { news, arrived } from './load.js';
export { drapedMaterial } from './material.js';

const WEARS = { shirt: 'm', manteau: 'f', chador: 'chador', chadorWhite: 'chador' }, CUT = new Map(Object.keys(WEARS).map((k) => [k, OUTFITS[k].parts]));
export const drapable = (outfit, body) => outfit in WEARS && !OUTFITS[outfit].shape && OUTFITS[outfit].parts === CUT.get(outfit) && BODIES[body].age !== 'child';
// { name, mirror, veil } for a person's outfit and what the arms do, or null; u, v: the person's own numbers 0..1
export function drapedAs(outfit, body, pose, u, v) {
  if (!drapable(outfit, body)) return null; const w = WEARS[outfit], mirror = v < 0.5;
  if (w === 'chador') return pose === 'stand' || pose === 'walk' ? { name: 'f-chador', mirror, veil: outfit === 'chadorWhite' ? 2 : 1 } : null;
  const file = pose === 'walk' ? 'walk' : pose === 'handsFront' ? 'clasp' : pose === 'stand' ? (u < 0.62 ? 'hang' : 'walk') : null; return file && { name: `${w}-${file}`, mirror, veil: 0 };
}
// the figure for a level: the finer one if it is here, else the plainer, else null (on its way) or false (never)
export function drapedAt(as, lod) { const near = draped(as.name, 'near', as.mirror); if (lod !== 'close') return near && { g: near, lod: 'near' }; const c = draped(as.name, 'close', as.mirror); return c ? { g: c, lod: 'close' } : near && { g: near, lod: 'near' }; }
// the same corners for another crowd (its own buffers on the card, so each may be thrown away by itself)
export function own(g) { const c = new BufferGeometry(); c.setIndex(new BufferAttribute(g.index.array, 1)); for (const k in g.attributes) { const a = g.attributes[k]; c.setAttribute(k, new BufferAttribute(a.array, a.itemSize, a.normalized)); } c.userData = g.userData; return c; }
