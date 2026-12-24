// The triumphal arch N of the rampart ("the Sasanian entrance", the gateway of eight piers): every number of it, for both states. The outlines are traced corner by corner off the
// heritage base's measured drawing (u-map-60, 44.2 px a metre by its scale bar; the lengths written into it are 1.146 times too long, the article's and the satellite picture's
// agree with the bar), its skewed sides kept; piers, faces, columns, channels and heights after Shahmohammadpour 2021. places/bishapur/NOTES.md#the-triumphal-arch
import { DATUM, at, to, dir, level, cl, ss, mix, run } from './land.js';
export { DATUM, at, to, dir, level, cl, ss, mix, run };

// piers A to D: the NE row from the river to the rampart, E to H: the SW row. Corners clockwise seen from above; f: what each side is, from corner i to i + 1:
// n: set up again in squared courses (1975), o: old rubble deep in its mortar, m: old below, new above, p: old with its coat of plaster, s, N: new at one end; C, P: the fronts of
// piers C and D, laid after figure 9
export const PIERS = {
  A: { p: [[11.64, -15.24], [19.62, -15.2], [19.68, -13.82], [20.05, -13.81], [20.08, -11.67], [16.24, -11.6], [16.26, -12.82], [11.64, -12.77]], f: 'nnnnnnnn' },
  B: { p: [[11.67, -9.39], [16.01, -9.5], [16.02, -9.32], [20.82, -9.49], [20.82, -9.31], [21.02, -9.31], [21.01, -6.95], [20.82, -6.95], [20.82, -6.63], [15.77, -6.65], [13.99, -6.71], [13.95, -6.96], [11.62, -7.12]], f: 'nnnnnmnnoonnn' },
  C: { p: [[11.71, -2.45], [14.06, -2.38], [14.06, -3.05], [20.82, -3.01], [20.82, -2.8], [21.0, -2.8], [21.05, -0.53], [20.86, -0.52], [20.86, -0.26], [14.64, -0.05], [14.04, -0.07], [11.66, 0.04]], f: 'nnmmmCmnooom' },
  D: { p: [[10.48, 3.88], [13.94, 3.73], [13.94, 2.04], [21.04, 2.07], [21.04, 2.25], [21.23, 2.25], [21.21, 3.79], [21.02, 3.79], [21.02, 3.97], [19.73, 3.92], [19.81, 7.08], [11.69, 7.2], [11.64, 6.26], [10.45, 6.3]], f: 'pmommPnnnnNooo' },
  E: { p: [[6.87, -12.75], [4.72, -12.7], [4.68, -11.69], [0.15, -11.52], [0.13, -11.73], [-0.13, -11.74], [-0.16, -13.63], [2.4, -13.68], [2.31, -15.26], [6.83, -15.16]], f: 'nnnooonnnn' },
  F: { p: [[7.1, -7.12], [4.79, -7.07], [4.77, -6.59], [0.05, -6.47], [0.03, -6.65], [-0.15, -6.65], [-0.16, -9.32], [0.08, -9.32], [0.1, -9.54], [4.7, -9.52], [4.74, -9.29], [6.91, -9.27]], f: 'oooooooonnnm' },
  G: { p: [[7.16, -0.02], [0.22, 0.02], [0.2, -0.19], [0.02, -0.19], [-0.02, -2.69], [0.19, -2.71], [0.2, -2.97], [4.71, -3.0], [4.77, -2.58], [7.07, -2.55]], f: 'ooooooooop' },
  H: { p: [[8.58, 6.35], [7.38, 6.43], [7.27, 7.28], [2.99, 7.35], [2.87, 4.14], [0.14, 4.17], [0.13, 2.48], [0.36, 2.47], [0.37, 2.21], [4.82, 2.21], [4.81, 4.03], [8.52, 3.9]], f: 'oosmoooooopo' },
};
export const DROOM = [[13.95, 3.86], [18.55, 3.9], [18.5, 5.2], [13.95, 4.88]];   // the closed room in pier D, 1.3 x 4.6 m, perhaps once a stair (its plaster is old)
// the masonry's tops over the drawing's zero: its elevations (NE and NW sides), the article's text and figures for the others
export const TOPS = {
  A: (u, v) => (u > 19.7 && v < -13.6 ? 0.2 : (v > -13.9 && u > 16.3 ? 0.9 : 0.55 + 0.33 * ss(12, 19.5, u))),
  B: (u, v) => mix(run([[-9.5, 0.95], [-8.3, 1.25], [-7.2, 1.5], [-6.6, 1.55]], v), 1.05, ss(18, 12.5, u)),
  C: (u, v) => mix(run([[-3.05, 2.12], [-2.5, 2.3], [-1.8, 2.62], [-0.9, 2.55], [-0.3, 2.1]], v), 1.62, ss(19.5, 13.8, u)),
  D: (u, v) => (u > 13.95 && v < 3.9 ? run([[13.9, 2.62], [17, 2.8], [20, 3.12], [21.2, 3.2]], u) : u > 18.5 ? run([[3.9, 3.0], [4.4, 2.75], [5.2, 2.4], [6, 2.2], [7.2, 2.18]], v) : run([[10.4, 2.4], [12, 2.65], [17, 2.5], [18.5, 2.3]], u)),
  E: (u) => 0.95 + 0.08 * ss(1.5, 0, u), F: (u, v) => 1.12 + 0.55 * ss(-9, -6.8, v) * ss(6, 1, u), G: (u) => 1.95 + 0.25 * ss(5, 0.5, u),
  H: (u, v) => (v < 4.1 && u < 4.85 ? 2.2 : 2.35 + 0.1 * ss(5, 7, u)),
};
// strips of a pier's top: middle line from a to b (u, v), how wide
export const STRIPS = {
  A: [[[11.72, -14.0], [16.3, -14.0], 2.3], [[16.3, -14.0], [19.6, -14.0], 2.3], [[16.32, -12.28], [20.0, -12.28], 1.14]],
  B: [[[11.72, -8.24], [16, -8.24], 2.1], [[16, -8.95], [20.95, -8.95], 0.9], [[16, -8.05], [20.95, -8.05], 0.9], [[16, -7.15], [20.95, -7.15], 0.9]],
  C: [[[11.75, -1.2], [14.1, -1.2], 2.3], [[14.1, -2.56], [20.9, -2.56], 0.8], [[14.1, -1.62], [20.98, -1.62], 1.08], [[14.1, -0.64], [20.9, -0.64], 0.9]],
  D: [[[14.0, 2.92], [21.1, 2.92], 1.6], [[10.55, 5.05], [13.9, 5.05], 2.2], [[11.75, 6.2], [18.55, 6.1], 2.0], [[18.62, 4.3], [19.7, 4.3], 0.8], [[18.6, 5.1], [19.7, 5.1], 0.85], [[18.6, 6.3], [19.7, 6.3], 1.5]],
  E: [[[0, -12.65], [2.4, -12.65], 1.85], [[2.45, -13.45], [6.8, -13.45], 3.3], [[2.45, -12.2], [4.6, -12.2], 0.9]],
  F: [[[0, -8.75], [4.75, -8.75], 1.4], [[0, -7.3], [4.7, -7.3], 1.5], [[4.75, -8.2], [6.95, -8.2], 2.05]],
  G: [[[0.05, -1.47], [4.75, -1.47], 2.85], [[4.75, -1.28], [7.05, -1.28], 2.4]],
  H: [[[0.2, 3.18], [4.75, 3.18], 1.85], [[2.95, 5.68], [7.25, 5.68], 3.15], [[7.25, 5.12], [8.5, 5.12], 2.3]],
};
// half-round columns on both fronts: middle, r of the masonry, which way they look (+1 NE, -1 SW), top over the zero, how they are kept
export const COLUMNS = [
  { id: 'B', u: 20.99, v: -8.06, r: 0.26, n: 1, top: 1.2, kind: 'new' },                 // built up anew in 1975 in small stones
  { id: 'C', u: 20.98, v: -1.74, r: 0.31, n: 1, top: 2.6, kind: 'coat' },                // two thick coats of gypsum, nearly whole (fig. 9)
  { id: 'F', u: -0.14, v: -8.05, r: 0.33, n: -1, top: 1.2, kind: 'bare', plinth: 1 },     // bare stone on a gypsum plinth 1.04 x 0.57
  { id: 'G', u: -0.0, v: -1.5, r: 0.33, n: -1, top: 0.95, kind: 'worn', plinth: 1 },      // broken off at chest height, its round base and square plinth worn (fig. 11)
];
// channels in the walls: [pier, side, metres from its left end as one looks at it (or null: measured from the right, r), foot over the ground, width, height, depth]
export const SLOTS = [
  { pier: 'D', side: 1, c: [13.94, 2.68], y: 1.19, w: 0.46, h: 1.0, d: 0.62 },    // from the hall into the wall
  { pier: 'D', side: 2, c: [14.85, 2.05], y: 1.19, w: 0.21, h: 1.0, d: 0.7 },    // right through to the closed room
  { pier: 'C', side: 8, c: [14.9, -0.05], y: 1.24, w: 0.16, h: 0.53, d: 0.45 },
  { pier: 'B', side: 9, c: [14.9, -6.68], y: 0.95, w: 0.16, h: 0.4, d: 0.4 },
];
// ---- AD 270 (Shahmohammadpour's PROPOSED form, his figs. 13b-d, 14, 17): the later masonry taken away, three vaulted passages crossed by one great vault; heights off his sections
// at their scale. The walls stand where they are measured (he draws both ends alike; the river end is 1.6 m shallower); the drawing's skews, up to 2 degrees, are straightened as he does.
export const WHOLE = {
  F: [-0.1, 21.1], A: [2.65, 19.7], hall: [7.08, 13.95], niche: [4.76, 16.25], O: [-15.25, 7.22], C: [-13.72, 3.98], bay: 0.2, rec: 0.18,
  narrow: [[-11.6, -9.5], [-6.62, -3.03], [0.03, 2.06]], wide: [[-12.77, -9.5], [-7.1, -2.5], [0.03, 3.86]], spring: 4.1, crownN: [5.2, 6.3, 5.2], crownW: 6.7,
  vault: { spring: 7.1, crown: 10.6, thick: 0.5 }, cap: 7.1, fascia: 7.85, cornice: 8.22, upper: 11.75, top: 12.2, terrace: 8.8, par: 1.1, columns: [-8.06, -1.6],
};
export const FLOOR = DATUM - 0.36;
export const inside = (P, u, v) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; };
export const edge = (P, u, v) => { let b = 1e9; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, t = cl(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)); b = Math.min(b, Math.hypot(u - ax - dx * t, v - ay - dy * t)); } return b; };
// what lies about it today (air photo, article fig. 4, laid on the plan with 0.2 m left): modern lids of concrete, a pierced boulder, a small dressed block
export const LIDS = [[8.43, -15.93, 0.5, 0], [1.32, -17.56, 0.47, 1], [6.41, 14.41, 0.5, 0], [7.81, 14.3, 0.5, 1]], BOULDER = [-0.66, 2.2];
export const PATH = [[[9.4, -20], [9.4, -6.5], [9.45, 1.2], [9.4, 6.7], [11, 9], [14.4, 12.4], [17.8, 15], [22, 18.2]], 0.55], EDGING = [[[7.47, 7.61], [10.57, 10.56], [13.79, 13.39], [17.0, 16.07]], [[10.2, 6.48], [12.09, 8.44], [15.11, 11.39], [18.52, 13.95]]];
// the pavement of dressed slabs inside the rampart, on the line of the cross passage (figs. 5, 6): slabs [u, v, along u, along v], standing stones [u, v, along u, along v, height]
export const PAVE = { v: 44, slabs: [[8.98, 43.6, 0.86, 0.72], [9.0, 44.3, 0.84, 0.6], [9.72, 43.9, 0.55, 1.2], [10.32, 43.75, 0.6, 1.0], [10.86, 43.7, 0.42, 1.0], [11.36, 43.62, 0.5, 0.95], [11.32, 44.7, 0.8, 1.02], [12.2, 43.5, 0.8, 1.0], [12.2, 44.5, 0.8, 0.95], [6.7, 43.9, 0.5, 0.8], [7.2, 43.9, 0.42, 0.75], [6.0, 44.1, 0.6, 0.8], [5.3, 44.0, 0.55, 0.7]],
  stones: [[8.4, 43.35, 0.32, 0.4, 0.42], [8.4, 43.95, 0.34, 0.76, 0.62], [8.42, 44.55, 0.3, 0.24, 0.36], [12.82, 43.4, 0.3, 0.72, 0.62], [12.8, 44.45, 0.27, 0.86, 0.6], [3.6, 43.6, 0.52, 0.88, 0.5]] };
