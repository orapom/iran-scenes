// The Treasury's stores as built, room by room after the finds (the 1957 report, pp. 53-137; NOTES.md, "The Treasury, room by room"): green chert in hall 38 and the three bronze lions by its northern wall; stone tableware in hall 41 with its
// mud-brick bench; the tablets in 33; arrows in 34 and 39; tools in 40; sealed bundles in 11, 45, 47, 56; coats of scales in 43; the marble woman in 31; arms by the entrance. Clay pots hardly any: six were found in the whole house. What
// stood where inside a room, the shelves (the report allows them), chests, the rest of the cloth: a judgement (A). Rooms without a named find keep shelves of what the house held most of.
import { HT, T_AT, T_DOORS, T_COLS, treasuryGroup, yT } from './treasury-plan.js';
import { lit, hook } from './treasury-stone.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { throne } from './hall-throne.js';
import { GOODS as W } from './store-goods.js';
import { TREASURE as T } from './treasury-goods.js';
import { SOLDIER as S } from './soldier-goods.js';
import { seatedWoman, threeLions } from './treasury-statues.js';
import { taPlain } from './tachara-ground.js';
import { LOD, Object3D } from 'three';
import { rnd } from './tachara-geo.js';
import { whole } from './slices.js';

const HALL38 = [6.78, 70.82, 7.46, 27.94], HALL41 = [7.09, 41.11, 35.6, 72.3], R33 = [47.27, 65.53, 35.57, 45.74], R73 = [7.23, 27.14, 107.9, 126.32], R62 = [7.33, 27.25, 79.93, 101.51];
const STORES = [[8.68, 19.61, 30.76, 33.51], [21.44, 32.5, 30.79, 33.54], [21.51, 36.86, 3.02, 5.5], [33.44, 42.84, 128.32, 131.2], [44.64, 53.91, 128.45, 131.2], [59.58, 69.54, 79.9, 93.37], [59.41, 69.5, 116.05, 126.36]];
// the rooms with a find of their own, by the report's numbers: [rect, what: (i) -> geometry, l, d, h, share]
const ROOMS = {
  11: [[66.11, 69.71, 67.87, 72.13], (i) => T.bundles(3, 11 + i), 1.9, 0.5, 0.7, 0.9], 45: [[6.85, 19.71, 2.96, 5.29], (i) => T.bundles(3, 45 + i), 1.9, 0.5, 0.7, 0.75], 47: [[38.52, 52.49, 3.09, 5.43], (i) => T.bundles(3, 71 + i), 1.9, 0.5, 0.7, 0.75], 56: [[2.52, 5.43, 48.08, 58.8], (i) => T.bundles(3, 56 + i), 1.9, 0.5, 0.7, 0.75],
  34: [[47.3, 57.81, 30.79, 33.54], (i) => T.arrows(4, 34 + i), 1.35, 0.75, 0.35, 0.9], 39: [[34.23, 45.44, 30.69, 33.57], (i) => (i % 3 === 2 ? W.arms(1.35, 39 + i) : T.arrows(4, 39 + i)), 1.35, 0.8, 0.35, 0.85], 43: [[2.52, 5.01, 7.46, 17.49], (i) => S.scales(43 + i), 0.6, 0.6, 1.5, 0.8],
  44: [[2.8, 5.15, 2.78, 5.26], (i) => W.arms(1.3, 44 + i), 1.4, 0.9, 2, 1], 86: [[6.92, 14.25, 128.45, 131.2], () => T.tubes(), 1.7, 0.3, 0.1, 0.3],
};
export const treasuryStores = whole(function* treasuryStores(era = 'today') {
  const { site, g } = treasuryGroup('treasury-stores'); if (era !== 'complete') return site;
  const r = rnd(6.4), nearDoor = (x, z, e) => T_DOORS.some(([a, b, c, d]) => x > a - e && x < b + e && z > c - e && z < d + e), nearCol = (x, z, e) => Object.values(T_COLS).some((L) => L.some(([a, b]) => Math.hypot(a - T_AT[0] - x, b - T_AT[1] - z) < e));
  // one group a room or half a hall, so that only what is near is drawn
  const room = function* (name, [a, b, c, d], fill, far = 38) { const fit = new Fit({ lit: (m) => lit(m, { roof: true }, 'complete'), hook, y: yT, seed: r() * 9 }); fill(fit, a, b, c, d); yield; const o = fit.build('treasury-' + name, { far, at: [(a + b) / 2, (c + d) / 2] }); o.position.set(T_AT[0], 0, T_AT[1]); g.add(o); };
  // racks along the walls of a room, each where neither doorway nor column is in the way
  const racks = (fit, [a, b, c, d], kinds, { l = 2.3, sides = 'nsew', every = 0.9 } = {}) => { let i = 0; const one = (x, z, t) => { if (r() > every || nearDoor(x, z, 1.35) || nearCol(x, z, 0.95)) return; fit.put(W.rack(l, kinds[i++ % kinds.length], 1 + r() * 90), x, z, t, 0, [l, 0.55, 2]); }, run = (p, q, f) => { const n = Math.floor((q - p) / (l + 0.35)); for (let k = 0; k < n; k++) f(p + (k + 0.5) * (q - p) / n); };
    if (sides.includes('n')) run(a, b, (x) => one(x, c + 0.36, 0)); if (sides.includes('s')) run(a, b, (x) => one(x, d - 0.36, Math.PI)); if (sides.includes('w')) run(c + 1, d - 1, (z) => one(a + 0.36, z, Math.PI / 2)); if (sides.includes('e')) run(c + 1, d - 1, (z) => one(b - 0.36, z, -Math.PI / 2)); };
  const wide = ([a, b, c, d], n, k) => { const w = (b - a) / n; return [a + k * w, a + (k + 1) * w, c, d]; };
  for (let k = 0; k < 4; k++) { yield; const q = wide(HALL38, 4, k); yield* room('hall-n' + k, q, (fit, a, b, c, d) => { racks(fit, q, [0, 0, 1], { sides: 'ns' + (k ? '' : 'w') + (k > 2 ? 'e' : '') }); for (let x = a + 2.4; x < b - 1; x += 3.06) for (const z of [c + 5.2, d - 5.2]) { if (r() < 0.45 || nearCol(x, z, 0.8)) continue; r() < 0.2 ? fit.put(F.chest(), x, z, 0, 0, [1.1, 0.6]) : r() < 0.6 ? fit.put(W.mortars(r() * 9), x, z, r(), 0, [1.4, 0.4, 0.4]) : fit.put(T.chert(r() * 9), x, z, r(), 0, [1.1, 0.6, 0.3]); } }, 42); }
  yield;
  for (let k = 0; k < 2; k++) { yield; const q = wide(HALL41, 2, k); yield* room('hall-m' + k, q, (fit, a, b, c, d) => { racks(fit, q, [0, 1, 0], { sides: k ? 'n' : 'nw' });   // the bench of mud brick along the southern wall and the southern part of the eastern
    fit.put(S.bench(b - a - 0.02, 0.42, 0.55), (a + b) / 2, d - 0.29, Math.PI, 0, [b - a, 0.55, 0.42]); if (k) fit.put(S.bench(12, 0.42, 0.55), b - 0.29, d - 6.6, -Math.PI / 2, 0, [12, 0.55, 0.42]); for (let z = c + 4.2; z < d - 2; z += 6.18) for (let x = a + 4.2; x < b - 1; x += 3.46) { if (r() < 0.4 || nearCol(x, z, 0.8)) continue; const t = r(); t < 0.4 ? fit.put(F.chest(), x, z, 0, 0, [1.1, 0.6]) : fit.put(W.bale(0.8, 0.5, 0.55, [0x7d342b, 0x36495f, 0xbfae88][Math.floor(r() * 3)]), x, z, r() * 0.3, 0, [0.9, 0.7]); } }, 46); }
  yield;
  yield* room('archive', R33, (fit, a, b, c, d) => { racks(fit, R33, [2, 2, 0], { sides: 'nsew' }); const x = (a + b) / 2, z = (c + d) / 2; fit.put(W.tablets(2.2, 1.2, 190), x + 1.4, z, 0.1, 0, [2.2, 1.2, 0.4]); fit.put(W.tablets(1.6, 1.0, 120, 6), x - 1.7, z + 0.3, -0.2, 0, [1.6, 1, 0.4]); fit.put(F.table(), x + 3.5, z + 0.9, 0, 0, [0.7, 0.7]); fit.put(T.weight(1), x + 2.7, z + 0.9); fit.put(F.stool(), x + 3.6, z - 0.1, 0, 0, [0.5, 0.5]); fit.put(throne(), b - 1.6, d - 2.0, -2.2, 0, [1, 1.4, 1.8]); fit.put(F.couch(), a + 2.0, z + 1.9, 0, 0, [2, 0.9]); fit.rug(1, 1.8, 2.6, x + 3.6, z + 0.4); }, 36);
  yield;
  yield* room('hall-s', R73, (fit) => racks(fit, R73, [0, 1, 1]), 40); yield; yield* room('hall-w', R62, (fit) => racks(fit, R62, [1, 0, 0]), 40);
  yield;
  yield* room('entrance', [64.11, 70.75, 2.47, 5.22], (fit) => { fit.put(W.arms(1.6), 69.4, 2.9, 0, 0, [1.7, 0.9, 2]); fit.put(T.arrows(3, 50), 65.6, 2.95, 0, 0, [1.1, 0.75, 0.35]); fit.put(W.mortars(5), 67.4, 2.75, 0, 0, [1.4, 0.4, 0.4]); }, 26);
  yield;
  for (const [i, q] of STORES.entries()) { if (i % 3 === 2) yield; yield* room('store-' + i, q, (fit, a, b, c, d) => { const u = b - a > d - c; racks(fit, q, i & 1 ? [1, 0] : [0, 1, 0], { sides: u ? 's' : 'w', l: 2.0 }); for (let s = (u ? a : c) + 0.6; s < (u ? b : d) - 0.5; s += 0.86) { const x = u ? s : b - 0.4, z = u ? c + 0.4 : s; if (r() < 0.35 || nearDoor(x, z, 1.0) || nearCol(x, z, 0.8)) continue; fit.put(W.bale(0.6, 0.34 + r() * 0.2, 0.42, [0x7d342b, 0x36495f, 0xbfae88, 0x8a6a3a][Math.floor(r() * 4)]), x, z, u ? 0 : Math.PI / 2, 0, [0.6, 0.5, 0.5]); } }, 24); }
  yield;
  for (const [n, [q, make, l, d, h, share]] of Object.entries(ROOMS)) { yield; yield* room('room-' + n, q, (fit, a, b, c, e) => { let i = 0; const u = b - a > e - c, one = (x, z, t) => { if (r() > share || nearDoor(x, z, 0.75 + l / 2) || nearCol(x, z, 0.8)) return; fit.put(make(i++), x, z, t, 0, [l, d, h]); }, L = u ? b - a : e - c, k = Math.floor((L - 0.3) / (l + 0.25)); for (let j = 0; j < k; j++) { const s = (u ? a : c) + (j + 0.5) * L / k; u ? one(s, c + d / 2 + 0.06, 0) : one(b - d / 2 - 0.06, s, -Math.PI / 2); } }, 26); }
  yield* room('room-40', [72.51, 75.14, 7.42, 27.9], (fit, a, b) => { fit.put(T.tools(), b - 0.32, 13.2, -Math.PI / 2, 0, [2, 0.5, 0.8]); fit.put(T.beam(), b - 0.3, 17.6, Math.PI / 2, 0, [3.4, 0.3, 0.35]); fit.put(S.pegs(2.2, 40), b - 0.02, 21.6, -Math.PI / 2); fit.put(W.arms(1.6, 41), b - 0.5, 24.6, -Math.PI / 2, 0, [1.7, 0.9, 2]); void a; }, 26);
  yield* room('room-3', [71.68, 74.72, 95.09, 103.88], (fit, a, b) => { racks(fit, [71.68, 74.72, 95.09, 103.88], [0], { sides: 'e' }); fit.put(T.weight(2.02), a + 0.35, 99.4); void b; }, 26);
  // the two statues, each fetched from the sculptor and shown only near by
  const L = (m) => lit(m, { roof: true }, 'complete'), bronze = taPlain(0x9a7a56, 0.4); const stand = (o, x, z, a, far) => { const l = new LOD(); l.position.set(T_AT[0] + x, yT, T_AT[1] + z); l.rotation.y = a; o.name = 'treasury-statue'; hook(o); l.addLevel(o, 0); l.addLevel(new Object3D(), far); g.add(l); return o; };
  site.userData.ready = Promise.all([threeLions(L(bronze)).then((o) => { stand(o, 37.4, 8.9, 0.3, 22).position.y = -0.004; }), seatedWoman(L(taPlain(0xe6dfd0, 0.62))).then((o) => stand(o, 43.3, 37.6, -Math.PI / 2, 40))]);
  yield* room('statues', [42.67, 45.44, 35.64, 72.47], (fit) => { fit.block(43.3, 37.6, 0.7, 1.0, 1.4); fit.shade(43.3, 37.6, 0.66, 0.95, 0, 0.55); fit.block(37.4, 8.9, 0.4, 0.4, 0.25); fit.shade(37.4, 8.9, 0.28, 0.28, 0, 0.5, 0.1); }, 60);
  void HT; return site;
});
export const meta = {
  id: 'persepolis-site/treasury-stores', name: { fa: 'انبارهای خزانه (کامل)', en: 'The Treasury\'s stores as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 78, d: 134, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 420000 },
};
export function build(ctx = {}) { return treasuryStores(ctx.era ?? 'complete'); }
