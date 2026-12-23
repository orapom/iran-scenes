// The Treasury's stores as built: stone vessels and green stone mortars on shelves in the two great halls (their chief places, the report), the archive of clay tablets massed in the middle of room 33 with royal
// tableware, weights and stored furniture, cloth and chests in the smaller rooms, arms in the vestibule by the entrance (a guardroom). Shelves, chests and their rows: a judgement (A).
import { HT, T_AT, T_DOORS, T_COLS, treasuryGroup, yT } from './treasury-plan.js';
import { lit, hook } from './treasury-stone.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { throne } from './hall-throne.js';
import { GOODS as W } from './store-goods.js';
import { rnd } from './tachara-geo.js';

const HALL38 = [6.78, 70.82, 7.46, 27.94], HALL41 = [7.09, 41.11, 35.6, 72.3], R33 = [47.27, 65.53, 35.57, 45.74], R73 = [7.23, 27.14, 107.9, 126.32], R62 = [7.33, 27.25, 79.93, 101.51];
const STORES = [[8.68, 19.61, 30.76, 33.51], [21.44, 32.5, 30.79, 33.54], [34.23, 45.44, 30.69, 33.57], [21.51, 36.86, 3.02, 5.5], [38.52, 52.49, 3.09, 5.43], [42.67, 45.44, 35.64, 72.47], [33.44, 42.84, 128.32, 131.2], [44.64, 53.91, 128.45, 131.2], [59.58, 69.54, 79.9, 93.37], [59.41, 69.5, 116.05, 126.36]];
export function treasuryStores(era = 'today') {
  const { site, g } = treasuryGroup('treasury-stores'); if (era !== 'complete') return site;
  const r = rnd(6.4), nearDoor = (x, z, e) => T_DOORS.some(([a, b, c, d]) => x > a - e && x < b + e && z > c - e && z < d + e), nearCol = (x, z, e) => Object.values(T_COLS).some((L) => L.some(([a, b]) => Math.hypot(a - T_AT[0] - x, b - T_AT[1] - z) < e));
  // one group a room or half a hall, so that only what is near is drawn
  const room = (name, [a, b, c, d], fill, far = 38) => { const fit = new Fit({ lit: (m) => lit(m, { roof: true }, 'complete'), hook, y: yT, seed: r() * 9 }); fill(fit, a, b, c, d); const o = fit.build('treasury-' + name, { far, at: [(a + b) / 2, (c + d) / 2] }); o.position.set(T_AT[0], 0, T_AT[1]); g.add(o); };
  // racks along the walls of a room, each where neither doorway nor column is in the way
  const racks = (fit, [a, b, c, d], kinds, { l = 2.3, sides = 'nsew', every = 0.9 } = {}) => { let i = 0; const one = (x, z, t) => { if (r() > every || nearDoor(x, z, 1.35) || nearCol(x, z, 0.95)) return; fit.put(W.rack(l, kinds[i++ % kinds.length], 1 + r() * 90), x, z, t, 0, [l, 0.55, 2]); }, run = (p, q, f) => { const n = Math.floor((q - p) / (l + 0.35)); for (let k = 0; k < n; k++) f(p + (k + 0.5) * (q - p) / n); };
    if (sides.includes('n')) run(a, b, (x) => one(x, c + 0.36, 0)); if (sides.includes('s')) run(a, b, (x) => one(x, d - 0.36, Math.PI)); if (sides.includes('w')) run(c + 1, d - 1, (z) => one(a + 0.36, z, Math.PI / 2)); if (sides.includes('e')) run(c + 1, d - 1, (z) => one(b - 0.36, z, -Math.PI / 2)); };
  const wide = ([a, b, c, d], n, k) => { const w = (b - a) / n; return [a + k * w, a + (k + 1) * w, c, d]; };
  for (let k = 0; k < 4; k++) { const q = wide(HALL38, 4, k); room('hall-n' + k, q, (fit, a, b, c, d) => { racks(fit, q, [0, 0, 1], { sides: 'ns' + (k ? '' : 'w') + (k > 2 ? 'e' : '') }); for (let x = a + 2.4; x < b - 1; x += 3.06) for (const z of [c + 5.2, d - 5.2]) { if (r() < 0.45 || nearCol(x, z, 0.8)) continue; r() < 0.5 ? fit.put(F.chest(), x, z, 0, 0, [1.1, 0.6]) : fit.put(W.mortars(r() * 9), x, z, r(), 0, [1.4, 0.4, 0.4]); } }, 42); }
  for (let k = 0; k < 2; k++) { const q = wide(HALL41, 2, k); room('hall-m' + k, q, (fit, a, b, c, d) => { racks(fit, q, [0, 1, 0], { sides: 'ns' + (k ? 'e' : 'w') }); for (let z = c + 4.2; z < d - 2; z += 6.18) for (let x = a + 4.2; x < b - 1; x += 3.46) { if (r() < 0.4 || nearCol(x, z, 0.8)) continue; const t = r(); t < 0.4 ? fit.put(F.chest(), x, z, 0, 0, [1.1, 0.6]) : t < 0.7 ? fit.put(W.bale(0.8, 0.5, 0.55, [0x7d342b, 0x36495f, 0xbfae88][Math.floor(r() * 3)]), x, z, r() * 0.3, 0, [0.9, 0.7]) : fit.put(F.jar(0, 1.2), x, z, 0, 0, [0.7, 0.7]); } }, 46); }
  room('archive', R33, (fit, a, b, c, d) => { racks(fit, R33, [2, 2, 0], { sides: 'nsew' }); const x = (a + b) / 2, z = (c + d) / 2; fit.put(W.tablets(2.2, 1.2, 190), x + 1.4, z, 0.1, 0, [2.2, 1.2, 0.4]); fit.put(W.tablets(1.6, 1.0, 120, 6), x - 1.7, z + 0.3, -0.2, 0, [1.6, 1, 0.4]); fit.put(F.table(), x + 3.5, z + 0.9, 0, 0, [0.7, 0.7]); fit.put(F.stool(), x + 3.6, z - 0.1, 0, 0, [0.5, 0.5]); fit.put(throne(), b - 1.6, d - 2.0, -2.2, 0, [1, 1.4, 1.8]); fit.put(F.couch(), a + 2.0, z + 1.9, 0, 0, [2, 0.9]); fit.rug(1, 1.8, 2.6, x + 3.6, z + 0.4); }, 36);
  room('hall-s', R73, (fit) => racks(fit, R73, [0, 1, 1]), 40); room('hall-w', R62, (fit) => racks(fit, R62, [1, 0, 0]), 40);
  room('entrance', [64.11, 70.75, 2.47, 5.22], (fit) => { fit.put(W.arms(1.6), 69.4, 2.9, 0, 0, [1.7, 0.9, 2]); fit.put(F.jar(0, 1), 70.2, 4.7, 0, 0, [0.6, 0.6]); }, 26);
  STORES.forEach((q, i) => room('store-' + i, q, (fit, a, b, c, d) => { const u = b - a > d - c; racks(fit, q, i & 1 ? [1, 0] : [0, 1, 0], { sides: u ? 's' : 'w', l: 2.0 }); for (let s = (u ? a : c) + 0.6; s < (u ? b : d) - 0.5; s += 0.86) { const x = u ? s : b - 0.4, z = u ? c + 0.4 : s; if (r() < 0.35 || nearDoor(x, z, 1.0) || nearCol(x, z, 0.8)) continue; fit.put(F.jar(0, 0.95 + r() * 0.35), x, z, r() * 6, 0, [0.6, 0.6]); } }, 24));
  void HT; return site;
}
export const meta = {
  id: 'persepolis-site/treasury-stores', name: { fa: 'انبارهای خزانه (کامل)', en: 'The Treasury\'s stores as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 78, d: 134, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 420000 },
};
export function build(ctx = {}) { return treasuryStores(ctx.era ?? 'complete'); }
