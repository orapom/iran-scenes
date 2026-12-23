// The great iwan's green vault as level tiers of folded cells in real relief (mhr-48, mh-04, bl09, v-xpq8k2c-192: dull olive-green tile, ochre
// heads, near black in shade), laid over any surface P(u, v); and the star mosaics of the iwan's walls and of all the
// arches' undersides, small as they are.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';
import { mosaic } from './octagon-sheet.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-cells', name: { fa: 'مقرنس سبز ایوان بزرگ', en: "The green cells of the great iwan's vault" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.7, d: 5.2, h: 2.6 },
  sources: ['reference photos mhr-48, mh-04, bl09, v-xpq8k2c-192 (SOURCES.md)'],
  budget: { tris: 16000, textures: 3 },
};
// Real tiers of a muqarnas over a surface P(u, v) (mh-04 and mhr-48 brightened): in every tier upright cells stand side by side, each a shallow fold of two green panels; from
// their edges triangular heads lean forward to the foot of the next tier, whose folds stand half a cell on, and kites close the gaps between two heads. So every tier hangs a hand
// over the one below and throws its shade on it. n cells along, m tiers, d: how deep the fold goes into the wall; toward: a point the vault opens to; skip(u, v1, v0)
export function tiers(P, n, m, d, toward, skip = null) {
  const V = [], N = [], U = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cl = (x) => Math.min(1, Math.max(0, x)), L = norm([0, -0.62, 0.78]);
  // a point on the surface, pushed level into the wall by o
  const at = (u, v, y, o) => { const p = P(cl(u), Math.min(1, v)), s = Math.sign(p[0]) || 1, k = Math.min(o, Math.max(0, Math.abs(p[0]) * 0.75)); return [p[0] + s * k, y ?? p[1], p[2]]; };
  const put = (T, kind, uv) => { let c = cross(sub(T[1], T[0]), sub(T[2], T[0])); if (Math.hypot(...c) < 1e-7) return; const dir = sub(toward, T[0]), f = c[0] * dir[0] + c[1] * dir[1] + c[2] * dir[2] < 0, q = norm(c).map((x) => (f ? -x : x)), li = q[0] * L[0] + q[1] * L[1] + q[2] * L[2], e = Math.min(3, Math.max(0, Math.floor((li * 0.5 + 0.42) * 4))); for (const k of f ? [0, 2, 1] : [0, 1, 2]) { V.push(...T[k]); N.push(...q); U.push((kind + 0.04 + 0.92 * uv[k][0]) / 4, (e + 0.04 + 0.92 * uv[k][1]) / 4); } };
  for (let j = 0; j < m; j++) { const v0 = j / m, v1 = (j + 1) / m, o = (j % 2) / 2; for (let i = -1; i < n; i++) { const u0 = (i + o) / n, u1 = u0 + 1 / n, um = (u0 + u1) / 2; if (u1 <= 0.001 || u0 >= 0.999 || skip?.(um, v1, v0)) continue;
    // the wall of the tier stands upright on the surface's line at its foot; its heads reach the line of the next
    const y0 = at(um, v0)[1], y1 = at(um, v1)[1], ys = y0 + (y1 - y0) * 0.56, a0 = at(u0, v0, y0, 0.012), b0 = at(u1, v0, y0, 0.012), m0 = at(um, v0, y0, d), a1 = at(u0, v0, ys, 0.012), b1 = at(u1, v0, ys, 0.012), m1 = at(um, v0, ys, d), c = at(um, v1, y1, 0.012), r0 = at(u0, v1, y1, d), r1 = at(u1, v1, y1, d), k = (i + j * 2 + 40) % 3 ? 0 : 1;
    put([a0, m0, m1], k, [[0, 0], [1, 0], [1, 1]]); put([a0, m1, a1], k, [[0, 0], [1, 1], [0, 1]]); put([m0, b0, b1], k, [[1, 0], [0, 0], [0, 1]]); put([m0, b1, m1], k, [[1, 0], [0, 1], [1, 1]]);
    put([a1, m1, c], 2, [[0, 0], [1, 0], [1, 1]]); put([m1, b1, c], 2, [[1, 0], [0, 0], [1, 1]]); put([a1, c, r0], 3, [[0, 0], [1, 1], [0, 1]]); put([b1, r1, c], 3, [[0, 0], [0, 1], [1, 1]]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
// their tile, four kinds by four lights (the court's bounce from below and before): dull olive green panels with a fret of small dark and red pieces, a darker one, ochre heads
// with a pale border, green kites with a red eye
export function cellTile() { const Q = 256, [c, g] = canvas(Q * 4, Q * 4), R = rng(9); for (let e = 0; e < 4; e++) for (let k = 0; k < 4; k++) { const f = [0.56, 0.74, 0.95, 1.18][e], tone = (h) => { const n = parseInt(h.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.min(255, ((n >> s) & 255) * f) | 0).join()})`; }, X = k * Q, Y = (3 - e) * Q; g.save(); g.beginPath(); g.rect(X, Y, Q, Q); g.clip(); g.translate(X, Y); g.fillStyle = tone(['#5f7358', '#4b6455', '#5e6b4c', '#56694c'][k]); g.fillRect(0, 0, Q, Q);
    if (k < 2) { for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const a = (x + 0.5 + (y % 2) / 2) * 43, b = (y + 0.5) * 32; g.fillStyle = tone('#26352b'); g.beginPath(); for (let q = 0; q < 6; q++) g.lineTo(a + Math.cos(q * 1.047) * 13, b + Math.sin(q * 1.047) * 13); g.fill(); g.fillStyle = tone(['#c4b88e', '#8f3d2c', '#c4b88e', '#7f9a80'][(x + y * 3) % 4]); g.beginPath(); g.arc(a, b, 5.5, 0, 7); g.fill(); } }
    if (k === 2) { g.fillStyle = tone('#b39a64'); g.beginPath(); g.moveTo(Q, 0); g.lineTo(Q * 0.42, Q * 0.56); g.lineTo(Q, Q * 0.62); g.fill(); g.strokeStyle = tone('#6d4a2c'); g.lineWidth = 5; for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(Q - q * 38, q * 38); g.lineTo(Q, q * 44); g.stroke(); } g.fillStyle = tone('#26352b'); for (let q = 0; q < 9; q++) { g.beginPath(); g.arc(24 + (q * 71) % 220, 176 + (q * 31) % 66, 8, 0, 7); g.fill(); } g.fillStyle = tone('#c4b88e'); for (let q = 0; q < 9; q++) { g.beginPath(); g.arc(24 + (q * 71) % 220, 176 + (q * 31) % 66, 3.5, 0, 7); g.fill(); } }
    if (k === 3) { g.fillStyle = tone('#2c3f30'); g.beginPath(); g.arc(60, 90, 40, 0, 7); g.fill(); g.fillStyle = tone('#b9ab7a'); g.beginPath(); for (let q = 0; q < 16; q++) { const r = q % 2 ? 18 : 32; g.lineTo(60 + Math.cos(q * 0.3927) * r, 90 + Math.sin(q * 0.3927) * r); } g.fill(); g.fillStyle = tone('#8f3d2c'); g.beginPath(); g.arc(60, 90, 9, 0, 7); g.fill(); }
    g.strokeStyle = tone('#b3a878'); g.lineWidth = 9; g.strokeRect(2, 2, Q - 4, Q - 4); g.strokeStyle = tone('#2a3a2e'); g.lineWidth = 3; g.strokeRect(11, 11, Q - 22, Q - 22); for (let q = 0; q < 900; q++) { g.fillStyle = R() < 0.5 ? 'rgba(10,20,16,0.14)' : 'rgba(240,245,225,0.08)'; g.fillRect(R() * Q, R() * Q, 2, 2); } g.restore(); } return tex(c, false); }
// star mosaics, 0.72 m a repeat: 'wall' pale grey-blue with ivory stars, a red eye in each (mh-04 enlarged); 'under' of the arches, ivory ground with teal, ochre and navy
const SETS = { wall: { ground: '#7a878b', line: '#dccfae', a: '#b78c48', b: '#548390', star: '#d9cdae', star2: '#40667c', eye: '#b0492e' }, under: { ground: '#cdbf98', line: '#6d5a34', a: '#b98a34', b: '#1f7f86', star: '#efe6cc', star2: '#27395f', eye: '#8a3b2a' },
  gallery: { ground: '#31505a', line: '#d3c79c', a: '#c08d33', b: '#2c8a8c', star: '#ddd2ad', star2: '#1f2c58', eye: '#a5482f' }, strip: { ground: '#e6dcc0', line: '#23315c', a: '#2f8f97', b: '#c9962f', star: '#2f7fae', star2: '#2f8f97', eye: '#a3202c' } };
export function starWall(kind) { const N = 768, [c, g] = canvas(N, N); mosaic(g, 0, 0, N, N, N / (kind === 'strip' ? 2 : 4), SETS[kind]); return tex(c); }
// the gold doors' marble, pale with rose and grey veins, 2.4 m a repeat; the enamelled band round them: blue cartouches in gold, 0.14 x 0.42 m
export function roseMarble() { const N = 1024, [c, g] = canvas(N, N), R = rng(17); g.fillStyle = '#d6d0b8'; g.fillRect(0, 0, N, N); for (let i = 0; i < 110; i++) { const x = R() * N, y = R() * N, r = 40 + R() * 170, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, ['rgba(226,224,208,0.55)', 'rgba(168,172,146,0.32)', 'rgba(206,184,150,0.28)'][i % 3]); q.addColorStop(1, 'rgba(203,199,174,0)'); g.fillStyle = q; for (const d of [-N, 0, N]) g.fillRect(x - r + d * 0, y - r, 2 * r, 2 * r); }
  // rusty veins, long and lying, a few steep; a clouded brown patch as at the marble's upper corner in mh-04; the slabs' lying joints
  const vein = (x, y, a, n, col, w) => { g.strokeStyle = col; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.9; a *= 0.9; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.lineWidth = w; g.stroke(); };
  for (let i = 0; i < 46; i++) { const st = R() < 0.3; vein(R() * N, R() * N, st ? 1.2 : 0.2, 14 + R() * 34, R() < 0.68 ? `rgba(150,78,48,${0.35 + R() * 0.45})` : `rgba(116,112,94,${0.18 + R() * 0.25})`, 0.7 + R() * 2); } for (let i = 0; i < 70; i++) vein(90 + R() * 330, 70 + R() * 130, 0.1, 12, `rgba(150,84,56,${0.12 + R() * 0.22})`, 1 + R() * 5);
  g.fillStyle = 'rgba(92,80,60,0.5)'; for (const y of [0, 236, 512, 770]) g.fillRect(0, y, N, 2.2); return tex(c); }
export function enamel() { const W = 128, H = 384, [c, g] = canvas(W, H); g.fillStyle = '#b98a35'; g.fillRect(0, 0, W, H); g.fillStyle = '#7d5a1e'; for (const x of [0, W - 7]) g.fillRect(x, 0, 7, H); for (const [y, h] of [[14, 236], [272, 98]]) { g.fillStyle = '#3c58b4'; g.beginPath(); g.roundRect(26, y, 76, h, 38); g.fill(); g.strokeStyle = '#e9d596'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#dfe6f2'; for (let k = 0; k < h / 26 - 1; k++) { g.beginPath(); g.ellipse(64 + (k % 2 ? 13 : -13), y + 24 + k * 26, 9, 5, k, 0, 7); g.fill(); } g.fillStyle = '#d9b04c'; g.beginPath(); g.arc(64, y + h / 2, 8, 0, 7); g.fill(); } return tex(c); }
