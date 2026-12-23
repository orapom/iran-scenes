// The lesser toys of the playground: a double swing on an A-frame, a seesaw for two pairs, two animals on springs. Kinds and places are guesses
// (D): the usual ones of a town playground; from the air only small pale things are seen north of the towers.
import { Group } from 'three';
import { shared, matt } from '../context.js';
import { Mould } from '../geom.js';

export const meta = {
  id: 'bagh-e-nazar/play-small', name: { fa: 'تاب، الاکلنگ و اسب فنری', en: 'Swings, seesaw and spring animals' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 8.4, d: 7, h: 2.4 }, sources: ['places/bagh-e-nazar/NOTES.md#playground'], budget: { tris: 12000 },
};
const red = '#c2281f', yel = '#e0a91b', blue = '#22509a', grey = '#8b8e8e';
function swings(M, x, z) {
  const h = 2.3, w = 1.75; for (const s of [-1, 1]) { for (const q of [-1, 1]) M.tube([[x + s * (w + 0.15), 0, z + q * 0.85, 0.032], [x + s * w, h - 0.02, z + q * 0.05, 0.032]], 10, blue).lathe(x + s * (w + 0.15), z + q * 0.85, [[0.08, 0], [0.08, 0.012], [0.03, 0.014]], grey, 10); M.tube([[x + s * (w + 0.09), 0.9, z - 0.52, 0.02], [x + s * (w + 0.09), 0.9, z + 0.52, 0.02]], 8, blue); } M.tube([[x - w - 0.05, h, z, 0.036], [x + w + 0.05, h, z, 0.036]], 12, yel);
  [[-0.85, 0.12], [0.85, -0.05]].forEach(([a, sw], k) => { const X = x + a, y = 0.48, Z = z + sw; for (const s of [-0.21, 0.21]) { M.lathe(X + s, z, [[0.045, h - 0.05], [0.045, h + 0.05]], grey, 10); const n = 34; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, p = (q) => [X + s, h - 0.06 - (h - 0.06 - y) * q, z + sw * q]; const A = p(t), B = p(u); if (i % 2) M.box(A[0] - 0.009, A[0] + 0.009, B[1], A[1], A[2] - 0.003, A[2] + 0.003, grey); else M.box(A[0] - 0.003, A[0] + 0.003, B[1], A[1], A[2] - 0.009, A[2] + 0.009, grey); } }
    if (k) { M.box(X - 0.2, X + 0.2, y - 0.02, y + 0.012, Z - 0.13, Z + 0.13, '#1f2123', { bottom: true }).box(X - 0.2, X + 0.2, y + 0.012, y + 0.25, Z - 0.14, Z - 0.115, '#1f2123'); M.tube([[X - 0.2, y + 0.22, Z - 0.12, 0.013], [X - 0.2, y + 0.22, Z + 0.14, 0.013], [X + 0.2, y + 0.22, Z + 0.14, 0.013], [X + 0.2, y + 0.22, Z - 0.12, 0.013]], 7, red); } else for (let i = 0; i < 8; i++) { const g = (q) => { const t = q / 8 * 2 - 1; return [X + t * 0.21, y - 0.05 * (1 - t * t)]; }, [a0, b0] = g(i), [a1, b1] = g(i + 1); M.quad([a0, b0, Z + 0.09], [a1, b1, Z + 0.09], [a1, b1, Z - 0.09], [a0, b0, Z - 0.09], '#1f2123'); } });
}
function seesaw(M, x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), tilt = 0.16, at = (a, y, b) => [x + a * c - b * s, y + a * tilt, z + a * s + b * c]; for (const q of [-1, 1]) M.tube([at(-0.25, 0.04, q * 0.2), at(0, 0.56, q * 0.13), at(0.25, -0.04, q * 0.2)].map((p) => [...p, 0.028]), 9, blue); M.tube([[...at(0, 0.56, -0.2), 0.03], [...at(0, 0.56, 0.2), 0.03]], 10, grey).tube([[...at(-1.55, 0.6, 0), 0.042], [...at(1.55, 0.6, 0), 0.042]], 12, yel);
  for (const e of [-1, 1]) for (const d of [1.42, 0.92]) { const [X, Y, Z] = at(e * d, 0.655, 0); M.turned(X, Z, rot, 0.26, 0.24, Y - 0.012, Y + 0.02, red); const h = at(e * (d - 0.24), 0.62, 0), g = at(e * (d - 0.24), 0.9, 0); M.tube([[...h, 0.014], [...g, 0.014]], 7, red).tube([[...at(e * (d - 0.24), 0.9, -0.15), 0.015], [...at(e * (d - 0.24), 0.9, 0.15), 0.015]], 8, '#1f2123'); } for (const e of [-1, 1]) { const [X, , Z] = at(e * 1.45, 0, 0); M.lathe(X, Z, [[0.13, 0], [0.13, 0.09], [0.1, 0.11], [0.001, 0.11]], '#26282a', 12); }
}
// a flat animal cut from board, both sides painted, on a coil spring: outline in its own plane
function springer(M, x, z, rot, line, col, eye) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (a, y, b) => [x + a * c - b * s, y, z + a * s + b * c], n = 60; M.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, g = t * 6.283 * 5.5; return [x + Math.cos(g) * 0.075, 0.03 + t * 0.32, z + Math.sin(g) * 0.075, 0.012]; }), 6, '#33363a').lathe(x, z, [[0.13, 0], [0.13, 0.02], [0.001, 0.022]], grey, 12).turned(x, z, rot, 0.34, 0.2, 0.35, 0.37, grey);
  for (const b of [-0.075, 0.075]) { const m = [0, 0]; line.forEach((p) => { m[0] += p[0] / line.length; m[1] += p[1] / line.length; }); line.forEach((p, i) => { const q = line[(i + 1) % line.length], A = at(p[0], p[1], b), B = at(q[0], q[1], b), C = at(...m, b); M.quad(A, B, C, C, col); const k = b > 0 ? 0.02 : -0.02; M.quad(A, B, at(q[0], q[1], b + k), at(p[0], p[1], b + k), '#d9d3bf').quad(at(p[0], p[1], b + k), at(q[0], q[1], b + k), at(...m, b + k), at(...m, b + k), col); }); const e = at(...eye, b + Math.sign(b) * 0.024); M.tube([[...at(...eye, b), 0.02], [...e, 0.02]], 8, '#17181a', { end: true }); }
  M.turned(...[at(-0.08, 0, 0)].flatMap((p) => [p[0], p[2]]), rot, 0.26, 0.2, 0.66, 0.69, '#1f2123').tube([[...at(0.17, 0.86, -0.2), 0.014], [...at(0.17, 0.86, 0.2), 0.014]], 8, yel).tube([[...at(0.08, 0.5, -0.2), 0.014], [...at(0.08, 0.5, 0.2), 0.014]], 8, yel);
}
const HORSE = [[-0.32, 0.4], [-0.3, 0.66], [-0.4, 0.78], [-0.24, 0.72], [0.02, 0.68], [0.1, 0.9], [0.17, 1.04], [0.21, 0.99], [0.4, 0.86], [0.38, 0.79], [0.26, 0.8], [0.27, 0.62], [0.36, 0.42], [0.2, 0.38], [0, 0.46], [-0.16, 0.38]], DUCK = [[-0.3, 0.42], [-0.4, 0.68], [-0.2, 0.64], [0.02, 0.66], [0.09, 0.88], [0.2, 0.98], [0.32, 0.92], [0.44, 0.85], [0.31, 0.8], [0.32, 0.58], [0.2, 0.4]];
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(); swings(M, 0.4, -2.2); seesaw(M, 3.4, 1.5, 1.45); springer(M, -3.4, 11.4, 0.5, HORSE, '#c2281f', [0.27, 0.91]); springer(M, -2.0, 12.6, 1.2, DUCK, '#d8b51f', [0.24, 0.91]);
  const m = M.mesh(matt(S, 'playsmall', { grain: 0.14, size: 0.5, stain: 0.12 }, { side: 2 }), { name: 'toys' }); G.add(m); G.userData.solids = [m]; return G;
}
