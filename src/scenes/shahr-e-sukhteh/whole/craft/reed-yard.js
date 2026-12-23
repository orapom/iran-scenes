// Reed work: split reeds from the lake, a mat growing on the ground, coiled baskets, rope. Mats, baskets and rope lie in graves of all periods (report 3 pp. 554-558).
import { alone } from './index.js';
import { Yard, REED, WOOD } from './kit.js';
import { basket, bundles } from '../things/stores.js';
import { hash } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/reed-yard', name: { fa: 'حصیربافی و سبدبافی', en: 'Mat and basket makers' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 6, d: 4, h: 0.6 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 7000 } };
export function reedYard(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t); Y.mat(-1.2, 0.9, 1.0, 0.7); for (let i = 0; i < 26; i++) Y.pole([-2.15 + i * 0.075, 0.25, 0.02], [-2.2 + i * 0.075 + hash(i, 2) * 0.1, -0.35 - hash(i, 1) * 0.4, 0.03], 0.008, REED, { sides: 4, tile: 0.75 }); Y.man(-1.7, -0.75, 0.1, 'shsWeavePick', 'man', 'kilt'); Y.man(0.25, 0.9, -1.6, 'shsWeavePick', 'woman', 'gown');
  const B = (u, v, s) => { const [a, b] = Y.at(u, v); basket(Y.S, a, Y.y(u, v), b, s, 1); }; B(1.75, 0.55, 1.1); B(2.3, 0.85, 1.4); B(2.35, 0.2, 0.9); B(1.95, 1.15, 0.8); Y.lathe(1.35, 0.2, [[0.01, 0.01], [0.17, 0.01], [0.2, 0.07], [0.19, 0.09], [0.16, 0.03]], REED, { tile: 0.75 }); Y.man(1.35, -0.42, 0, 'sitCross', 'oldwoman', 'gown'); const [a, b] = Y.at(-0.6, -1.5); bundles(Y.S, a, Y.y(-0.6, -1.5), b, -t, 1, 9); const [c, d] = Y.at(2.2, -1.3); bundles(Y.S, c, Y.y(2.2, -1.3), d, 0.5 - t, 1, 6); for (let i = 0; i < 4; i++) Y.lathe(0.55, -0.3, [[0.1, 0], [0.13, 0.015], [0.1, 0.03]], WOOD, { up: 0.01 + i * 0.028, tile: 0.75 }); return Y;
}
export const build = () => alone(reedYard);
