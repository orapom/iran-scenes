// The ziggurat as it was finished, about 1250 BC: five stages, about 52 m high. The first stage is measured; the height of the
// whole and the number of stages are the excavator's; how the height is shared out among the upper stages, the way the stairs
// turn from side to side inside them and the crenels are inferred (README.md, NOTES.md#ziggurat). Stairs can be climbed: from
// the court through a vaulted flight in the middle of each side to the first terrace, and from the south-west side on, inside
// the masonry, one side after another, to the temple on top.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { raise } from './blocks.js';
import { SIDES, PLINTH, BAY, STAGES, LEAN, lean } from './ziggurat-measures.js';
import { flight } from './ziggurat-today.js';
import { masonry } from './masonry-material.js';
import { Footing, leaning } from './footing.js';
import { makeStageRooms, hollows, mouths, B_DOOR } from './stage-rooms.js';

export const meta = {
  id: 'chogha-zanbil/ziggurat-complete', name: { fa: 'زیگورات کامل', en: 'The ziggurat complete' }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 105.2, d: 105.2, h: 52.6 }, sources: ['NOTES.md#ziggurat', 'NOTES.md#stairs'], budget: { tris: 160000 },
};
const TALL = 6;
// the stairs inside the stages: side, where the door is along it, the stage it climbs
export const CLIMB = [{ side: 'SW', i: 1, s: 0 }, { side: 'SE', i: 2, s: -3 }, { side: 'NE', i: 3, s: -6 }];
const RUN = 15.1, N = 54;

// a rectangle less some holes, as rectangles
function carve(x0, z0, x1, z1, holes) {
  const X = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[2]])])].filter((v) => v >= x0 && v <= x1).sort((a, b) => a - b), Z = [...new Set([z0, z1, ...holes.flatMap((h) => [h[1], h[3]])])].filter((v) => v >= z0 && v <= z1).sort((a, b) => a - b), out = [];
  for (let j = 0; j + 1 < Z.length; j++) { let s = null; for (let i = 0; i + 1 < X.length; i++) { const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2, hole = holes.some((h) => cx > h[0] && cx < h[2] && cz > h[1] && cz < h[3]); if (hole) { if (s) out.push(s); s = null; } else if (s) s[2] = X[i + 1]; else s = [X[i], Z[j], X[i + 1], Z[j + 1]]; } if (s) out.push(s); }
  return out;
}
const solid = (m, x0, z0, x1, z1, holes, y) => { for (const [a, b, c, d] of carve(x0, z0, x1, z1, holes)) m.each((g, f) => g.box(f, a, c, b, d, y)); };

// one side of a stage: buttresses and recesses from corner to corner, with a door cut in it (s, half width, height)
function face(m, S, door, lamp) {
  const { half: H, y0, y1 } = S, P = BAY / 2, q = m.quiet; m.quiet = true; const doors = [].concat(door || []);
  const strip = (a, b, d) => {
    let l = [[a, b]]; for (const D of doors) l = l.flatMap(([p, r]) => (D.s + D.w <= p || D.s - D.w >= r ? [[p, r]] : [[p, D.s - D.w], [D.s + D.w, r]].filter(([u, v]) => v - u > 0.01)));
    for (const [p, r] of l) {
      if (d > H) { m.box(p, r, y0, y1, H - 1, d, { faces: 'SEW', lamp, foot: y0 }); continue; }
      // a recess: it darkens towards the buttresses on both sides, which is what shows them when the sun is off the wall
      const e = Math.min(0.75, (r - p) / 2), q4 = (u, v, a0, a1) => { if (v - u > 0.01) m.quad([[u, y0, d], [v, y0, d], [v, y1, d], [u, y1, d]], [0, 0, 1], [[u, y0], [v, y0], [v, y1], [u, y1]], { ao: [a0, a1, a1, a0], lamp, foot: y0 }); };
      q4(p, p + e, 0.77, 1); q4(p + e, r - e, 1, 1); q4(r - e, r, 1, 0.77);
    }
    for (const D of doors) { const p = Math.max(a, D.s - D.w), r = Math.min(b, D.s + D.w); if (r - p > 0.01) m.box(p, r, D.y, y1, H - 1, d, { faces: 'SEW', foot: y0, lamp }); }
  };
  for (let k = 0; ; k++) { const b = H - k * P, a = Math.max(-H, b - P); if (b <= -H + 0.01) break; const both = k % 2 === 0; strip(a, b, both ? H + 0.42 : H); if (both) m.box(a, b, y1 - 0.3, y1, H - 0.02, H + 0.42, { faces: 't' }); if (!both && b - a < P - 0.01) { /* the last short bay by the corner */ } }
  m.quiet = q;
  m.crenels(-H, H, y1, H - 0.7, H, { edges: 'S', pitch: 1.18, ch: 0.66 });
  // every stage above the first stands on a plinth of its own (the museum's model, w19); open before the stairs' doors
  const pl = S.y0 > 2 ? 0.95 : 0; if (pl) { let l = [[-H - pl, H + pl]]; for (const D of doors) l = l.flatMap(([p, r]) => [[p, D.s - D.w - 0.75], [D.s + D.w + 0.75, r]]); for (const [p, r] of l) m.box(p, r, y0, y0 + pl, H, H + pl, { faces: 'SEWt', lamp, foot: y0 }); }
  const gz = pl ? H + pl - 0.42 : H; for (const s of [-H * 0.62, -H * 0.3, H * 0.3, H * 0.62]) m.box(s - 0.12, s + 0.12, y0 + 0.25, y0 + 0.5, gz + 0.01, gz + 0.44, { mat: M.bitumen, faces: 'S', solid: false });   // the gutters' mouths
}

function gate(m, side) {
  const S = STAGES[0], H = S.half, w = 1.2, q = m.quiet;
  // towers with three set-backs either side; the arch deep between them, framed in glazed brick
  m.on('g', () => { for (const g of [-1, 1]) { const B = (a, b, z1, h, o) => m.box(Math.min(g * a, g * b), Math.max(g * a, g * b), 1.3, h, H - 0.6, z1, { lamp: 1, ...o });
    B(1.9, 3.1, H + 0.9, 9.6); B(3.1, 6.2, H + 1.9, 10.2); B(6.2, 10.2, H + 1.2, 9.4); m.quiet = true; for (const [a, b, z, h] of [[3.1, 6.2, H + 1.9, 10.2], [6.2, 10.2, H + 1.2, 9.4], [1.9, 3.1, H + 0.9, 9.6]]) m.crenels(Math.min(g * a, g * b), Math.max(g * a, g * b), h, H - 0.6, z, { pitch: 1.03 }); m.quiet = q;
    m.box(Math.min(g * 2.3, g * 4.4), Math.max(g * 2.3, g * 4.4), 0, 1.9, PLINTH.half - 0.3, PLINTH.half + 2.4, { lamp: 0.6 }); m.box(Math.min(g * 3.15, g * 4.5), Math.max(g * 3.15, g * 4.5), 0, 1.0, PLINTH.half + 2.4, PLINTH.half + 3.45, { lamp: 0.6 }); m.box(Math.min(g * 4.4, g * 8.2), Math.max(g * 4.4, g * 8.2), 0, 1.15, PLINTH.half, PLINTH.half + 1.7, {}); }
    m.lintel(-w, w, 1.3 + 2.9, 9.0, H - 1.2, H + 0.3, true, { foot: 1.3, lamp: 1 }); for (const g of [-1, 1]) m.box(Math.min(g * w, g * 1.9), Math.max(g * w, g * 1.9), 1.3, 9.0, H - 1.2, H + 0.3, { lamp: 1 });
    m.quiet = true; m.crenels(-1.9, 1.9, 9.0, H - 0.4, H + 0.3, { pitch: 0.95, edges: 'S', solid: false });
    m.box(-1.9, 1.9, 5.0, 5.9, H + 0.3, H + 0.36, { mat: M.plaque, faces: 'SEWtu' }); m.box(-1.9, 1.9, 5.9, 6.2, H + 0.3, H + 0.4, { mat: M.green, faces: 'SEWtu' }); m.box(-1.9, 1.9, 4.7, 5.0, H + 0.3, H + 0.4, { mat: M.blue, faces: 'SEWtu' });
    for (const g of [-1, 1]) for (let y = 1.3; y < 4.7; y += 0.45) m.box(Math.min(g * 1.3, g * 1.75), Math.max(g * 1.3, g * 1.75), y, y + 0.45, H + 0.3, H + 0.34, { mat: M.plaque, faces: 'S' }); m.quiet = q; });
  // the flight inside: 32 steps to the first terrace, vaulted until it comes out under the sky
  const d1 = 47.6, d0 = 38.4, y0 = 1.3, y1 = 8.0, at = (d) => y0 + (y1 - y0) * (d1 - d) / (d1 - d0);
  m.on('g', () => { m.box(-w, w, 0.9, 1.3, d1, H + 0.4, { faces: 't', mat: M.pave, ao: 0.7 }); flight(m, PLINTH.half + 3.2, PLINTH.half + 2.33, 0, 0.355, 3.15, 3); flight(m, PLINTH.half + 2.33, PLINTH.half - 0.02, 0.355, 1.3, 2.3, 8); });
  m.on(['g', 't1'], () => flight(m, d1, d0, y0, y1, w, 32, 0, { ao: 0.65 }));
  m.quiet = true; for (const g of [-1, 1]) m.box(g < 0 ? -w - 0.3 : w, g < 0 ? -w : w + 0.3, 1.0, 8.0, d0, H - 1.2, { faces: g < 0 ? 'E' : 'W', ao: 0.5 }); m.quiet = q;
  m.at(0, d1, -90); m.on('g', () => m.vault(-2.4, 5.6, (x) => at(d1 - Math.max(0, x)) + 1.5, w, { rise: 1.1, n: 9, ao: 0.42 })); m.back();
  m.on('t1', () => { for (const g of [-1, 1]) m.box(g < 0 ? -w - 0.5 : w, g < 0 ? -w : w + 0.5, 7.9, 8.75, 38.6, 42.3, {}); m.box(-w - 0.5, w + 0.5, 7.9, 8.75, 41.9, 42.35, {}); });   // a kerb round the stair's mouth
  m.quiet = true; m.box(-w, w, 7.6, 8.0, 41.9, 42.0, { faces: 'N', ao: 0.5 }); m.quiet = q;
}

function climb(m, c) {
  const S = STAGES[c.i], H = S.half, lo = `t${c.i}`, up = `t${c.i + 1}`, a = c.s - 1.1, b = c.s + 1.1, e = b + RUN, y0 = S.y0, y1 = S.y1, q = m.quiet, zi = H - 5.4, zo = H - 3.2;
  m.on(lo, () => { m.lintel(a, b, y0 + 2.8, y0 + 5.2, H - 0.9, H + 0.44, true, { foot: y0, lamp: 1 }); m.box(a, b, y0 - 0.1, y0 + 0.01, zi, H + 0.4, { faces: 't', mat: M.pave, ao: 0.6 }); });
  m.quiet = true; m.box(a, b, y0 + 2.9, y0 + 3.0, zi, H - 0.9, { faces: 'u', mat: M.gypsum, ao: 0.4 }); m.box(a - 0.2, a, y0, y0 + 3, zi, H - 1.0, { faces: 'E', mat: M.gypsum, ao: 0.5 }); m.box(b, b + 0.2, y0, y0 + 3, zo, H - 1.0, { faces: 'W', mat: M.gypsum, ao: 0.5 });
  m.box(a, e, y0, y1, zi - 0.2, zi, { faces: 'S', mat: M.gypsum, ao: 0.5 }); m.box(b, e, y0, y1, zo, zo + 0.2, { faces: 'N', mat: M.gypsum, ao: 0.5 }); m.box(b - 0.02, b, y0 + 2.9, y0 + 3.6, zi, zo, { faces: 'E', ao: 0.4 });
  for (const g of [-1, 1]) m.box(c.s + g * 1.6 - 0.24, c.s + g * 1.6 + 0.24, y0, y0 + 3.6, H + 0.44, H + 0.48, { mat: M.plaque, faces: 'SEWt', lamp: 1, foot: y0 }); m.box(c.s - 1.84, c.s + 1.84, y0 + 3.6, y0 + 4.05, H + 0.44, H + 0.49, { mat: M.plaque, faces: 'SEWtu', lamp: 1, foot: y0 });
  m.quiet = q;
  m.on([lo, up], () => m.steps(b, e, y0, y1, zi, zo, { n: N, ao: 0.6 }));
  m.at(b, (zi + zo) / 2, 0); m.on(lo, () => m.vault(0, RUN - 2.9, (x) => y0 + (y1 - y0) * x / RUN + 1.55, 1.1, { rise: 1.05, n: 14, ao: 0.42, mat: M.gypsum })); m.back();
  return { lo, up, low: [[a, zi, b, H + 1], [b, zi, e, zo]], high: [[e - 3.0, zi, e, zo]] };
}

export function makeComplete(c) {
  const { brick } = c, feet = leaning(c.feet, LEAN), had = c.lamps?.length || 0, m = new Mason(feet, 1250), G = new Group(), P = PLINTH; G.name = 'ziggurat-complete';
  const S1 = STAGES[0].half, gates = Object.fromEntries(Object.keys(SIDES).map((k) => [k, []])), W = Object.fromEntries(CLIMB.map((k) => [k.side, k]));
  for (const [k, deg] of Object.entries(SIDES)) {
    m.at(0, 0, deg);
    m.on('g', () => { m.box(-P.half, P.half, 0, P.top, P.half - 3.2, P.half, { faces: 'S' }); m.box(-P.half, P.half, 0, P.top, S1, P.half, { faces: 't', mat: M.pave }); });
    m.on('t1', () => face(m, STAGES[0], k === 'SE' ? [{ s: 0, w: 1.9, y: 8 }, B_DOOR] : [{ s: 0, w: 1.9, y: 8 }], 0.75)); gate(m, k);
    for (let i = 1; i < 4; i++) { const w = CLIMB.find((q) => q.i === i && q.side === k); m.on(`t${i + 1}`, () => face(m, STAGES[i], w ? [{ s: w.s, w: 1.1, y: STAGES[i].y0 + 2.8 }] : null, 0.55)); }
    m.back();
  }
  // the terraces' floors: brick paving; and the solid stages, with the hollows of their stairs
  const top = (H, y, holes) => { const q = m.quiet; m.quiet = true; for (const [a, b, c2, d] of carve(-H, -H, H, H, holes)) m.box(a, c2, y - 0.3, y, b, d, { faces: 't', mat: M.pave }); m.quiet = q; };
  const turn = (deg, [x0, z0, x1, z1]) => { const t = deg * Math.PI / 180, C = Math.round(Math.cos(t)), S = Math.round(Math.sin(t)), p = [[x0, z0], [x1, z1]].map(([x, z]) => [C * x - S * z, S * x + C * z]); return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1])]; };
  // what is solid of the first stage, and its terrace, with the four stairs' cuts
  m.on('g', () => solid(m, -S1, -S1, S1, S1, Object.entries(SIDES).flatMap(([k, d]) => [[-1.2, 38.4, 1.2, S1 + 1], ...hollows(k)].map((q) => turn(d, q))), 8 + TALL)); m.on('t1', () => solid(m, -S1, -S1, S1, S1, Object.entries(SIDES).flatMap(([k, d]) => [[-1.2, 38.4, 1.2, 41.9], ...mouths(k)].map((q) => turn(d, q))), 8.0));
  top(S1, 8.0, Object.entries(SIDES).flatMap(([k, d]) => [[-1.2, 38.4, 1.2, 41.9], ...mouths(k)].map((q) => turn(d, q))));
  for (const k of CLIMB) {
    const S = STAGES[k.i], H = S.half, deg = SIDES[k.side]; m.at(0, 0, deg); const r = climb(m, k); m.back(); const lows = r.low.map((q) => turn(deg, q)), highs = r.high.map((q) => turn(deg, q));
    m.on(r.lo, () => solid(m, -H, -H, H, H, lows, S.y1 + TALL)); m.on(r.up, () => solid(m, -H, -H, H, H, highs, S.y1)); top(H, S.y1, highs);
  }
  // the temple on the fifth stage: a hall before the god's room, small rooms on both sides; its walls faced with glazed brick
  const T = STAGES[4], h = T.y1 - T.y0; m.dy = T.y0; m.at(0, 0, SIDES.NW);
  const TP = { outer: [[-T.half, -T.half, T.half, T.half]], rooms: [{ r: [-5.4, 1.2, 5.4, 6.6], name: { en: 'x', fa: 'x' }, beams: 1, floor: M.gypsum }, { r: [-4, -6.8, 4, -1.4], beams: 1, floor: M.gypsum }, [-7.8, -6.8, -5.8, 6.6], [5.8 + 0.6, -6.8, 7.8, 6.6]], doors: [[-1.1, 6.6, 1.1, 9.8, 3.6, 1], [-0.9, -1.4, 0.9, 1.2, 3.0, 1], [-5.8, 3, -5.4, 4.2, 2.3], [5.4, 3, 6.4, 4.2, 2.3]] };
  m.on('t4', () => {
    raise(m, TP, { era: 'complete', h, mat: M.blue, inner: M.gypsum, base: -0.05, lamp: 1, inLamp: 0.7, pitch: 1.0 });
    const q = m.quiet; for (const g of [-1, 1]) for (const [a, b] of [[1.6, 3.4], [7.8, 9.8]]) m.box(Math.min(g * a, g * b), Math.max(g * a, g * b), 0, h + 0.9, 9.8, 10.35, { mat: M.green, lamp: 1 });
    m.quiet = true; for (const d of [0, 90, 180, 270]) { m.at(0, 0, d); for (const [y, u, t] of [[0, 0.5, M.brick], [4.2, 4.65, M.plaque], [h - 1.1, h - 0.65, M.plaque], [h - 0.65, h - 0.45, M.gold]]) for (const [p, r] of !d && y < 1 ? [[-9.84, -1.1], [1.1, 9.84]] : [[-9.84, 9.84]]) m.box(p, r, y, u, 9.7, 9.85, { mat: t, faces: 'EWSt', lamp: 1, foot: 0 }); if (d) for (const s of [-7.8, -3.9, 0, 3.9, 7.8]) m.box(s - 0.9, s + 0.9, 0, h - 0.02, 9.6, 10.15, { mat: M.green, faces: 'SEW', lamp: 1 }); m.back(); }
    m.box(-1.5, 1.5, 4.0, 4.9, 9.8, 9.92, { mat: M.plaque, faces: 'SEWtu', lamp: 1, foot: 0 });
    m.quiet = q; m.box(-1.3, 1.3, 0, 0.7, -6.7, -5.5, { mat: M.gypsum }); m.box(-1.0, 1.0, 0.7, 0.9, -6.7, -5.7, { mat: M.gold }); m.turned(0, -6.2, [[0.3, 0.9], [0.36, 1.1], [0.26, 1.6], [0.24, 1.9], [0.3, 2.15], [0.1, 2.28], [0.14, 2.42], [0.1, 2.6], [0, 2.66]], { mat: M.gold, seg: 18 });
    for (const s of [-3.4, 3.4]) m.box(s - 0.5, s + 0.5, 0, 0.75, 4.9, 5.7, { mat: M.plaque });
  }); m.back(); m.dy = 0;
  G.add(m.mesh(brick, 'ziggurat-complete'), makeStageRooms({ ...c, feet })); return lean(G, c.lamps, had);
}
export function build() { const f = () => new Footing(); return makeComplete({ feet: { g: f(), t1: f(), t2: f(), t3: f(), t4: f() }, brick: masonry({ age: 0 }) }); }
