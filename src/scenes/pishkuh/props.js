// Pishkuh's street furniture, drawn into a Kit wherever a part needs one: the tall white lamps with one or two arms,
// the promenade's twin cone lamps, the upper garden's black bow lamps, benches, sheet-roofed picnic booths, sunshades,
// the small sedans and the blue pickup that stand round the square. Sizes from the photographs (NOTES.md, "Props").
import { Kit } from './kit.js';
import { shared } from './shared.js';

export const meta = {
  id: 'pishkuh/props', name: { fa: 'چراغ‌ها، نیمکت‌ها، آلاچیق و خودروها', en: 'Lamps, benches, booths and cars' }, kind: 'prop', place: 'pishkuh', made: 'code',
  size: { w: 26, d: 4.4, h: 9.9 }, sources: ['places/pishkuh/NOTES.md#props'], budget: { tris: 6000 },
};
// each lamp returns its heads [x, y, z, warm] so the night can light them
export function lampTall(K, x, y, z, dir, { h = 9, arms = 1, reach = 1.7 } = {}) {
  K.cyl('metal', x, y - 0.3, z, 0.1, 0.05, h + 0.3, 8, { cap: false }); const L = [];
  for (let k = 0; k < arms; k++) { const a = dir + k * Math.PI, s = Math.sin(a), c = Math.cos(a), hx = x + s * reach, hz = z + c * reach, hy = y + h + 0.45;
    K.bar('metal', [x, y + h - 0.05, z], [hx, hy, hz], 0.035, 6); K.box('metal', hx + s * 0.25, hy - 0.02, hz + c * 0.25, 0.24, 0.13, 0.7, a); K.box('lampHead', hx + s * 0.28, hy - 0.07, hz + c * 0.28, 0.18, 0.05, 0.5, a); L.push([hx + s * 0.28, hy - 0.1, hz + c * 0.28, 1]); }
  return L;
}
export function lampTwin(K, x, y, z, dir) {
  K.cyl('metal', x, y, z, 0.07, 0.045, 3.3, 8, { cap: false }); const L = [];
  for (const s of [-1, 1]) { const hx = x + Math.sin(dir) * 0.42 * s, hz = z + Math.cos(dir) * 0.42 * s; K.bar('metal', [x, y + 3.2, z], [hx, y + 3.3, hz], 0.03, 5); K.cyl('lampHeadW', hx, y + 3.28, hz, 0.09, 0.3, 0.34, 8, { cap: false }); K.cyl('metal', hx, y + 3.62, hz, 0.3, 0.02, 0.16, 8, { cap: false }); L.push([hx, y + 3.45, hz, 0]); }
  return L;
}
export function lampBow(K, x, y, z, dir) {
  const s = Math.sin(dir), c = Math.cos(dir); K.cyl('black', x, y, z, 0.05, 0.04, 3.4, 6, { cap: false }); let p = [x, y + 3.4, z];
  for (let i = 1; i <= 6; i++) { const a = i / 6 * 1.45, q = [x + s * (1 - Math.cos(a)) * 1.5, y + 3.4 + Math.sin(a) * 1.05, z + c * (1 - Math.cos(a)) * 1.5]; K.bar('black', p, q, 0.035, 5); p = q; }
  K.box('yellow', p[0] + s * 0.3, p[1] - 0.02, p[2] + c * 0.3, 0.16, 0.07, 0.75, dir); K.box('lampHead', p[0] + s * 0.3, p[1] - 0.05, p[2] + c * 0.3, 0.12, 0.03, 0.6, dir);
  return [[p[0] + s * 0.3, p[1] - 0.05, p[2] + c * 0.3, 1]];
}
export function bench(K, x, y, z, rot, m = 'blue') {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  for (let k = 0; k < 3; k++) { const [a, b] = at(0, -0.16 + k * 0.16); K.box(m, a, y + 0.42, b, 1.7, 0.04, 0.12, rot); } for (let k = 0; k < 3; k++) { const [a, b] = at(0, -0.3 - k * 0.03); K.box(m, a, y + 0.56 + k * 0.14, b, 1.7, 0.1, 0.03, rot); }
  for (const u of [-0.75, 0.75]) { const [a, b] = at(u, -0.02); K.box('black', a, y, b, 0.05, 0.42, 0.4, rot); const [e, f] = at(u, -0.32); K.box('black', e, y + 0.4, f, 0.05, 0.54, 0.05, rot); }
}
// a picnic booth: a railed box on posts under a ridged sheet roof
export function booth(K, x, y, z, rot, w = 3, d = 2.6) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c], p = (u, h, v) => { const [a, b] = at(u, v); return [a, y + h, b]; };
  for (const u of [-1, 1]) for (const v of [-1, 1]) { const [a, b] = at(u * w / 2, v * d / 2); K.box('black', a, y, b, 0.06, 2.35, 0.06, rot); }
  K.box('coping', x, y, z, w - 0.1, 0.3, d - 0.1, rot); for (const v of [-1, 1]) { const [a, b] = at(0, v * d / 2); K.box('coping', a, y + 0.3, b, w, 0.42, 0.06, rot); } { const [a, b] = at(-w / 2, 0); K.box('coping', a, y + 0.3, b, 0.06, 0.42, d, rot); }
  const e = 0.35, A = p(-w / 2 - e, 2.3, -d / 2 - e), B = p(w / 2 + e, 2.3, -d / 2 - e), C = p(w / 2 + e, 2.3, d / 2 + e), D = p(-w / 2 - e, 2.3, d / 2 + e), R = p(-w / 2 - e, 2.85, 0), Q = p(w / 2 + e, 2.85, 0);
  K.face('sheet', [D, C, Q, R]); K.face('sheet', [B, A, R, Q]); K.face('sheet', [C, B, Q]); K.face('sheet', [A, D, R]);
}
export function sunshade(K, x, y, z) { K.cyl('yellow', x, y, z, 0.05, 0.05, 2.3, 6); K.cyl('yellow', x, y + 2.1, z, 1.5, 0.05, 0.42, 8, { smooth: false }); K.cyl('blue', x, y, z, 0.4, 0.5, 0.72, 10); }
// a small three-box or hatchback sedan, 4 m long, in the colour of material m; pick: a pickup with a high bed
export function car(K, x, y, z, rot, m = 'carWhite', pick = false) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, h, v) => [x + u * c + v * s, y + h, z - u * s + v * c];           // u across, v along (+ the nose)
  const W = 0.8, prof = pick ? [[-2.15, 0.5], [-2.15, 0.95], [0.1, 0.95], [0.1, 1.0], [0.95, 0.98], [2.05, 0.86], [2.15, 0.5]] : [[-1.95, 0.42], [-2.0, 0.92], [-1.3, 0.98], [0.75, 0.94], [1.85, 0.78], [1.97, 0.42]];
  const cab = pick ? [[0.05, 1.0], [0.12, 1.62], [0.75, 1.64], [1.2, 0.98]] : [[-1.75, 0.96], [-1.15, 1.4], [0.15, 1.43], [0.95, 0.93]];
  const side = (P, w0, w1, mat) => { for (const q of [-1, 1]) { const F = P.map(([v, h], i) => at(q * (i === 0 || i === P.length - 1 ? w0 : w1), h, v)); K.face(mat, q > 0 ? F.slice().reverse() : F); } };
  const skin = (P, w, mat, from = 0, to = P.length - 1, w2 = w) => { for (let i = from; i < to; i++) { const [a, b] = [P[i], P[i + 1]], wa = i === 0 ? w : w2, wb = i + 1 === P.length - 1 ? w : w2; K.face(mat, [at(wa, a[1], a[0]), at(-wa, a[1], a[0]), at(-wb, b[1], b[0]), at(wb, b[1], b[0])].reverse()); } };
  side(prof, W, W, m); skin(prof, W, m); K.face('dark', [at(-W, 0.42, -1.95), at(W, 0.42, -1.95), at(W, 0.42, 1.95), at(-W, 0.42, 1.95)].reverse());
  side(cab, 0.74, 0.6, 'carGlass'); skin(cab, 0.74, 'carGlass', 0, cab.length - 1, 0.6); K.face(m, [at(0.6, cab[1][1] + 0.02, cab[1][0]), at(-0.6, cab[1][1] + 0.02, cab[1][0]), at(-0.6, cab[2][1] + 0.02, cab[2][0]), at(0.6, cab[2][1] + 0.02, cab[2][0])].reverse());
  for (const q of [-1, 1]) for (const [a, b] of pick ? [[cab[1], cab[0]], [cab[2], cab[3]]] : [[cab[1], cab[0]], [cab[2], cab[3]]]) K.bar(m, at(q * 0.61, a[1], a[0]), at(q * 0.75, b[1], b[0]), 0.035, 4);
  if (!pick) for (const q of [-1, 1]) K.bar(m, at(q * 0.62, 1.41, -0.45), at(q * 0.76, 0.95, -0.4), 0.04, 4);
  else { for (const q of [-1, 1]) K.box(m, ...at(q * 0.78, 0.95, -1.0), 0.05, 0.55, 2.2, rot); K.box(m, ...at(0, 0.95, -2.1), 1.6, 0.55, 0.05, rot); }
  K.box('dark', ...at(0, 0.4, pick ? 2.12 : 1.95), 1.5, 0.2, 0.12, rot); K.box('dark', ...at(0, 0.4, pick ? -2.15 : -1.98), 1.5, 0.2, 0.12, rot);
  for (const q of [-1, 1]) { K.box('red', ...at(q * 0.62, 0.68, pick ? -2.16 : -1.98), 0.26, 0.16, 0.06, rot); K.box('boardWhite', ...at(q * 0.58, 0.62, pick ? 2.1 : 1.93), 0.3, 0.14, 0.06, rot);
    for (const v of [-1.2, 1.25]) { K.bar('black', at(q * 0.6, 0.29, v), at(q * 0.82, 0.29, v), 0.29, 12); for (const [r, mat, o] of [[0.29, 'black', 0.82], [0.17, 'metal', 0.825]]) { const F = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; F.push(at(q * o, 0.29 + Math.sin(a) * r, v + Math.cos(a) * r)); } K.face(mat, q > 0 ? F.reverse() : F); } } }
}
// the props in a row, for the part viewer
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(); lampTall(K, -12, 0, 0, 1.57, { arms: 2 }); lampTwin(K, -8, 0, 0, 1.57); lampBow(K, -6, 0, 0, 1.57); bench(K, -3.5, 0, 0, 0); booth(K, 0, 0, 0, 0); sunshade(K, 4, 0, 0); car(K, 7, 0, 0, 0); car(K, 10.5, 0, 0, 0, 'carBlue', true);
  return K.group(M);
}
