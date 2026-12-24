// The flat trial piece: a field of tile mosaic with flower scrolls (Isfahan, 1480-81), drawn after a photo in drawn/scroll.js. For the part viewer and as an example; no scene uses it.
import { Mesh, PlaneGeometry } from 'three';
import { tileMaterial } from './tile.js';
import drawing from './drawn/scroll.js';

export const meta = {
  id: 'shared/relief-trial-tile', name: { fa: 'نمونهٔ کاشی معرق با اسلیمی و گل', en: 'Tile mosaic with flower scrolls (trial)' }, kind: 'material', place: 'shared', made: 'code',
  size: { w: 1, d: 0, h: 0.99 }, sources: ['src/lib/relief/README.md#sources'], budget: { tris: 2 },
};
export function build() { const m = new Mesh(new PlaneGeometry(1, 0.99), tileMaterial(drawing)); m.position.y = 0.495; m.receiveShadow = true; return m; }
