// The tall pines of the plots (commons-45, -48, -03): Aleppo-type, 12-17 m, a straight grey trunk bare for a third of its height, then
// uneven arms carrying soft clouds of long yellow-green needles, open between them.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown, puffs } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/pine', name: { fa: 'کاج', en: 'Pine' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 7, h: 15 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes', 'places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 90000 },
};
function tree(seed, { h, w, bare, lean }) {
  const r = rng(seed), list = [], arms = [], ax = (y) => [Math.sin(y * 0.35 + seed) * 0.16 + lean * y / h, Math.cos(y * 0.3 + seed) * 0.14];
  for (let y = bare, i = 0; y < h; y += 0.42 + r() * 0.5, i++) for (let k = 0; k < 3; k++) {
    const t = (y - bare) / (h - bare), a = i * 2.1 + k * 2.09 + r() * 1.6, R = w * Math.sqrt(Math.max(0.03, 1 - t * 0.9)) * (0.45 + 0.6 * r()) * (t < 0.12 ? 0.7 : 1), [cx, cz] = ax(y), up = 0.12 + 0.35 * t;
    if (r() < 0.24) continue; const e = new Vector3(cx + Math.cos(a) * R, y + R * up + (r() - 0.5) * 0.9, cz + Math.sin(a) * R); arms.push({ y, a: [cx, y - 0.2, cz], b: e, r: 0.075 * (1 - t * 0.6) }); const s = 0.62 + r() * 0.42;
    list.push({ c: e, r: new Vector3(s * 1.1, s * 0.88, s * 1.1) }); for (const [f, g, b] of [[0.8, 0.34, 0.8], [0.6, -0.3, 0.9], [0.42, 0.24, 0.8]]) if (R * f > 0.55) list.push({ c: new Vector3(cx + Math.cos(a + g) * R * f, y + R * up * f + 0.06 + (r() - 0.5) * 0.9, cz + Math.sin(a + g) * R * f), r: new Vector3(s * b, s * 0.8, s * b) });
  }
  const mid = new Vector3(0, bare + (h - bare) * 0.4, 0), col = (q, k, o) => { const l = (0.4 + 0.6 * k) * (0.75 + 0.5 * q()); return q() < 0.03 ? [0.24 * l, 0.16 * l, 0.07 * l] : [(0.15 + 0.05 * o.y) * l, (0.205 + 0.05 * o.y) * l, 0.088 * l]; };
  const lods = [[30000, 0.7, 9], [10500, 1.1, 6], [3300, 1.65, 4], [1800, 1.9, 3]].map(([count, k, sides], L) => {
    const q = rng(seed + 5), C = new Crown('blade'); if (L > 1) for (const f of list) if (q() < 0.6) C.core(f.c, f.r.clone().multiplyScalar(L > 2 ? 0.9 : 0.5), L > 2 ? [0.055, 0.08, 0.034] : [0.06, 0.088, 0.036], q, L > 1 ? 4 : 6, true);
    puffs(C, list, mid, { count, len: 0.27 * k, wid: 0.045 * k * (L ? 1.25 : 1), hang: 0.1, col, bend: 0.6, open: 0.4, along: 0.9 }, q);
    const W = new Mould(), T = []; for (let j = 0; j <= 7; j++) { const y = j / 7 * h * 0.97, [cx, cz] = ax(y); T.push([cx, y - (j ? 0 : 0.15), cz, (0.24 - 0.2 * j / 7) * (j ? 1 : 1.35)]); } W.tube(L > 1 ? [T[0], T[3], T[7]] : T, sides, '#ffffff');
    if (L < 3) for (const b of arms) if (L < 2 || q() < 0.5) W.tube([[...b.a, b.r], [(b.a[0] + b.b.x) / 2, (b.a[1] + b.b.y) / 2 - 0.12, (b.a[2] + b.b.z) / 2, b.r * 0.7], [b.b.x, b.b.y, b.b.z, b.r * 0.25]], L ? 3 : 5, '#cfc4b6');
    return { leaf: C.geometry(), fill: C.inner?.geometry(), wood: W.geometry() };
  });
  return { lods, w: w + 1, r: Math.max(w + 1, h * 0.52), y: h / 2, foot: 0.33 };
}
export const kinds = () => [tree(611, { h: 14.2, w: 3.7, bare: 4.6, lean: 0.5 }), tree(627, { h: 12.2, w: 4, bare: 3.4, lean: -0.7 }), tree(645, { h: 15, w: 3.2, bare: 5.6, lean: 0.2 })];
export const looks = { leaf: { gloss: 0.03, through: 0.5, under: 0.1 }, bark: 'pine', sway: 0.09, flutter: 0.006, dist: [17, 34, 70] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
