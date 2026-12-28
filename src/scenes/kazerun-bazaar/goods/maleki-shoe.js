// The maleki of Kazerun: a long low shoe with a pointed, slightly turned-up toe. A knitted white cotton upper whitened with clay, a knitted band
// along the edge, a leather heel sewn in several colours, and a sole of pressed rag strips painted blue with indigo. 31 x 11 x 9.5 cm
// (a museum pair of the same type; the parts after the makers' own account: NOTES.md#maleki-makers).
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { at } from './kit.js';

export const meta = {
  id: 'kazerun-bazaar/maleki-shoe', name: { fa: 'ملکی کازرون', en: 'Maleki of Kazerun' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.113, d: 0.31, h: 0.095 }, sources: ['places/kazerun-bazaar/NOTES.md#maleki-makers'], budget: { tris: 260 },
};
export const WHITE = [[0.86, 0.84, 0.76], [0.8, 0.76, 0.66], [0.74, 0.68, 0.55], [0.88, 0.87, 0.81]], INDIGO = [0.045, 0.1, 0.24], HIDE = [[0.3, 0.13, 0.06], [0.24, 0.1, 0.05], [0.36, 0.2, 0.09]];
// heel to toe: place, half width, height of the upper, how far it is open, how far the sole lifts
const SHAPE = [[-0.153, 0.012, 0.05, 0, 0], [-0.146, 0.026, 0.074, 0.2, 0], [-0.115, 0.034, 0.078, 1, 0], [-0.07, 0.035, 0.08, 1, 0], [-0.03, 0.038, 0.094, 0.6, 0], [0.005, 0.043, 0.084, 0, 0], [0.05, 0.05, 0.063, 0, 0], [0.09, 0.043, 0.045, 0, 0.002], [0.125, 0.025, 0.031, 0, 0.009], [0.145, 0.012, 0.024, 0, 0.02], [0.157, 0.003, 0.016, 0, 0.035]];
const T = 0.013, K = SHAPE.length - 1, mul = (c, k) => c.map((v) => v * k);
// today's low slip-on of Kazerun: blunt round toe, plain mouth, red-brown leather sole (photos of 2009, NOTES.md#maleki-makers)
const R = [[-0.143, 0.016, 0.045, 0, 0], [-0.135, 0.03, 0.062, 0.2, 0], [-0.105, 0.036, 0.062, 1, 0], [-0.065, 0.036, 0.057, 1, 0], [-0.025, 0.039, 0.063, 0.7, 0], [0.01, 0.044, 0.067, 0, 0], [0.05, 0.047, 0.057, 0, 0], [0.085, 0.045, 0.047, 0, 0], [0.11, 0.037, 0.038, 0, 0.002], [0.128, 0.022, 0.029, 0, 0.004], [0.136, 0.006, 0.018, 0, 0.006]];
export const LEATHER = [0.3, 0.12, 0.06];
// flat: a shoe folded along its crease (0..1 of its height); over: lying on its face, sole up; leather: heel; bare: no heel yet; roll: turned about its long axis
export function maleki(B, x, y, z, yaw, { col = WHITE[0], hide = HIDE[0], flat = 1, over = false, sole = INDIGO, bare = false, pitch = 0, round = false, wedge = false, light } = {}) {
  const S = round ? R : SHAPE; if (round) { sole = LEATHER; bare = true; }
  const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), o = light || at(z), up = B.of('cloth'), p = B.of('paint'), top = T + 0.09 * flat;
  const P = (a, h, d) => { if (over) { a = -a; h = top - h; } const H = h * cp - d * sp, D = h * sp + d * cp; return [x + a * c + D * s, y + H, z - a * s + D * c]; };
  up.sheet(K, 6, (u, v) => {
    const [d, w, h, q, l] = S[Math.round(u * K)], a = v * Math.PI, t = Math.sin(a), in_ = t > 0.8 ? q : 0, e = Math.abs(Math.cos(a)), heel = !bare && d < -0.06 && e > 0.3 && t < 0.75 - (d + 0.153) * 3;
    return { p: P(-Math.cos(a) * w * (1 - 0.12 * t), l + T + (t ** 0.75 * h - in_ * 0.05) * flat, d), uv: [u * 0.31, v * 0.2], col: in_ > 0.3 ? mul(col, 0.35) : heel ? hide : v < 0.1 || v > 0.9 ? mul(col, 0.8) : col, ...o };
  }, { col });
  if (wedge) B.of('wood').bar(P(0, 0.05, -0.08), P(0, 0.17, -0.27), 0.022, { col: [0.62, 0.46, 0.28], ...o });   // the last wedge stands out of the heel
  for (const e of [-1, 1]) p.sheet(K, 1, (u, v) => { const [d, w, , , l] = S[Math.round(u * K)]; return { p: P(e * (w + 0.004), l + v * T, d), uv: [u, v], ...o }; }, { col: sole, flip: e > 0 });
  p.sheet(K, 1, (u, v) => { const [d, w, , , l] = S[Math.round(u * K)], tip = d < -0.11 || d > 0.11; return { p: P((v * 2 - 1) * (w + 0.004), l, d), uv: [u, v], col: tip ? mul(hide, 0.7) : sole, ...o }; }, { col: sole });
}
// a finished pair as it is put away: folded, upper to upper, the blue soles outwards, tied round with thread
export function folded(B, x, y, z, yaw, o = {}) {
  const f = 0.3, h = 0.042; maleki(B, x, y, z, yaw, { ...o, flat: f }); maleki(B, x + 0.006, y + h, z, yaw + 0.03, { ...o, flat: f, over: true });
  const c = Math.cos(yaw), s = Math.sin(yaw), L = o.light || at(z); for (const [a, b, d, e] of [[-0.048, 0, -0.048, h + T * 3], [0.048, 0, 0.048, h + T * 3], [-0.048, h + T * 3.2, 0.048, h + T * 3.2]]) B.of('paint').bar([x + a * c + 0.03 * s, y + b, z - a * s + 0.03 * c], [x + d * c + 0.03 * s, y + e, z - d * s + 0.03 * c], 0.003, { col: [0.6, 0.55, 0.42], ...L });
}
// side by side on a board
export function pair(B, x, y, z, yaw, o = {}) { const c = Math.cos(yaw) * 0.058, s = Math.sin(yaw) * 0.058; maleki(B, x - c, y, z + s, yaw + 0.05, o); maleki(B, x + c, y, z - s, yaw - 0.05, o); }
// one sole alone, or two tied with goat-hair cord
export function sole(B, x, y, z, yaw, n = 1, light) {
  const c = Math.cos(yaw), s = Math.sin(yaw), o = light || at(z), b = B.of('paint'); for (let k = 0; k < n; k++) { const P = (a, h, d) => [x + a * c + d * s, y + k * 0.014 + h, z - a * s + d * c], S = SHAPE, w = (d) => { let i = 1; while (i < K && S[i][0] < d) i++; const t = (d - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i - 1][1] + (S[i][1] - S[i - 1][1]) * t; }; b.sheet(9, 3, (u, v) => { const d = -0.15 + u * 0.295, q = [[-1, 0], [-1, T], [1, T], [1, 0]][Math.round(v * 3)]; return { p: P(q[0] * w(d), q[1], d), uv: [u, v], col: d < -0.11 || d > 0.11 ? mul(HIDE[0], 0.8) : mul(INDIGO, 0.85 + 0.25 * Math.sin(u * 40)), ...o }; }, { col: INDIGO, flip: false }); }
  if (n > 1) { const q = (a) => [x + a * c, y + n * 0.014 + 0.003, z - a * s]; b.bar(q(-0.045), q(0.045), 0.005, { col: [0.1, 0.08, 0.06], ...o }); }
}
export function build(ctx) { const B = new Bufs(), l = { sky: 1, lamp: 0.4 }; pair(B, 0, 0, 0, 0.5, { light: l }); folded(B, 0.3, 0, 0, 0.2, { light: l }); sole(B, -0.3, 0, 0, -0.2, 2, l); return B.meshes(mats(ctx), new Group()); }
