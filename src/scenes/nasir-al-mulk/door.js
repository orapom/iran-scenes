// A wooden door of the Nasir al-Mulk Mosque (r17, r30, r32): walnut boards in raised panels with iron studs, in a
// stone frame; the cells round the courtyard each have one at the back.
import { Mesh, BoxGeometry } from 'three';
import { triMat } from './mat/tri.js';
import { woodTexture } from './tex.js';

export const meta = {
  id: 'nasir-al-mulk/door', name: { fa: 'در چوبی', en: 'Wooden door' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 1.3, d: 0.08, h: 2.9 }, sources: ['SOURCES.md r17 r30 r32'], budget: { tris: 12, textures: '1 canvas 512' },
};
let mat = null;
export const woodDoorMat = () => (mat ||= triMat(woodTexture(), 2.0, { key: 'wood', roughness: 0.7, sky: 0.6 }));
export function build() { return new Mesh(new BoxGeometry(1.3, 2.9, 0.08).translate(0, 1.45, 0), woodDoorMat()); }
