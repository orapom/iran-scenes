// The shrine's library and its small museum, on a raised floor in the seminary's east range (photos ap-library, ap-manuscripts,
// ap-museum; the shrine's film says: in the western part, on the upper floor, side by side). That they lie behind the stair and
// the coloured windows of the court's west wall (mh-16) follows from the same fan lights in both pictures: grade D for the place.
import { CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, SplineCurve, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, tex } from './sheets.js';
import { RANGE } from './rooms-plan.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { roomLight, sheet } from './room-kit.js';
import { shell } from './rooms.js';
import { booksSheet } from './books-sheet.js';

import { READ, readingRoom } from './library-reading.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/library', name: { fa: 'کتابخانه و موزهٔ حرم', en: "The shrine's library and museum" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.8, d: 18, h: 3.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#library-and-museum', 'reference photos ap-library, ap-manuscripts, ap-museum (SOURCES.md)'],
  budget: { tris: 16000 },
};
const R = RANGE, Y = R.f;
// a turned outline drawn smoothly through its given points
const smooth = (P) => new SplineCurve(P.map(([r, h]) => new Vector2(r, h))).getPoints(P.length * 5).map((q) => q.setX(Math.max(0.002, q.x)));
// the show case's panes: nearly clear, with the room's pale slanting reflections
let GLARE = null; const glare = () => { if (GLARE) return GLARE; const [c, g] = canvas(256, 256); g.save(); g.transform(1, 0, -0.42, 1, 60, 0); for (const [x, w, a] of [[30, 34, 0.17], [74, 9, 0.12], [170, 52, 0.1], [232, 8, 0.14]]) { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, `rgba(225,242,238,${a})`); q.addColorStop(1, `rgba(225,242,238,${a * 0.25})`); g.fillStyle = q; g.fillRect(x, 0, w, 256); } g.restore(); g.fillStyle = 'rgba(170,215,205,0.05)'; g.fillRect(0, 0, 256, 256); GLARE = tex(c); return GLARE; };
// a bookcase along local x, l long, h high; two = both sides. Shelves 0.36 m apart, ends of plain board
export function shelves(B, bk, m, l, h, two, set) {
  const S = new Bag(), d = 0.28, n = Math.round((h - 0.12) / 0.37), sides = two ? [1, -1] : [1], put = (k, g) => S.add(k, g); for (const s of sides) { const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]), step = (h - 0.12) / n;
    for (let i = 0; i <= n; i++) put(m, box(0, l, 0.08 + i * step - 0.012, 0.08 + i * step + 0.012, ...z(0.01, d))); const k = Math.round(l / 0.9); for (let i = 0; i <= k; i++) { const x = Math.min(l - 0.011, Math.max(0.011, i * l / k)); put(m, box(x - 0.011, x + 0.011, 0, h, ...z(0.01, d))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = j * l / k + 0.014, b = (j + 1) * l / k - 0.014, y = 0.08 + i * step + 0.012, q = face([[0, 0], [b - a, 0], [b - a, step * 0.8], [0, step * 0.8]], [], { u0: -((i * 5 + j * 3 + (s > 0 ? 0 : 4)) % 11) / 11 * 1.1, su: 1.1, v0: -((i * 3 + j) % 4) * step * 0.82, sv: step * 3.28 }); if (s > 0) q.translate(a, y, d - 0.06); else q.rotateY(Math.PI).translate(b, y, -d + 0.06); put(bk, q); } put(m, box(0, l, 0, 0.08, ...z(0.01, d - 0.03))); }
  put(m, box(0, l, 0.02, h, -0.01, 0.01)); for (const x of [-0.022, l]) put(m, box(x, x + 0.022, 0, h + 0.02, two ? -d - 0.01 : -0.01, d + 0.01)); for (const [k, L] of S.m) for (const g of L) B.add(k, set(g));
}
function library(ctx, I, M) {
  const [z0, z1] = R.lib, b = [R.x0, R.x1, Y, R.top, z0, z1], L = roomLight(ctx, { box: b, amb: 0.44, win: [[R.x1, 3.3, R.door, 1.2], [R.x1, 3.3, R.iron, 0.9]], lamp: [[-36.8, 5.0, -1.5, 0.8], [-36.8, 5.0, 2.8, 0.8], [-36.8, 5.0, 7, 0.8]] });
  const m = L.mat(sheet('plaster'), { per: [2, 2] }), fl = L.mat(sheet('lozenge'), { per: [0.6, 0.6] }), wd = L.mat(sheet('oak'), { per: [0.5, 1.2], col: '#b98d6c' }), bk = L.mat(booksSheet()), B = new Bag('library'), F = new Bag('library-floor'), u = (z) => z - z0;
  const e = [R.door, R.iron].map((z) => ({ x: u(z), w: 2.5, y0: Y, spring: 3.95, apex: 5.05 })), n = [{ x: 3.1, w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 }]; const so = [{ x: R.x1 - READ.way, w: 1.1, y0: Y, spring: Y + 2.02, apex: Y + 2.6 }]; shell(B, F, m, fl, b, { e, n, s: so }); for (const h of e) B.add(m, reveal(arch(h), 0, -0.02, false).rotateY(-Math.PI / 2).translate(R.x1, 0, z0));
  // the doorway to the museum under its fan of coloured glass, two brown leaves standing open
  { const h = n[0], X = R.x0 + h.x; B.add(m, reveal(arch(h), 0, -0.3, false).translate(R.x0, 0, z0)); B.add(M.fanIn, face(arch({ ...h, y0: Y + 2.08 }), [], { u0: h.x - 0.55, su: 1.1, v0: Y + 2.06, sv: 0.7 }).translate(R.x0, 0, z0 - 0.14)); B.add(I.dark, box(X - 0.55, X + 0.55, Y + 2.02, Y + 2.09, z0 - 0.18, z0 - 0.1)); for (const s of [-1, 1]) { B.add(I.dark, box(X + s * 0.525 - 0.02, X + s * 0.525 + 0.02, Y + 0.02, Y + 2.0, z0 + 0.02, z0 + 0.54)); for (const [p, q] of [[0.2, 0.9], [1.05, 1.85]]) B.add(I.wood, box(X + s * 0.525 - 0.027, X + s * 0.525 + 0.027, Y + p, Y + q, z0 + 0.1, z0 + 0.46)); } }
  const along = (x, z, s) => (g) => g.rotateY(s * Math.PI / 2).translate(x, Y, z);   // a case along z: s = 1 looks to +x (runs to -z), -1 to -x
  shelves(B, bk, wd, 11.6, 2.3, false, along(R.x0 + 0.02, 8.3, 1)); shelves(B, bk, wd, 7.6, 2.3, true, along(-37.55, 5.2, 1)); shelves(B, bk, wd, 3.0, 2.3, false, along(R.x1 - 0.02, -2.6, -1));
  // the old manuscripts: a table before the iron door with an open book, cases on both sides (ap-manuscripts)
  shelves(B, bk, wd, 0.62, 2.1, false, along(R.x1 - 0.02, 1.15, -1)); { const x = R.x1 - 0.62, z = R.iron, y = Y; B.add(wd, box(x - 0.24, x + 0.24, y + 0.7, y + 0.76, z - 0.42, z + 0.42)); for (const a of [-0.2, 0.2]) for (const c of [-0.38, 0.38]) B.add(wd, box(x + a - 0.035, x + a + 0.035, y, y + 0.7, z + c - 0.035, z + c + 0.035)); for (const s of [-1, 1]) { const g = box(-0.12, 0.12, 0, 0.03, -0.17, 0.17).rotateZ(0.3).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2); B.add(I.white, g.translate(x, y + 0.79, z + s * 0.12)); } }
  for (const z of [-1.5, 2.8, 7]) { B.add(I.white, box(-37.1, -36.5, R.top - 0.06, R.top, z - 0.3, z + 0.3)); B.add(I.bulb, box(-37.05, -36.55, R.top - 0.075, R.top - 0.06, z - 0.25, z + 0.25)); }
  return [B, F, b];
}
function museum(ctx, I, M) {
  const [z0, z1] = R.mus, b = [R.x0, R.x1, Y, R.top - 0.3, z0, z1], L = roomLight(ctx, { box: b, amb: 0.42, win: [[R.x1 - 0.1, 3.2, -6.4, 0.45]], lamp: [[-36.8, 4.7, -7, 1.2], [-36.8, 3.7, z0 + 0.4, 0.9]] });
  const wl = L.mat(sheet('oak'), { per: [1.2, 2.4] }), ce = L.mat(sheet('plaster'), { per: [2, 2] }), fl = L.mat(sheet('patch'), { per: [2, 2] }), dk = L.mat(sheet('oak'), { per: [0.8, 1.6], col: '#6d5a4c' }), back = L.mat(null, { col: '#c4cbbb' }), B = new Bag('museum'), F = new Bag('museum-floor'), s = [{ x: R.x1 - (R.x0 + 3.1), w: 1.1, y0: Y, spring: Y + 2.08, apex: Y + 2.75 }];
  shell(B, F, wl, fl, b, { s, top: false }); B.add(ce, box(R.x0, R.x1, b[3], b[3] + 0.05, z0, z1));
  // the show case along the end wall, a smaller one left of it: cupboards below, glass above, vases on top
  const glassG = [], edgeM = L.mat(null, { col: '#8fd0bd' }), cs = (x0, x1, h, d, n) => { const y = Y, z = z0, g = (k, ...a) => B.add(k, box(...a)); g(dk, x0, x1, y, y + 0.92, z, z + d); g(dk, x0 - 0.03, x1 + 0.03, y + 0.92, y + 0.97, z, z + d + 0.03); g(dk, x0 - 0.03, x1 + 0.03, y + h - 0.2, y + h, z, z + d + 0.03); for (const x of [x0, x1 - 0.06]) g(dk, x, x + 0.06, y + 0.97, y + h - 0.2, z, z + d); B.add(back, face([[x0, y + 0.97], [x1, y + 0.97], [x1, y + h - 0.2], [x0, y + h - 0.2]]).translate(0, 0, z + 0.02)); for (let i = 1; i < n; i++) g(I.black, x0 + i * (x1 - x0) / n - 0.004, x0 + i * (x1 - x0) / n + 0.004, y + 0.05, y + 0.88, z + d, z + d + 0.004); g(back, x0 + 0.06, x1 - 0.06, y + 1.5, y + 1.512, z + 0.02, z + d - 0.08); { const m = n > 1 ? 2 : 1, a = x0 + 0.06, w = (x1 - x0 - 0.12) / m, zz = z + d - 0.02; for (let i = 0; i < m; i++) { const p = a + i * w; glassG.push(face([[p, y + 0.97], [p + w, y + 0.97], [p + w, y + h - 0.2], [p, y + h - 0.2]], [], { u0: p - i * 0.3, su: 1.7, v0: y + 0.97, sv: h - 1.17 }).translate(0, 0, zz)); for (const e of [p, p + w - 0.006]) g(edgeM, e, e + 0.006, y + 0.97, y + h - 0.2, zz - 0.006, zz + 0.002); } g(edgeM, a, a + w * m, y + 0.97, y + 0.977, zz - 0.006, zz + 0.002); g(edgeM, x0 + 0.06, x1 - 0.06, y + 1.498, y + 1.514, z + d - 0.086, z + d - 0.08); } g(I.bulb, x0 + 0.1, x1 - 0.1, y + h - 0.225, y + h - 0.21, z + d - 0.16, z + d - 0.08); };
  cs(-38.1, -35.0, 2.15, 0.6, 4); cs(-39.15, -38.2, 2.0, 0.5, 1);
  const pot = (k, x, y, z, P, s2 = 1) => B.add(k, new LatheGeometry(smooth(P).map((q) => q.multiplyScalar(s2)), 40).translate(x, y, z)), clay = L.mat(null, { col: '#b99a74', two: true }), grey = L.mat(null, { col: '#77786f', two: true }), bowl = [[0.03, 0], [0.06, 0.01], [0.11, 0.06], [0.12, 0.08], [0.105, 0.065]], jug = [[0.05, 0], [0.09, 0.05], [0.11, 0.12], [0.08, 0.19], [0.045, 0.22], [0.045, 0.27], [0.06, 0.28]], dish = [[0.02, 0], [0.1, 0.012], [0.14, 0.03]];
  const y1 = Y + 0.975, z = z0 + 0.3; [[-37.8, clay, bowl], [-37.4, grey, bowl], [-37.0, clay, dish], [-36.6, grey, jug], [-35.75, grey, dish], [-35.42, clay, jug]].forEach(([x, k, P]) => pot(k, x, y1, z, P)); for (const x of [-37.6, -36.9, -35.7]) pot(grey, x, Y + 1.514, z, bowl, 0.8); for (const x of [-38.95, -38.68, -38.4]) { pot(I.brass, x, Y + 0.975, z, [[0.05, 0], [0.012, 0.05], [0.02, 0.2], [0.012, 0.34], [0.03, 0.38]]); }
  // the large clay jar with two handles and ringed shoulders, little cards by the pieces, framed sheets, the air conditioner (ap-museum)
  const pale = L.mat(null, { col: '#cbbd9e', two: true }), jx = -36.05, jy = Y + 0.975; pot(pale, jx, jy, z + 0.02, [[0.05, 0], [0.13, 0.04], [0.2, 0.14], [0.21, 0.22], [0.17, 0.31], [0.1, 0.36], [0.085, 0.4], [0.115, 0.43], [0.1, 0.425]]); for (const s of [-1, 1]) B.add(pale, new TorusGeometry(0.055, 0.014, 8, 16, Math.PI).rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2).translate(jx + s * 0.115, jy + 0.35, z + 0.02)); for (const h of [0.25, 0.28]) B.add(clay, new TorusGeometry(h < 0.27 ? 0.203 : 0.19, 0.005, 5, 32).rotateX(Math.PI / 2).translate(jx, jy + h, z + 0.02));
  const card = L.mat(null, { col: '#2c2a26' }), paper = L.mat(null, { col: '#d6cba8' }); for (const x of [-37.62, -37.2, -36.8, -36.42, -35.66, -35.25]) { B.add(card, box(x - 0.05, x + 0.05, Y + 0.975, Y + 1.045, z + 0.17, z + 0.19)); B.add(paper, box(x - 0.022, x + 0.022, Y + 1.0, Y + 1.03, z + 0.19, z + 0.192)); }
  const stick = L.mat(null, { col: '#a9cfc6', two: true, glass: true }); for (const x of [-37.0, -35.55]) pot(stick, x, Y + 1.514, z, [[0.05, 0], [0.055, 0.012], [0.016, 0.03], [0.026, 0.07], [0.014, 0.1], [0.026, 0.14], [0.014, 0.18], [0.035, 0.22], [0.03, 0.225]], 0.95);
  for (const [zz, w2, h2] of [[-5.05, 0.34, 0.46], [-8.35, 0.4, 0.3]]) { const x = zz > -6 ? R.x1 - 0.02 : R.x0 + 0.02, s = zz > -6 ? -1 : 1, q = [x, x + s * 0.03].sort((a, c) => a - c), p = [x + s * 0.03, x + s * 0.034].sort((a, c) => a - c); B.add(I.dark, box(q[0], q[1], Y + 1.75, Y + 1.75 + h2, zz - w2 / 2, zz + w2 / 2)); B.add(paper, box(p[0], p[1], Y + 1.79, Y + 1.71 + h2, zz - w2 / 2 + 0.04, zz + w2 / 2 - 0.04)); }
  { const x = R.x1 - 0.02; B.add(I.white, box(x - 0.22, x, Y + 2.62, Y + 2.9, -7.1, -6.15)); for (let i = 0; i < 3; i++) B.add(I.black, box(x - 0.224, x - 0.22, Y + 2.65 + i * 0.022, Y + 2.66 + i * 0.022, -7.04, -6.21)); }
  const vG = L.mat(null, { col: '#48b04a', two: true, glass: true }), vB = L.mat(null, { col: '#2b3fd0', two: true, glass: true }), vase = [[0.06, 0], [0.05, 0.03], [0.1, 0.16], [0.06, 0.28], [0.045, 0.34], [0.09, 0.44]]; for (const [x, k] of [[-37.7, vG], [-36.55, vB], [-35.4, vG]]) pot(k, x, Y + 2.15, z, vase);
  // the wall of amber panes between wooden bars on the right, and the bench-high cupboard of the entrance
  { const x = R.x1 - 0.02; B.add(I.dark, box(x - 0.05, x, Y, Y + 2.5, -7.9, -5.2)); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) B.add(M.amberIn, face([[0, 0], [0.7, 0], [0.7, 0.48], [0, 0.48]]).rotateY(-Math.PI / 2).translate(x - 0.056, Y + 0.25 + j * 0.55, -7.75 + i * 0.86)); for (let i = 0; i <= 12; i++) B.add(I.dark, box(x - 0.08, x - 0.05, Y + 0.05, Y + 2.45, -7.85 + i * 0.215 - 0.012, -7.85 + i * 0.215 + 0.012)); }
  B.add(I.white, box(-37.1, -36.5, b[3] - 0.03, b[3], -7.3, -6.7)); B.add(I.bulb, box(-37.05, -36.55, b[3] - 0.045, b[3] - 0.03, -7.25, -6.75)); void CylinderGeometry; const pn = new Mesh(mergeGeometries(glassG), new MeshBasicMaterial({ map: glare(), transparent: true, depthWrite: false })); pn.userData.noCollide = true; return [B, F, b, pn];
}
export function build(ctx) {
  const I = inside(ctx).M, M = shared(ctx).M, G = new Group(); G.name = 'library'; G.userData = { floors: [], walls: [] };
  const reading = (c, i, m) => readingRoom(c, i, m, shelves, (L) => L.mat(booksSheet())); for (const f of [library, museum, reading]) { const [B, F, b, glass] = f(ctx, I, M), g = new Group(), fl = F.group(false), w = B.group(false); g.add(w, fl); if (glass) g.add(glass); g.userData.box = b; G.add(g); G.userData.floors.push(fl); G.userData.walls.push(w); }
  G.userData.floors.push(...[]); { const t = new Bag('threshold'); t.add(M.plinth, box(R.x0 + 2.5, R.x0 + 3.7, Y - 0.06, Y, R.mus[1] - 0.05, R.lib[0] + 0.05)); t.add(M.plinth, box(R.x1 - 0.05, -34, Y - 0.06, Y, R.door - 1.25, R.door + 1.25)); const g = t.group(false); G.add(g); G.userData.floors.push(g); } return G;
}
