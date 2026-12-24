// Where shoes are left, at the two ways into the porticos. West (bl14, mh-04): a tall desk of orange-brown carved wood along the outer wall, 2.5 m high: a counter
// with glazed cases below, an open hatch with its panelled shutter turned out, an arched panel with turned drops, squares of carved panels, a frieze of small
// ones, a heavy cornice and a scrolled crest. (The mourning cloth hung on it in bl14 belongs to Muharram and is left out.) East (mh-04, right bay): a plain
// partition of wooden boards 2.3 m high across the bay with a doorway in it, shelves for shoes behind. And the donation box on blue legs and the cream chair by the pier (bl14).
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry } from 'three';
import { Bag, arch, box, face, mirrorX, moulding } from './kit.js';
import { place, rect } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/shoe-desk', name: { fa: 'کفش‌داری‌ها', en: 'The shoe desks' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.2, d: 0.9, h: 2.8 },
  sources: ['reference photos bl14, mh-04 (SOURCES.md)'], budget: { tris: 9000 },
};
// a man's or a woman's shoe, 0.27 m long, toe towards +x, its sole at y = 0: [upper, sole, the dark inside]; from heel to toe the last's breadth and height, open over the heel half
const LAST = [[-0.137, 0.012, 0.045], [-0.131, 0.026, 0.066], [-0.115, 0.034, 0.078], [-0.08, 0.037, 0.08], [-0.035, 0.037, 0.076], [0.005, 0.041, 0.072], [0.04, 0.046, 0.06], [0.07, 0.048, 0.05], [0.098, 0.044, 0.044], [0.118, 0.035, 0.038], [0.13, 0.022, 0.031], [0.136, 0.008, 0.022]];
export function shoe() {
  const T = [[], [], []], n = 12, ring = ([x, w, h]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [x, 0.014 + (h - 0.014) * Math.pow(Math.sin(a), 0.62), Math.cos(a) * w * (0.86 + 0.14 * Math.sin(a))]; }), R = LAST.map(ring), tri = (k, a, b, c) => T[k].push(...a, ...b, ...c);
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const open = i > 1 && i < 5 && j >= 4 && j < 8; tri(open ? 2 : 0, R[i][j], R[i + 1][j], R[i + 1][j + 1]); tri(open ? 2 : 0, R[i][j], R[i + 1][j + 1], R[i][j + 1]); }
  for (let i = 0; i < LAST.length - 1; i++) { const [x, w] = LAST[i], [u, v] = LAST[i + 1], e = 0.004; for (const s of [-1, 1]) { const a = [x, 0, s * (w + e)], b = [u, 0, s * (v + e)], c = [u, 0.016, s * (v + e)], d = [x, 0.016, s * (w + e)]; if (s > 0) { tri(1, a, b, c); tri(1, a, c, d); } else { tri(1, a, c, b); tri(1, a, d, c); } tri(1, [x, 0.016, 0], d, c); tri(1, [x, 0.016, 0], c, d); } }
  return T.map((P) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(P.filter((_, i) => i % 3 < 2), 2)); g.computeVertexNormals(); return g; });
}
// a raised frame round a sunk panel with a turned boss in it
function panel(T, M, x0, x1, y0, y1, boss = true, z = 0) { const b = 0.035; for (const [a, c, d, e] of [[x0, x1, y0, y0 + b], [x0, x1, y1 - b, y1], [x0, x0 + b, y0, y1], [x1 - b, x1, y0, y1]]) T.add(M.teak, box(a, c, d, e, z, z + 0.028)); T.add(M.teakD, box(x0 + b, x1 - b, y0 + b, y1 - b, z, z + 0.004)); const g = 0.03; T.add(M.teak, box(x0 + b + g, x1 - b - g, y0 + b + g, y1 - b - g, z, z + 0.02)); if (boss) { const r = Math.min(x1 - x0, y1 - y0) * 0.2, X = (x0 + x1) / 2, Y = (y0 + y1) / 2; T.add(M.teakD, new TorusGeometry(r, r * 0.16, 6, 20).translate(X, Y, z + 0.022)); T.add(M.teak, new SphereGeometry(r * 0.45, 10, 6).scale(1, 1, 0.5).translate(X, Y, z + 0.024)); } }
function glassCase(T, M, x0, x1, y0, y1, out) {   // a case that stands out, its front glazed
  T.add(M.teak, box(x0, x1, 0.06, y0, -0.02, out)); T.add(M.teak, box(x0, x1, y1 - 0.05, y1, -0.02, out)); for (const x of [x0, x1 - 0.05]) T.add(M.teak, box(x, x + 0.05, y0, y1, -0.02, out)); T.add(M.teakD, box(x0, x1, y0, y1, -0.03, -0.02)); T.add(M.vitrine, face(rect(x0 + 0.05, x1 - 0.05, y0, y1 - 0.05)).translate(0, 0, out - 0.02)); T.add(M.steelTop, box(x0 - 0.02, x1 + 0.02, y1, y1 + 0.025, -0.02, out + 0.03));
}
export const DESK = { x: 11.95, z0: 9.9, z1: 4.7, h: 2.5 };
export function shoeDesk(H, M) {   // for +x (the caller mirrors it to the west); local x runs from the court inward, turned round at the end
  const T = new Bag(), L = DESK.z0 - DESK.z1, D = 0.64, h = DESK.h, a = 1.95, b = 2.95;
  T.add(M.teakD, box(0, L, 0.03, 0.12, -D, 0.02)); T.add(M.teak, box(0, L, 0.12, h - 0.3, -D, -D + 0.04)); for (const x of [0, L - 0.05]) T.add(M.teak, box(x, x + 0.05, 0.1, h, -D, 0));
  // the hatch: posts, dark inside with a shelf, its shutter turned out
  T.add(M.teak, box(0, a, 0.12, 1.02, -D, 0)); T.add(M.cupboard, box(0.05, a, 1.05, 2.02, -D + 0.05, -D + 0.06)); T.add(M.teakD, box(0.05, a, 1.5, 1.53, -D + 0.05, -0.25)); for (const x of [0, a - 0.09]) T.add(M.teak, box(x, x + 0.09, 1.02, 2.06, -0.09, 0.03)); T.add(M.steelTop, box(0, a, 1.02, 1.05, -D, 0.06)); glassCase(T, M, 0.1, a - 0.1, 0.28, 0.98, 0.24);
  { const S = new Bag(); panel(S, M, 0, 0.42, 1.08, 1.55); panel(S, M, 0, 0.42, 1.55, 2.02); S.add(M.teak, box(0, 0.42, 1.08, 2.02, -0.03, 0)); place(T, S, 1.05, a - 0.09, 0.03); }
  // the arched panel with its drops; the squares
  T.add(M.teak, box(a, L, 0.12, h - 0.3, -0.05, 0)); T.add(M.teak, box(a, a + 0.1, 0.12, 2.06, 0, 0.04)); { const o = { x: (a + b) / 2 + 0.05, w: 0.62, y0: 1.1, spring: 1.62, apex: 1.98 }; T.add(M.teakD, face(arch(o)).translate(0, 0, 0.004)); T.add(M.teak, moulding(arch(o), 0.06, 0.04)); T.add(M.teak, moulding(arch({ ...o, w: 0.4, apex: 1.86, y0: 1.16 }), 0.025, 0.025)); for (const s of [-1, 0, 1]) { const x = o.x + s * 0.12; T.add(M.teak, new CylinderGeometry(0.016, 0.016, 0.3, 8).translate(x, 1.6 - Math.abs(s) * 0.06, 0.035)); T.add(M.teakD, new SphereGeometry(0.03, 8, 6).translate(x, 1.43 - Math.abs(s) * 0.06, 0.035)); } }
  for (let x = b + 0.1; x < L - 0.4; x += 0.45) for (const y of [1.1, 1.57]) panel(T, M, x, x + 0.42, y, y + 0.44); for (let x = a + 0.1; x < L - 0.7; x += 1.02) glassCase(T, M, x, Math.min(L - 0.05, x + 0.98), 0.2, 0.93, 0.14);
  // frieze, cornice, crest
  for (let x = 0.02; x < L - 0.3; x += 0.432) panel(T, M, x, x + 0.41, 2.05, 2.27, false, 0.012); T.add(M.teak, box(0, L, 2.03, 2.3, -D, 0.012)); for (const [y0, y1, d] of [[2.28, 2.34, 0.05], [2.34, 2.42, 0.1], [2.42, h, 0.16]]) T.add(M.teak, box(-0.02, L + 0.02, y0, y1, -D, d));
  for (const c of [1.0, 2.6, 4.2]) for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 18; i++) { const u = i / 18; P.push([c + s * (0.62 - 0.52 * u), h + 0.02 + 0.26 * Math.pow(u, 1.7) + 0.025 * Math.sin(u * 9)]); } T.add(M.teak, face([[c + s * 0.62, h - 0.01], ...P, [c + s * 0.1, h - 0.01]]).translate(0, 0, 0.06)); T.add(M.teak, face([[c + s * 0.62, h - 0.01], ...P, [c + s * 0.1, h - 0.01]]).rotateY(Math.PI).translate(2 * c, 0, 0.02)); T.add(M.teak, new TorusGeometry(0.055, 0.022, 6, 16).translate(c + s * 0.12, h + 0.26, 0.04)); }
  const Q = new Bag(); for (const [m, G] of T.m) for (const g of G) Q.add(m, mirrorX(g).translate(L, 0, 0)); place(H, Q, -Math.PI / 2, DESK.x, DESK.z1);
}
export function shoeStore(H, M, z) {   // the east bay's partition at z, from x 8.32 to 12.4
  const T = new Bag(), x0 = 8.32, x1 = 12.4, h = 2.3, d0 = 10.15, d1 = 11.35, put = (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.3)); for (let i = 0; i < n; i++) T.add(i % 3 === 1 ? M.boardB : M.boardA, box(a + (b - a) * i / n + 0.003, a + (b - a) * (i + 1) / n - 0.003, 0.03, h, -0.02 - (i % 2) * 0.004, 0.02 + (i % 2) * 0.004)); T.add(M.teakD, box(a, b, 0.03, h, -0.012, 0.012)); };
  put(x0, d0); put(d1, x1); T.add(M.boardA, box(x0, x1, h, h + 0.07, -0.05, 0.05)); T.add(M.boardA, box(x0, x1, 0.03, 0.13, -0.035, 0.035)); for (const x of [d0, d1]) T.add(M.boardA, box(x - 0.045, x + 0.045, 0.03, h, -0.05, 0.05)); T.add(M.boardB, box(d0, d1, 2.08, h, -0.02, 0.02));
  { const S = new Bag(); S.add(M.boardB, box(0, 0.56, 0.05, 2.06, -0.02, 0.02)); for (const [a, b] of [[0.2, 0.95], [1.1, 1.95]]) S.add(M.boardA, box(0.08, 0.48, a, b, -0.03, 0.03)); place(T, S, 1.9, d0 + 0.02, -0.03); }
  // behind it, along the inner wall, open shelves with pairs of shoes in numbered pigeonholes (numbers not drawn)
  for (let i = 0; i <= 7; i++) T.add(M.shelf, box(x1 + 0.2, x1 + 0.58, 0.1 + i * 0.29, 0.125 + i * 0.29, -3.0, -0.1)); for (let j = 0; j <= 9; j++) T.add(M.teakD, box(x1 + 0.2, x1 + 0.58, 0.05, 2.15, -0.1 - j * 0.322 - 0.02, -0.1 - j * 0.322)); T.add(M.black, box(x1 + 0.56, x1 + 0.575, 0.05, 2.13, -3.0, -0.1)); let q = 7; for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { q = (q * 16807) % 2147483647; if (q % 5 > 2) continue; const z0 = -0.1 - j * 0.322 - 0.17, y = 0.125 + i * 0.29; const k = 0.88 + (q % 7) * 0.025, m = [M.shoeBlack, M.shoeBrown, M.shoeGrey, M.shoeBlack][q % 4]; for (const s of [-1, 1]) shoe().forEach((g, i) => T.add(i === 0 ? m : i === 1 ? (q % 4 ? M.black : M.cream2 ?? M.white) : M.black, g.scale(k, k, k).rotateY(Math.PI + s * 0.05 * (q % 3)).translate(x1 + 0.36 + (q % 5) * 0.006, y, z0 + s * 0.056))); }
  for (const [m, L] of T.m) for (const g of L) H.add(m, g.translate(0, 0, z));
}
export function byThePier(H, M, x, z) {   // the box for gifts on blue legs, the plastic chair (bl14, right edge)
  for (const a of [0, 0.34]) for (const b of [0, 0.3]) H.add(M.legBlue, box(x + a, x + a + 0.03, 0.03, 0.82, z + b, z + b + 0.03)); for (const y of [0.3, 0.8]) H.add(M.legBlue, box(x, x + 0.37, y, y + 0.03, z, z + 0.33)); H.add(M.boardA, box(x - 0.02, x + 0.39, 0.83, 1.2, z - 0.02, z + 0.35)); H.add(M.white, box(x + 0.06, x + 0.31, 0.92, 1.1, z + 0.35, z + 0.356)); H.add(M.white, box(x + 0.389, x + 0.396, 0.92, 1.1, z + 0.05, z + 0.28));
  const S = new Bag(); S.add(M.chairC, box(-0.21, 0.21, 0.42, 0.45, -0.2, 0.22)); for (const a of [-0.2, 0.17]) for (const b of [-0.2, 0.18]) S.add(M.chairC, box(a, a + 0.03, 0.03, 0.43, b, b + 0.03)); for (let i = 0; i < 7; i++) { const t = (i - 3) / 3; S.add(M.chairC, box(-0.027, 0.027, 0.47, 0.88 - t * t * 0.05, -0.008, 0.008).rotateX(-0.16).translate(t * 0.18, 0, -0.16 + t * t * 0.05)); } S.add(M.chairC, box(-0.2, 0.2, 0.84, 0.89, -0.285, -0.265)); for (const s of [-1, 1]) { S.add(M.chairC, box(s * 0.225 - 0.025, s * 0.225 + 0.025, 0.63, 0.655, -0.22, 0.2)); S.add(M.chairC, box(s * 0.225 - 0.012, s * 0.225 + 0.012, 0.42, 0.64, 0.15, 0.19)); } place(H, S, -1.9, x + 0.1, z + 0.85);
}
