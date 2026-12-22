// The saddlers of the 1920s account (NOTES.md): pack saddles of felt and hide, woven bags, bridles and straps on pegs. 1920s only.
import { viewer, box, garment, pick, at, cols } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/saddle', name: { fa: 'سراجی', en: 'Saddler' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const HIDE = [[0.22, 0.1, 0.05], [0.32, 0.17, 0.08], [0.12, 0.06, 0.04]], RUG = cols('#7a2420', '#24324f', '#b0823a', '#5a2f24');
export function saddle(B, x, y, z, yaw, c, rug) {   // over its wooden stand: two flaps, a raised front and back
  const b = B.of('cloth'), co = Math.cos(yaw), si = Math.sin(yaw), o = at(z), f = (w, d, up) => (u, v) => { const a = (u - 0.5) * Math.PI * 1.15, e = (v - 0.5) * d, l = w * (0.9 + 0.1 * Math.cos(v * 6.28)), X = Math.sin(a) * l, Y = up + Math.cos(a) * l * 1.1 + 0.09 * Math.pow(Math.abs(v - 0.5) * 2, 3); return { p: [x + X * co + e * si, y + Y, z - X * si + e * co], uv: [u, v], ...o }; };
  b.sheet(10, 6, f(0.27, 0.72, 0), { col: rug, flip: true }); b.sheet(10, 6, f(0.285, 0.5, 0.03), { col: c, flip: true });
}
export function stock(B, r) {
  for (let i = 0; i < 3; i++) { box(B, 'wood', -0.85, 0.16, -0.9 - i * 1.05, 0.1, 0.55, 0.7, [0.6, 0.45, 0.3]); saddle(B, -0.85, 0.72, -0.9 - i * 1.05, 0, pick(r, HIDE), pick(r, RUG)); }
  box(B, 'wood', 0.8, 0, 0.5, 0.1, 0.6, 0.6, [0.6, 0.45, 0.3]); saddle(B, 0.8, 0.58, 0.5, 0.2, HIDE[1], RUG[0]);
  for (let i = 0; i < 9; i++) { const z = -0.6 - i * 0.38, x = 1.1, c = pick(r, HIDE), y = 2.3; for (let k = 0; k < 3; k++) { const l = 0.7 + r() * 0.6; let a = [x, y, z - 0.05]; for (let j = 1; j <= 5; j++) { const v = j / 5, e = [x - 0.02 * k, y - 4 * l * v * (1 - v), z - 0.05 + v * 0.16]; B.of('paint').bar(a, e, 0.026, { col: c, ...at(z) }); a = e; } } }
  for (let i = 0; i < 4; i++) garment(B, -0.95 + i * 0.63, 2.25, -0.04, 0, 0.5, 0.75, pick(r, RUG), { sleeves: false, flare: 1 });
  for (let i = 0; i < 3; i++) garment(B, -0.75 + i * 0.75, 2.2, -4.05, 0, 0.62, 1.3, pick(r, RUG), { sleeves: false, flare: 1 });
}
export const build = viewer(stock);
