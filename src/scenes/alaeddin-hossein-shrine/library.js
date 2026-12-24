// The shrine's library and its small museum, on a raised floor in the seminary's east range (photos ap-library, ap-manuscripts,
// ap-museum; the shrine's film says: in the western part, on the upper floor, side by side). That they lie behind the stair and
// the coloured windows of the court's west wall (mh-16) follows from the same fan lights in both pictures: grade D for the place.
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4, Vector3 } from 'three';
import { RANGE } from './rooms-plan.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { roomLight, sheet } from './room-kit.js';
import { shell } from './rooms.js';
import { shelfOfBooks } from './books.js';
import { museum } from './museum.js';

import { READ, readingRoom } from './library-reading.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/library', name: { fa: 'کتابخانه و موزهٔ حرم', en: "The shrine's library and museum" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.8, d: 18, h: 3.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#library-and-museum', 'reference photos ap-library, ap-manuscripts, ap-museum (SOURCES.md)'],
  budget: { tris: 16000 },
};
const R = RANGE, Y = R.f;
// a bookcase along local x, l long, h high; two = both sides. Shelves 0.36 m apart, ends of plain board; bk: the room's books (books.js)
export function shelves(B, bk, m, l, h, two, set) {
  const S = new Bag(), d = 0.28, n = Math.round((h - 0.12) / 0.37), sides = two ? [1, -1] : [1], put = (k, g) => S.add(k, g); for (const s of sides) { const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]), step = (h - 0.12) / n;
    for (let i = 0; i <= n; i++) put(m, box(0, l, 0.08 + i * step - 0.012, 0.08 + i * step + 0.012, ...z(0.01, d))); const k = Math.round(l / 0.9); for (let i = 0; i <= k; i++) { const x = Math.min(l - 0.011, Math.max(0.011, i * l / k)); put(m, box(x - 0.011, x + 0.011, 0, h, ...z(0.01, d))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = j * l / k + 0.014, b = (j + 1) * l / k - 0.014, y = 0.08 + i * step + 0.012, g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], 3)); if (s > 0) g.translate(a, y, d - 0.035); else g.rotateY(Math.PI).translate(b, y, -d + 0.035); const p = set(g).attributes.position, v = (k) => new Vector3().fromBufferAttribute(p, k), o = v(0); bk.fill(b - a, step - 0.024, new Matrix4().makeBasis(v(1).sub(o), v(2).sub(o), v(3).sub(o)).setPosition(o)); } put(m, box(0, l, 0, 0.08, ...z(0.01, d - 0.03))); }
  put(m, box(0, l, 0.02, h, -0.01, 0.01)); for (const x of [-0.022, l]) put(m, box(x, x + 0.022, 0, h + 0.02, two ? -d - 0.01 : -0.01, d + 0.01)); for (const [k, L] of S.m) for (const g of L) B.add(k, set(g));
}
function library(ctx, I, M, books) {
  const [z0, z1] = R.lib, b = [R.x0, R.x1, Y, R.top, z0, z1], L = roomLight(ctx, { box: b, amb: 0.44, win: [[R.x1, 3.3, R.door, 1.2], [R.x1, 3.3, R.iron, 0.9]], lamp: [[-36.8, 5.0, -1.5, 0.8], [-36.8, 5.0, 2.8, 0.8], [-36.8, 5.0, 7, 0.8]] });
  const m = L.mat(sheet('plaster'), { per: [2, 2] }), fl = L.mat(sheet('lozenge'), { per: [0.6, 0.6] }), wd = L.mat(sheet('oak'), { per: [0.5, 1.2], col: '#c9b29c' }), bk = books(L), rare = books(L, true), B = new Bag('library'), F = new Bag('library-floor'), u = (z) => z - z0;
  const e = [R.door, R.iron].map((z) => ({ x: u(z), w: 2.5, y0: Y, spring: 3.95, apex: 5.05 })), n = [{ x: 3.1, w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 }]; const so = [{ x: R.x1 - READ.way, w: 1.1, y0: Y, spring: Y + 2.02, apex: Y + 2.6 }]; shell(B, F, m, fl, b, { e, n, s: so }); for (const h of e) B.add(m, reveal(arch(h), 0, -0.02, false).rotateY(-Math.PI / 2).translate(R.x1, 0, z0));
  // the doorway to the museum under its fan of coloured glass, two brown leaves standing open
  { const h = n[0], X = R.x0 + h.x; B.add(m, reveal(arch(h), 0, -0.3, false).translate(R.x0, 0, z0)); B.add(M.fanIn, face(arch({ ...h, y0: Y + 2.08 }), [], { u0: h.x - 0.55, su: 1.1, v0: Y + 2.06, sv: 0.7 }).translate(R.x0, 0, z0 - 0.14)); B.add(I.dark, box(X - 0.55, X + 0.55, Y + 2.02, Y + 2.09, z0 - 0.18, z0 - 0.1)); for (const s of [-1, 1]) { B.add(I.dark, box(X + s * 0.525 - 0.02, X + s * 0.525 + 0.02, Y + 0.02, Y + 2.0, z0 + 0.02, z0 + 0.54)); for (const [p, q] of [[0.2, 0.9], [1.05, 1.85]]) B.add(I.wood, box(X + s * 0.525 - 0.027, X + s * 0.525 + 0.027, Y + p, Y + q, z0 + 0.1, z0 + 0.46)); } }
  const along = (x, z, s) => (g) => g.rotateY(s * Math.PI / 2).translate(x, Y, z);   // a case along z: s = 1 looks to +x (runs to -z), -1 to -x
  shelves(B, bk, wd, 11.6, 2.3, false, along(R.x0 + 0.02, 8.3, 1)); shelves(B, bk, wd, 7.6, 2.3, true, along(-37.55, 5.2, 1)); shelves(B, rare, wd, 3.0, 2.3, false, along(R.x1 - 0.02, -2.6, -1));
  // the old manuscripts: a table before the iron door with an open book, cases on both sides (ap-manuscripts)
  shelves(B, rare, wd, 0.9, 2.1, false, along(R.x1 - 0.02, 0.85, -1)); { const x = R.x1 - 0.62, z = R.iron, y = Y; B.add(wd, box(x - 0.24, x + 0.24, y + 0.7, y + 0.76, z - 0.42, z + 0.42)); for (const a of [-0.2, 0.2]) for (const c of [-0.38, 0.38]) B.add(wd, box(x + a - 0.035, x + a + 0.035, y, y + 0.7, z + c - 0.035, z + c + 0.035)); for (const s of [-1, 1]) { const g = box(-0.12, 0.12, 0, 0.03, -0.17, 0.17).rotateZ(0.3).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2); B.add(I.white, g.translate(x, y + 0.79, z + s * 0.12)); } }
  for (const z of [-1.5, 2.8, 7]) { B.add(I.white, box(-37.1, -36.5, R.top - 0.06, R.top, z - 0.3, z + 0.3)); B.add(I.bulb, box(-37.05, -36.55, R.top - 0.075, R.top - 0.06, z - 0.25, z + 0.25)); }
  return [B, F, b];
}
export function build(ctx) {
  const I = inside(ctx).M, M = shared(ctx).M, G = new Group(); let b0 = 0; G.name = 'library'; G.userData = { floors: [], walls: [] };
  const reading = (c, i, m, books) => readingRoom(c, i, m, shelves, books); for (const f of [library, museum, reading]) { const K = [], [B, F, b, more] = f(ctx, I, M, (L, old) => { const k = shelfOfBooks(11 + K.length * 7 + b0++, old); K.push([k, L]); return k; }), g = new Group(), fl = F.group(false), w = B.group(false); g.add(w, fl); for (const [k, L] of K) g.add(k.mesh(L)); if (Array.isArray(more)) g.add(...more); g.userData.box = b; G.add(g); G.userData.floors.push(fl); G.userData.walls.push(w); }
  { const t = new Bag('threshold'); t.add(M.plinth, box(R.x0 + 2.5, R.x0 + 3.7, Y - 0.06, Y, R.mus[1] - 0.05, R.lib[0] + 0.05)); t.add(M.plinth, box(R.x1 - 0.05, -34, Y - 0.06, Y, R.door - 1.25, R.door + 1.25)); const g = t.group(false); G.add(g); G.userData.floors.push(g); } return G;
}
