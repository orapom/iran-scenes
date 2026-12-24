// The vault inside each side iwan, behind its broad arch (v-jKi5c-126.4 brightened, bl18, c2017-4): it rises over four wall arches, green tile with thin dark ribs that run from wall to wall, cross one another and leave a
// round field in the middle, where a sun hangs over the lamp; on each side wall a tall green panel with an oval sun, on the back wall green corners with small vases. Number and course of the ribs: read off the rear half of the
// vault, the front half taken as its mirror image (C). Local frame as in sides.js: x along the wall, the face at z = 0, the iwan behind it.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { disc, khatai, lotus, ring, rosette } from './khatai.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-vault', name: { fa: 'طاق درون ایوان‌های کناری', en: "The side iwans' ribbed vault" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.36, d: 3.15, h: 5.2 },
  sources: ['reference photos v-jKi5c-126.4, bl18, c2017-4 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-great-band'], budget: { tris: 2200, textures: 2 },
};
const FOOT = { front: 7.5, back: 5.6 }, HB = 3.85, HS = 2.45, lerp = (a, b, t) => a + (b - a) * t;
export const LUNETTE = { w: 3.15, y0: 5.05, h: 4.5 };
const backBump = (a) => HB * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 1.75)), 0.6), sideBump = (t) => HS * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.1)), 0.6);
export const backLine = (hw, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.cos(i / n * Math.PI); return [a * hw, FOOT.back + backBump(a)]; });   // the back wall's arch, from left to right
const sideTop = (t) => lerp(FOOT.front, FOOT.back, t) + sideBump(t);   // t: 0 behind the broad arch, 1 at the back wall
export function lunetteLine(L, n = 24) { const P = [[0, LUNETTE.y0]]; for (let i = 0; i <= n; i++) { const t = (1 - Math.cos(i / n * Math.PI)) / 2; P.push([t * L, sideTop(t)]); } P.push([L, LUNETTE.y0]); return P; }   // of the wall, L long, from front to back
// the vault over x = -hw..hw, z = -z0 .. -z1; o: the broad arch before it
export function vault(o, z0, z1, n = 36, m = 24) {
  const hw = o.w / 2, A = arch({ ...o, x: 0 }, 16).filter((p) => p[1] >= o.spring - 1e-6), front = (x) => { for (let i = 1; i < A.length; i++) if (x <= A[i][0] + 1e-9) { const [p, q] = [A[i - 1], A[i]]; return q[0] - p[0] < 1e-9 ? q[1] : lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0])); } return o.spring; };
  const P = [], U = [], I = [], S = (q) => Math.sin(q * Math.PI / 2); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / m * 2 - 1, a = S(u), t = (S(v) + 1) / 2, bx = lerp(Math.max(0, front(a * hw) - FOOT.front), backBump(a), t), bz = sideBump(t); P.push(a * hw, lerp(FOOT.front, FOOT.back, t) + Math.cbrt(bx ** 3 + bz ** 3) + 0.01, -lerp(z0, z1, t)); U.push((u + 1) / 2, (v + 1) / 2); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); const q = g.toNonIndexed(); g.computeVertexNormals(); const N = g.attributes.normal, nn = []; for (const k of I) nn.push(N.getX(k), N.getY(k), N.getZ(k)); q.setAttribute('normal', new Float32BufferAttribute(nn, 3)); return q;
}
const IV = '#e6e4d4', INK = '#16343a', GREEN = '#3b7a70', FL = [['#e9e4d4', '#c9a04a', '#7a3a44'], ['#d8b85a', '#e9e4d4', '#7a3a44'], ['#c98a86', '#e9e4d4', '#4a2a44']];
const greens = (o = {}) => ({ ground: GREEN, stem: '#1d4a4c', stem2: '#6fa89a', leaves: ['#1d4a4c', '#86b8a6', '#c9b05a'], flowers: FL, line: INK, shade: true, ...o });
// a sun: petals round a dark disc with a yellow heart; e: how much higher than broad
function sun(P, x, y, r, e = 1, n = 24) { ring(P, x, y, r * 0.8, r * 1.5, n, '#8fc0b0', INK, { e, fat: 0.8 }); ring(P, x, y, r * 0.8, r * 1.3, n, IV, INK, { e, fat: 0.55, half: true }); disc(P, x, y, r, '#2a2244', IV, { e, w: 0.014 }); ring(P, x, y, r * 0.42, r * 0.9, 12, '#4a4270', '#a49bc0', { e, fat: 0.7, w: 0.003 }); disc(P, x, y, r * 0.4, '#d2c04e', '#7a5a24', { e, n: 12, w: 0.008 }); disc(P, x, y, r * 0.15, '#6a2a3a', null, { e }); }
export function vaultSheet(k = 1) {   // the unrolled vault: 7.4 m from side to side, 5.2 m from the front (below) to the back
  const w = 7.4, h = 5.2, P = tilePainter({ W: Math.round(1480 * k), H: Math.round(1040 * k), w, h, seed: 87 }), { g, X, Y } = P, u = X(1) - X(0), at = ([a, b]) => [(a + 1) / 2 * w, (b + 1) / 2 * h], T = Math.PI * 2, t3 = 1 / 3;
  khatai(P, P.rect(0, 0, w, h), greens({ rad: [0.1, 0.28], f: 0.032, w: 0.01, gap: 0.1, seed: 31, sym: 'xy', grid: false }));
  { const R = 1.3, c = at([0, 0]); disc(P, ...c, R, '#2f6a60', null); ring(P, ...c, R * 0.62, R, 32, '#3f8474', '#1d4a4c', { fat: 0.9, w: 0.006 }); for (let i = 0; i < 16; i++) { const a = i / 16 * T; rosette(g, X(c[0] + Math.cos(a) * R * 0.82), Y(c[1] + Math.sin(a) * R * 0.82), 0.075 * u, 8, FL[i % 2], INK); } sun(P, ...c, 0.34, 1, 20); }
  const C = [[-1, 1], [-t3, 1], [t3, 1], [1, 1], [1, t3], [1, -t3], [1, -1], [t3, -1], [-t3, -1], [-1, -1], [-1, -t3], [-1, t3]], line = (p, q, W, col) => { const a = at(p), b = at(q); g.strokeStyle = col; g.lineWidth = W * u; g.lineCap = 'butt'; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); };
  // medallions in the fields between the ribs, then the ribs: a dark line in a pale one
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const [a, b, r, i] of [[0.62, 0.42, 0.17, 0], [0.3, 0.78, 0.13, 1], [0.86, 0.66, 0.12, 2], [0.62, 0.86, 0.13, 1], [0.88, 0.16, 0.1, 2]]) { const [x, y] = at([a * sx, b * sy]); ring(P, x, y, r * 0.5, r, 8, IV, INK, { fat: 0.9 }); rosette(g, X(x), Y(y), r * 0.62 * u, 8, FL[i], INK); }
  for (const [W, col] of [[0.085, '#7fae9c'], [0.05, INK]]) C.forEach((p, i) => line(p, C[(i + 4) % 12], W, col));
  for (const [a, b, W, H] of [[0, 0, w, 0.1], [0, h - 0.1, w, 0.1], [0, 0, 0.1, h], [w - 0.1, 0, 0.1, h]]) P.fill(P.rect(a, b, a + W, b + H), '#6fa89a'); return tex2(P);
}
const tex2 = (P) => P.texture ? P.texture(false) : null;
export function lunetteSheet(k = 1) {   // the green panel over the yellow field of a side wall, with its oval sun
  const { w, h } = LUNETTE, P = tilePainter({ W: Math.round(760 * k), H: Math.round(1086 * k), w, h, seed: 88 }), c = [w / 2, 2.0], d = (x, y) => Math.hypot((x - c[0]) / 0.62, (y - c[1]) / 0.9);
  khatai(P, P.rect(0, 0, w, h), greens({ rad: [0.07, 0.2], f: 0.024, w: 0.008, gap: 0.075, seed: 32, sym: 'x', keep: (x, y, q) => d(x, y) > 1 + q })); sun(P, ...c, 0.4, 1.45, 26); for (const s of [-1, 1]) lotus(P.g, P.X(c[0]), P.Y(c[1] + s * 1.12), 0.12 * P.X(1), s > 0 ? 0 : Math.PI, FL[1], INK);
  P.fill(P.rect(0, 0, w, 0.07), '#1d4a4c'); P.fill(P.rect(0, 0.07, w, 0.1), IV); return tex2(P);
}
export function build(ctx) { const o = { w: 5.36, y0: 0.02, spring: 7.5, apex: 10.08 }; return new Mesh(vault(o, 1.75, 4.9).translate(0, 0, 3.3), shared(ctx).M.iwanVault); }
