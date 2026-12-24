// The Hadish and the palaces D, G and H (part 6): the measured plan, in the HADISH FRAME: u east, v south (terrace axes), origin at the centre of
// the Hadish's hall, y the site's y. Every number with its source and grade: PLAN.md, "Part 6: the Hadish and the palaces D, G, H". Read from the
// excavation report's drawings: the plans of the remains and the reconstructed plans (1:300; D 1:200), the stairs' elevations (1:100), the doorways and windows (1:50),
// the anta, balcony, landing and column base (1:40, 1:20).
import { Group } from 'three';
import { terraceGroup, topH } from './frame.js';

export const G = 3.787;                  // the column interval; every window, niche and doorway stands on its lines
export const HD = {
  cx: 57.2, cz: 279.3,                   // the hall's centre in the terrace frame (satellite against the Tachara, ±1 m)
  h: 13.24, hv: 13.28,                   // the hall inside, half
  W: 28.08, n: -27.5, s: 15.63, edge: 17.64,   // the building's half width, its towers' north face, its south face, the balcony's edge
  court: 25.85, gN: -85.8, gS: -50.6,    // the upper court's half width; palace G's north face, the foot of its southern front
  rise: 2.55, low: 9.35, land: 2.85,     // the floor over the western court; the harem's floor and the southern landings under it (levels 17.97, 8.62, 15.12)
  beam: 7.66, roof: 9.9,                 // over the floor: the antae's top, the roof (complete state)
  gate: { u0: 25.85, u1: 33.6, n: -48.0, s: -30.56 },   // the eastern gate's block over the stair
};
export const yC = topH(15.2, 223.3) - 0.03;     // the western court (the Tachara's southern court)
export const yF = yC + HD.rise, yS = yF - HD.low, yL = yF - HD.land;
export function hadishGroup(name) { const site = terraceGroup(name), g = new Group(); g.position.set(HD.cx, 0, HD.cz); site.add(g); return { site, g }; }
export const toT = (u, v) => [u + HD.cx, v + HD.cz];

// the stone frames' kinds (metres; the fields as in tachara-plan.js): A the hall's doorways, B the guardrooms', C the inner rooms', W windows and niches
export const KIND = {
  A: { w: 1.74, f: [0.175, 0.175], b: 0.52, h: 4.71, up: 0.52, roll: 0.11, cav: 0.71, slab: 0.175, os: 0.355, of: 0.12, fl: 32, foot: 0.11 },
  B: { w: 1.22, f: [0.15, 0.15], b: 0.485, h: 4.005, up: 0.485, roll: 0.11, cav: 0.61, slab: 0.17, os: 0.305, of: 0.11, fl: 30, foot: 0.095 },
  C: { w: 1.025, f: [0.15], b: 0.405, h: 3.48, up: 0.405, roll: 0.105, cav: 0.595, slab: 0.135, os: 0.3, of: 0.11, fl: 28, foot: 0.11 },
  W: { w: 1.02, f: [0.11], b: 0.255, h: 1.475, up: 0.255, roll: 0.055, cav: 0.41, slab: 0.13, os: 0.19, of: 0.0775, fl: 26, sillY: 1.2 },
};
export const halfW = (k) => { const K = KIND[k]; return K.w / 2 + K.f.reduce((a, b) => a + b, 0) + K.b; };
export const fullTop = (k) => { const K = KIND[k]; return (K.sillY ?? 0.06) + K.h + K.f.reduce((a, b) => a + b, 0) + K.up + K.roll + K.cav + K.slab; };

// the frames in place (fields as in tachara-plan.js: ax the wall's run, c along it, t across it, T depth, rel the jambs' relief, face which way it
// looks along +d). now, today (plan of the remains, photographs): 'whole' | 'gap' | 'lintel' | 'jambs' | 'one+' | 'one-' | 'stump' | 'gone'
export const FRAMES = (() => {
  const F = [], Nt = -14.4, St = 14.2, Ht = 14.08;
  F.push({ id: 'nE', k: 'A', ax: 'u', c: 2 * G, t: Nt, T: 2.25, rel: 'king', face: -1, now: 'one+' }, { id: 'nW', k: 'A', ax: 'u', c: -2 * G, t: Nt, T: 2.25, rel: 'king', face: -1, now: 'gap' });
  F.push({ id: 'south', k: 'A', ax: 'u', c: 0, t: 14.46, T: 2.34, rel: 'king', face: 1, now: 'gone' });
  F.push({ id: 'east', k: 'A', ax: 'v', c: 0, t: 14.2, T: 1.92, rel: 'king', face: -1, now: 'one-' }, { id: 'west', k: 'A', ax: 'v', c: 0, t: -14.2, T: 1.92, rel: 'king', face: 1, now: 'one-' });
  F.push({ id: 'gE', k: 'B', ax: 'v', c: -17.47, t: 14.05, T: 1.62, rel: 'guards', face: -1, now: 'gap' }, { id: 'gW', k: 'B', ax: 'v', c: -17.47, t: -14.05, T: 1.62, rel: 'guards', face: 1, now: 'gap' });
  F.push({ id: '9S', k: 'C', ax: 'u', c: 24.75, t: 6.5, T: 1.5, rel: 'atten', face: -1, now: 'one+' }, { id: '9N', k: 'C', ax: 'u', c: 24.65, t: -6.37, T: 1.5, rel: 'atten', face: 1, now: 'one-' });
  F.push({ id: '10S', k: 'C', ax: 'u', c: -24.75, t: 6.5, T: 1.5, rel: 'atten', face: -1, now: 'gap' }, { id: '10N', k: 'C', ax: 'u', c: -24.65, t: -6.37, T: 1.5, rel: 'atten', face: 1, now: 'lintel' });
  // the hall's windows: five in the north wall, six in the south; in the side walls four and, between them, two niches
  for (const k of [-3, -1, 0, 1, 3]) F.push({ id: 'wn' + k, k: 'W', ax: 'u', c: k * G, t: Nt, T: 1.7, rel: 'serv', face: 1, now: k === -3 ? 'lintel' : 'gone' });
  for (const k of [-3, -2, -1, 1, 2, 3]) F.push({ id: 'ws' + k, k: 'W', ax: 'u', c: k * G, t: St, T: 1.7, rel: 'serv', face: -1, now: k === 2 ? 'lintel' : k === -3 ? 'one+' : 'gone' });
  for (const s of [-1, 1]) for (const k of [-3, -1, 1, 3]) F.push({ id: 'wh' + s + k, k: 'W', ax: 'v', c: k * G, t: s * Ht, T: 1.6, rel: 'serv', face: s, now: s < 0 && k === -1 ? 'one-' : s < 0 && k === 3 ? 'one+' : 'gone' });
  for (const s of [-1, 1]) for (const k of [-2, 2]) F.push({ id: 'nh' + s + k, k: 'W', ax: 'v', c: k * G, t: s * (HD.h + 0.45), T: 0.9, niche: -s, now: 'gone' });
  // the southern rooms' windows, the portico's side windows
  for (const s of [-1, 1]) for (const c of [21.0, 24.7]) F.push({ id: 'wr' + s * c, k: 'W', ax: 'u', c: s * c, t: 14.8, T: 1.6, rel: 'ibex', face: 1, now: c > 22 ? 'gone' : s > 0 ? 'one+' : 'whole' });
  for (const s of [-1, 1]) F.push({ id: 'wp' + s, k: 'W', ax: 'v', c: -21.9, t: s * 14.05, T: 1.6, now: 'gone' });
  return F;
})();
// a frame's local (s along the wall, y, d through it) -> the Hadish frame; a pure turn, so windings hold
export const place = (f) => (f.ax === 'u' ? (s, y, d) => [f.c + s, y, f.t + d] : (s, y, d) => [f.t + d, y, f.c - s]);

// the walls in plan: r [u0, u1, v0, v1], ax their run, f the frames in them, o plain openings [centre, width]; drawn for the east, mirrored west
export const WALLS = (() => {
  const H = HD.h, V = HD.hv, L = [], N = (s) => (s > 0 ? '' : '-');
  L.push({ r: [-14.86, 14.86, V, 15.15], ax: 'u', f: ['south', ...[-3, -2, -1, 1, 2, 3].map((k) => 'ws' + k)] }, { r: [-15.05, 15.05, -15.53, -V], ax: 'u', f: ['nE', 'nW', ...[-3, -1, 0, 1, 3].map((k) => 'wn' + k)] });
  for (const s of [1, -1]) {
    const add = (u0, u1, v0, v1, ax, f = [], o = []) => L.push({ r: [Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), v0, v1], ax, f, o: ax === 'u' ? o.map(([c, w]) => [s * c, w]) : o, side: s });
    add(26.4, HD.W, -23.48, HD.s, 'v'); add(14.86, 26.4, 14.0, HD.s, 'u', ['wr' + s * 21.0, 'wr' + s * 24.7]);
    add(H, 15.05, -V, V, 'v', [s > 0 ? 'east' : 'west', ...[-3, -1, 1, 3].map((k) => 'wh' + s + k), ...[-2, 2].map((k) => 'nh' + s + k)]);
    add(H, 14.86, -23.48, -15.53, 'v', [s > 0 ? 'gE' : 'gW', 'wp' + s]);
    add(15.05, 26.4, 5.72, 7.3, 'u', [s > 0 ? '9S' : '10S']); add(15.05, 26.4, -7.11, -5.62, 'u', [s > 0 ? '9N' : '10N']);
    add(15.05, 26.4, -16.63, -14.96, 'u', [], [[24.65, 1.2]]);
    add(22.28, 23.34, 7.3, 14.0, 'v', [], [[12.87, 0.91]]); add(17.78, 19.7, 7.3, 14.0, 'v', [], [[12.87, 0.91]]);
    add(22.5, 23.8, -23.48, -16.63, 'v', [], s < 0 ? [[-22.5, 1.1]] : []); add(17.76, s < 0 ? 19.75 : 18.98, -23.48, -16.63, 'v', [], s > 0 ? [[-17.56, 1.0]] : []);
    add(H, 17.78, -25.11, -23.48, 'u'); add(17.78, HD.W, HD.n, -23.48, 'u');
    for (const [a, b] of [[21.66, 23.3], [17.5, 19.08]]) { add(a, b, -8.16, -7.11, 'v'); add(a, b, -14.96, -13.9, 'v'); }   // the alcoves' piers
  }
  void N; return L;
})();
// the columns: hall 6 x 6, portico 6 x 2, the two apartments 2 x 2 each, the eastern gate 2 x 2
export const COLS = (() => { const P = [], q = (i, n) => (i - (n - 1) / 2) * G;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) P.push([q(i, 6), q(j, 6), 'hall']);
  for (const v of [-19.72, -23.53]) for (let i = 0; i < 6; i++) P.push([q(i, 6), v, 'portico']);
  for (const s of [-1, 1]) for (const v of [-G / 2, G / 2]) for (const u of [18.98, 22.74]) P.push([s * u, v, 'room']);
  for (const u of [23.85, 27.62]) for (const v of [-37.1, -40.85]) P.push([u, v, 'gate']);
  return P; })();
// the western stair: its inner wall, the steps' width, the parapet, the feet; the eastern: its centre and lines outward
export const WS = { u: -25.95, wide: 1.87, par: 0.33, n: -54.83, s: -30.7, land: 3.64, steps: 30 };
export const ES = { v: -39.28, u: 33.6, wide: 1.9, par: 0.33, half: 2.06, len: 4.5, end: 8.68, steps: 15 };

// ---------------------------------------------------------------- palace H, on the terrace's south-western corner
export const PH = {
  y: yC + 1.9, u0: -65.47, u1: -30.18, n: -22.4, s: 15.33, edgeS: 17.4, edgeW: -69.2, edgeW2: -74.6, step: -6.66,
  walls: [
    { r: [-31.79, -30.18, -19.41, 15.33], ax: 'v' }, { r: [-65.47, -31.79, 13.51, 15.33], ax: 'u', o: [[-53.9, 1.8]] }, { r: [-65.47, -63.58, -16.6, 13.51], ax: 'v', o: [[-15.8, 1.45]] },
    { r: [-63.58, -31.79, -9.04, -7.22], ax: 'u', o: [[-50.1, 1.8]] }, { r: [-44.4, -42.5, -7.22, 13.51], ax: 'v', o: [[7.1, 1.5]] }, { r: [-42.5, -31.79, 1.11, 2.65], ax: 'u', o: [[-33.3, 1.2]] },
    { r: [-36.13, -34.73, -7.22, 1.11], ax: 'v', o: [[-5.7, 1.2]] }, { r: [-39.6, -38.2, -7.22, 1.11], ax: 'v', o: [[-5.7, 1.2]] },
    { r: [-37.39, -35.43, -19.41, -9.04], ax: 'v', o: [[-11.2, 1.5]] }, { r: [-35.43, -31.79, -19.41, -17.51], ax: 'u' },
    { r: [-70.7, -65.47, -12.33, -10.51], ax: 'u' }, { r: [-70.7, -68.9, -19.41, -12.33], ax: 'v' }, { r: [-68.9, -63.4, -19.41, -17.51], ax: 'u', o: [[-66.7, 1.4]] },
  ],
  cols: [...[9.45, 5.14, 0.87, -3.44].flatMap((v) => [-48.18, -52.03, -55.85, -59.73].map((u) => [u, v])), ...[-13.66, -18.0].flatMap((v) => [-40.6, -44.47, -48.32, -52.17, -56.02, -59.94].map((u) => [u, v])), ...[9.83, 6.26].flatMap((v) => [-35.29, -38.9].map((u) => [u, v]))],
  lost: new Set(['-52.03,9.45', '-55.85,0.87', '-59.94,-13.66']),
  courtW: { r: [-61.2, -59.1, -61, -22.4], ax: 'v', o: [[-42.4, 1.95]] },
};
// ---------------------------------------------------------------- palace G: the platform's south front, 30.38 m, two flights each side
// the floor 2.3 m over the court: 0.3 m to the lower rim of the front's lowest rosettes, 17 risers of 11.76 cm from there (Yazdani 2012, pp. 169-171)
export const PG = { y: yF + 2.3, base: 0.3, end: 2.69, R: 2 / 17, f0: -15.6, f1: 14.78, v: HD.gS, back: 1.0 };
// ---------------------------------------------------------------- palace D: the western enclosure, the sill, the partition's line, two bases, the L-shaped pedestal; the restored footings of its substructure
export const PD = {
  sill: [50.7, 54.4, -12.3, -11.7], line: [29.9, 49.4, -12.1, -11.5], bases: [[35.2, 1.35], [35.05, -2.25]], ped: [34.4, 35.7, -26.7, -22.5],
  foot: [...[41.8, 46.3, 50.3, 54.3, 58.3, 62.3, 66.3].map((u, i) => ({ r: [u - (i % 6 ? 0.55 : 0.75), u + (i % 6 ? 0.55 : 0.75), -7.9, 15.2], ax: 'v', o: i % 6 ? [[13.1, 1.1]] : [] })), { r: [41.05, 67.05, 14.6, 16.0], ax: 'u' }, { r: [41.05, 67.05, -9.2, -7.9], ax: 'u' }],
};
export const meta = {
  id: 'persepolis-site/hadish-plan', name: { fa: 'پلان هدیش و کاخ‌های D و G و H', en: 'The Hadish and the palaces D, G and H, their plan' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 142, d: 104, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'],
};
// the plan drawn flat, for the part viewer
export async function build() {
  const { BoxGeometry, Mesh, MeshStandardMaterial, CylinderGeometry } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c });
  for (const { r: [a, b, c, d] } of [...WALLS, ...PH.walls, ...PD.foot]) g.add(new Mesh(new BoxGeometry(b - a, 0.1, d - c).translate((a + b) / 2, 0.05, (c + d) / 2), m));
  for (const [u, v] of [...COLS, ...PH.cols]) g.add(new Mesh(new CylinderGeometry(0.5, 0.5, 0.1, 16).translate(u, 0.05, v), m));
  return g;
}
