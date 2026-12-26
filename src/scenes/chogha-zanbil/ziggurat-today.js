// The ziggurat of Dur-Untash as it stands today: the brick facings that stand (restored) and those that are torn, the gates
// with their towers, the open stairs, the blocks and retaining walls on the terraces. Lengths and tops are read off the
// classic photograph from the south corner (r51), whose camera was solved from the 7.6 m rhythm of the buttresses.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { SIDES, PLINTH, BAY, S1, LEAN, lean } from './ziggurat-measures.js';
import { height, SE_OFF, coreMesh } from './core-today.js';
import { torn } from './torn.js';
import { grille } from './visitors.js';
import { bricks, slabs } from './loose-bricks.js';
import { masonry } from './masonry-material.js';
import { FLAT, Footing, leaning } from './footing.js';

export const meta = {
  id: 'chogha-zanbil/ziggurat-today', name: { fa: 'زیگورات امروز', en: 'The ziggurat today' }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 105.2, d: 105.2, h: 24.4 }, sources: ['NOTES.md#today', 'NOTES.md#ziggurat'], budget: { tris: 220000 },
};

// a facing at distance d, broken into buttresses and recesses counted from the corner `half`; top(s) or a number
function facing(m, d, y0, top, s0, s1, o = {}) {
  const half = o.half ?? d, pr = o.proud ?? 0.42, t = o.t ?? 1.6, T = typeof top === 'function' ? top : () => top; let s = s1;
  while (s > s0 + 0.02) {
    const k = Math.floor((half - s + 1e-4) / (BAY / 2)), e = Math.max(s0, half - (k + 1) * BAY / 2), out = k % 2 === 0 ? pr : 0;
    if (!out && !o.mat && s - e > 1.2) for (const [a, b, u] of [[0, 0.13, 0.76], [0.13, 0.34, 0.87]]) for (const [p, r] of [[e + a, e + b], [s - b, s - a]]) m.box(p, r, y0, T((p + r) / 2) - 0.3, d - 0.2, d + 0.012, { faces: 'S', ao: u, lamp: o.lamp ?? 0.9, solid: false });   // the shade in the corners between buttress and recess, which parts the bays even when the sun is off the wall (r27, r41)
    m.rag(e, s, y0, T, d - t, d + out, { along: 'x', piece: 1.5, amp: o.amp ?? 0.12, faces: 'EWSN', lamp: o.lamp ?? 0.9, mat: o.mat, fray: e <= s0 + 0.02 || s >= s1 - 0.02 || m.R() < 0.3 }); s = e;
  }
}
const step = (...P) => (s) => { for (const [a, h] of P) if (s >= a) return h; return P[P.length - 1][1]; };   // tops from the largest s down

// what stands on each side: [distance, foot, top, s0, s1, options]
const FACES = {
  SW: [
    [S1.half, 1.3, step([15, 6.1], [10.2, 6.5]), 10, 49.9], [S1.half, 1.3, step([-15.4, 6.2], [-99, 4.9]), -49.9, -10],
    [42.4, 5.4, step([35.4, 10.9], [-99, 9.5]), 33.2, 42.8], [42.2, 5.6, 9.3, 2.2, 7, {}], [42.2, 4.6, step([-12, 8.4], [-22, 7.2], [-36.4, 8.3], [-99, 5.8]), -42.6, -2.2, { amp: 0.6 }],
    [40.3, 7.0, 11.2, 14, 40.7, { proud: 0.1 }], [40.3, 7.0, step([-11, 11.7], [-26.6, 10.9], [-99, 8.6]), -40.7, -2.2, { proud: 0.12 }], [40.3, 7.0, 11.6, 2.2, 14, { proud: 0.12 }],
    [34.8, 11.2, step([22, 15.1], [14.6, 16.3], [11, 17.3], [-99, 17.9]), 1.6, 35.2], [34.8, 11.2, step([-9.8, 16.8], [-13.9, 15.0], [-17.4, 14.5], [-20.4, 13.1], [-30.6, 12.6], [-99, 11.3]), -35.2, -1.6],
    [25.4, 17.2, step([4.8, 19.4], [-6, 20.9], [-99, 19]), -6, 10, { proud: 0.05, amp: 0.3 }], [30.6, 14.4, step([-10.2, 19.2], [-12.7, 17.9], [-15, 16.6], [-99, 15.6]), -20, -6.4, { proud: 0.02, t: 4.4, amp: 0.3 }], [32, 16.6, 18.5, -9.8, -1.4, { proud: 0.05, amp: 0.4 }], [32, 16.6, 18.5, 1.4, 6, { proud: 0.05, amp: 0.4 }],
  ],
  SE: [
    [S1.half, 1.3, step([28, 5.4], [8, 6.2]), 12.4, 49.9, { half: 52.3 }], [S1.half, 1.3, step([-11, 6.4], [-99, 6.1]), -49.9, -8.3, { half: 52.3 }],
    [40.3, 7.0, step([-14, 11.9], [-99, 11.3]), -40.7, -0.4, { proud: 0.08 }], [40.3, 7.0, 11.8, -0.4, 40.7, { proud: 0.08 }], [42.6, 8.0, 12.6, -13.4, -6.8, { proud: 0.02, t: 3 }], [42.9, 8.0, 12.5, -5.6, 0.4, { proud: 0.02, t: 3 }],
    [34.8, 10.2, step([24, 14.1], [17.2, 14.6], [-99, 15.0]), -35.2, 35.2],
    [30.5, 14.2, 17.0, 8.2, 10.4, { proud: 0.02 }],
  ],
  NW: [
    [S1.half, 1.3, 6.1, 7.8, 49.9], [S1.half, 1.3, 6.1, -49.9, -7.8], [42.0, 5.6, 8.9, 6, 42.4, { mat: M.torn, amp: 1.1 }], [42.0, 5.6, 8.9, -42.4, -6, { mat: M.torn, amp: 1.1 }],
    [40.3, 8.2, step([33, 8.8], [27, 9.9], [-27, 10.8], [-34, 9.9], [-99, 8.8]), -40.7, 40.7, { proud: 0.1 }], [34.8, 9.8, step([29, 11.4], [23, 12.5], [12, 13.4], [-20, 14.0], [-28, 12.9], [-99, 11.6]), -35.2, 35.2],
  ],
  NE: [
    [S1.half, 1.3, step([30, 5.6], [7, 6.0]), 7.8, 49.9], [S1.half, 1.3, step([-26, 6.0], [-99, 5.2]), -49.9, -7.8], [40.3, 6.8, step([4, 9.6], [-99, 10.6]), -40.7, 40.7, { amp: 1.2 }],
    [34.8, 10.0, step([12, 12.0], [-10, 13.6], [-99, 12.2]), -35.2, 35.2, { amp: 1.0 }],
  ],
};

// the top of the broken face under the south-east crest: [s, height] (r27)
const CREST_SE = [[-20, 15.6], [-13.8, 17.3], [-7, 18.0], [4, 19.0], [6.2, 18.9], [6.9, 17.9], [8.8, 17.9], [9.6, 18.9], [13.4, 19.0], [14.3, 18.2], [17, 18.3], [18, 19.1], [23, 19.0], [28, 18.0], [33, 15.8]];
// small square openings, one or none to a bay, in the bands above the first terrace: [side, distance, s, foot] (r27, r42, w27; those not seen in a photo follow the same spacing)
const HOLES = [['SE', 34.8, -33.4, 11.6], ['SE', 34.8, -12.6, 13.0], ['SE', 34.8, 3.4, 12.7], ['SE', 34.8, 17.6, 12.5], ['SE', 40.3, -36.8, 9.5], ['SE', 40.3, -20.2, 9.7], ['SE', 40.3, 12.4, 9.6], ['SW', 34.8, 13.1, 13.4], ['SW', 34.8, 27.4, 12.6], ['SW', 34.8, -11.8, 13.2]];

function gate(m, side) {
  const H = S1.tower, d = S1.half, sw = side === 'SW';
  // the towers, each of three set-backs, and the deep doorway between them, open to the sky
  for (const g of [-1, 1]) {
    const B = (a, b, z0, z1, h) => m.rag(Math.min(g * a, g * b), Math.max(g * a, g * b), 1.3, h, z0, z1, { along: 'x', piece: 2, amp: 0.2, lamp: 0.9, fray: true });
    if (side === 'SE') {   // the narrow one: a pier 2.9 m wide on each side of the doorway, one deep jamb (r27)
      // (solved through the camera of r27: two flat towers, 9 m high, standing only 0.4 m before the buttresses; between them the doorway, 4.2 m wide in front, whose far jamb is the pale panel in that
      // photo; on the left the wall comes up to the tower in a slope, on the right it stays level with it and goes down in two steps)
      B(1.1, 1.6, 43.4, d - 2.0, H - 0.3); m.box(Math.min(g * 2.1, g * 1.6), Math.max(g * 2.1, g * 1.6), 1.3, H, 43.4, d - 1.7, { faces: 'SEWNt', lamp: 0.9 }); m.box(Math.min(g * 2.1, g * 5.9), Math.max(g * 2.1, g * 5.9), 1.3, H + 0.1, 46.4, d + 0.85, { faces: 'SEWNt', lamp: 0.9 });
      if (g > 0) { m.box(5.9, 9, 1.3, 7.5, 46.4, d + 0.42, { faces: 'SEWNt', lamp: 0.9 }); m.box(9, 11.4, 1.3, 6.5, 46.4, d + 0.42, { faces: 'SEWNt', lamp: 0.9 }); }
      else { m.box(-7.7, -5.9, 1.3, 7.8, 46.4, d + 0.03, { faces: 'SEWNt', lamp: 0.9 }); for (let i = 0; i < 14; i++) m.box(-7.815 - i * 0.115, -7.7 - i * 0.115, 1.3, 7.7 - i * 0.105, 46.4, d + 0.03, { faces: 'SEWt', solid: false }); }
    } else { B(1.1, 1.9, 41.6, d - 0.4, H - 1.9); B(1.9, 3.1, 44, d + 0.7, H - 1.4);   // (the inner jambs stop well below the towers: w39)
    B(3.1, 6.2, 46, d + 1.6, H); B(6.2, 10.2, 46.4, d + 1.0, H - 0.2); }
    // flanking blocks of the outer steps, and the low benches beside them
    { const w = sw ? 3.75 : 4.4; m.box(Math.min(g * 2.3, g * w), Math.max(g * 2.3, g * w), 0, 1.75, PLINTH.half - 0.3, PLINTH.half + 2.33, { lamp: 0.5 }); if (sw) m.rag(Math.min(g * 3.75, g * 5.2), Math.max(g * 3.75, g * 5.2), 0, 1.0, PLINTH.half - 0.3, PLINTH.half + 2.6, { along: 'x', amp: 0.16 }); }   // (narrow upper cheeks, lower ones outside them: w39)
    m.box(Math.min(g * 3.15, g * 4.5), Math.max(g * 3.15, g * 4.5), 0, 0.98, PLINTH.half + 2.33, PLINTH.half + 3.45, { lamp: 0.5 });
    m.rag(Math.min(g * 4.4, g * 8.2), Math.max(g * 4.4, g * 8.2), 0, 1.05, PLINTH.half, PLINTH.half + 1.7, { along: 'x', amp: 0.25 });
  }
  m.at(0, 0, 90);   // x now runs inwards from outside: x = d
  m.back();
  // outer steps up to the plinth, then the stair through the doorway up to the terrace
  flight(m, PLINTH.half + 3.2, PLINTH.half + 2.33, 0, 0.355, 3.15, 3); flight(m, PLINTH.half + 2.33, PLINTH.half - 0.02, 0.355, 1.3, 2.3, 8);   // eleven risers, the lowest three wider (photo w39)
  flight(m, d - 0.2, 41.8, 1.3, 6.0, 1.12, 22, 0, { ao: 0.76 }); if (side === 'NW' || side === 'NE') grille(m, d - 0.02, 1.3);   // (photo r08; which side it shows is not certain)
  if (side === 'SE') m.rag(-1.75, 1.75, 5.4, 9.0, 41.0, 41.75, { along: 'x', piece: 0.9, amp: 0.3 });   // (the core behind the flight's head, faced with brick)
  if (sw) {
    arch(m, 43.3, 44.1, 6.5, 0.86);
    flight(m, 41.82, 36.4, 6.0, 11.3, 1.5, 22, 0, { ao: 0.76 }); m.box(-1.6, 1.6, 10.6, 11.35, 34.1, 36.5, { faces: 't', ao: 0.8 }); flight(m, 34.2, 27.6, 11.4, 17.4, 1.15, 28);
    m.box(-2.5, 2.5, 16.6, 20.4, 25.4, 26.9, { faces: 'EWSt', ao: 0.85 }); m.box(-1.6, 1.6, 16.6, 17.4, 26.8, 27.7, { faces: 't', ao: 0.7 }); m.box(-4.7, -0.6, 19.4, 24.35, 24.4, 26.2, { mat: M.plaster }); m.box(-0.6, 3.3, 19.4, 24.55, 24.4, 26.42, { mat: M.plaster }); for (let i = 0; i < 7; i++) m.box(-4.7 - (i + 1) * 0.31, -4.7 - i * 0.31, 19, 24.0 - (i + 1) * 0.4, 24.4, 26.1, { mat: M.plaster, solid: false });   // the slot is closed behind the stair by brick; over it the stump of the upper temple under the restorers' smooth mud plaster, level on top, in two upright faces, with a slope on its left, stands against the sky (photos w39, r27)
    // (the block of brick to the left stands forward and lower than the mud behind it, though from the foot of the stair both look equally high: where the sight lines of r27 and w39 cross)
    m.rag(-7.3, -1.85, 14.5, 20.8, 26, 32.1, { along: 'x', piece: 1.6, amp: 0.2, fray: true }); m.rag(-9.4, -7.3, 14.5, 19.6, 26, 32.1, { along: 'x', piece: 0.7, amp: 0.5 });
    for (const g of [-1, 1]) { const a = Math.min(g * 1.5, g * 2.2), b = Math.max(g * 1.5, g * 2.2); for (let i = 0; i < 5; i++) m.box(a, b, 5.4, 7.2 + i * 1.02, 40.4 - i, 41.4 - i, {}); m.rag(Math.min(g * 1.15, g * 2), Math.max(g * 1.15, g * 2), 11, 17.7, 27.4, 34.2, { along: 'z', amp: 0.4 }); }
  }
}
// the brick arch that still spans the stair (photo w39): one ring of bricks on edge over narrow piers, open to the sky above it
function arch(m, z0, z1, y, r) {
  for (const g of [-1, 1]) m.box(Math.min(g * r, g * 1.12), Math.max(g * r, g * 1.12), 1.3, y, z0, z1, { ao: 0.8 });
  const n = 17, R = r + 0.4, q = m.quiet; m.quiet = true;
  // the mortar: a closed ring a finger's breadth behind the bricks' faces
  for (let i = 0; i < 24; i++) { const a = Math.PI * i / 24, b = Math.PI * (i + 1) / 24, u = r + 0.012, v = R - 0.03, P = (t, k, z) => [-Math.cos(t) * k, y + Math.sin(t) * k, z], c = (a + b) / 2, o = { mat: M.plaster, ao: 0.62 }, T = [[0, 0], [0.1, 0], [0.1, 0.4], [0, 0.4]];
    m.quad([P(a, u, z1 - 0.02), P(a, v, z1 - 0.02), P(b, v, z1 - 0.02), P(b, u, z1 - 0.02)].reverse(), [0, 0, 1], T, o); m.quad([P(a, u, z0 + 0.02), P(a, v, z0 + 0.02), P(b, v, z0 + 0.02), P(b, u, z0 + 0.02)], [0, 0, -1], T, o);
    m.quad([P(a, u, z1), P(a, u, z0), P(b, u, z0), P(b, u, z1)], [Math.cos(c), -Math.sin(c), 0], T, o); m.quad([P(a, v, z0), P(a, v, z1), P(b, v, z1), P(b, v, z0)], [-Math.cos(c), Math.sin(c), 0], T, o); }
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n - 0.018, o = 0.02 * ((i * 7) % 3), P = (t, k, z) => [-Math.cos(t) * k, y + Math.sin(t) * k, z], c = (a + b) / 2, w = (b - a) * r;
    for (const [z, s] of [[z1 + o * 0.6, 1], [z0 - o * 0.6, -1]]) { const p = [P(a, r, z), P(b, r, z), P(b, R + o, z), P(a, R + o, z)], t = [[0, 0.01], [0, w], [0.38, w], [0.38, 0.01]]; if (s > 0) m.quad([p[1], p[0], p[3], p[2]].reverse(), [0, 0, 1], [t[1], t[0], t[3], t[2]].reverse(), { lamp: 0.4 }); else m.quad([p[1], p[0], p[3], p[2]], [0, 0, -1], [t[1], t[0], t[3], t[2]], { lamp: 0.4 }); }
    m.quad([P(a, r, z1), P(a, r, z0), P(b, r, z0), P(b, r, z1)], [Math.cos(c), -Math.sin(c), 0], [[z1, 0], [z0, 0], [z0, w], [z1, w]], { ao: 0.6 });
    m.quad([P(a, R + o, z0), P(a, R + o, z1), P(b, R + o, z1), P(b, R + o, z0)], [-Math.cos(c), Math.sin(c), 0], [[z0, 0], [z1, 0], [z1, w], [z0, w]], {});
  }
  m.quiet = q;
}
// a flight going in from d0 (outer, y0) to d1 (inner, y1), half-width w about s = 0 (or s0)
export function flight(m, d0, d1, y0, y1, w, n, s0 = 0, o = {}) {
  m.at(s0, d0, -90); m.steps(0, d0 - d1, y0, y1, -w, w, { n, base: undefined, ...o }); m.back();
}

export function makeToday(ground, material) { const it = makeToday.steps(ground, material); for (;;) { const r = it.next(); if (r.done) return r.value; } }
makeToday.steps = function* (ground, material) {   // the same, stopping between its pieces
  const feet = leaning(ground, LEAN);
  const m = new Mason(feet, 1250), G = new Group(); G.name = 'ziggurat-today';
  const P = PLINTH;
  for (const [k, deg] of Object.entries(SIDES)) {
    m.at(0, 0, deg);
    // the plinth's ring, worn at the edge
    // and cut through, a brick wide, where the first stage's rain gutters drain (photo w27)
    const D = 0.19, go = k === 'SE' ? SE_OFF : 0, cuts = [-P.half, -38.1, -23, go - 4.4, go + 4.4, 23, 38.1, P.half - 0.001];
    for (let i = 0; i + 1 < cuts.length; i++) { if (i === 3) continue; const a = cuts[i] + (i === 1 || i === 2 || i === 5 || i === 6 ? D : 0), b = cuts[i + 1] - (i === 0 || i === 1 || i === 4 || i === 5 ? D : 0); m.rag(a, b, 0, P.top, P.half - 1.2, P.half, { along: 'x', piece: 1.8, amp: 0.22, faces: 'EWSN', lamp: 0 }); }
    for (const c of [-38.1, -23, 23, 38.1]) for (let i = 0; i < 4; i++) m.box(c - D, c + D, 0, 0.26 + i * 0.3, P.half - 0.42 - i * 0.24, P.half - 0.1 - i * 0.24, { faces: 'St', ao: 0.62 - i * 0.07, solid: false });
    m.box(go - 4.4, go + 4.4, 0, P.top, P.half - 1.2, P.half + 0.6, { faces: 'SEWt' });
    m.box(-P.half + 1.2, P.half - 1.2, 0, P.top - 0.02, 48, P.half - 1.2, { faces: 't', mat: M.pave });
    m.box(-P.half + 1.2, P.half - 1.2, 0, P.top - 0.02, P.half - 1.6, P.half - 1.2, { faces: 'S', mat: M.brick, solid: false });   // (its edge, seen where the outer courses are gone)
    for (const [d, y0, top, s0, s1, o] of FACES[k]) facing(m, d, y0, top, s0, s1, { half: d < 45 ? Math.min(d, 42) : 49.9, ...o });
    m.at(k === 'SE' ? SE_OFF : 0, 0); gate(m, k); m.back();
    for (const [q, d, s, y] of HOLES) if (q === k) { const f = d + (Math.floor((Math.min(d, 42) - s) / (BAY / 2)) % 2 ? 0 : d > 40 ? 0.1 : 0.42) + 0.025; m.box(s - 0.13, s + 0.13, y, y + 0.26, f - 0.2, f, { mat: M.bitumen, faces: 'S', ao: 0.5, solid: false }); }
    if (k === 'SW') { torn(m, { d0: 44.0, y0: 6.2, d1: 43.0, y1: 9.9, s0: 6.8, s1: 33.4, rough: 0.55, ledge: 0.5, mud: 0.2 }); torn(m, { d0: 39.4, y0: 10.8, d1: 38.6, y1: 12.7, s0: 9, s1: 31, rough: 0.5, ledge: 0.45, mud: 0.2 }); }
    if (k === 'SE') torn(m, { d0: 27.15, y0: 14.8, d1: 26.6, y1: 19.4, s0: -20, s1: 33, rough: 0.3, ledge: 0.3, mud: -0.05, plain: true, back: 1.5, top: (s) => { let i = 1; while (i < CREST_SE.length - 1 && CREST_SE[i][0] < s) i++; const [a, u] = CREST_SE[i - 1], [b, v] = CREST_SE[i]; return u + (v - u) * Math.max(0, Math.min(1, (s - a) / (b - a))); } });   // one long face of the core's courses under the crest, bitten twice (r25, r26, r27; read off r27)
    if (k === 'NW') for (const [a, b] of [[7.2, 15.5], [17.5, 41], [-41, -17.5], [-15.5, -7.2]]) torn(m, { d0: 44.9, y0: 5.9, d1: 42.5, y1: 9.7, s0: a, s1: b });   // steep broken courses over the first terrace, the small stair between them (f70, f80)
    if (k === 'NW') torn(m, { d0: 27.75, y0: 13.6, d1: 27.15, y1: 22.8, s0: -27.4, s1: 27.4, mud: -0.05, rough: 0.22, ledge: 0.26, ribs: 0.2, plain: true, back: 1.7, top: (s) => 22.4 - 6.8 * Math.min(1, Math.abs(s + 6) / (s < -6 ? 22 : 32)) ** 2.2 });   // the core's face under its broken arch, the courses weathered into long level ledges (r34, r40, f70)
    // the five rain gutters in each side's first stage: dark slots at the foot
    for (const s of [-38.1, -23, 23, 38.1]) m.box(s - 0.11, s + 0.11, 1.45, 1.75, S1.half + 0.02, S1.half + 0.45, { mat: M.bitumen, faces: 'S', solid: false });
    m.back(); yield;
  }
  // a narrow stair between two low cheeks of brick, straight up the rubble over the first terrace of the north-west side, south-west of its gate; use unknown (photos f70, r34)
  m.at(0, 0, SIDES.NW); { const g = m.world(1, 0)[1] > 0 ? 1 : -1, c = g * 16.5, y = (d) => height(...m.world(c, d)), n = 26, d0 = 45.2, d1 = 39.4;
    for (let i = 0; i < n; i++) { const a = d0 - (d0 - d1) * i / n, b = d0 - (d0 - d1) * (i + 1) / n, h = Math.max(y(a), y(b)); m.box(c - 0.5, c + 0.5, h - 1, h + 0.1, b, a, { faces: 'St', ao: 0.85, solid: false }); for (const q of [-1, 1]) m.box(c + q * 0.68 - 0.18, c + q * 0.68 + 0.18, h - 1, h + 0.42 + 0.06 * m.R(), b, a, { faces: 'EWSNt', solid: false }); } }
  m.back();
  // the south-east terrace: retaining walls of plastered mud, two small open stairs, the heap of torn brick (r51)
  m.at(0, 0, SIDES.SE);
  m.box(-42, -39.2, 6, 9.2, 42.4, 45.4, {}); flight(m, 46.6, 41.2, 6.0, 9.2, 0.55, 15, -37.3); flight(m, 47.2, 43.6, 6.0, 8.3, 0.7, 11, -12.9);
  for (const [c, w, d0, d1, y0, y1, n] of [[-37.3, 0.55, 46.6, 41.2, 6.0, 9.2, 15], [-12.9, 0.7, 47.2, 43.6, 6.0, 8.3, 11]]) for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const a = d0 + (d1 - d0) * (i + 1) / n, b = d0 + (d1 - d0) * i / n, x = c + q * (w + 0.2); m.box(x - 0.2, x + 0.2, 5, y0 + (y1 - y0) * (i + 1) / n + 0.5 + 0.07 * m.R(), a, b + 0.01, { solid: false }); }   // their cheeks, which draw two pale lines down the slope in r27
  m.rag(-18.4, -2, 5.6, 7.6, 46.8, 47.4, { along: 'x', piece: 2.6, amp: 0.16 }); m.box(-8.6, -8, 5.6, 8.4, 43.4, 47.4, { mat: M.plaster }); m.box(-22, -18.4, 5.6, 7.2, 45.8, 46.4, { mat: M.plaster });
  m.box(-14, -7.4, 8, 10.3, 43.2, 43.8, { mat: M.plaster }); for (let i = 0; i < 6; i++) m.box(-5.4 + i * 0.9, -4.5 + i * 0.9, 6, 11.0 - i * 0.55, 43.4, 44, {});
  m.rag(11, 24, 5.6, 7.8, 44, 45, { along: 'x', amp: 0.8 }); m.rag(26, 31, 5.2, 8.0, 42.2, 43, { mat: M.plaster, amp: 0.6 }); m.back();
  yield; G.add(m.mesh(material, 'ziggurat-today-walls')); yield; G.add(coreMesh(material)); yield;
  if (feet.g) feet.g.fn(FLAT, -49.2, 49.2, -49.2, 49.2, height);
  G.add(bricks(material), slabs()); G.userData.rough = true;
  return lean(G);
};
export function build() { return makeToday({ g: new Footing() }, masonry({ age: 1 })); }
