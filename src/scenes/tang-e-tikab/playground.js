// The playground in the grove: a dark mat, turned as in the satellite picture, on a pale paved apron, and in its middle one piece of play equipment of the
// kind every Iranian park has: plastic towers with hipped roofs on steel posts, joined by a bridge, with red slides. From above one sees four pale
// roofs (pink-white), a violet-blue part in the west, red all round the eastern side and two long pale lines, a slide to the south-east and a ramp from the
// north-west; nothing else stands on the mat. The parts' exact shapes are inference.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { drape, kerb, closed } from './drape.js';
import { floorY } from './field.js';
import { MAT, APRON, PLAY_Y, PLAY_CURB } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/playground', name: { fa: 'زمین بازی', en: 'Playground' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 23, d: 29, h: 4.3 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 14000 },
};
// towers: x, z, side, floor's height, colour of the walls
const T = [[-184.4, 4.9, 1.15, 1.2, '#c6301f'], [-182.4, 5.9, 1.3, 1.5, '#c6301f'], [-184.2, 7.0, 1.2, 1.2, '#4b3f94'], [-180.4, 7.8, 1.3, 1.2, '#d2481d']];
export const PLAY = { tower: [-182.6, 6.4], r: 2.9 }, PLAY_LAMPS = [[-192.6, 4.6], [-175.6, 17.4], [-186.2, 16.9]];
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), y = PLAY_Y, red = '#c02a1c', yel = '#e3aa22', roof = '#ecc9bd', turn = 0.62;
  s.of(5).color('#ece2cc'); drape(s, APRON, () => y - 0.01, 4, 0.5); kerb(k, closed(MAT), () => y, { plain: true, h: 0.07, w: 0.14 }); kerb(k, PLAY_CURB, floorY, { plain: true, h: 0.35, w: 0.5 });
  k.of(2).color('#30353a'); drape(k, MAT, () => y + 0.03, 1); for (let i = 0; i < k.p.length; i += 3) if (Math.abs(k.p[i + 1] - y - 0.03) < 1e-6 && k.n[i + 1] > 0.9) { const v = 0.88 + 0.24 * ((Math.floor(k.p[i]) * 7 + Math.floor(k.p[i + 2]) * 13 & 3) / 3); for (let e = 0; e < 3; e++) k.c[i + e] *= v; }
  const Y0 = y + 0.03; k.of(0);
  T.forEach(([x, z, w, h, wall], n) => {
    k.at(x, Y0, z, turn); const e = w / 2, H = h + 2.05;
    for (const a of [-e, e]) for (const b of [-e, e]) { k.color('#2f5f9c').tube([[a, 0, b, 0.057], [a, H, b, 0.057]], 10); k.color(yel).tube([[a, H - 0.02, b, 0.07], [a, H + 0.05, b, 0.06]], 8); }
    k.color('#5a5e61').box(0, h - 0.035, 0, w - 0.06, 0.07, w - 0.06);
    // walls of ribbed plastic on two sides, a rail on the others
    for (let q = 0; q < 4; q++) { const c = [[0, -e], [e, 0], [0, e], [-e, 0]][q], along = q % 2 === 0; if (q === (n + 1) % 4 || q === (n + 3) % 4) continue; k.color(wall); const L = w - 0.16; k.box(c[0], h + 0.42, c[1], along ? L : 0.05, 0.72, along ? 0.05 : L); for (let i = 0; i < 5; i++) { const o = (i - 2) * L * 0.2; k.box(c[0] + (along ? o : 0), h + 0.42, c[1] + (along ? 0 : o), along ? 0.06 : 0.085, 0.66, along ? 0.085 : 0.06); } k.color(yel).box(c[0], h + 0.8, c[1], along ? L + 0.06 : 0.075, 0.06, along ? 0.075 : L + 0.06); }
    // the hipped roof: two pitches with a rolled edge and a knob
    const ring = (r, t) => [[-r, t, -r], [r, t, -r], [r, t, r], [-r, t, r]], A = ring(e + 0.24, H - 0.02), B = ring(e * 0.55, H + 0.52), C = ring(0.09, H + 0.86); k.color(roof);
    for (const [P, Q] of [[A, B], [B, C]]) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(P[j], P[i], Q[i], Q[j]); k.quad(P[i], P[j], Q[j], Q[i]); } for (let i = 0; i < 4; i++) k.tube([[...A[i], 0.035], [...A[(i + 1) % 4], 0.035]], 6); k.color(red).tube([[0, H + 0.82, 0, 0.09], [0, H + 0.95, 0, 0.11], [0, H + 1.05, 0, 0.02]], 9);
  });
  k.m = null; const P = (n, h = 0) => [T[n][0], Y0 + T[n][3] + h, T[n][1]];
  // short bridges between the towers, with rails
  for (const [a, b] of [[0, 1], [0, 2], [1, 3]]) { const A = P(a), B = P(b), L = Math.hypot(B[0] - A[0], B[2] - A[2]), d = [(B[0] - A[0]) / L, (B[2] - A[2]) / L], n = [-d[1], d[0]], N = 7; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, x = A[0] + (B[0] - A[0]) * t, z = A[2] + (B[2] - A[2]) * t, h = A[1] + (B[1] - A[1]) * t - 0.03; k.color(i % 2 ? '#8b6a45' : '#7d5e3c').box(x, h, z, L / N - 0.02, 0.045, 0.78, Math.atan2(-d[1], d[0])); } for (const e of [-0.42, 0.42]) for (const h of [0.38, 0.76]) k.color(yel).tube([[A[0] + n[0] * e, A[1] + h, A[2] + n[1] * e, 0.02], [B[0] + n[0] * e, B[1] + h, B[2] + n[1] * e, 0.02]], 6); }
  // slides: a trough along points, with round lips
  const slide = (L, col, w = 0.27) => { let O = null; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l], R = [[-w - 0.03, 0.2], [-w, 0.17], [-w * 0.75, 0.02], [0, -0.02], [w * 0.75, 0.02], [w, 0.17], [w + 0.03, 0.2]].map(([e, h]) => [p[0] + n[0] * e, p[1] + h, p[2] + n[1] * e]); if (O) for (let j = 0; j < 6; j++) { k.color(col); k.quad(O[j], O[j + 1], R[j + 1], R[j]); const dn = (q) => [q[0], q[1] - 0.025, q[2]]; k.quad(dn(O[j + 1]), dn(O[j]), dn(R[j]), dn(R[j + 1])); } O = R; }); };
  const run = (A, B, N = 10) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, v = u * u * (3 - 2 * u) * 0.75 + u * 0.25; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * u]; });
  slide(run([-183.8, Y0 + 1.22, 7.55], [-181.2, Y0 + 0.24, 10.5]), '#e6b7a6'); slide(run([-179.8, Y0 + 1.22, 8.2], [-177.8, Y0 + 0.24, 9.6], 8), red);
  { const c = [-180.9, 4.7], L = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = 2.4 - u * 5.4; L.push([c[0] + Math.cos(a) * 0.95, Y0 + 1.5 - 1.28 * u, c[1] + Math.sin(a) * 0.95]); } slide(L, red, 0.3); k.color('#2f5f9c').tube([[c[0], Y0, c[1], 0.06], [c[0], Y0 + 2.1, c[1], 0.06]], 9); }
  // the ramp of rungs from the north-west, and a ladder
  { const A = [-186.5, Y0, 2.9], B = [-184.8, Y0 + 1.2, 4.4], L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = [-(B[2] - A[2]) / L * 0.34, (B[0] - A[0]) / L * 0.34]; for (const e of [-1, 1]) k.color('#e6b7a6').tube([[A[0] + n[0] * e, A[1], A[2] + n[1] * e, 0.032], [B[0] + n[0] * e, B[1], B[2] + n[1] * e, 0.032], [B[0] + n[0] * e, B[1] + 0.7, B[2] + n[1] * e, 0.03]], 7); for (let i = 1; i < 9; i++) { const t = i / 9, m = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; k.color(yel).tube([[m[0] - n[0], m[1], m[2] - n[1], 0.022], [m[0] + n[0], m[1], m[2] + n[1], 0.022]], 6); } }
  g.add(s.mesh(stone(ctx), 'playground-apron'), k.mesh(plain(ctx), 'playground')); return g;
}
