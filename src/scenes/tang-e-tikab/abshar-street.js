// Abshar Street from the junction by the square down along Salman Park, about 120 m: two carriageways with a planted strip between them, a row of small round
// orange trees on either side, the paved strip before the park's wall. Outlines off the satellite picture (10 m grid, about 1 m); at its lower end the
// carriageways pass into the two streets of the map (town.js), at its upper one into the asphalt before the gate (car-park.js).
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { asphalt } from './asphalt-material.js';
import { stone } from './stone-material.js';
import { drape, kerb, closed } from './drape.js';
import { turf } from './car-park.js';
import { plant } from './grove.js';
import { floorY, baseHeight } from './field.js';
import { smooth, lerp, h01 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/abshar-street', name: { fa: 'خیابان آبشار کنار پارک سلمان', en: 'Abshar Street beside Salman Park' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 128, d: 98, h: 5 }, sources: ['places/tang-e-tikab/NOTES.md#abshar-street'], budget: { tris: 60000 },
};
const NW = [[-196, 209], [-205, 221.6], [-213, 231.6], [-222, 242.4], [-232, 252.6], [-242, 261.6], [-252, 270], [-262, 278.6], [-272, 287.2], [-282, 297], [-292, 306.6], [-300.6, 314.6]], SE = [[-160, 201], [-183, 222.6], [-193, 233.4], [-203, 246], [-214, 257], [-222.4, 264.6], [-233, 276], [-243, 287], [-252, 297], [-262, 307], [-270, 316], [-276, 324]];
export const STREET = [...NW.slice(1), [-291, 320], [-285, 324], ...SE.slice(1).reverse()];
const MID = [[-198, 230.8], [-207, 230.8], [-214, 239.4], [-224.6, 251.4], [-243, 268.4], [-257.6, 283.6], [-272, 298], [-286, 311], [-283.4, 314], [-268, 301.6], [-252, 288], [-237, 272.4], [-219.6, 254.4], [-208, 241.6]];
const SIDE = [[-176, 226.4], [-183, 233.4], [-196, 248.6], [-210, 262.6], [-226, 277.6], [-238, 290], [-233.6, 293.6], [-221, 281], [-204.6, 266], [-190.6, 251.6], [-177.4, 238], [-170, 231]];
export const streetY = (x, z) => lerp(floorY(x, z) + 0.012, baseHeight(x, z) + 0.2, smooth(230, 242, z));
const row = (L, off, step, k) => { const T = []; let left = 2; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; for (; left < l; left += step) T.push([a[0] + dx * left - dz * off, a[1] + dz * left + dx * off, k]); left -= l; } return T; };
export function build(ctx) {
  const g = new Group(), a = new Kit(), s = new Kit(), k = new Kit(); drape(a, STREET, streetY, 2.5); for (let i = 0; i < a.c.length; i += 3) { a.c[i] = 0.12; a.c[i + 1] = 0.1; a.c[i + 2] = 0; } const m = a.mesh(asphalt(ctx), 'abshar-asphalt'); m.castShadow = false; m.renderOrder = 0.72; g.add(m);
  g.add(turf(ctx, [MID], (x, z) => streetY(x, z) + 0.14)); s.of(5).color('#dcd8cb'); drape(s, SIDE, (x, z) => streetY(x, z) + 0.08, 3); const p = s.mesh(stone(ctx), 'abshar-side'); p.castShadow = false; g.add(p);
  kerb(k, closed(MID), streetY, { plain: true }); kerb(k, NW.slice(1), streetY, { plain: true }); kerb(k, SE.slice(2), streetY, { plain: true }); g.add(k.mesh(plain(ctx), 'abshar-kerbs'));
  const T = [...row(NW.slice(2), 2.1, 4.4, 0), ...row(SE.slice(2), -2.2, 4.4, 0), ...row([[-206, 236.6], [-219.6, 252.6]], 0, 1.5, 1), ...row([[-236, 267.6], [-254, 285.4]], 0, 1.5, 1), ...row([[-267, 298.6], [-279, 309.4]], 0, 1.9, 1)];
  g.add(plant(ctx, T.map(([x, z, h], i) => ({ k: 'citrus', x, z, y: streetY(x, z) + (h ? 0.02 : -0.1), s: h ? 0.42 + 0.1 * h01(i, 1, 1) : 0.8 + 0.25 * h01(i, 2, 1), a: i * 2.4 })), 170)); return g;
}
