// The plaza's own plan: its axis, the rows along it and the sizes of what stands in them. Axis: u along the plaza (bearing 80 degrees,
// to the east), d across it to the north, both metres from the middle line. From the satellite measurement in NOTES.md ("Plaza: palm
// rows, canopies, middle line", grade B); tall things are moved back 3 to 5 m south-west for their lean on the picture, which makes
// both sides symmetrical about the ornament (north canopy 25.6 m from the axis, south 24.4 m).
const c = 0.9848, s = 0.1736, O = [-6.61, 8.02];      // O: the axis at u = 0 in the scene's frame (NOTES frame less 11.66, 20.55)
export const uv = (u, d) => [O[0] + c * u - s * d, O[1] - s * u - c * d];
export const RY = Math.atan2(s, c);                   // rotation.y that lays +x along +u; +z then points to -d
export const AXIS = { c, s, O, u0: -91, u1: 82 };

// trunks: u as measured less 4, d corrected for the lean; the last list of each row fills gaps seen as low dense green (D)
const west = (l) => l.map((u) => u - 4);
export const PALMS = [
  { d: 36.5, u: west([-72, -62.5, -52.5, -42.5, -32.5, -23, -13, -3.5, 7, 43, 57.5, 67]) },
  { d: 23.5, u: west([-73, -63, -44, -33, -25, -14, -4.5, 5.5, 16, 31, 41, 57, 67]), low: west([-53.5]) },
  { d: -20.8, u: west([-43, -34, -24, -14, -2, 6.5, 16, 31.5, 39, 46.5, 60]), low: west([-73, -63, -53]) },
  { d: -36.5, u: west([-72, -62, -52, -42, -32, -23, -12, -2, 7.5, 17, 32.5, 48, 60]), low: west([24.5]) },
];
export const HALLS = [{ d: 29.8, w: 8.6 }, { d: -28.6, w: 8.4 }].map((h) => ({ ...h, u0: -84, u1: 68, eave: 4.1, top: 5.6 }));      // B; eave D (p24)
export const ORNAMENT = { w: 4.6, step: 28.9, first: -91, n: 7, big: 9.6 };      // B: seven, 28.9 m apart; width C (p10d); big D (p45)
export const PAVING = { panel: 2.4, slab: [0.6, 0.3] };                          // C: p10d
export const OPEN = 16.6;                                                       // B: half the open paving
export const ROWS = { ribs: 3.8, rib: 17.9, masts: 21.7, mast: 19.2, mastH: 13, globe: 17.2, globeEvery: 4.8, globeH: 2.5, fence: 17.2, stone: 16.4, stoneEvery: 9.6 };      // D: p10, p24, p39, p45; masts: eight a side, from their number plates (NOTES.md, mast plates)
// the movable things on the open floor, read by eye from p02 (D): light awnings just inside the rib rows, u of each and its state; more towards the Husayn
// front, few near the opening view; a timber kiosk on the south side; the big screen near the front
export const STALLS = [
  ...[3, -15, -19.3, -23.6, -27.9, -32.2, -36.5, -45, -49.3, -53.6, -62, -66.3, -70.6, -74.9].map((u, i) => ({ side: 1, u, kind: 'aoccaoaocoacoa'[i] })),
  ...[-2, -21, -25.3, -29.6, -38, -42.3, -51, -55.3, -59.6, -68, -72.3].map((u, i) => ({ side: -1, u, kind: 'caoacoaocaa'[i] })),
  ...[44, 48.3, 52.6, 60].map((u, i) => ({ side: 1, u, kind: 'aoca'[i] })), ...[36, 40.3, 49, 57.6].map((u, i) => ({ side: -1, u, kind: 'oaca'[i] })),
];
export const STALL = { d: 14.4, len: 4.1, dep: 2.3, h: 2.75 }, KIOSK = { u: -11.5, d: -13.6, len: 8, dep: 4.4, h: 3.3 }, SCREEN = { u: -92, d: 18.4, w: 6.2, h: 4.9, y: 4.5 };
// points along a row: every `step` metres from u0 to u1
export const line = (u0, u1, step) => { const n = Math.round((u1 - u0) / step); return Array.from({ length: n + 1 }, (_, i) => u0 + (u1 - u0) * i / n); };
