// The pale two-storey house at the corner of Abuzar Street beside the fruit market (com-sang-farsh-fruit-and-vegetable-market shows its upper part over the
// market's roof; outline from the satellite image): brown brick panels between white pilasters, a deep white cornice, a parapet of long brick panels between groups of short flat ribs, a plain
// side wall of white slabs along the market. Its ground floor was not seen: shutters INFERRED.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { en, front, sheet } from './north-kit.js';
export const meta = {
  id: 'kazerun-bazaar/balustrade-house', name: { fa: 'خانهٔ نرده‌دار کنار میدان‌بار', en: 'House with a balustrade beside the fruit market' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 11.4, d: 10.6, h: 8 }, sources: ['places/kazerun-bazaar/NOTES.md#sang-farsh-market'], budget: { tris: 3000 },
};
export const OUTLINE = en([[-133, 13.6], [-124.8, 5.7], [-131.5, -1.6], [-139.8, 6.2]]);
export const inBalustrade = (x, z, pad = 0) => { for (let i = 0; i < 4; i++) { const a = OUTLINE[i], b = OUTLINE[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l < -pad) return false; } return true; };
const WHITE = [0.82, 0.8, 0.75], BRICK = [0.3, 0.21, 0.15], H = 6.9;
export function balustradeHouse(B) {
  const O = OUTLINE, w = (k) => ({ col: WHITE.map((v) => v * k), lamp: 0.3 });
  [front(B, O[1], O[0]), front(B, O[0], O[3]), front(B, O[2], O[1]), front(B, O[3], O[2])].forEach((f, s) => {
    f.q('white', 0, -0.05, f.L, H, 0, w(s > 1 ? 0.85 : 1)); const n = Math.round(f.L / 2.9), W = f.L / n;
    if (s === 0 || s === 2) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * W; f.bx('shutter', u, 0.05, W - 0.6, 2.7, 0, 0.05, { col: [0.75, 0.75, 0.73], lamp: 0.4 }); f.bx('metal', u, 2.75, W - 0.5, 0.32, 0, 0.28, { col: [0.5, 0.5, 0.48], lamp: 0.4 });
      f.bx('brick', u, 4.1, W - 0.5, 2.3, 0, 0.04, { col: [0.33, 0.29, 0.28], lamp: 0.2 }); f.bx('body', u, 4.5, 1.2, 1.5, 0.04, 0.06, { col: [0.03, 0.04, 0.045], lamp: 0.2 }); for (const e of [-0.6, 0, 0.6]) f.bx('paint', u + e, 4.5, 0.06, 1.5, 0.05, 0.1, { col: [0.6, 0.6, 0.58] }); for (const y of [4.47, 5.97]) f.bx('paint', u, y, 1.28, 0.06, 0.05, 0.1, { col: [0.6, 0.6, 0.58] });
    } else for (let y = 1.15; y < H; y += 1.15) f.bx('paint', f.L / 2, y, f.L, 0.015, 0, 0.006, { col: [0.45, 0.44, 0.4] });
    if (s === 0 || s === 2) for (let i = 0; i <= n; i++) f.bx('white', Math.min(f.L - 0.18, Math.max(0.18, i * W)), 0, 0.36, H, 0, 0.16, w(1.04)); f.bx('white', f.L / 2, 3.35, f.L + 0.2, 0.3, 0, 0.24, w(1)); f.bx('white', f.L / 2, H - 0.25, f.L + 0.4, 0.2, -0.1, 0.3, w(1)); f.bx('white', f.L / 2, H - 0.05, f.L + 0.7, 0.14, -0.1, 0.45, w(1.05));
    if (s === 1) { f.bx('white', f.L / 2, H, f.L, 0.95, -0.2, 0, w(0.97)); return; }   // plain parapet along the market
    f.bx('white', f.L / 2, H, f.L, 0.95, -0.2, -0.06, w(0.92)); f.bx('white', f.L / 2, H + 0.05, f.L + 0.1, 0.1, -0.1, 0.1, w(1));
    for (let i = 0; i < n; i++) f.bx('brick', (i + 0.5) * W, H + 0.17, W - 0.86, 0.62, -0.08, 0.02, { col: [0.27, 0.245, 0.24], lamp: 0.2 });   // long panels of dark brick
    for (let i = 0; i <= n; i++) for (let k = -1.5; k < 2; k++) { const u = i * W + k * 0.2 + (i === 0 ? 0.42 : i === n ? -0.42 : 0); f.bx('white', u, H + 0.15, 0.1, 0.66, -0.08, 0.06, w(1)); }   // four short flat ribs between them
    f.bx('white', f.L / 2, H + 0.81, f.L + 0.2, 0.08, -0.15, 0.13, w(0.95)); f.bx('white', f.L / 2, H + 0.89, f.L + 0.4, 0.12, -0.2, 0.22, w(1.05));
  });
  sheet(B, 'house', O, H, [0.72, 0.7, 0.64]); const c = O.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); B.of('white').box(c[0], H, c[1], 2.6, 2.2, 2.4, { yaw: 0.8, ...w(0.95) }); B.of('metal').bar([c[0] + 3, H, c[1]], [c[0] + 3, H + 3.2, c[1]], 0.05, { col: [0.3, 0.3, 0.3] }); B.of('metal').bar([c[0] + 2.4, H + 3, c[1]], [c[0] + 3.6, H + 3, c[1]], 0.03, { col: [0.3, 0.3, 0.3] });
}
export function balustradeAt(M) { const B = new Bufs(), g = new Group(); g.name = 'balustrade house'; balustradeHouse(B); return B.meshes(M, g); }
export function build(ctx) { const g = balustradeAt(mats(ctx)), o = new Group(); g.position.set(132, 0, 6); o.add(g); return o; }
