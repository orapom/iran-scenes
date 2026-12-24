// The bank of earth against the terrace's southern wall, today only: what is left of the Chicago expedition's spoil of 1932-39, which hid the wall's eastern half and has been taken away bit by bit since 2017 (the base's
// newsletters 6, p. 10, and 15, p. 5: M). Its line and breadth: the satellite, a strip of pale freshly turned soil along the foot from tx 80 to the garden (±2 m); its height ours, growing eastward to the yard's level.
import { Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { landH } from './ground.js';
import { casts, hook, roomSoil, stone } from './treasury-stone.js';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wallZ = (x) => 361.5 + (x - 77.5) * 0.5 / 61.5;   // the wall's face (frame.js, OUTLINE)
const H = (x, d) => { const top = 5.0 * ss(80, 134, x) * (0.8 + 0.4 * vn(x * 0.11, 3, 1)), w = 3 + 8.5 * ss(80, 130, x), lump = 0.5 * (vn(x * 0.45, d * 0.45, 7) - 0.5) + 0.16 * (vn(x * 1.6, d * 1.6, 2) - 0.5); return top * (1 - ss(1.2, w, d)) + lump * ss(0.2, 1.5, top) * (1 - ss(w * 0.7, w + 2, d)); };
export function southBank(era = 'today') {
  const site = terraceGroup('court-south-bank'); if (era === 'complete') return site; const b = new SB(), st = new SB(), r = rnd(6.6), Y = (x, d) => { const z = wallZ(x) + d; return landH(x, z) + H(x, d) - 0.35 * ss(8, 14, d) - 0.3 * (1 - ss(78, 84, x)); };
  b.grid((s, t) => { const x = 78 + 61.5 * s, d = -0.6 + 15 * t * t * 0.6 + 15 * t * 0.4; return [x, Y(x, Math.max(0, d)), wallZ(x) + d]; }, 82, 22, [0, 1, 0]);
  for (let i = 0; i < 90; i++) { const x = 84 + r() * 54, d = 0.6 + r() * 11, k = 0.08 + r() * r() * 0.32, y = Y(x, d), z = wallZ(x) + d; if (H(x, d) < 0.15) continue; st.rock(x - k, x + k, y - k * 0.4, y + k * 0.7, z - k * 0.8, z + k * 0.8, { id: r(), fin: 1, amp: k * 0.3, wear: 0.03, step: Math.max(0.09, k * 0.8), seed: i }); }
  for (const [q, m, n] of [[b, roomSoil(), 'court-south-bank-earth'], [st, stone({ seed: 9.1 }), 'court-south-bank-stones']]) { const o = new Mesh(q.build(), m); o.name = n; casts(o); hook(o); site.add(o); }
  return site;
}
export const meta = {
  id: 'persepolis-site/south-bank', name: { fa: 'خاکریز پای دیوار جنوبی', en: 'The bank at the southern wall' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 61.5, d: 15, h: 6 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 24000 },
};
export function build(ctx = {}) { return southBank(ctx.era); }
