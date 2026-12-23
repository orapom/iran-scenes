// Salman Park's playground: a round dark rubber mat, set off its middle in a ring of blue one, and on it one row of play equipment: a tower with red
// pointed roofs, black posts, bridges with striped arches, spiral and straight slides in orange-red (salman-park-of-kazerun-12.jpg, -14.jpg, -15.jpg; the
// ring and the row's direction from the satellite picture). The equipment's hidden sides are inference.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { drape } from './drape.js';
import { groundY } from './field.js';
import { PLAYRING, PLAYMAT } from './salman-plan.js';
import { circle, kerbWall } from './salman-ground.js';
import { stone } from './stone-material.js';
export const meta = {
  id: 'tang-e-tikab/salman-playground', name: { fa: 'زمین بازی گرد پارک سلمان', en: 'Round playground of Salman Park' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 29, d: 29, h: 5.2 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 16000 },
};
// platforms along the row: x, z, floor, side
const T = [[-86.2, 260.2, 1.1, 1.3], [-84.8, 264, 1.7, 1.5], [-83.2, 268, 1.4, 1.3], [-82.4, 271.8, 2, 1.5]];
// the group as built runs 18 degrees off north about (-84.15,266); the picture has it at 13 degrees with its middle at (-82.4,267.7): it is turned and moved as one
const PIVOT = [-84.15, 266], MOVE = [-82.4, 267.7], TURN = 0.092, turned = ([x, z]) => { const dx = x - PIVOT[0], dz = z - PIVOT[1], c = Math.cos(TURN), s = Math.sin(TURN); return [MOVE[0] + dx * c - dz * s, MOVE[1] + dx * s + dz * c]; };
export const SPLAY = { a: turned([-86.6, 259.4]), b: turned([-81.6, 274]), r: 1.7 };
export function build(ctx) {
  const g = new Group(), f = new Kit(), k = new Kit(), s = new Kit(), y = groundY(PLAYRING.x, PLAYRING.z) + 0.1, red = '#d8401c', yel = '#e8b41e', blk = '#1d1f22', disc = (c, h, col) => { f.of(2).color(col); drape(f, circle(c.x, c.z, c.r, 48).slice(0, -1), (x, z) => h - (c === PLAYRING && Math.hypot(x - PLAYMAT.x, z - PLAYMAT.z) < PLAYMAT.r - 1.5 ? 0.15 : 0), 1); };
  disc(PLAYRING, y, '#a3b3ba'); disc(PLAYMAT, y + 0.05, '#3f4a50'); kerbWall(s, circle(PLAYRING.x, PLAYRING.z, PLAYRING.r + 0.15, 40), 0.16); const Y = y + 0.055;
  T.forEach(([x, z, h, w], n) => { const e = w / 2, H = h + 2.1, spire = n % 3 ? 1.95 : 1.15; k.at(x, Y, z, 0.35); k.of(0).color(blk); for (const a of [-e, e]) for (const b of [-e, e]) k.tube([[a, 0, b, 0.06], [a, H, b, 0.06]], 9); k.color('#55595c').box(0, h - 0.04, 0, w, 0.08, w);
    for (const [cx, cz, sx, sz] of [[e, 0, 0.05, w - 0.14], [-e, 0, 0.05, w - 0.14]]) { k.color(n % 2 ? '#2a66b0' : yel).box(cx, h + 0.45, cz, sx, 0.75, sz); k.color(n % 2 ? yel : '#3d8f45').box(cx * 1.03, h + 0.5, cz, sx, 0.3, sz * 0.5); }
    k.color(red); const N = 12; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283, R = e * 1.55, A = [Math.cos(a) * R, H - 0.05, Math.sin(a) * R], B = [Math.cos(b) * R, H - 0.05, Math.sin(b) * R], C = [0, H + spire, 0], nn = [Math.cos((a + b) / 2) * 0.75, 0.66, Math.sin((a + b) / 2) * 0.75]; k.color(i % 2 ? red : '#e2542a'); k.tri(A, B, C, nn); k.tri(A, B, [0, H - 0.03, 0], [0, -1, 0]); } k.color(yel).tube([[0, H + spire - 0.1, 0, 0.09], [0, H + spire + 0.05, 0, 0.1], [0, H + spire + 0.17, 0, 0.02]], 8); });
  k.m = null; const at = (n, h) => [T[n][0], Y + T[n][2] + h, T[n][1]], striped = (P, r) => { for (let i = 0; i < P.length - 1; i++) k.color(i % 2 ? red : yel).tube([[...P[i], r], [...P[i + 1], r]], 8, false); };
  // bridges with arched rails in yellow and red
  for (let n = 0; n < 3; n++) { const A = at(n, 0), B = at(n + 1, 0), L = Math.hypot(B[0] - A[0], B[2] - A[2]), d = [(B[0] - A[0]) / L, (B[2] - A[2]) / L], t = Math.atan2(-d[1], d[0]); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; k.color('#8a6a48').box(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - 0.03, A[2] + (B[2] - A[2]) * u, L / 9 - 0.03, 0.05, 0.9, t); } for (const e of [-0.48, 0.48]) striped(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [A[0] + (B[0] - A[0]) * u - d[1] * e, A[1] + (B[1] - A[1]) * u + 0.7 + 0.45 * Math.sin(u * 3.1416), A[2] + (B[2] - A[2]) * u + d[0] * e]; }), 0.055); }
  const slide = (L, w = 0.3) => { let O = null; k.color(red); L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l], R = [[-w, 0.26], [-w * 0.8, 0.05], [0, 0], [w * 0.8, 0.05], [w, 0.26]].map(([e, h]) => [p[0] + n[0] * e, p[1] + h, p[2] + n[1] * e]); if (O) for (let j = 0; j < 4; j++) { k.quad(O[j], O[j + 1], R[j + 1], R[j]); const q = (v) => [v[0], v[1] - 0.03, v[2]]; k.quad(q(O[j + 1]), q(O[j]), q(R[j]), q(R[j + 1])); } O = R; }); };
  const run = (A, B, N = 10) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, v = u * u * (3 - 2 * u) * 0.75 + u * 0.25; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * u]; });
  slide(run([-84, Y + 1.72, 264.2], [-80.8, Y + 0.2, 263])); slide(run([-83.9, Y + 1.42, 268.2], [-86.8, Y + 0.2, 269.2])); slide(run([-86.9, Y + 1.12, 260], [-89, Y + 0.2, 259.2]));
  for (const [cx, cz, h, dir, a0] of [[-81.1, 272.9, 2, 1, 2.6], [-86, 265.2, 1.7, -1, 0.3]]) { slide(Array.from({ length: 27 }, (_, i) => { const u = i / 26, a = a0 + dir * u * 7.4; return [cx + Math.cos(a) * 0.72, Y + h - (h - 0.2) * u, cz + Math.sin(a) * 0.72]; }), 0.32); k.color(blk).tube([[cx, Y, cz, 0.07], [cx, Y + h + 1, cz, 0.07]], 9); }
  // a ladder at the north end
  { const [x, z, h] = T[0]; for (const e of [-0.32, 0.32]) k.color(blk).tube([[x + e - 0.5, Y, z - 1.5, 0.03], [x + e, Y + h, z - 0.68, 0.03], [x + e, Y + h + 0.8, z - 0.68, 0.03]], 6); for (let i = 1; i < 5; i++) { const u = i / 5; k.color(yel).tube([[x - 0.32 - 0.5 * (1 - u), Y + h * u, z - 1.5 + 0.82 * u, 0.022], [x + 0.32 - 0.5 * (1 - u), Y + h * u, z - 1.5 + 0.82 * u, 0.022]], 6); } }
  g.add(s.mesh(stone(ctx), 'salman-playground-kerb'), f.mesh(plain(ctx), 'salman-play-mat')); { const m = k.mesh(plain(ctx), 'salman-playground'), t = turned([0, 0]); m.rotation.y = -TURN; m.position.set(t[0], 0, t[1]); g.add(m); } return g;
}
