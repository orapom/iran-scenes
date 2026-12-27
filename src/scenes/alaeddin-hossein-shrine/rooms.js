// Two rooms of which nothing but the outside is known (grade D; no photo or plan was found in five searches): the north prayer hall, the
// clock tower's base and hollow shaft; and the mosque, known from inside since pass 6 (mosque-inside.js). Only their envelope is built: true size, floor, plain
// plastered walls and ceiling, the real doors and windows, daylight. What stands in them is assumed, soberly and marked so: north-hall.js, tower-works.js.
import { Group } from 'three';
import { CLOCK, HALL } from './plan.js';
import { BASE, NORTH_HALL } from './rooms-plan.js';
import { COURT, WIN } from './tower-base.js';
import { SOUTH } from './inner-plan.js';
import { SCREEN } from './clock-tower.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { longWindows } from './hall.js';
import { field } from './yard-kit.js';
import { roomLight, sheet } from './room-kit.js';
import { northCarpets } from './carpets-laid.js';
import { GRID, furnishNorth } from './north-hall.js';
import { towerWorks } from './tower-works.js';
import { build as mosqueIn } from './mosque-inside.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/rooms', name: { fa: 'مسجد، شبستان شمالی و پای برج از درون', en: 'The mosque, north hall and tower base, inside' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 59, d: 124, h: 17.3 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-other-rooms'],
  budget: { tris: 30000 },
};
// the four walls of a box room, each with its openings in local x (from the left as one looks at it), its floor and ceiling
export function shell(B, F, m, fl, [x0, x1, y0, y1, z0, z1], H = {}) {
  const W = x1 - x0, D = z1 - z0, w = (L, holes = []) => face([[0, y0], [L, y0], [L, y1], [0, y1]], holes.map((h) => arch({ ...h, y0: Math.max(h.y0, y0 + 0.001) }, 12)));
  B.add(m, w(W, H.n).translate(x0, 0, z0)); B.add(m, w(W, H.s).rotateY(Math.PI).translate(x1, 0, z1)); B.add(m, w(D, H.w).rotateY(Math.PI / 2).translate(x0, 0, z1)); B.add(m, w(D, H.e).rotateY(-Math.PI / 2).translate(x1, 0, z0));
  if (H.top !== false) B.add(m, box(x0, x1, y1, y1 + 0.05, z0, z1)); F.add(fl, box(x0, x1, y0 - 0.06, y0, z0, z1));
}
// glazed windows seen from inside: reveal, bright pane, bars. `set` places the wall's local frame
export function panes(B, I, m, holes, depth, set, plain = false) { for (const h of holes) { const S = [[m, reveal(arch(h, 12), 0, -depth)], [I.pane, face(arch(h, 12), [], plain ? { u0: h.x - 9, su: 60, v0: h.y0 - 9, sv: 60 } : { u0: h.x - h.w / 2, su: 0.36, v0: h.y0, sv: 0.5 }).translate(0, 0, -depth)]]; for (const [k, g] of S) B.add(k, set(g)); } }
const group = (name, B, F, box) => { const G = new Group(), f = F.group(false), w = B.group(false); G.name = name; G.add(w, f); G.userData = { box, floor: f, walls: w }; return G; };

function northHall(ctx, I) {
  const Q = NORTH_HALL, b = [Q.x0, Q.x1, 0.03, Q.top, Q.z1, Q.z0], R = roomLight(ctx, { box: b, amb: 0.3, row: 0.62, cols: GRID, warm: [1, 0.955, 0.89], win: [[0, 1.8, Q.z0 + 1, 1.6], [Q.x0, 3, -64, 1.1], [Q.x0, 3, -79, 1.1], [Q.x1, 3, -64, 1.1], [Q.x1, 3, -79, 1.1]], lamp: [[-12, 9, -65, 4], [12, 9, -65, 4], [-12, 9, -80, 4], [12, 9, -80, 4]] });
  const m = R.mat(sheet('plaster'), { per: [3, 3], col: '#f3ddd1' }), fl = R.mat(sheet('slabs'), { per: [1.6, 1.6], col: '#e4dccd' }), B = new Bag('north-hall'), F = new Bag('north-floor');
  // the windows of the long walls where the outside has them, both rows
  const L = longWindows().filter((o) => o.z < Q.z0 - 1 && o.z > Q.z1 + 1), e = longWindows(HALL.ze).filter((o) => o.z < Q.z0 - 1 && o.z > Q.ze + 1).map((o) => ({ ...o, x: o.z - Q.ze })), w = L.map((o) => ({ ...o, x: Q.z0 - o.z })), d = SOUTH.xs.slice(0, -1).map((v, i) => ({ x: Q.x1 - (v + SOUTH.xs[i + 1]) / 2, w: 2.7, y0: 0.03, spring: 2.45, apex: 4.05 }));
  { const P = [[Q.x0, Q.z0], [Q.x0, Q.z1], [Q.cut, Q.z1], [Q.x1, Q.ze], [Q.x1, Q.z0]], H = [w, [], [], e, d]; P.forEach(([ax, az], i) => { const [bx, bz] = P[(i + 1) % 5], L = Math.hypot(bx - ax, bz - az); B.add(m, face([[0, 0.03], [L, 0.03], [L, Q.top], [0, Q.top]], H[i].map((h) => arch({ ...h, y0: Math.max(h.y0, 0.031) }, 12))).rotateY(Math.atan2(-(bz - az), bx - ax)).translate(ax, 0, az)); }); F.add(fl, field(P, 0.03)); B.add(m, field(P, Q.top + 0.05)); { const g = field(P, Q.top), n = g.attributes.normal, q = g.attributes.position; for (let i = 0; i < n.count; i++) n.setY(i, -1); for (let i = 0; i < q.count; i += 3) { const t = [q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)]; q.setXYZ(i + 1, q.getX(i + 2), q.getY(i + 2), q.getZ(i + 2)); q.setXYZ(i + 2, ...t); } B.add(m, g); } }
  panes(B, I, m, e, 0.4, (g) => g.rotateY(-Math.PI / 2).translate(Q.x1, 0, Q.ze)); panes(B, I, m, w, 0.4, (g) => g.rotateY(Math.PI / 2).translate(Q.x0, 0, Q.z0));
  // the backs of the eleven doors to the south hall; the middle one stands open
  for (const h of d) { const put = (k, g) => B.add(k, g.rotateY(Math.PI).translate(Q.x1, 0, Q.z0)); if (Math.abs(Q.x1 - h.x) < 1) continue; put(I.dark, face(arch(h, 12)).translate(0, 0, -0.06)); for (const y of [0.1, 0.9, 1.7, 2.4]) put(I.wood, box(h.x - 1.2, h.x + 1.2, y, y + 0.07, -0.06, -0.03)); for (const k of [-0.62, 0, 0.62]) put(I.wood, box(h.x + k - 0.04, h.x + k + 0.04, 0.05, 2.4, -0.06, -0.03)); }
  furnishNorth(B, F, R, I); void HALL; const g = group('north-hall', B, F, b); g.userData.floor.add(northCarpets(ctx, Q)); return g;
}
function towerIn(ctx, I) {
  const { M } = shared(ctx);
  const Q = BASE, C = CLOCK, b = [Q.x0, Q.x1, 0.03, Q.top, Q.z0, Q.z1], cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2, h = (C.x1 - C.x0) / 2 - 0.55, top = 17.4;
  const R = roomLight(ctx, { box: [Q.x0, Q.x1, 0, top, Q.z0, Q.z1], amb: 0.3, win: [[Q.door, 1.4, Q.z0, 1.0], [-22.86, 3, Q.z1, 0.9], [-27.2, 3.2, Q.z0, 0.6], [cx, 7.5, cz, 0.5], [cx, 10.5, cz, 0.5], [cx, 13.5, cz, 0.5], [cx, 16.3, cz, 0.5]], lamp: [[-23, 4.7, 29.6, 0.9], [cx, 9, cz, 0.35]] });
  const m = R.mat(sheet('plaster'), { per: [2, 2] }), fl = R.mat(sheet('slabs'), { per: [1.6, 1.6], col: '#d9d2c4' }), B = new Bag('tower-in'), F = new Bag('tower-floor');
  const n = [{ x: Q.door - Q.x0, w: 1.1, y0: 0.03, spring: 2.45, apex: 2.5 }, ...COURT.windows.map(([x, w, a, e]) => ({ x: x - Q.x0, w, y0: a, spring: e - 0.1, apex: e }))], s = [{ ...WIN, x: Q.x1 - WIN.x }]; shell(B, F, m, fl, b, { n, s, top: false }); panes(B, I, m, s, 0.2, (g) => g.rotateY(Math.PI).translate(Q.x1, 0, Q.z1)); panes(B, I, m, n.slice(1), 0.2, (g) => g.translate(Q.x0, 0, Q.z0)); B.add(m, reveal(arch(n[0]), 0, -0.4, false).translate(Q.x0, 0, Q.z0));
  for (const [x0, x1, z0, z1] of [[Q.x0, cx - h, Q.z0, Q.z1], [cx + h, Q.x1, Q.z0, Q.z1], [cx - h, cx + h, Q.z0, cz - h], [cx - h, cx + h, cz + h, Q.z1]]) if (x1 > x0 && z1 > z0) B.add(m, box(x0, x1, Q.top, Q.top + 0.05, z0, z1));   // the ceiling, open under the shaft
  // the shaft: smooth walls, the light of its paired arches coming through the pierced screens
  for (let k = 0; k < 4; k++) { const W = [], side = k % 2; for (let i = 0; i < 4; i++) { const y = 5.39 + i * 3.0; for (const q of [-1, 1]) W.push({ x: h + q * (side ? 0.5 : 0.7), w: side ? 0.58 : 0.9, y0: y + 0.12, spring: y + 1.3, apex: y + 1.92 }); }
    const set = (g) => g.translate(-h, 0, -h).rotateY(k * Math.PI / 2).translate(cx, 0, cz); B.add(m, set(face([[0, Q.top], [2 * h, Q.top], [2 * h, top], [0, top]], W.map((o) => arch(o))))); panes(B, I, m, W, 0.03, set, true); for (const o of W) B.add(M.pierced, set(face(arch(o, 12), [], { u0: o.x, su: SCREEN[0], sv: SCREEN[1] }).translate(0, 0, -0.015))); } B.add(m, box(cx - h, cx + h, top, top + 0.05, cz - h, cz + h));
  towerWorks(B, R); return group('tower-in', B, F, [b[0], b[1], b[2], top, b[4], b[5]]);
}
export function build(ctx) {
  const I = inside(ctx).M, G = new Group(); G.name = 'rooms'; for (const g of [mosqueIn(ctx), northHall(ctx, I), towerIn(ctx, I)]) G.add(g);
  G.userData.floors = G.children.map((c) => c.userData.floor); G.userData.walls = G.children.map((c) => c.userData.walls); return G;
}
