// The start of North Shohada Street, north of the square (com-north-shohada-street-of-kazerun, -1, -2): the three-storey corner building of pale stone
// whose front bends inwards, with its grey metal band; the glass block beyond it, still in scaffolding and green net; orange trees on both kerbs, cars
// nose to tail; two planted triangles (their outlines from OpenStreetMap). The depth and exact place of both buildings are INFERRED to about 8 m; all signs are blank.
import { Group, ShapeUtils, Vector2 } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { STREETS, LANES, ALLEYS, distTo } from './layout.js';
import { rng } from '../../tex.js';
import { park } from './fleet.js';
import { COLS } from './car.js';
import { pole } from './square-street.js';
import { draw as moto } from './motorbike.js';
import { en, sheet } from './north-kit.js';
import { cornerBuilding, OUTLINE as BB } from './corner-building.js';
import { glassBlock, OUTLINE as GG, YARD } from './glass-block.js';
export { BB, GG };
export const meta = {
  id: 'kazerun-bazaar/north-street', name: { fa: 'آغاز خیابان شهدای شمالی', en: 'Start of North Shohada Street' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 70, d: 50, h: 21 }, sources: ['places/kazerun-bazaar/NOTES.md#north-shohada-street'], budget: { tris: 30000 },
};
const FRAME = en([[-111, 183], [-98, 185], [-100, 197], [-113, 195]]);   // the concrete frame behind the corner building
const MOUTH = en([[-74.4, 173], [-66, 165.5], [-61, 173.2], [-67.1, 179.4], [-80, 193.4], [-86, 200], [-92, 194], [-82.5, 182.5], [-75.8, 175.2]]);   // the alley between the two buildings
const isIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const inNorth = (x, z, pad = 0) => [BB, GG, YARD, MOUTH, FRAME].some((P) => isIn(P, x, z) || (pad && distTo([...P, P[0]], x, z) < pad));
const NS = STREETS.find((s) => s.id === 'shohada-north');
const clear = (x, z, r) => !LANES.some((l) => distTo(l.pts, x, z) < l.w / 2 + r) && !ALLEYS.some((l) => distTo(l.pts, x, z) < l.w / 2 + r) && !STREETS.some((s) => s !== NS && distTo(s.pts, x, z) < s.w / 2 + r - 1);
export const northPosts = [];
export const NORTH_TREES = (() => { const L = [], r = rng(31); for (const e of [-1, 1]) for (let u = e > 0 ? 40 : 48; u < NS.path.len - 6; u += 3.7 + r() * 1.3) { const p = NS.path.at(u, e * (NS.w / 2 - 2.35)); if (clear(p[0], p[1], 2) && r() < 0.9) L.push([p[0], p[1], 'broad', 0.58 + r() * 0.18]); } return L; })();
export const ISLES = [en([[-89, 138], [-100, 133], [-112, 128], [-94, 115], [-91, 127]]), en([[-86, 149], [-98, 143], [-110, 138], [-122, 137], [-133, 138], [-127, 143], [-120, 146], [-111, 149], [-101, 150]])];
export const ISLE_TREES = en([[-93, 131], [-97.5, 126], [-104, 128.5], [-126, 140.5], [-116, 142.5], [-106, 144.5], [-97, 146.5], [-78.5, 160.5], [-75.6, 163.2], [-72.6, 166], [-69.6, 169.2]]).map(([x, z], i) => [x, z, 'broad', 0.58 + (i % 3) * 0.07]);

// the concrete frame of an unfinished building above the corner building's roof, and the lattice mast far down the street (com-north-shohada-street-of-kazerun-1); how far off they stand is INFERRED
function behind(B) {
  const W = B.of('white'), c = { col: [0.66, 0.65, 0.62], lamp: 0.1 }, [a, b, , d] = FRAME, P = (u, v, y) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, y, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  for (const u of [0.03, 0.35, 0.65, 0.97]) for (const v of [0.03, 0.5, 0.97]) W.bar(P(u, v, 0), P(u, v, u > 0.5 ? 21.4 : 18.2), 0.42, c); const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = P(0.5, 0.5, 0); for (let i = 1; i < 6; i++) W.box(m[0], i * 3.2, m[2], 13.6, 0.34, 12.6, { yaw, skip: '', ...c }); const t = P(0.8, 0.5, 0); W.box(t[0], 18.9, t[2], 5.4, 0.3, 12.6, { yaw, skip: '', ...c }); for (const [i, u] of [[2, 0.2], [3, 0.5], [4, 0.2]]) W.quad(P(u - 0.15, 0.03, i * 3.2 + 0.34), P(u + 0.13, 0.03, i * 3.2 + 0.34), P(u + 0.13, 0.03, i * 3.2 + 3.2), P(u - 0.15, 0.03, i * 3.2 + 3.2), { col: [0.62, 0.42, 0.3] });
  const K = B.of('paint'), [x, z] = [18, -290], h = 44, w = (y) => 1.5 - 1.05 * y / h, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let y = 0; y < h; y += 4) for (let i = 0; i < 4; i++) { const Q = (k, v) => [x + C[k % 4][0] * w(v), v, z + C[k % 4][1] * w(v)], o = { col: Math.floor(y / 8) % 2 ? [0.6, 0.6, 0.6] : [0.45, 0.08, 0.05] }; K.bar(Q(i, y), Q(i, y + 4), 0.16, o); K.bar(Q(i, y), Q(i + 1, y + 4), 0.08, o); K.bar(Q(i, y), Q(i + 1, y), 0.08, o); } for (let i = 0; i < 6; i++) K.box(x + Math.cos(i * 1.05) * 0.95, 34 + (i % 3) * 3, z + Math.sin(i * 1.05) * 0.95, 0.35, 2.1, 0.35, { yaw: i, col: [0.75, 0.75, 0.75], skip: '' });
}
function isles(B) {
  sheet(B, 'terrazzo', en([[-124, 152], [-117, 156.3], [-107, 157.3], [-91.8, 157.6], [-83.6, 161], [-81, 166], [-76.4, 167.6], [-74.8, 170], [-74.4, 173], [-68.5, 167.7], [-72, 161], [-85, 152], [-101, 151.6], [-120, 147.5]]), 0.04, [0.95, 0.72, 0.64], 1, 0.4);   // the reddish forecourt of the corner building
  sheet(B, 'paver', MOUTH, 0.03, [0.75, 0.72, 0.68], 1, 0.4);
  const w = B.of('paint'), l = B.of('lawn');
  for (const P of ISLES) {
    const v = P.map((q) => new Vector2(q[0], -q[1])), L = ShapeUtils.isClockWise(v) ? [...P].reverse() : P, vv = L.map((q) => new Vector2(q[0], -q[1])), i0 = l.count;
    for (const q of L) l.v(q[0], 0.22, q[1], 0, 1, 0, q[0], q[1], [1.05, 0.96, 0.8], 1, 0.35); for (const t of ShapeUtils.triangulateShape(vv, [])) { const [a, c, d] = t.map((k) => vv[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; l.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); }
    let k = 0; L.forEach((a, i) => { const b = L[(i + 1) % L.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9)); for (let j = 0; j < n; j++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], c = p((j + 0.5) / n), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]); w.box(c[0], -0.06, c[1], Math.hypot(b[0] - a[0], b[1] - a[1]) / n - 0.012, 0.34, 0.24, { yaw, col: k++ % 2 ? [0.09, 0.25, 0.42] : [0.72, 0.72, 0.7], lamp: 0.4 }); } });   // kerb stones in blue and white
  }
}
function posts(B) {   // black cast-iron posts with a slack chain along the island's edge towards the corner building
  const P = en([[-87.5, 148.4], [-90, 148.8], [-92.5, 149.1], [-95, 149.3], [-97.5, 149.4], [-100, 149.4]]), K = B.of('metal'), o = { col: [0.018, 0.018, 0.02], lamp: 0.3 };
  P.forEach(([x, z], i) => { K.lathe(x, 0.2, z, [[0.12, 0], [0.12, 0.12], [0.07, 0.18], [0.06, 0.75], [0.09, 0.8], [0.05, 0.86], [0.085, 0.95], [0.07, 1.03], [0.004, 1.08]], 10, o); if (i) { const a = P[i - 1]; let p = [a[0], 0.95, a[1]]; for (let k = 1; k <= 8; k++) { const t = k / 8, q = [a[0] + (x - a[0]) * t, 0.95 - 0.3 * Math.sin(Math.PI * t), a[1] + (z - a[1]) * t]; K.bar(p, q, 0.03, o); p = q; } } });
}
function snacks(B) {   // the snack stand at the tip of the island with its giant ice cream and maize cob; its lettering is left out
  const p = B.of('paint'), [x, z] = [-91.6, -134.8], yaw = 0.5, c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], bx = (a, y, b, w, h, d, col, lamp = 0.5) => { const q = P(a, b); p.box(q[0], y, q[1], w, h, d, { yaw, col, lamp, skip: '' }); };
  bx(0, 0.2, 0, 2.2, 1, 1.4, [0.72, 0.72, 0.7]); bx(0, 1.2, 0, 2.3, 0.05, 1.6, [0.45, 0.45, 0.45]); for (const a of [-1.05, 1.05]) for (const b of [-0.65, 0.65]) bx(a, 1.2, b, 0.05, 1.3, 0.05, [0.8, 0.3, 0.03]); bx(0, 2.5, 0, 2.6, 0.12, 1.9, [0.55, 0.05, 0.03]); bx(-0.2, 2.62, 0.6, 1.5, 1.7, 0.08, [0.75, 0.16, 0.03], 0.8); for (let i = 0; i < 4; i++) bx(-0.7 + i * 0.45, 1.25, 0.2, 0.3, 0.28, 0.35, [[0.7, 0.55, 0.1], [0.5, 0.05, 0.04], [0.8, 0.8, 0.78], [0.1, 0.3, 0.1]][i]);
  const a = P(1.75, 0.3), m = P(-0.4, 0.3); p.lathe(a[0], 0.2, a[1], [[0.16, 0], [0.34, 1.6], [0.38, 1.7]], 14, { col: [0.55, 0.12, 0.03], lamp: 0.6 }); p.lathe(a[0], 1.9, a[1], [[0.42, 0], [0.5, 0.18], [0.36, 0.42], [0.42, 0.55], [0.26, 0.85], [0.28, 0.95], [0.004, 1.35]], 14, { col: [0.85, 0.83, 0.78], lamp: 0.6 });
  p.lathe(m[0], 4.3, m[1], [[0.16, 0], [0.24, 0.3], [0.22, 0.8], [0.12, 1.15], [0.004, 1.3]], 12, { col: [0.8, 0.5, 0.04], lamp: 0.6 }); for (const e of [-1, 1]) p.bar([m[0], 4.25, m[1]], [m[0] + e * 0.42 * c, 5, m[1] - e * 0.42 * s], 0.14, { col: [0.12, 0.35, 0.05], lamp: 0.5 });
}
function lines(B) {   // concrete and lattice poles on the west kerb, their sagging cables, and strings of bulbs across the street
  const W = [12, 34, 58, 84, 112, 142].map((u, i) => { const c = i === 1 ? [-77.5, -156.5] : NS.path.at(u, -(NS.w / 2 - 1.1)), d = NS.path.dir(u); return clear(c[0], c[1], 1) || i < 2 ? pole(B, c[0], c[1], Math.atan2(-d[1], d[0]) + Math.PI, i % 2) : null; }).filter(Boolean), sag = (p, q, k, w, lamps) => { let o = p; for (let j = 1; j <= 12; j++) { const t = j / 12, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - k * Math.sin(t * Math.PI), p[2] + (q[2] - p[2]) * t]; B.of('paint').bar(o, m, w, { col: [0.03, 0.03, 0.03] }); if (lamps && j < 12) B.of('glow').box(m[0], m[1] - 0.17, m[2], 0.09, 0.14, 0.09, { col: [1, 0.9, 0.7] }); o = m; } };
  for (let i = 1; i < W.length; i++) { for (let a = 0; a < 3; a++) sag(W[i - 1][a], W[i][a], 0.5, 0.022); for (const h of [2.6, 3]) sag([W[i - 1][1][0], W[i - 1][1][1] - h, W[i - 1][1][2]], [W[i][1][0], W[i][1][1] - h, W[i][1][2]], 0.8, 0.05); }
  for (const u of [50, 66, 82]) { const a = NS.path.at(u, -9), b = NS.path.at(u + 5, 9); sag([a[0], 6.2, a[1]], [b[0], 6.2, b[1]], 0.9, 0.018, true); }
}
function traffic(B) {   // both ways, nose to tail near the square, thinner further on; and kerbside cars
  const r = rng(47), p = NS.path; northPosts.length = 0;
  for (const e of [-1, 1]) for (const [t, step, u0] of [[3.4, 6.2, 30], [6.6, 5.6, 40]]) for (let u = u0 + r() * 3; u < p.len - 8; u += step + r() * (t < 5 ? 2 + u * 0.05 : 1.6)) { const c = p.at(u, e * t), d = p.dir(u); if (!clear(c[0], c[1], 3) || r() < (t < 5 ? 0.05 : 0.2)) continue; park(c[0], c[1], Math.atan2(d[0] * e, d[1] * e) + (r() - 0.5) * 0.05, COLS[[0, 2, 0, 6, 3, 5, 0, 2, 1, 7][Math.floor(r() * 10)]], -0.05); }
  for (const [u, t] of [[46, 5], [58, -1.4], [74, -5.1], [81, 5.1], [97, 1.2]]) { const c = p.at(u, t), d = p.dir(u), s = Math.sign(t); moto(B, c[0], c[1], Math.atan2(d[0] * s, d[1] * s), { col: u % 2 ? [0.3, 0.02, 0.02] : [0.02, 0.02, 0.025] }); northPosts.push([c[0], c[1], 0.5]); }
}
export function northStreet(B) { cornerBuilding(B); glassBlock(B); behind(B); isles(B); posts(B); snacks(B); lines(B); traffic(B); }
export function northStreetAt(M) { const B = new Bufs(), g = new Group(); g.name = 'north street'; northStreet(B); return B.meshes(M, g, { tile: 60 }); }
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); isles(B); snacks(B); B.meshes(mats(ctx), g); g.position.set(95, 0, 155); o.add(g); return o; }
