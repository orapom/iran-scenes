// The W of the town: the congregational mosque, the eight-sided bath, the four-arched building taken for the great fire temple. Where they stand, how high
// what is left of them stands, the ground dug and heaped about them, and what stops a walker. No imports, so that site.js (the land's height) can use it.
// MOSQUE: the base's measured sheets, u-map-66 (plan), 67 (NW face), 68 (NE face), 69 (section A-A, looking SE). The plan laid on the satellite picture by its own scale
// fits to under a metre: metres from the W corner, u along the NW wall (to the NE), v along the SW wall (to the SE). Heights are over the pier hall's floor (level -9.9 there).
// The SW wall has no elevation: its height is off the end of the section and the satellite picture (C). The sheets' level zero is not tied to our land: FLOOR is ours, +-1 m.
// BATH: plan and photo of 1931 (r35-fig05-08, 07-09); place and turn off the satellite picture, three dark dug rooms and a grown-over E corner. Side 11.2 m (see NOTES.md).
// FIRE TEMPLE: photo of 1931 (r35-fig12-13), place off the satellite picture, where the N corner with its two arches still shows; sizes by proportion (C).
export const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const along = (P, s) => { if (s <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) return mix(P[i - 1][1], P[i][1], (s - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1)); return P[P.length - 1][1]; };
// a frame: its middle or corner A, first axis at a compass bearing, the second 90 degrees clockwise of it
export const frame = (A, b) => { const c = Math.sin(b * Math.PI / 180), s = -Math.cos(b * Math.PI / 180); return { A, d: [c, s], at: (u, v) => [A[0] + c * u - s * v, A[1] + s * u + c * v], to: (x, z) => [(x - A[0]) * c + (z - A[1]) * s, -(x - A[0]) * s + (z - A[1]) * c], n: (a, q) => [c * a - s * q, s * a + c * q] }; };

export const MQ = { ...frame([-405.6, 535.3], 55.47), floor: -5.0, L: 94.6, W: 60.1 };
// the outer walls, each from left to right as one sees it from outside: from and to (u, v), thickness, [metres along, height]
const nw = (s) => [93.7 - s, 0.2 - 0.45 * s / 94], ne = (s) => [along([[0, 94.7], [15, 94.7], [46, 94.2], [60, 93.9]], s), 60.2 - s], se = (s) => [0.2 + s, 59.9 + 0.003 * s], swl = (s) => [0.1, s - 0.1];
export const WALLS = [
  { id: 'nw1', at: nw, s: [0.9, 30.4], thick: 2, h: [[0.9, 1.3], [3, 2.1], [6, 1.7], [9, 2.2], [12.3, 2], [12.6, 3.4], [13.5, 5], [15.4, 7.3], [17, 7.5], [25.7, 7.65], [26.3, 7], [27.8, 5], [28.7, 3], [29.6, 1], [30.4, 0.9]] },
  { id: 'nw2', at: nw, s: [30.6, 40], thick: 2, h: [[30.6, 1.1], [31.4, 2.6], [31.8, 5], [36.6, 4.9], [37.2, 3.9], [38.4, 1], [40, 1]] },
  { id: 'nw3', at: nw, s: [40, 57], thick: 2, h: [[40, 1], [40.8, 1.85], [41.8, 2.6], [42.7, 4.4], [46, 5], [47.2, 5.9], [48.6, 5], [51, 5], [51.8, 3], [52.6, 2.7], [57, 3]] },
  { id: 'nw4', at: nw, s: [57, 72.8], thick: 2, h: [[57, 3], [58.5, 3.2], [59.5, 4.25], [61.3, 5.05], [63, 5.35], [64.7, 4.7], [66, 3.45], [67.3, 1.6], [70, 1.9], [72.8, 1.55]] },
  { id: 'nw5', at: nw, s: [72.8, 93.2], thick: 1.9, h: [[72.8, 1.55], [73.3, 2.6], [73.9, 4.45], [75.7, 4.45], [75.9, 2.1], [76.5, 0.9], [77.7, 0.85], [79, 1.8], [80.5, 0.9], [85, 1], [90.5, 1.3], [92.4, 1.4], [93.2, 1.2]] },
  { id: 'ne1', at: ne, s: [0.8, 27.1], thick: 2.1, h: [[0.8, 3.2], [2.4, 2.6], [2.5, 1.2], [4, 1.2], [4.1, 1.9], [6.8, 1.9], [6.9, 0.8], [8.3, 0.8], [8.4, 2.7], [12, 3.2], [14.6, 3.2], [19.5, 3.66], [22, 3.3], [26, 2.8], [27.1, 1.6]] },
  { id: 'ne2', at: ne, s: [27.1, 51.7], thick: 2, h: [[27.1, 1.6], [29, 2.1], [33, 2.8], [33.7, 3.9], [40.9, 4.1], [43, 4.8], [44.5, 5.5], [46.3, 4.4], [49.9, 4.15], [51.7, 3]] },
  { id: 'ne3', at: ne, s: [53.3, 59.4], thick: 1.9, h: [[53.3, 2.1], [56, 2.4], [58, 2.1], [59.4, 1.4]] },
  { id: 'se1', at: se, s: [0.6, 40.2], thick: 1.9, h: [[0.6, 1.5], [10, 1.6], [11.5, 1.7], [13.2, 1.4], [16.6, 1.4], [18, 2.95], [21.8, 2.45], [24.6, 3.3], [28.6, 4.15], [33, 3.6], [37, 3.3], [39, 3.6], [40.2, 2]] },
  { id: 'se2', at: se, s: [44.3, 48.6], thick: 1.8, h: [[44.3, 2.2], [44.8, 3.1], [45.7, 3.3], [47, 2.2], [48.6, 1.7]] },
  { id: 'se3', at: se, s: [56, 94], thick: 1.9, h: [[56, 2], [58.1, 3.6], [59.1, 4.35], [60.5, 2.8], [62.7, 2.25], [64.1, 4], [64.7, 5.7], [67.6, 7], [69.3, 6.3], [70.7, 6.95], [71.8, 5.8], [75.1, 5.4], [76.7, 4.9], [78.7, 3.5], [79.7, 2.25], [83.3, 2.3], [84, 1.5], [92, 2.5], [94, 2.6]] },
  { id: 'sw1', at: swl, s: [0.4, 27], thick: 1.85, h: [[0.4, 2.1], [2.2, 2.2], [2.4, 0.5], [3.8, 0.5], [4, 1.9], [7.2, 1.9], [7.4, 0.5], [8.9, 0.5], [9, 1.8], [12.5, 1.8], [13, 0.6], [15, 0.6], [15.3, 2], [27, 2]] },
  { id: 'sw2', at: swl, s: [31.6, 60], thick: 1.85, h: [[31.6, 4.6], [32.5, 5.1], [34.3, 5], [35, 3.6], [36.7, 2.6], [37, 1.2], [38.9, 1.1], [39, 1.7], [41.2, 1.7], [41.4, 0.5], [43.4, 0.5], [43.6, 2], [47, 1.8], [47.2, 0.5], [48.5, 0.5], [48.6, 1.8], [51.6, 1.8], [51.8, 0.5], [53, 0.5], [53.1, 1.7], [56, 1.7], [56.2, 0.5], [57.6, 0.5], [58, 2], [60, 2]] },
];
// the round towers: middle, radius, height; the N one stands in a pit dug to its foot (u-map-67, 68)
export const TOWERS = [[0.1, 0, 1.15, 0.6], [93.7, 0.5, 1.4, 0.55], [94.4, 14.75, 1.2, 4.2], [94.6, 46.95, 1.2, 3.2], [94.4, 60, 1.15, 3.3], [68.2, 59.8, 1.05, 1.1], [0.2, 59.7, 1.3, 0.9], [0, 14.5, 1.5, 0.7], [0.1, 44.8, 1.5, 1.5]];   // (the plan has three more along the NW wall, the face of that wall shows none)
// the mihrab in the round tower in the middle of the SW wall: a niche in three steps, [depth from, to, half width]
export const MIHRAB = { v: 29.3, r: 1.95, top: 2.35, steps: [[1.95, 1.67, 1.75], [1.67, 1.23, 1.3], [1.23, -0.18, 1], [-0.18, -1.07, 0.25]] };
// three doorways walled up long ago in the NW wall: metres along nw, half width, springing, crown (u-map-67)
export const BLOCKED = [[25.05, 1.15, 1.95, 4.15], [47.9, 0.9, 1.9, 3.05], [74.75, 0.75, 1.6, 3.2]];
// rooms and side buildings: from, to, height; r: thick old walls standing, l: low dug or repaired ones
export const ROOMS = [
  [79.04, 2.18, 80.41, 10.95, 1.7, 'r'], [80.41, 5.31, 82.99, 6.61, 1.5, 'r'], [80.41, 9.77, 81.78, 10.95, 1.4, 'r'], [83.96, 4.95, 92.08, 6.32, 2.0, 'r'], [82.69, 9.77, 92.08, 10.68, 1.8, 'r'],
  [83.44, 10.75, 84.65, 15.41, 1.6, 'r'], [84.65, 13.81, 90.35, 15.41, 1.9, 'r'], [91.26, 14.04, 92.05, 15.38, 2.1, 'r'], [83.7, 18.02, 90.06, 19.49, 1.6, 'r'], [91.17, 17.86, 92.08, 19.45, 2.0, 'r'],
  [83.67, 19.49, 84.65, 24.6, 1.35, 'r'], [87.84, 20.23, 89.28, 24.54, 1.2, 'r'], [83.67, 24.54, 92.08, 25.06, 1.5, 'r'], [89.18, 25.06, 90.45, 26.0, 1.3, 'r'], [90.97, 27.05, 92.08, 28.38, 0.7, 'l'],
  [80.44, -3.36, 88.89, -2.29, 0.55, 'l'], [88.89, -8.32, 89.73, 0.09, 0.7, 'l'], [88.89, -9.36, 90.71, -8.32, 0.6, 'l'], [95.66, -8.55, 100.46, -7.99, 0.4, 'l'], [100.46, -9.69, 101.21, -3.89, 0.45, 'l'],
  [96.32, -4.44, 100.46, -3.89, 0.4, 'l'], [98.34, -6.72, 100.46, -6.2, 0.35, 'l'], [98.34, -6.2, 98.86, -4.44, 0.35, 'l'], [100.13, -0.95, 100.72, 3.16, 0.45, 'l'], [100.13, 3.16, 107.01, 3.68, 0.45, 'l'],
  [97.62, 0.51, 100.13, 1.07, 0.35, 'l'], [103.46, 1.53, 103.88, 3.16, 0.3, 'l'], [98.44, 7.29, 107.27, 7.65, 0.3, 'l'], [93.38, -6.2, 93.77, -0.89, 0.5, 'l'], [94.75, 27.14, 96.32, 27.47, 0.4, 'l'],
  [95.8, 27.47, 96.38, 31.12, 0.4, 'l'], [94.88, 31.12, 98.01, 31.77, 0.4, 'l'], [97.29, 31.77, 98.01, 34.58, 0.4, 'l'], [94.75, 33.53, 97.29, 34.51, 0.4, 'l'], [5.06, 50.15, 6.44, 57.82, 1.5, 'r'],
  [9.38, 50.27, 10.79, 57.98, 1.6, 'r'], [4.02, 49.35, 6.44, 50.15, 1.3, 'r'], [7.61, 49.23, 10.79, 50.27, 1.4, 'r'], [2.04, 49.14, 3.25, 51.57, 1.7, 'r'], [2.04, 53.18, 3.21, 54.79, 1.6, 'r'],
  [3.93, 26.34, 6.56, 27.19, 1.0, 'r'], [2.08, 26.34, 2.93, 27.19, 1.2, 'r'], [1.92, 4.63, 10.59, 5.88, 0.55, 'l'], [6.52, 5.88, 7.32, 7.01, 0.4, 'l'], [7.0, 7.01, 7.36, 9.19, 0.3, 'l'],
  [2.08, 14.56, 4.74, 15.33, 0.45, 'l'], [6.28, 23.72, 6.56, 26.34, 0.4, 'l'], [2.04, 34.74, 5.35, 36.03, 0.7, 'l'], [5.35, 35.22, 6.4, 36.03, 0.6, 'l'], [4.86, 36.03, 5.43, 44.95, 0.5, 'l'],
  [5.43, 36.11, 8.45, 36.59, 0.45, 'l'], [9.38, 38.45, 10.75, 45.11, 0.6, 'l'], [7.57, 45.11, 10.75, 45.92, 0.55, 'l'], [4.02, 44.95, 6.44, 45.96, 0.6, 'l'], [2.04, 44.99, 3.25, 46.0, 0.7, 'l'],
  [13.86, 1.73, 15.03, 2.98, 0.9, 'l'], [16.69, 1.73, 17.41, 2.86, 0.8, 'l'], [19.19, 1.73, 19.87, 2.86, 0.8, 'l'], [21.0, 1.73, 22.46, 2.86, 0.8, 'l'], [28.05, 21.86, 34.32, 22.46, 0.35, 'l'],
  [30.93, 22.46, 31.61, 36.36, 0.35, 'l'], [39.92, 1.86, 41.19, 5.93, 0.6, 'l'], [37.12, 3.22, 39.92, 3.9, 0.45, 'l'], [50.42, 1.86, 50.93, 4.75, 0.6, 'l'], [92.88, 62.54, 93.31, 68.64, 0.35, 'l'],
  [93.31, 62.54, 96.19, 62.97, 0.4, 'l'], [95.85, 62.97, 96.44, 67.2, 0.4, 'l'], [94.32, 64.66, 95.85, 65.0, 0.3, 'l'], [93.31, 68.31, 95.34, 68.81, 0.35, 'l'],
];
// the piers: middle, plinth along u and v, height; o round, v long with round ends (the two rows along the nave), s square, a and t the two of the last bay with big dressed blocks in them, t still 4.4 m high
export const PIERS = [
  [5.59, 5.34, 1.24, 1.24, 1.37, 'o'], [9.92, 5.34, 1.24, 1.24, 1.33, 'o'], [14.24, 5.34, 1.24, 1.24, 1.42, 'o'], [18.56, 5.34, 1.24, 1.24, 1.35, 'o'], [22.8, 5.34, 1.24, 1.24, 1.32, 'o'], [5.59, 9.58, 1.24, 1.24, 1.42, 'o'],
  [9.92, 9.58, 1.24, 1.24, 1.58, 'o'], [14.24, 9.58, 1.24, 1.24, 1.54, 'o'], [18.56, 9.58, 1.24, 1.24, 1.53, 'o'], [22.8, 9.58, 1.24, 1.24, 1.37, 'o'], [5.59, 13.81, 1.24, 1.24, 1.46, 'o'], [9.92, 13.81, 1.24, 1.24, 1.38, 'o'],
  [14.24, 13.81, 1.24, 1.24, 1.35, 'o'], [18.56, 13.81, 1.24, 1.24, 1.33, 'o'], [22.8, 13.81, 1.24, 1.24, 1.36, 'o'], [5.59, 18.22, 1.24, 1.24, 1.58, 'o'], [9.92, 18.22, 1.24, 1.24, 1.55, 'o'], [14.24, 18.22, 1.24, 1.24, 1.54, 'o'],
  [18.56, 18.22, 1.24, 1.24, 1.54, 'o'], [22.8, 18.22, 1.24, 1.24, 1.36, 'o'], [14.32, 41.1, 1.24, 1.24, 1.39, 'o'], [18.73, 41.1, 1.24, 1.24, 1.49, 'o'], [23.05, 41.1, 1.24, 1.24, 1.52, 'o'], [14.32, 45.42, 1.24, 1.24, 1.56, 'o'],
  [18.73, 45.42, 1.24, 1.24, 1.56, 'o'], [23.05, 45.42, 1.24, 1.24, 1.33, 'o'], [14.32, 49.92, 1.24, 1.24, 1.48, 'o'], [18.73, 49.92, 1.24, 1.24, 1.5, 'o'], [23.05, 49.92, 1.24, 1.24, 1.45, 'o'], [14.32, 54.32, 1.24, 1.24, 1.35, 'o'],
  [18.73, 54.32, 1.24, 1.24, 1.44, 'o'], [23.05, 54.32, 1.24, 1.24, 1.33, 'o'], [10.0, 23.09, 1.27, 2.6, 1.53, 'v'], [10.0, 36.19, 1.27, 2.6, 1.5, 'v'], [14.32, 23.09, 1.27, 2.6, 1.41, 'v'], [14.32, 36.19, 1.27, 2.6, 1.31, 'v'],
  [18.73, 23.09, 1.27, 2.6, 1.52, 'v'], [18.73, 36.19, 1.27, 2.6, 1.4, 'v'], [5.68, 22.71, 1.3, 1.75, 1.0, 's'], [22.97, 23.09, 1.2, 2.6, 1.2, 's'], [27.37, 23.09, 1.25, 2.65, 1.35, 's'], [22.97, 36.19, 1.2, 2.5, 4.4, 't'],
  [27.37, 36.19, 1.3, 2.6, 1.75, 'a'], [27.37, 5.34, 1.7, 1.2, 0.8, 's'], [27.46, 9.92, 1.6, 1.5, 0.78, 's'], [27.29, 13.73, 1.4, 1.25, 0.63, 's'], [27.37, 18.22, 1.45, 1.2, 0.59, 's'], [27.46, 41.1, 1.45, 1.3, 0.67, 's'],
  [27.46, 45.42, 1.5, 1.35, 0.59, 's'], [27.8, 49.92, 2.0, 1.4, 0.47, 's'], [27.63, 54.41, 1.75, 1.2, 0.54, 's'], [32.29, 5.34, 1.25, 1.2, 0.77, 's'], [37.03, 5.51, 1.15, 1.2, 0.42, 's'], [46.61, 5.76, 1.5, 0.7, 0.42, 's'],
  [51.1, 5.59, 1.2, 1.2, 0.68, 's'], [65.17, 5.76, 1.2, 1.2, 0.53, 's'], [69.66, 5.76, 1.0, 1.2, 0.64, 's'], [32.37, 10.0, 1.7, 1.6, 0.61, 's'], [36.95, 10.08, 1.8, 1.6, 0.55, 's'], [41.53, 10.25, 1.6, 1.6, 0.85, 's'],
  [46.19, 9.92, 0.9, 1.3, 0.49, 's'], [51.1, 10.0, 1.45, 1.35, 0.59, 's'], [55.51, 10.0, 1.65, 1.5, 0.49, 's'], [60.0, 9.92, 1.15, 1.35, 0.68, 's'], [65.08, 10.08, 1.35, 1.2, 0.52, 's'], [69.83, 10.17, 1.2, 1.2, 0.56, 's'],
  [74.49, 10.17, 1.2, 1.2, 0.74, 's'], [32.46, 50.0, 2.1, 1.4, 0.54, 's'], [37.2, 50.08, 2.2, 1.4, 0.65, 's'], [46.69, 50.17, 1.2, 1.3, 0.81, 's'], [32.54, 54.32, 1.1, 1.2, 0.45, 's'], [37.29, 54.49, 1.15, 1.15, 0.43, 's'],
  [30.42, 17.54, 1.5, 0.8, 0.5, 's'], [35.17, 17.63, 1.15, 0.9, 0.74, 's'], [10.0, 29.15, 1.1, 1.25, 0.68, 's'], [41.86, 50.08, 2.3, 1.35, 0.95, 's'],
];
// the drums of antique columns that lie in the court (photos of 1931 and 2014): u, v, turn, length, radius; where exactly each lies is not known (D)
export const DRUMS = Array.from({ length: 11 }, (_, i) => [31.5 + i * 1.02 + (i % 3) * 0.05, 39.6 + (i * 7 % 5) * 0.06, 0.06 * ((i * 5 % 7) - 3), 0.86 + (i % 4) * 0.05, 0.42 + (i % 3) * 0.02]).concat([[37.2, 37.6, 1.2, 1.3, 0.43], [43.6, 38.4, 0.7, 1.05, 0.42], [27.8, 34.2, 2.1, 0.9, 0.44]]);

export const BATH = { ...frame([-274.9, 235.9], 47), half: 5.6, floor: -6.15 };   // first axis: up on the plan of 1931, second: to its right
export const FIRE = { ...frame([-442, 287], 55), half: 4.8, thick: 1.5, span: 2.6, spring: 2.3, rise: 2.4, floor: -4.75 };

// ---- the ground. Cells of the land's 10 m squares drawn finely here: [x0, x1, z0, z1, steps a cell]
export const PATCHES = [[-430, -270, 450, 620, 14], [-470, -410, 250, 320, 16], [-300, -250, 210, 260, 20]];
export const patchAt = (x, z) => PATCHES.findIndex((p) => x >= p[0] && x < p[1] && z >= p[2] && z < p[3]);
const PIT = [[93.8, -2.9], 2.9];
export function westY(x, z, h, fbm, whole) {
  if (x > -250 || x < -480 || z < 205 || z > 625) return h;
  if (z > 440) {
    if (whole) return h; const [u, v] = MQ.to(x, z), out = Math.max(-u, u - MQ.L, -v, v - MQ.W); if (out > 17) return h;
    const n = fbm(x * 0.13, z * 0.13, 3) - 0.45, f = fbm(x * 0.7, z * 0.7, 2) - 0.45; let g = 0, in_ = 0;
    if (out < 0) {      // inside: the hall's floor, the court's trench along the axis, the undug earth in its SE half (section A-A)
      const court = sm(29, 37, u) * sm(81, 76, u); g = -0.02 + n * 0.16 + f * 0.05;
      g += court * (-0.55 * sm(19, 23, v) * sm(37, 32, v) + sm(33, 44, v) * (along([[30, 1.2], [38, 2], [47, 2.7], [62, 2.6], [70, 1.6], [79, 0.9]], u) + n * 1.1) + sm(3, 9, v) * sm(20, 15, v) * 0.15);
      g += sm(80, 84, u) * sm(26, 29, v) * (0.5 + 0.9 * sm(50, 56, v) + n * 0.8); g += sm(1.5, 3, u) * sm(9, 5, u) * sm(46, 48, v) * 0.25;
      in_ = g;
    }
    if (out > -2) {     // outside: earth heaped against the NW wall's middle, spoil along the SE one (satellite picture), level elsewhere; the two meet under the walls
      const N = sm(3, -1, v) * sm(-9, 0, u) * sm(104, 95, u) * along([[0, -0.9], [8, 0.3], [16, 0], [22, 0.9], [26, 1.4], [36, 1.5], [40, 2.5], [46, 2.5], [50, 0.4], [54, 0], [95, -0.05]], u), S = sm(MQ.W - 3, MQ.W + 1, v) * sm(-9, 0, u) * sm(104, 95, u) * along([[0, 0.5], [8, 1.2], [30, 1.9], [42, 1.5], [48, 0.5], [60, 0.8], [75, 1.3], [94, 0.2]], u); g = -0.35 + N + S + n * 0.6 + f * 0.08;
      const [[pu, pv], r] = PIT, d = Math.hypot((u - pu) / 1.25, v - pv); if (d < r + 1.2) g = mix(-2.75, g, sm(r - 0.5, r + 0.7, d + f));
      if (out < 0) g = mix(in_, g, sm(-2, 0, out));
    }
    const y = MQ.floor + g; return out < 1.5 ? y : mix(y, h, sm(1.5, 17, out + n * 3));
  }
  if (x < -400) {
    const [a, b] = FIRE.to(x, z), m = Math.max(Math.abs(a), Math.abs(b)); if (m > 14) return h; if (whole) return mix(FIRE.floor - 0.03, h, sm(9.5, 14, m));
    const n = fbm(x * 0.5, z * 0.5, 3) - 0.45, r = Math.hypot(a + 1, b - 1.4), heap = 1.2 * Math.exp(-r * r / 18) + 0.95 * sm(9.5, 5.5, m) * sm(2.2, 4.4, m); return mix(FIRE.floor + heap + n * 0.8, h, sm(6.5, 13.5, m + n * 2));
  }
  if (!whole && x > -300 && z < 262) {
    const [a, b] = BATH.to(x, z), m = Math.max(Math.abs(a), Math.abs(b)); if (m > 12) return h; const n = fbm(x * 0.6, z * 0.6, 3) - 0.45, r = roomAt(a, b);
    if (m < BATH.half && a > 0.9 && b > 0.9) return BATH.floor + 1.38 * sm(1.1, 4.9, Math.hypot(a - 1, b - 1)) + n * 0.3;      // the E corner, full of rubble: the way down
    if (r >= 0 && m < BATH.half) return BATH.floor + n * 0.12 + sm(1.15, 2.3, Math.hypot(a - OCT[r][0], b - OCT[r][1])) * (0.32 + n * 0.7);
    return m < BATH.half - 0.35 ? BATH.floor : mix(BATH.floor + 1.55 + n * 0.55, h, sm(6, 11.5, m));
  }
  return h;
}

// ---- the bath's rooms: middles (first axis, second), half width across the flats; 0 N, 1 W, 2 S, 3 the lost E one. Wall tops over its floor
export const OCT = [[2.55, -2.55], [-2.6, -2.55], [-2.55, 2.5], [2.55, 2.6]], OCT_R = 2.33;
export const inOct = (a, b, r = OCT_R) => { const p = Math.abs(a), q = Math.abs(b); return Math.max(p, q, (p + q) * Math.SQRT1_2) - r; };
export function roomAt(a, b) { for (let i = 0; i < 4; i++) if (inOct(a - OCT[i][0], b - OCT[i][1]) < 0) return i; if (GAPS.some((g) => a > g[0] && a < g[1] && b > g[2] && b < g[3])) return 1; if (a > -1.15 && a < 0.75 && b > -1.15 && b < 0.75) return 1; return -1; }
// the ways between them: N to W, W to S, and N to E where the rubble slopes in; [a from, to, b from, to]
export const GAPS = [[-0.7, 0.7, -3.05, -2.05], [-3.1, -2.1, -0.7, 0.7], [1.95, 3.05, -0.75, 0.8]];
export const bathTop = (a, b, fbm) => 1.9 + 0.5 * sm(-2, 4, -b) * sm(-3, 3, a) - 0.7 * sm(1.4, 4.4, a) * sm(0.6, 3.6, b) - 0.35 * sm(4.4, 5.6, Math.max(Math.abs(a), Math.abs(b))) + (fbm(a * 0.8 + 3, b * 0.8 + 9, 3) - 0.45) * 1.15;

// ---- what stops a walker
const inRect = (r, u, v, m) => u > r[0] - m && u < r[2] + m && v > r[1] - m && v < r[3] + m;
const GRID = (() => { const M = new Map(); const put = (a, b, c, d, q) => { for (let i = Math.floor((a - 0.4) / 4); i <= Math.floor((c + 0.4) / 4); i++) for (let j = Math.floor((b - 0.4) / 4); j <= Math.floor((d + 0.4) / 4); j++) { const k = i * 1000 + j; M.has(k) ? M.get(k).push(q) : M.set(k, [q]); } }; for (const r of ROOMS) if (r[4] >= 0.5) put(r[0], r[1], r[2], r[3], [r[0], r[1], r[2], r[3]]); for (const [u, v, a, b] of PIERS) put(u - a / 2, v - b / 2, u + a / 2, v + b / 2, [u - a / 2, v - b / 2, u + a / 2, v + b / 2]); for (const [u, v] of DRUMS) put(u - 0.5, v - 0.5, u + 0.5, v + 0.5, [u - 0.45, v - 0.45, u + 0.45, v + 0.45]); return M; })();
export function mosqueStands(u, v, m = 0) {      // is there masonry at (u, v)?
  for (const q of GRID.get(Math.floor(u / 4) * 1000 + Math.floor(v / 4)) || []) if (inRect(q, u, v, m)) return true;
  if (v < 2.6 && u > -1 && u < 95) { const s = 93.7 - u; for (const w of WALLS) if (w.at === nw && s > w.s[0] - m && s < w.s[1] + m && v > nw(s)[1] - m && v < nw(s)[1] + w.thick + m) return true; }
  if (u > 91.5 && v > -1) { const s = 60.2 - v; for (const w of WALLS) if (w.at === ne && s > w.s[0] - m && s < w.s[1] + m && u < ne(s)[0] + m && u > ne(s)[0] - w.thick - m) return true; }
  if (v > 57.5 && u > -1) { const s = u - 0.2; for (const w of WALLS) if (w.at === se && s > w.s[0] - m && s < w.s[1] + m && v < se(s)[1] + m && v > se(s)[1] - w.thick - m) return true; }
  if (u < 2.4 && v > -1) { const s = v + 0.1; for (const w of WALLS) if (w.at === swl && s > w.s[0] - m && s < w.s[1] + m && u > 0.1 - m && u < 0.1 + w.thick + m && along(w.h, s) > 0.55) return true; if (Math.abs(v - MIHRAB.v) < 2.4 + m && u > -1.9 - m && u < 1.95 + m) return !(u > 0.6 && Math.abs(v - MIHRAB.v) < 0.8); }
  return TOWERS.some(([a, b, r]) => Math.hypot(u - a, v - b) < r + m);
}
// the fire temple: walls with an arch in each side; today only the N corner with the NW and the NE arch, stumps of the rest
export function fireStands(a, b, m, whole) {
  const p = Math.abs(a), q = Math.abs(b), H = FIRE.half, I = H - FIRE.thick; if (Math.max(p, q) > H + m || Math.max(p, q) < I - m) return whole && Math.max(p, q) < 0.75 + m;
  return Math.min(p, q) > FIRE.span - m;
}
// the floor under foot: over the lowest walls one steps
const LOW = ROOMS.filter((r) => r[4] < 0.5);
export function westFloor(x, z, h, whole) { if (whole || z < 440 || x > -250 || x < -480 || z > 625) return h; const [u, v] = MQ.to(x, z); return LOW.some((r) => inRect(r, u, v, 0.05)) ? h + 0.32 : h; }
export function westStop(x, z, whole) {
  if (x > -250 || x < -480 || z < 205 || z > 625) return null; const m = 0.24;
  if (z > 440) { if (whole) return null; const [u, v] = MQ.to(x, z); if (u < -4 || u > 99 || v < -5 || v > 64) return null; if (mosqueStands(u, v, m)) return true; return Math.hypot((u - PIT[0][0]) / 1.25, v - PIT[0][1]) < 3.3 ? true : null; }
  if (x < -400) { const [a, b] = FIRE.to(x, z); return Math.max(Math.abs(a), Math.abs(b)) < 6 ? fireStands(a, b, m, whole) : null; }
  if (whole) return null; const [a, b] = BATH.to(x, z); if (Math.max(Math.abs(a), Math.abs(b)) > BATH.half + 0.3) return null; return [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([p, q]) => roomAt(a + p, b + q) < 0 && !(a > 1.6 && b > 2.2));
}
// where no wild tree, bush, grass or chance wall of the field may stand
export function westTaken(x, z, whole, m = 0) {
  if (x > -250 || x < -480 || z < 205 || z > 625) return false;
  if (z > 440) { if (whole) return false; const [u, v] = MQ.to(x, z); return u > -4 && u < 98 && v > -4 && v < 64 && (mosqueStands(u, v, 0.3 + m) || trod(u, v) < 0.8 + m); }
  if (x < -400) { const [a, b] = FIRE.to(x, z); return Math.max(Math.abs(a), Math.abs(b)) < (whole ? 10 : 5) + m; }
  if (whole) return false; const [a, b] = BATH.to(x, z); return Math.max(Math.abs(a), Math.abs(b)) < 5.8 + m;
}
// (grass grows between the piers: only on the masonry, the trodden ways and the dug floors it does not)
export function westGrass(x, z, whole) {
  if (x > -250 || x < -480 || z < 205 || z > 625) return 1; if (z > 440) { if (whole) return 1; const [u, v] = MQ.to(x, z); if (u < -4 || u > 98 || v < -7 || v > 64) return 1; return mosqueStands(u, v, 0.12) || trod(u, v) < 0.55 || Math.hypot(u - PIT[0][0], v - PIT[0][1]) < 4 ? 0 : 1; }
  if (x < -400) { const [a, b] = FIRE.to(x, z), k = Math.max(Math.abs(a), Math.abs(b)); return k > 10 ? 1 : whole ? 0 : fireStands(a, b, 0.1, false) || k < 4 ? 0 : 1; }
  if (whole) return 1; const [a, b] = BATH.to(x, z); return Math.max(Math.abs(a), Math.abs(b)) < BATH.half + 0.1 ? 0 : 1;
}
// the visitors' trodden way through the hall and the court (i02: grey gypsum dust between the piers): metres from it
const WAY = [[98, 9], [92.8, 7.7], [82.3, 8.2], [82.2, 12.2], [70, 15.5], [52, 20], [36, 31], [25, 31.5], [16.6, 32.4], [16.4, 45], [16.2, 56]], WAY2 = [[25, 31.5], [12, 31.3], [3, 29.6]];
export function trod(u, v) { let b = 1e9; for (const W of [WAY, WAY2]) for (let i = 1; i < W.length; i++) { const [p, q] = W[i - 1], du = W[i][0] - p, dv = W[i][1] - q, t = Math.min(1, Math.max(0, ((u - p) * du + (v - q) * dv) / (du * du + dv * dv))); b = Math.min(b, Math.hypot(u - p - du * t, v - q - dv * t)); } return b; }
// the konar trees and bushes round the mosque and the bath, one by one off the satellite picture: x, z, half width, height
export const TREES = [[-347, 486, 4.6, 6.4], [-342.5, 479.5, 3, 4.6], [-357.5, 499.5, 2.4, 3.6], [-366.5, 508, 2.9, 4.3], [-380, 516, 2.4, 3.6], [-391, 523, 1.8, 2.6], [-333, 525, 1.4, 2.2], [-354, 543, 2.1, 3.4], [-309.5, 550, 2.9, 4.2], [-349, 584, 3, 4.6], [-356, 583, 2.6, 4], [-343, 588, 2.6, 4], [-374.5, 592, 2.2, 3.4], [-398, 567, 2.8, 4.2], [-407, 574, 3.1, 4.8], [-440, 575, 2, 2.8], [-385, 466, 4.2, 6], [-383, 476, 3.8, 5.4], [-411, 459, 3.6, 5.2], [-398, 453, 3.2, 4.8], [-319, 454, 4.4, 6], [-293, 480, 2.9, 4.4], [-279, 517, 2.4, 3.4], [-258, 509, 2.6, 3.8], [-429, 534, 2.4, 3.6], [-329, 602, 2.6, 3.8], [-297, 604, 3, 4.6], [-351, 605, 2, 3.2], [-277, 543, 1.8, 2.6], [-271, 549, 2, 3], [-284, 224, 2.7, 4.2], [-274, 217, 2.8, 4.4], [-286, 233, 1.9, 2.8], [-285, 240, 2.1, 3], [-295, 234, 1.8, 2.6], [-262, 258, 1.7, 2.4]];
// what the three are near to: where to fetch and draw them from
export const PLACES = [[MQ.at(47, 30), 58], [BATH.A, 9], [FIRE.A, 9]];
