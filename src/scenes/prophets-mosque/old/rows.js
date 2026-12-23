// Where each course of the qibla wall's tiles lies on its painted sheet (paint-wall.js), so that the wall can be built before the sheet is painted.
export const meta = {
  id: 'prophets-mosque/old-rows', name: { fa: 'ردیف‌های کاشی دیوار قبله', en: 'Tile courses of the qibla wall' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 4, d: 0, h: 4 }, sources: ['places/prophets-mosque/NOTES.md#qibla-courses'], budget: { tris: 2 },
};
export const S = 2048, M = 512;   // px, px a metre
// rows: [from the top of the sheet, height] in px
export const R = { marble: [0, 317], green: [319, 410], crimson: [731, 538], border: [1271, 82], blue: [1355, 410], flowers: [1767, 280] };
export const WIDE = 4, ROW = Object.fromEntries(Object.entries(R).map(([k, [y, h]]) => [k, { v0: 1 - (y + h - 2) / S, v1: 1 - (y + 2) / S, h: h / M }]));
// alone
import { MeshStandardMaterial } from 'three';
export function build() { return new MeshStandardMaterial({ color: 0x5c1a14 }); }
