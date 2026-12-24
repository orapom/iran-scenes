// The painted trial piece: a net of ten-petalled rosettes with its border (haft-rang), from the back wall of the great iwan of the shrine of Sayyid Ala al-Din Husayn, Shiraz; drawn by geometry in drawn/star-net.js.
// For the part viewer and as an example; no scene uses it.
import { Mesh, PlaneGeometry } from 'three';
import { tileMaterial } from './tile.js';
import drawing from './drawn/star-net.js';

export const meta = {
  id: 'shared/relief-trial-net', name: { fa: 'نمونهٔ کاشی هفت‌رنگ با گره ده‌پر', en: 'Painted tile with a net of rosettes (trial)' }, kind: 'material', place: 'shared', made: 'code',
  size: { w: 1.164, d: 0, h: 1.176 }, sources: ['src/lib/relief/README.md#sources'], budget: { tris: 2 },
};
export function build() { const m = new Mesh(new PlaneGeometry(1.164, 1.176), tileMaterial(drawing)); m.position.y = 0.588; m.receiveShadow = true; return m; }
