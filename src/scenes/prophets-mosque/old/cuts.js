// How the painted sheets of the mihrab's face, the chamber's leaves and the boards are cut up: sizes in metres and places on the sheet, apart from their painters, which load late.
export const meta = {
  id: 'prophets-mosque/old-cuts', name: { fa: 'برش نقش‌ها', en: 'Cuts of the painted sheets' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 2.5, d: 0, h: 3.4 }, sources: ['places/prophets-mosque/NOTES.md#mihrab'], budget: { tris: 2 },
};
const W = 1536, H = 1360;
export const FRONT = { w: 2.5, h: 3.4, r: 0.40, sp: 2.02 };   // the niche: half its width, its spring
export const PART = { front: [0, 0, 1000 / W, 1], net: [1024 / W, 1 - 512 / H, 1, 1], side: [1024 / W, 0, 1, 1 - 520 / H] };   // u0, v0, u1, v1
export const LEAF = { w: 1.17, h: 2.3 };
export const BOARD = (i) => [1 - (i + 1) * 204 / 1024 + 0.002, 1 - i * 204 / 1024 - 0.002];   // v0, v1
// alone
import { MeshStandardMaterial } from 'three';
export function build() { return new MeshStandardMaterial({ color: 0xc9c6bd }); }
