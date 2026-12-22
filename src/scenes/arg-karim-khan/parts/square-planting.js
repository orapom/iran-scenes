// The planting of the square and of the strips round the walls: lawns with bands of pansies and marigolds, red-leaved shrubs, hedges and small
// conifers beside the approach, clipped balls, orange trees, roses on some lanterns, and broad street trees (003, 049, 051, 071, 075, 001).
import { BoxGeometry, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { plantingAtlas } from '../materials/planting-atlas.js';
import { build as trees } from './orange-tree.js';
import { plants, TINT } from './bed-plants.js';
import { LANTERNS, LAWNS } from '../square-layout.js';

export const meta = {
  id: 'arg-karim-khan/square-planting', name: { fa: 'باغچه‌های میدان', en: 'Beds of the square' },
  kind: 'plant', place: 'arg-karim-khan', made: 'code', size: { w: 124, d: 175, h: 7 },
  sources: ['pass 2 photos 003, 049, 051, 071, 075, 001 (kinds, colours, order)', 'overhead photo (rows along the streets)'], budget: { tris: 110000 },
};
const { yellow: Y, orange: O, purple: P, violet: V, white: W, red: R, wine } = TINT;
export function build(ctx, all = true, M = null) {
  const root = new Group(); root.name = 'Square planting'; const B = plants(4127), kerb = [], turf = [], orchard = [], street = [];
  const lawn = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0, k = .16; turf.push(new BoxGeometry(w - 2 * k, .06, d - 2 * k).translate((x0 + x1) / 2, .07, (z0 + z1) / 2)); for (const z of [z0 + k / 2, z1 - k / 2]) for (let i = 0, n = Math.round(w / 1.1); i < n; i++) kerb.push(new BoxGeometry(w / n - .01, .15, k).translate(x0 + (i + .5) * w / n, .06, z)); for (const x of [x0 + k / 2, x1 - k / 2]) for (let i = 0, n = Math.round((d - 2 * k) / 1.1); i < n; i++) kerb.push(new BoxGeometry(k, .15, (d - 2 * k) / n - .01).translate(x, .06, z0 + k + (i + .5) * (d - 2 * k) / n)); };
  if (!all) { lawn(-3, 3, -3, 3); B.carpet(-1.4, -1.6, 1.2, .8, .16, [P, V, P]); B.carpet(1.4, -1.8, 1.2, .7, .22, [Y]); B.mound(-1.5, .8, 1.1, .7, .9, wine); B.ball(1.4, 1.2, 2, .8); B.cone(0, 2.2, 1.3, .4); B.tall(1, -.2, .8, .5, [R, O, Y]); } else {
    const { front, back, x: [xa, xb], island: I, south, outer } = LAWNS;
    for (const s of [-1, 1]) {
      const X = (x) => s * x, box = (a, b, z0, z1) => lawn(Math.min(X(a), X(b)), Math.max(X(a), X(b)), z0, z1);
      // beside the approach: hedges in rows, a red-leaved shrub between them, small conifers
      box(xa, xb, ...front); box(xa, xb, ...back);
      for (const z of [82.6, 85.6]) B.hedge(X(8.6), z, X(17.6), z); B.mound(X(11.6), 84.1, 1.15, .62, .7, wine); B.mound(X(15.4), 84.2, .8, .5, .6, TINT.low); B.cone(X(8), 81.6, 1.5, .42, 0x7d8f35); B.cone(X(17.4), 87, 1.7, .5);
      for (const z of [94.4, 97.6]) B.hedge(X(8.6), z, X(15.6), z); for (const x of [8.4, 12.2, 16.4]) B.cone(X(x), 100.4, 1.5 + .06 * x, .46); B.carpet(X(12), 102.8, 3.6, .7, .24, [Y, Y, O], { square: true });
      // out on the lawns: pansies round the lanterns, bands of yellow and orange, red shrubs
      B.carpet(X(42.6), 81.75, 2.1, .95, .15, [P, V, P, 0x8a4a78, W]); B.carpet(X(35.4), 82.2, 2.9, .72, .19, [Y], { square: true, turn: .05 * s }); B.carpet(X(29.6), 81.9, 1.6, .85, .17, [V, V, W]); B.carpet(X(23.6), 82.1, 2.7, .72, .24, [O, O, Y], { square: true });
      B.carpet(X(38.6), 86.6, 3.2, .7, .15, [P, P, 0x7a2f4c], { square: true, turn: -.04 * s }); B.carpet(X(43.4), 85.2, 1.1, 1.3, .2, [Y]); B.mound(X(29.4), 86, 2, .74, .85, wine); B.mound(X(26.9), 86.3, 1, .56, .7, wine); B.tall(X(22), 86.2, 2, .75, [R, O, Y, R]); B.carpet(X(33.6), 86.7, 1.3, .7, .22, [O, Y]);
      // the back lawn: orange trees and clipped balls, flowers along the edges
      for (const [x, z, h] of [[21.8, 98.6, 3.5], [34.6, 98, 3.7], [42.2, 101.4, 3.3]]) orchard.push({ x: X(x), z: z + .5 * s, h, R: 1.5 + .1 * (h - 3), foot: 1.05 });
      B.ball(X(28.2), 99.6 - .4 * s, 2.35, .98); B.ball(X(38.6), 95.2, 2.1, .86, TINT.dark); B.ball(X(17.8), 102, 1.6, .66, TINT.low);
      B.carpet(X(24), 93.4, 3.4, .7, .19, [Y], { square: true }); B.carpet(X(32.4), 93.5, 2.6, .75, .15, [V, P, W], { square: true }); B.carpet(X(42.6), 93.6, 1.9, .9, .24, [O, Y, O]); B.mound(X(37.6), 98.6, 1.5, .7, .9, wine); B.tall(X(26), 103.6, 2.6, .7, [R, O, Y]); B.carpet(X(35), 103.7, 3.2, .65, .2, [Y, Y, O], { square: true });
      // the small lawns before the wall: one broad tree each, low planting
      lawn(X(I.x) - I.w / 2, X(I.x) + I.w / 2, I.z - I.d / 2, I.z + I.d / 2); street.push({ x: X(I.x + 1.6), z: I.z - .4, h: 3.9, R: 1.75, foot: 1.35, color: 0x66803c });
      B.cone(X(I.x - 4), I.z + 2.6, 1.7, .5); B.carpet(X(I.x - 1.2), I.z + 2.75, 2, .55, .16, [P, V, P], { square: true }); B.carpet(X(I.x + 3), I.z + 2.7, 1.5, .6, .2, [Y], { square: true }); B.mound(X(I.x - 3.2), I.z - 1.8, 1.2, .6, .8, wine);
    }
    for (let j = -2; j <= 2; j++) {
      const z = j * 20.5, S = south.x, half = south.w / 2; lawn(S - half, S + half, z - 9.62, z + 9.62); lawn(outer.x - outer.w / 2, outer.x + outer.w / 2, z - 9.63, z + 9.63);
      for (const [dz, h] of [[-6.2, 3.3], [5.6, 3.6]]) orchard.push({ x: S - .5 + .3 * j % 2, z: z + dz, h: h + .12 * j, R: 1.6, foot: 1.1 }); B.ball(S - .2, z - .4, 2.2, .92);
      B.carpet(S + .7, z + 8.3, 1.7, .8, .19, [Y]); B.carpet(S + 1.3, z + 3, .8, 1.7, .15, [V, P, W, V]); B.carpet(S + 1.35, z - 3.4, .75, 1.6, .2, [Y, O]); B.mound(S - 1.4, z + 2.3, .8, .62, 1.3, wine); B.tall(S - 1.3, z - 3, .8, 1.4, [R, O, Y]); B.carpet(S + .6, z - 8.3, 1.7, .7, .15, [P, V, P]);
      for (let k = -2; k <= 2; k++) if (k % 2 === 0) street.push({ x: outer.x + .3 * k, z: z + k * 3.77, h: 5.6 + .5 * ((j * 3 + k + 9) % 4), R: 2.25, foot: 1.9, color: 0x5d7638 }); else B.cone(outer.x, z + k * 3.77, 5.6 + .5 * j * k, .85, TINT.dark);
      B.hedge(outer.x + 2, z - 8.6, outer.x + 2, z + 8.6, .55, .5);
    }
    for (let j = -5; j <= 5; j++) { const z = j * 9.3; lawn(49.44, 52.98, z - 4.17, z + 4.17); B.hedge(50.1, z - 3.6, 50.1, z + 3.6, .55, .55); B.carpet(51.6, z, .7, 2.6, .18, [[Y], [P, V], [O, Y]][(j + 6) % 3]); }
    for (let j = -7; j <= 7; j++) street.push({ x: 56.5, z: j * 7.26, h: 5.2 + .55 * ((j * 5 + 40) % 5), R: 2.1 + .1 * ((j * 3 + 30) % 4), foot: 1.95, color: 0x5f7a39 });
    for (let j = -5; j <= 5; j++) { const x = j * 7.41; lawn(x - 3.43, x + 3.43, -70.97, -67.03); street.push({ x, z: -69.3, h: 5.3 + .5 * ((j * 3 + 20) % 5), R: 2.15, foot: 1.95, color: 0x5f7a39 }); B.hedge(x - 2.9, -67.6, x + 2.9, -67.6, .5, .5); }
    LANTERNS.forEach(({ x, z, along }, i) => { if ([4, 5, 6, 7, 10, 11, 14, 16, 18, 22].includes(i)) B.climber(x + (along === 'x' ? .06 : 0), z + .06, 2.3 + .12 * (i % 5)); });
  }
  const bark = M ? M.bark : new MeshStandardMaterial({ color: 0x6a5c4e }), wood = M ? M.wood : bark, add = (g, m, name, cast = true) => { const o = new Mesh(g, m); o.name = name; o.castShadow = cast; o.receiveShadow = true; root.add(o); return o; };
  const uvs = (g, k) => { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + p.getY(i)) / k, (p.getZ(i) + p.getY(i) * .7) / k); return g; };
  add(uvs(mergeGeometries(kerb), 3.1), M ? M.kerb : new MeshStandardMaterial({ color: 0xc9bda8 }), 'Lawn kerbs'); const grass = add(uvs(mergeGeometries(turf), 2.2), M ? M.turf : new MeshLambertMaterial({ color: 0x55752b }), 'Lawns', false); grass.renderOrder = -1;
  add(B.geometry(), plantingAtlas(), 'Bed plants').renderOrder = 1; if (B.wood.length) add(mergeGeometries(B.wood), bark, 'Clipped stems');
  const posts = [...B.posts]; if (all) for (const [list, w] of [[orchard, bark], [street, wood]]) { const t = trees(ctx, list, w); t.name = list === street ? 'Street trees' : 'Orange trees of the square'; t.children[1].renderOrder = 1; root.add(t); posts.push(...t.userData.posts); }
  root.userData.posts = posts; return root;
}
