// The shrine's library and its small museum, on a raised floor in the seminary's east range (photos ap-library, ap-manuscripts,
// ap-museum; the shrine's film says: in the western part, on the upper floor, side by side). That they lie behind the stair and
// the coloured windows of the court's west wall (mh-16) follows from the same fan lights in both pictures: grade D for the place. The lending room is library-lending.js, the booths library-reading.js.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group } from 'three';
import { RANGE } from './rooms-plan.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { roomLight, sheet } from './room-kit.js';
import { shell } from './rooms.js';
import { shelfOfBooks } from './books.js';
import { bookcase, caseWood } from './library-cases.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { LEND, lendingRoom } from './library-lending.js';
import { museum } from './museum.js';

import { readingRoom } from './library-reading.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/library', name: { fa: 'کتابخانه و موزهٔ حرم', en: "The shrine's library and museum" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.8, d: 14.1, h: 3.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#library-and-museum', 'reference photos ap-library, ap-manuscripts, ap-museum (SOURCES.md)'],
  budget: { tris: 60000 },
};
const R = RANGE, Y = R.f;
// The stacks stand close, parallel to the long walls, ends flush, aisles of 0.75 m (ap-library); all the wood is one reddish brown there
export const STACKS = { wall: -39.18, xs: [-37.87, -36.55], z0: 0.8, z1: 5.2 };
// a door under its fan of coloured glass, two brown leaves with amber panes standing open: in a wall whose room lies to +z in the frame `set`
function fanDoor(B, I, M, W, x, set) {
  const p = (k, g) => B.add(k, set(g)), h = { x, w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 };
  p(M.fanIn, face(arch({ ...h, y0: Y + 2.08 }), [], { u0: x - 0.55, su: 1.1, v0: Y + 2.06, sv: 0.7 }).translate(0, 0, -0.14)); p(I.dark, box(x - 0.55, x + 0.55, Y + 2.02, Y + 2.09, -0.18, -0.1));
  for (const s of [-1, 1]) { const X = x + s * 0.525, b = (a, c, y0, y1, d = 0.02) => p(W.dim, box(X - d, X + d, Y + y0, Y + y1, a, c)); for (const [a, c] of [[0.02, 0.08], [0.48, 0.54], [0.265, 0.295]]) b(a, c, 0.02, 2.0); for (const [y0, y1] of [[0.02, 0.12], [0.8, 0.9], [1.24, 1.27], [1.61, 1.64], [1.92, 2.0]]) b(0.02, 0.54, y0, y1); b(0.08, 0.48, 0.1, 0.82, 0.01); for (const q of [-1, 1]) p(M.amberIn, face([[0.07, Y + 0.88], [0.49, Y + 0.88], [0.49, Y + 1.94], [0.07, Y + 1.94]]).rotateY(q * -Math.PI / 2).translate(X + q * 0.004, 0, q > 0 ? 0 : 0.56)); }
}
// the iron door behind the manuscripts' table, seen from inside (ap-manuscripts): two leaves painted grey-blue, amber panes, green glass in the arch. Half the sheet's alpha is glass
const ironDoor = () => { const [c, g] = canvas(640, 806), k = 256, F = (x, y, w, h, s) => { g.fillStyle = s; g.fillRect(x * k, 806 - (y + h) * k, w * k, h * k); }; g.fillStyle = '#7f939d'; g.fillRect(0, 0, 640, 806); const R = rng(5); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,60,72' : '190,210,220'},${R() * 0.07})`; g.fillRect(R() * 640, R() * 806, 2 + R() * 40, 1 + R() * 5); } const glass = (f) => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.5)'; f(); g.globalCompositeOperation = 'source-over'; };
  const pane = (x, y, w, h, s) => { F(x - 0.02, y - 0.02, w + 0.04, h + 0.04, '#4d6674'); F(x, y, w, h, s); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,236,160' : '150,96,10'},${R() * 0.14})`; g.beginPath(); g.arc((x + R() * w) * k, 806 - (y + R() * h) * k, 2 + R() * 7, 0, 7); g.fill(); } glass(() => g.fillRect(x * k, 806 - (y + h) * k, w * k, h * k)); };
  for (const x0 of [0.32, 1.27]) { for (const dx of [0.04, 0.5]) for (const [y, h] of [[0.98, 0.58], [1.62, 0.26], [1.93, 0.26]]) pane(x0 + dx, y, 0.36, h, dx > 0.4 && x0 > 1 && y > 1.9 ? '#7f939d' : '#d9a53c'); F(x0 + 0.04, 0.14, 0.82, 0.7, '#6f838d'); F(x0 + 0.07, 0.17, 0.76, 0.64, '#7a8e98'); } F(1.235, 0, 0.03, 2.3, '#4d6674'); for (const x of [0.3, 2.2]) F(x, 0, 0.012, 2.3, '#4d6674');
  for (const [x0, x1] of [[0.36, 1.21], [1.29, 2.14]]) { const P = []; for (let i = 0; i <= 16; i++) { const x = x0 + (x1 - x0) * i / 16; P.push([x * k, 806 - (2.4 + 0.52 * Math.sqrt(Math.max(0, 1 - ((x - 1.25) / 0.92) ** 2))) * k]); } const draw = () => { g.beginPath(); g.moveTo(x0 * k, 806 - 2.4 * k); P.forEach((q) => g.lineTo(...q)); g.lineTo(x1 * k, 806 - 2.4 * k); g.fill(); }; g.fillStyle = '#59c46a'; draw(); glass(draw); } return tex(c); };
function library(ctx, I, M, books) {
  const [z0, z1] = R.lib, b = [R.x0, R.x1, Y, R.top, z0, z1], Q = STACKS, DX = [R.iron - 1.55, R.iron + 1.55], LP = [[-38.5, 2.2], [-38.5, 5.9], [-35.7, 2.2], [-35.7, 6.4]], rects = [[R.x0, -38.89, 0.2, 8.3], ...Q.xs.map((x) => [x - 0.3, x + 0.3, Q.z0, Q.z1]), ...DX.map((z) => [-35.34, R.x1, z - 0.3, z + 0.3]), [-35.45, -34.85, 2.65, 3.55]];
  const L = roomLight(ctx, { box: b, amb: 0.34, rects, tube: [0.04, 0.6], warm: [0.95, 0.98, 1.0], win: [[R.x1, 3.3, R.door, 1.2], [R.x1, 3.3, R.iron, 0.7]], lamp: LP.map(([x, z]) => [x, 5.05, z, 0.85]) });
  const m = L.mat(sheet('plaster'), { per: [2, 2], col: '#eef2f8' }), fl = L.mat(sheet('lozenge'), { per: [1.56, 1.56], gloss: 1 }), W = caseWood(L, '#9a7d69'), old = caseWood(L, '#9c8d79'), bk = books(L), rare = books(L, true), B = new Bag('library'), F = new Bag('library-floor'), u = (z) => z - z0, white = L.mat(null, { col: '#e8ecee' }), jar = L.mat(null, { col: '#3b3c40' });
  const e = [R.door, R.iron].map((z) => ({ x: u(z), w: 2.5, y0: Y, spring: 3.95, apex: 5.05 })), n = [{ x: R.fan, w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 }], so = [{ x: R.x1 - LEND.way, w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 }]; shell(B, F, m, fl, b, { e, n, s: so }); for (const h of e) B.add(m, reveal(arch(h), 0, -0.02, false).rotateY(-Math.PI / 2).translate(R.x1, 0, z0));
  B.add(m, reveal(arch(n[0]), 0, -0.3, false).translate(R.x0, 0, z0)); fanDoor(B, I, M, W, n[0].x, (g) => g.translate(R.x0, 0, z0)); fanDoor(B, I, M, W, so[0].x, (g) => g.rotateY(Math.PI).translate(R.x1, 0, z1));
  const along = (x, z, s) => (g) => g.rotateY(s * Math.PI / 2).translate(x, Y, z);   // a case along z: s = 1 looks to +x (runs to -z), -1 to -x
  bookcase(B, bk, W, 8.1, 2.3, {}, along(R.x0 + 0.02, 8.3, 1)); for (const x of Q.xs) bookcase(B, bk, W, Q.z1 - Q.z0, 2.3, { two: true }, along(x, Q.z1, 1));
  for (const x of [-37.94, -37.8]) { B.add(jar, new CylinderGeometry(0.06, 0.045, 0.13, 14).translate(x, Y + 2.375, 1.4)); B.add(jar, new CylinderGeometry(0.035, 0.06, 0.05, 14).translate(x, Y + 2.46, 1.4)); }
  // the old manuscripts: between two short cases, a table with an open book before the grille of the iron door (ap-manuscripts)
  DX.forEach((z, i) => { const s = i ? -1 : 1; bookcase(B, { fill: (l, t, M4, o) => (o.rare ? rare : bk).fill(l, t, M4) }, old, 0.83, 2.3, { two: true, bay: 0.83, labels: false, fill: (j, k, side) => ({ rare: side === s }) }, (g) => g.translate(-35.32, Y, z)); });
  { const x = R.x1 + 0.03, z = R.iron, iron = L.mat(null, { col: '#8a9ea8' }), g = (k, q) => B.add(k, q.rotateY(-Math.PI / 2).translate(x, Y, z - 1.25)), H = (d) => 2.02 + 1.1 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(d) / 1.27, 2.2))); g(L.mat(ironDoor(), { glow: 0.95 }), face(arch({ x: 1.25, w: 2.5, y0: 0, spring: 2.05, apex: 3.15 }), [], { u0: 0, su: 2.5, v0: 0, sv: 3.15 }));
    for (let i = 0; i <= 15; i++) { const d = -1.2 + i * 0.16; g(iron, box(1.25 + d - 0.007, 1.25 + d + 0.007, 0.05, H(d), 0.05, 0.064)); } for (const y of [0.05, 0.62, 1.12, 1.68, 2.26]) g(iron, box(0.03, 2.47, y - 0.012, y + 0.012, 0.044, 0.07)); for (const q of [0.02, 1.225, 1.255, 2.45]) g(iron, box(q, q + 0.03, 0, H(q - 1.25) - 0.02, 0.04, 0.085)); g(I.brass, box(1.21, 1.26, 0.28, 0.35, 0.085, 0.105)); g(jar, box(1.28, 1.42, 1.61, 1.63, 0.085, 0.11)); }
  { const x = -35.14, z = R.iron, y = Y, oak = L.mat(sheet('veneer'), { per: [1, 1], col: '#a88c68' }); B.add(oak, box(x - 0.27, x + 0.27, y + 0.7, y + 0.76, z - 0.46, z + 0.46)); for (const a of [-0.23, 0.23]) for (const c of [-0.42, 0.42]) B.add(oak, box(x + a - 0.036, x + a + 0.036, y, y + 0.7, z + c - 0.036, z + c + 0.036));
    // the book: two swelling halves of brown-edged paper on its cover, leaning on a low rest
    const page = L.mat(leaves(), { two: true }), set = (g) => g.rotateX(-0.4).rotateY(-Math.PI / 2).translate(x + 0.05, y + 0.775, z); for (const s of [-1, 1]) { const N = 10, P = [], U = [], t = (i) => i / N, h = (q) => 0.028 * Math.sin(Math.PI * Math.min(1, 0.12 + q * 0.95)) + 0.012; for (let i = 0; i < N; i++) { const p = [[t(i), 0], [t(i + 1), 0], [t(i + 1), 1], [t(i), 1]]; for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [q, v] = p[k]; P.push(s * q * 0.17, v * 0.25, h(q)); U.push(q, v); } } B.add(page, set(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2)))); B.add(old.dim, set(box(Math.min(0, s * 0.178), Math.max(0, s * 0.178), -0.006, 0.256, -0.008, 0.004))); } B.add(old.out, box(x + 0.17, x + 0.19, y + 0.76, y + 0.93, z - 0.12, z + 0.12)); }
  for (const [x, z] of LP) { B.add(white, box(x - 0.07, x + 0.07, R.top - 0.07, R.top, z - 0.63, z + 0.63)); for (const d of [-0.035, 0.035]) B.add(I.bulb, box(x + d - 0.013, x + d + 0.013, R.top - 0.1, R.top - 0.07, z - 0.6, z + 0.6)); }
  // the split cooler high on the end wall
  { const x = -35.6, z = z1; B.add(white, box(x - 0.45, x + 0.45, Y + 2.86, Y + 3.14, z - 0.2, z)); B.add(jar, box(x - 0.4, x + 0.4, Y + 2.87, Y + 2.89, z - 0.204, z - 0.2)); for (let i = 0; i < 5; i++) B.add(W.label, box(x - 0.43, x + 0.43, Y + 2.95 + i * 0.03, Y + 2.956 + i * 0.03, z - 0.202, z - 0.2)); }
  return [B, F, b];
}
// two old pages: a frame of thin red and blue lines, brown edges; too far off on ap-manuscripts to be read, so no line of writing
const leaves = () => { const [c, g] = canvas(256, 384), R = rng(3); g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 256, 384); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '140,110,70' : '250,244,226'},${R() * 0.1})`; g.beginPath(); g.arc(R() * 256, R() * 384, 3 + R() * 20, 0, 7); g.fill(); } g.fillStyle = 'rgba(120,112,100,0.28)'; g.fillRect(40, 44, 176, 296); for (const [d, s] of [[0, '#3c5a86'], [5, '#a8412f']]) { g.strokeStyle = s; g.lineWidth = 2; g.strokeRect(34 - d, 38 - d, 188 + 2 * d, 308 + 2 * d); } return tex(c); };
export function build(ctx) {
  const I = inside(ctx).M, M = shared(ctx).M, G = new Group(); let b0 = 0; G.name = 'library'; G.userData = { floors: [], walls: [] };
  for (const f of [library, museum, lendingRoom, readingRoom]) { const K = [], [B, F, b, more] = f(ctx, I, M, (L, old) => { const k = shelfOfBooks(11 + K.length * 7 + b0++, old); K.push([k, L]); return k; }), g = new Group(), fl = F.group(false), w = B.group(false); g.add(w, fl); for (const [k, L] of K) g.add(k.mesh(L)); if (Array.isArray(more)) g.add(...more); g.userData.box = b; G.add(g); G.userData.floors.push(fl); G.userData.walls.push(w); }
  { const t = new Bag('threshold'); t.add(M.plinth, box(R.x0 + R.fan - 0.6, R.x0 + R.fan + 0.6, Y - 0.06, Y, R.mus[1] - 0.05, R.lib[0] + 0.05)); t.add(M.plinth, box(R.x1 - 0.05, -34, Y - 0.06, Y, R.door - 1.25, R.door + 1.25)); const g = t.group(false); G.add(g); G.userData.floors.push(g); } return G;
}
