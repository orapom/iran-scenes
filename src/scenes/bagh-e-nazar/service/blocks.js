// The three long blocks of the service building (aerial view for the plan; commons-05 and fawiki-garden for the front): buff render, a low plinth,
// flat pale roofs behind a parapet. The middle's front from the door eastwards is as seen; its three western windows, the whole north block's
// front and all of the back are inferred (D).
import { Group } from 'three';
import { shared } from '../context.js';
import { Mould } from '../geom.js';
import { BLOCKS as B, ROOM as R } from '../layout.js';
import { stuff } from './materials.js';
import { wallX, windowBay } from './walling.js';

export const meta = {
  id: 'bagh-e-nazar/service-blocks', name: { fa: 'دیوارها و بام ساختمان خدماتی', en: 'Walls and roofs of the service building' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 45.5, d: 9.2, h: 4.6 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 26000 },
};
const buff = '#dccdaa', T = 0.3;
export const HOLES = { room: [[R.door[0], R.door[1], R.y, 3.05], [37, 38.4, 1.05, 3.06]], seen: [[39.9, 42, 1.05, 3.06]], guess: [[21.7, 23.1, 1.05, 3.06], [25.1, 26.5, 1.05, 3.06], [29, 30.4, 1.05, 3.06]], north: [[11.4, 12.8, 1.2, 2.9], [16.6, 18, 1.2, 2.9], [14.15, 15.25, 0.12, 2.35]] };
// a flat roof with its parapet
function roof(W, C, b, y) {
  C.box(b.x0 + 0.2, b.x1 - 0.2, y - 0.05, y, b.z0 + 0.2, b.z1 - 0.2, '#d8d6cd'); const q = '#cfc3a4';
  for (const [x0, x1, z0, z1] of [[b.x0, b.x1, b.z1 - 0.2, b.z1], [b.x0, b.x1, b.z0, b.z0 + 0.2], [b.x0, b.x0 + 0.2, b.z0 + 0.2, b.z1 - 0.2], [b.x1 - 0.2, b.x1, b.z0 + 0.2, b.z1 - 0.2]]) { W.box(x0, x1, y - 0.1, b.h, z0, z1, buff, { top: false }); C.box(x0 - 0.04, x1 + 0.04, b.h, b.h + 0.06, z0 - 0.04, z1 + 0.04, q, { bottom: true }); }
}
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), W = new Mould(), C = new Mould(), D = new Mould(), P = new Mould(), I = new Mould(), L = new Mould(), n = B.north, m = B.middle, w = B.wing, deck = (b) => b.h - 0.42;
  // fronts
  wallX(W, m.x0, m.x1, -0.7, deck(m) - 0.1, m.z1, T, [...HOLES.room, ...HOLES.seen, ...HOLES.guess], buff, { inside: I, inner: '#d9d3c2' }); wallX(W, n.x0, n.x1, -0.7, deck(n) - 0.1, n.z1, T, HOLES.north, '#d6c49c', { inside: I, inner: '#bdb6a4' });
  const wing = [[45, 46.4, 1.2, 2.9], [48.6, 50, 1.2, 2.9], [52.2, 53.3, 0.1, 2.3]]; wallX(W, w.x0, w.x1, -0.7, deck(w) - 0.1, w.z1, T, wing, buff, { inside: I, inner: '#bdb6a4' });
  // backs, ends
  for (const [b, x0, x1] of [[n, n.x0, n.x1], [m, m.x0, m.x1], [w, w.x0, w.x1]]) W.quad([x1, -0.7, b.z0], [x0, -0.7, b.z0], [x0, deck(b), b.z0], [x1, deck(b), b.z0], '#d2c19b'), W.quad([x1, -0.7, b.z1], [x1, -0.7, b.z0], [x1, deck(b), b.z0], [x1, deck(b), b.z1], buff), W.quad([x0, -0.7, b.z0], [x0, -0.7, b.z1], [x0, deck(b), b.z1], [x0, deck(b), b.z0], buff);
  for (const b of [n, m, w]) roof(W, C, b, deck(b));
  I.quad([m.x0 + 0.1, 3.95, m.z0 + 0.1], [m.x1 - 0.1, 3.95, m.z0 + 0.1], [m.x1 - 0.1, 3.95, m.z1 - 0.1], [m.x0 + 0.1, 3.95, m.z1 - 0.1], '#bdb6a4');   // the deck's underside: keeps the sun out of the room
  for (const h of [...HOLES.seen, ...HOLES.guess, HOLES.room[1]]) windowBay(D, P, h, m.z1); for (const h of HOLES.north.slice(0, 2)) windowBay(D, P, h, n.z1, { guard: false }); for (const h of wing.slice(0, 2)) windowBay(D, P, h, w.z1, { guard: false });
  // small high windows along the back
  for (let x = 12; x < 55; x += 4.3) if (x < 18.5 || x > 21) D.box(x - 0.45, x + 0.45, 2.7, 3.2, n.z0 - 0.26, n.z0 - 0.19, '#4a5557').box(x - 0.5, x + 0.5, 2.62, 2.7, n.z0 - 0.3, n.z0 - 0.17, '#c9c2b0', { bottom: true });
  // curtains and dimness behind the panes of the rooms nobody can enter
  for (const [h, z, c] of [[HOLES.seen[0], m.z1, '#a99f86'], ...HOLES.guess.map((h, i) => [h, m.z1, ['#9aa294', '#8e8674', '#a99f86'][i]]), ...HOLES.north.slice(0, 2).map((h) => [h, n.z1, '#8f8b7c']), ...wing.slice(0, 2).map((h) => [h, w.z1, '#96917f'])]) { const k = Math.round((h[1] - h[0]) / 0.09); for (let i = 0; i < k; i++) { const a = h[0] - 0.1 + (h[1] - h[0] + 0.2) * i / k, b = h[0] - 0.1 + (h[1] - h[0] + 0.2) * (i + 1) / k, q = i % 2 ? 0.05 : 0; L.quad([a, h[2] - 0.1, z - 0.4 - q], [b, h[2] - 0.1, z - 0.45 + q], [b, h[3] + 0.1, z - 0.45 + q], [a, h[3] + 0.1, z - 0.4 - q], c); } }
  // steel doors without a guess at what lies behind; the joint between the blocks is closed by a steel leaf
  const steel = (a, b, y0, y1, z, c) => { D.box(a, b, y0, y1, z - 0.2, z - 0.14, c); for (const x of [a, b - 0.06]) D.box(x, x + 0.06, y0, y1, z - 0.2, z - 0.09, '#a8a491'); for (let i = 0; i < 3; i++) D.box(a + 0.12, b - 0.12, y0 + 0.15 + i * (y1 - y0 - 0.2) / 3, y0 + 0.07 + (i + 1) * (y1 - y0 - 0.2) / 3, z - 0.14, z - 0.125, c); D.box(b - 0.2, b - 0.17, y0 + 0.95, y0 + 1.12, z - 0.13, z - 0.07, '#4a4c4b'); };
  steel(...HOLES.north[2], n.z1, '#7d8a80'); steel(...wing[2], w.z1, '#8a8779'); steel(n.x1, m.x0, 0, 2.3, n.z1, '#6f7c86'); C.box(14.0, 15.4, -0.7, 0.12, n.z1, n.z1 + 0.5, '#a9a08d').box(52.05, 53.45, -0.7, 0.1, w.z1, w.z1 + 0.4, '#a9a08d');
  // plinth: a hand high, a finger out, left open at the door
  for (const [a, b, z] of [[n.x0, 14, n.z1], [15.4, n.x1, n.z1], [m.x0, 34.1, m.z1], [39.45, m.x1, m.z1], [w.x0, 52.05, w.z1], [53.45, w.x1, w.z1]]) C.box(a, b, -0.7, 0.16, z, z + 0.035, '#a2978280'.slice(0, 7));
  const wm = W.mesh(M.render, { name: 'render' }), cm = C.mesh(M.roof, { name: 'roofs' }), dm = D.mesh(M.trim, { name: 'frames' }), im = I.mesh(M.room, { name: 'inner-walls' }), lm = L.mesh(M.blind, { cast: false, name: 'curtains' }), pm = P.mesh(M.pane, { cast: false, receive: false, name: 'panes' }); pm.renderOrder = 3;
  G.add(wm, cm, dm, im, lm, pm); G.userData.solids = [wm, dm]; return G;
}
