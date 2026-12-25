// The symbolic house of mud in the Fatimiyya tent's ring (dh-mud-house near and straight on, dh-tent-4, -6, -7 from inside and from the side): 6.2 x 3.8 m, 2.2 m high, ochre kahgel; a door
// of two plank leaves, the left one scorched with painted flames; on each side a grille of six by six square holes; storm lanterns on mud brackets; a flat roof of poles, reeds
// and palm fronds, sackcloth under it; across the front the banner with the verse. Inside, the ring's own wall runs along the back as a shelf with a jug, a censer, red vases.
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { Bag, box, face, quads } from './kit.js';
import FAR from './letters/tathir.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mud-house', name: { fa: 'خانهٔ نمادین کاهگلی', en: 'The symbolic mud house' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 6.5, d: 4.2, h: 2.5 },
  sources: ['reference photos dh-mud-house, dh-tent-4, dh-tent-6, dh-tent-7 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-fatimiyya-tent'], budget: { tris: 6000 },
};
export const HOUSE = { x: 58.0, z: -28.9, turn: 0.2, w: 6.2, d: 3.8, h: 2.2, t: 0.26, door: [-0.68, 0.68, 1.78] };
// the cloth across the front with 33:33 and, in fine grey, its translation: drawn after os1917 (letters/tathir-notes.txt); a little higher on the right
export function doorVerse(ctx, m) {
  const o = { from: () => import('./letters/tathir.js'), far: FAR, id: 'tathir', look: 'painted', material: m.verse, ground: '#ffffff', ink: '#8e2f36', under: { fa: '#9a8a86' }, width: 4.7, height: 0.39, pad: 0.014, frame: [], near: 24 }, v = inscription(ctx, o), z = HOUSE.d / 2 + 0.19;
  v.rotation.set(0, HOUSE.turn, 0.0064, 'YXZ'); v.position.set(HOUSE.x + Math.sin(HOUSE.turn) * z, 2.085, HOUSE.z + Math.cos(HOUSE.turn) * z); return v;
}
const R4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
// local frame: the front looks to +z, x to the right; S: solid things, B: thin ones
export function mudHouse(S, B, m, M) {
  const Q = HOUSE, W = Q.w / 2, D = Q.d / 2, t = Q.t, [d0, d1, dh] = Q.door, P = new Bag(), T = new Bag(), holes = [];
  // the grilles: six rows of six holes in pairs, 0.1 m each, a hand's breadth of mud between the pairs
  for (const c of [-1.92, 1.92]) for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = c + (i - 2.5) * 0.15 + (Math.floor(i / 2) - 1) * 0.07, y = 0.92 + j * 0.16; holes.push([x - 0.056, x + 0.056, y - 0.05, y + 0.05]); }
  const cut = holes.map((h) => R4(...h).map(([x, y], i) => [x + 0.008 * Math.sin(x * 40 + i * 2), y + 0.007 * Math.cos(y * 37 + i)])), front = [[-W, 0], [d0, 0], [d0, dh], [d1, dh], [d1, 0], [W, 0], [W, Q.h], [-W, Q.h]];
  P.add(m.mud, face(front, cut).translate(0, 0, D)); P.add(m.mud, face(front, cut).translate(0, 0, D - t)); const L = []; for (const h of [...cut, [[d0, 0], [d1, 0], [d1, dh], [d0, dh]]]) for (let i = 0; i < 4; i++) { const a = h[i], b = h[(i + 1) % 4], n = [-(b[1] - a[1]), b[0] - a[0], 0]; L.push([[...a, D], [...b, D], [...b, D - t], [...a, D - t], n, [[a[0], 0], [b[0], 0], [b[0], t], [a[0], t]].map(([u, v]) => [u + a[1], v])]); } P.add(m.mud, quads(L));
  for (const s of [-1, 1]) P.add(m.mud, box(s > 0 ? W - t : -W, s > 0 ? W : -W + t, 0, Q.h, -D, D - 0.001)); P.add(m.mud, box(-W + t, W - t, 0, Q.h, -D, -D + t));
  // roof: poles, reeds, fronds hang over the front (fronds: fatimiyya-tent.js); sackcloth sags beneath
  P.add(m.reed, box(-W - 0.12, W + 0.12, Q.h + 0.09, Q.h + 0.15, -D - 0.1, D + 0.16)); for (let i = 0; i < 9; i++) { const x = -W + 0.2 + i * (2 * W - 0.4) / 8; P.add(M.stub, new CylinderGeometry(0.05, 0.045, Q.d + 0.24, 7).rotateX(Math.PI / 2).translate(x, Q.h + 0.05, -0.02)); } P.add(M.stub, new CylinderGeometry(0.05, 0.05, Q.w + 0.3, 8).rotateZ(Math.PI / 2).translate(0, Q.h + 0.15, D + 0.1));
  { const G = [], n = 10, k = 5, y = (u, v) => Q.h - 0.04 - 0.11 * Math.abs(Math.sin(u * Math.PI * 3)) - 0.05 * Math.sin(v * Math.PI); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const p = (a, b) => [-W + t + a / n * (2 * W - 2 * t), y(a / n, b / k), -D + t + b / k * (Q.d - 2 * t)]; G.push([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), [0, -1, 0], [[i * 0.6, j * 0.7], [i * 0.6 + 0.6, j * 0.7], [i * 0.6 + 0.6, j * 0.7 + 0.7], [i * 0.6, j * 0.7 + 0.7]]]); } T.add(m.sack, quads(G)); }
  // the door: frame, two plank leaves standing inward, the left one nearly shut
  for (const x of [d0 + 0.03, d1 - 0.03]) P.add(M.stub, box(x - 0.035, x + 0.035, 0, dh, D - 0.16, D - 0.02)); P.add(M.stub, box(d0, d1, dh - 0.07, dh, D - 0.16, D - 0.02));
  for (const [e, a] of [[0, 0.5], [1, 1.2]]) { const g = face([[0, 0.04], [0.64, 0.04], [0.64, dh - 0.09], [0, dh - 0.09]], [], { u0: e ? -0.64 : 0, su: 1.28, v0: 0.04, sv: dh - 0.13 }); if (e) g.translate(-0.64, 0, 0).rotateY(a).translate(d1 - 0.05, 0, D - 0.08); else g.rotateY(-a * -1).translate(d0 + 0.05, 0, D - 0.08); P.add(m.planks, g); }
  // storm lanterns on brackets of mud
  for (const x of [-2.72, -1.05, 1.05, 2.72]) { const y = 1.42; P.add(m.mud, box(x - 0.1, x + 0.1, y - 0.06, y, D, D + 0.17)); P.add(m.mud, box(x - 0.05, x + 0.05, y - 0.2, y - 0.06, D, D + 0.09)); T.add(m.tin, new CylinderGeometry(0.05, 0.055, 0.06, 10).translate(x, y + 0.03, D + 0.1)); T.add(M.globe, new SphereGeometry(0.042, 10, 8).scale(1, 1.25, 1).translate(x, y + 0.115, D + 0.1)); T.add(m.tin, new CylinderGeometry(0.02, 0.045, 0.06, 10).translate(x, y + 0.2, D + 0.1)); for (const s of [-1, 1]) T.add(m.tin, box(x + s * 0.058 - 0.004, x + s * 0.058 + 0.004, y + 0.04, y + 0.24, D + 0.096, D + 0.104)); }
  // inside: the shelf (the ring's wall), its vessels, floor cloth, prayer rug, books, two green tube lamps over the grilles
  { const G = [], n = 14, zc = (x) => -D + t + 0.34 + 0.34 * (1 - Math.pow(x / W, 2)); for (let i = 0; i < n; i++) { const a = -W + t + i * (2 * W - 2 * t) / n, b = -W + t + (i + 1) * (2 * W - 2 * t) / n; G.push([[a, 0, zc(a)], [b, 0, zc(b)], [b, 0.88, zc(b)], [a, 0.88, zc(a)], [0, 0, 1], [[a, 0], [b, 0], [b, 0.88], [a, 0.88]]], [[a, 0.88, zc(a)], [b, 0.88, zc(b)], [b, 0.88, -D + t], [a, 0.88, -D + t], [0, 1, 0], [[a, 0], [b, 0], [b, 0.6], [a, 0.6]]]); } P.add(m.mud, quads(G));
    const pot = (mt, L, x, dz = 0.2) => T.add(mt, new LatheGeometry(L.map(([r, y]) => new Vector2(r, y)), 18).translate(x, 0.88, zc(x) - dz)); pot(m.clay, [[0.05, 0], [0.12, 0.08], [0.13, 0.16], [0.06, 0.28], [0.05, 0.36], [0.075, 0.42]], -2.3); pot(m.clay, [[0.06, 0], [0.02, 0.05], [0.09, 0.12], [0.1, 0.17], [0.04, 0.25], [0.012, 0.32]], -1.4); for (const x of [-1.8, -0.4, 1.6]) pot(m.glassRed, [[0.045, 0], [0.05, 0.06], [0.02, 0.13], [0.018, 0.2], [0.035, 0.24]], x); for (const x of [0.4, 0.75, 1.9]) T.add(M.white, box(x, x + 0.22, 0.88, 0.905, zc(x) - 0.3, zc(x) - 0.14)); T.add(m.floorCloth, box(-W + t, W - t, 0.02, 0.035, zc(W - t), D - t)); T.add(m.glassRed, box(0.7, 1.75, 0.035, 0.045, 0.2, 0.9)); T.add(m.blackCloth, box(0.8, 1.65, 0.045, 0.048, 0.3, 0.8)); }
  for (const c of [-1.92, 1.92]) { T.add(m.greenGlow, face(R4(c - 0.62, c + 0.62, 0.8, 1.8)).translate(0, 0, D - t - 0.34)); T.add(M.white, box(c - 0.5, c + 0.5, 1.93, 1.96, D - t - 0.07, D - t - 0.03)); }
  for (const [bag, src] of [[S, P], [B, T]]) for (const [mt, G] of src.m) for (const g of G) bag.add(mt, g.rotateY(Q.turn).translate(Q.x, 0, Q.z)); void BoxGeometry;
}
