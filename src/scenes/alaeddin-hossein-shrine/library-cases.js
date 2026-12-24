// The library's bookcases (photos ap-library, ap-manuscripts, library-014-00): printed board with a fine grain, a paler edge to every shelf, broad plain ends, a head board with
// small white labels, dark hollows behind the books. Six or seven shelves 0.33 m apart.
//   const W = caseWood(L, '#a87a5c');  bookcase(B, books, W, length, height, { two, bay, fill: (bay, shelf, side) => options of books.js or null (empty), labels }, set)
//   local x along the case, z = 0 its back (or middle when `two`), books looking to +z; set(geometry) puts it into the room
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4, Vector3 } from 'three';
import { Bag, box } from './kit.js';
import { roomLight, sheet } from './room-kit.js';
import { shelfOfBooks } from './books.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/library-cases', name: { fa: 'قفسه‌های کتابخانه', en: "The library's bookcases" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.9, d: 0.6, h: 2.3 },
  sources: ['reference photos ap-library, ap-manuscripts, library-014-00 (SOURCES.md)'], budget: { tris: 3000 },
};
const D = 0.28;
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
export const caseWood = (L, col) => ({ out: L.mat(sheet('veneer'), { per: [1, 1], col }), dim: L.mat(sheet('veneer'), { per: [1, 1], col: shade(col, 0.66) }), deep: L.mat(sheet('veneer'), { per: [1, 1], col: shade(col, 0.52) }), edge: L.mat(null, { col: shade(col, 1.12) }), label: L.mat(null, { col: '#e9ebee' }) });
export function bookcase(B, bk, W, l, h, { two = false, bay = 0.9, fill = () => ({}), labels = true, pitch = 0.33 } = {}, set = (g) => g) {
  const put = (k, g) => B.add(k, set(g)), n = Math.round((h - 0.2) / pitch), step = (h - 0.17) / n, k = Math.max(1, Math.round(l / bay)), e = 0.018, sides = two ? [1, -1] : [1];
  for (const s of sides) {
    const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]); put(W.deep, box(0, l, 0.08, h - 0.02, ...z(0.001, 0.008)));
    for (let i = 0; i <= n; i++) { const y = 0.08 + i * step; put(W.dim, box(0, l, y - 0.011, y + 0.011, ...z(0.008, D - 0.004))); put(W.edge, box(0, l, y - 0.012, y + 0.012, ...z(D - 0.004, D))); }
    for (let i = 1; i < k; i++) { const x = i * l / k; put(W.dim, box(x - e / 2, x + e / 2, 0.08, h, ...z(0.008, D - 0.004))); put(W.edge, box(x - e / 2, x + e / 2, 0, h, ...z(D - 0.004, D + 0.002))); }
    for (const x of [0.0005, l - 0.0105]) put(W.dim, box(x, x + 0.01, 0.08, h - 0.08, ...z(0.008, D - 0.004)));   // the ends' inner faces, in shade
    put(W.out, box(0, l, h - 0.1, h, ...z(D - 0.022, D + 0.001))); put(W.dim, box(0, l, 0, 0.07, ...z(D - 0.05, D - 0.03)));
    if (labels) for (let i = 0; i < k; i++) { const x = (i + 0.5) * l / k; put(W.label, box(x - 0.09, x + 0.09, h - 0.085, h - 0.03, ...z(D + 0.001, D + 0.003))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const o = fill(j, i, s); if (!o) continue; const a = j * l / k + 0.014, b = (j + 1) * l / k - 0.014, y = 0.08 + i * step + 0.013, g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
      if (s > 0) g.translate(a, y, D - 0.035); else g.rotateY(Math.PI).translate(b, y, -D + 0.035); const p = set(g).attributes.position, v = (q) => new Vector3().fromBufferAttribute(p, q), c = v(0); bk.fill(b - a, step - 0.026, new Matrix4().makeBasis(v(1).sub(c), v(2).sub(c), v(3).sub(c)).setPosition(c), o); } }
  const z0 = two ? -D - 0.006 : 0; for (const x of [-0.02, l]) { put(W.out, box(x, x + 0.02, 0, h + 0.012, z0, D + 0.006)); put(W.edge, box(x, x + 0.02, 0, h + 0.012, D + 0.006, D + 0.008)); } put(W.out, box(0, l, h - 0.012, h + 0.01, z0, D)); if (!two) put(W.out, box(0, l, 0, h, -0.006, 0));
}
export function build(ctx) { const L = roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.6, lamp: [[0, 2.6, 1, 1]] }), B = new Bag('case'), k = shelfOfBooks(5), G = new Group(); bookcase(B, k, caseWood(L, '#a87a5c'), 1.8, 2.3); G.add(B.group(false), k.mesh(L)); return G; }
