// The measured plan of the tombs on the mountain (part 9): two finished rock-cut tombs above the terrace and the one left unfinished, 500 m south. Everything in metres, each tomb in its own frame:
//   u along the facade to the viewer's right, y up from the portico's floor, w out of the mountain toward the viewer (0: the portico's back wall).
// The facades, columns and chambers are read from the published survey's drawings (figs 32, 36, 38; 1:100, 1:20), the registers' figures from its plates (63-79), the places from the satellite
// (tx, tz: the terrace frame), the heights from the survey's text and the elevation data. Every number with its grade: PLAN.md, "Part 9: the tombs on the mountain".
import { MathUtils } from 'three';
import { terraceGroup, toSite } from './frame.js';
import { Group } from 'three';

const deg = MathUtils.degToRad;
// cx, cz: the middle of the portico's back wall; turn: about y, so that w looks the way the tomb faces; y0: the portico's floor
// the way up out of the street south of the Hall of a Hundred Columns: a flight of rough steps (A: here the model's street lies 3 m under the slope's foot; what is there today is a bank of earth)
export const WAY = { a: [253.6, 204.15], b: [264.6, 204.0], w: 2.0, n: 22 };
export const TOMB = {
  // the northern tomb, 130 m east of the Hall of a Hundred Columns: faces 41 degrees west of south
  N: { id: 'N', cx: 358.8, cz: 123.8, y0: 32, turn: deg(-61), W: 20.17, anta: 1.71, depth: 1.38, colH: 6.16, colOut: 0.045, court: -5.4, ledge: 16.4, trench: 37, top: 17.3, frieze: 18, palmette: true },
  // the southern tomb, 250 m from the terrace's corner: faces 15 degrees south of west
  S: { id: 'S', cx: 438.3, cz: 489.4, y0: 32, turn: deg(-95), W: 19.8, anta: 1.46, depth: 1.30, colH: 6.16, colOut: 0, court: -4.7, ledge: 8.2, trench: 28.5, top: 17.0, frieze: 18, palmette: false },
  // the unfinished tomb on its low spur: faces south-east (the satellite; the survey says about south-south-east); y0 is where its portico's floor would have come
  U: { id: 'U', cx: 70.3, cz: 809.5, y0: -17.6, turn: deg(27.4), W: 19.8, anta: 1.46, depth: 1.30, colH: 6.16, colOut: 0 },
};
export const COLS = [-5.1, -1.7, 1.7, 5.1];                       // the four engaged columns, 3.40 m apart
export const ENT = { y: 6.16, h: [0.165, 0.165, 0.18, 0.22, 0.18, 0.49, 0.19], out: [1.01, 1.045, 1.08, 1.185, 1.22, 1.255, 1.395], dent: [0.19, 0.11] };   // the entablature: three beams, the dentils, a band, the lions, the fillet
export const Y1 = 7.75;                                             // the foot of the upper register, the top of the fillet
// the upper register: its width and height, how deep its side walls stand out, its face, the frame's strip and how far it stands before the face
export const REG = { w: 10.9, h: 8.5, face: 0.33, out: 2.35, strip: 0.62, frame: 0.13, rail1: [3.39, 3.96], rail2: [1.51, 1.91], leg: 4.17 };
export const DOOR = { w: 1.5, open: 1.6, h: 3.48, frameW: 2.55, frameH: 4.05, cornice: 0.92, wall: 0.72 };   // the way in is the lower 1.6 m; over it a sham door cut in the rock
// ---- the chambers, traced from the plans. Lines: [u, w], w < 0 inside the mountain
export const CRYPT = {
  N: { floor: -0.1, apex: 3.39, round: 2, front: [[-2.12, -1.75], [-1.7, -1.0], [-1.1, -0.74], [-0.77, -0.71], [0.77, -0.71], [1.1, -0.74], [1.72, -1.0], [2.28, -1.45], [2.4, -1.98]], back: [[-2.12, -3.25], [2.0, -3.62]], left: [[-2.12, -1.75], [-2.12, -3.25]], right: [[2.4, -1.98], [2.0, -3.62]],
    vaults: [{ a: [-1.78, -3.28], b: [1.56, -3.58], back: [[-2.4, -6.95], [-2.2, -7.35], [0.1, -7.78], [0.52, -7.66], [1.05, -6.75]], floor: 1.23, rise: 0.22, top: [1.85, 2.0],
      cists: [{ q: [[-1.84, -4.74], [1.09, -5.06], [1.24, -3.87], [-1.67, -3.57]], d: 1.4 }, { q: [[-1.93, -6.44], [0.56, -6.67], [0.77, -5.5], [-1.78, -5.1]], d: 1.26, lid: 'broken' }] }],
    lumps: [[0.95, -1.75, 0.6, 0.5, 0.42, 0.5], [1.45, -2.9, 0.5, 0.32, 0.36, 0.2]] },
  S: { floor: -0.1, apex: 3.0, round: 3.2, front: [[-6.4, -0.13], [-5.14, -0.32], [-1.13, -0.98], [-0.76, -0.76], [0.76, -0.76], [0.82, -0.82], [1.26, -1.1], [6.56, -1.86]], back: [[-6.9, -2.68], [-6.64, -2.78], [-4.0, -3.36], [-1.67, -3.62], [0.92, -3.88], [3.2, -4.24], [6.1, -4.39]],
    vaults: [{ a: [-6.62, -2.79], b: [-4.02, -3.35], back: [[-7.53, -5.7], [-4.75, -6.34]], floor: 1.05, rise: 0.05, top: [1.7, 1.97], cists: [{ q: [[-6.79, -4.09], [-4.6, -4.6], [-4.39, -3.73], [-6.55, -3.13]], d: 1.0 }, { q: [[-7.09, -5.46], [-4.93, -5.95], [-4.71, -5.03], [-6.87, -4.5]], d: 1.0 }] },
      { a: [-1.67, -3.62], b: [0.92, -3.88], back: [[-2.14, -6.55], [0.47, -6.85]], floor: 1.05, rise: 0.05, top: [1.6, 2.0], cists: [{ q: [[-1.71, -5.05], [0.45, -5.29], [0.56, -4.22], [-1.58, -3.92]], d: 1.0 }, { q: [[-1.8, -6.36], [0.32, -6.64], [0.47, -5.57], [-1.69, -5.31]], d: 1.0 }] },
      { a: [3.21, -4.24], b: [5.85, -4.38], back: [[2.89, -7.28], [5.57, -7.56]], floor: 1.05, rise: 0.05, top: [1.85, 2.12], cists: [{ q: [[3.3, -5.63], [5.48, -5.78], [5.55, -4.73], [3.36, -4.6]], d: 1.0 }, { q: [[3.21, -7.09], [5.35, -7.24], [5.44, -6.19], [3.28, -6.02]], d: 1.0 }] }],
    lids: [[-4.85, -2.24, 2.37, 1.2, 0.06, 0.12, 0], [-0.27, -2.64, 2.35, 1.05, -0.22, 0.62, 0], [4.83, -2.94, 2.35, 1.3, -0.2, 0.1, 0]] },
};
// ---- what stands before the tombs, terrace frame. N: the stepped platform (its fronts' x at z 135, their z0..z1, tops) and the mud-brick building on it; S: the building and court
export const PLAT = { lean: 0.055, z: 135, walls: [[296.9, 115, 162, 16.2], [299.4, 116.8, 159.4, 18.9], [301.8, 118, 156.8, 22.0], [304.2, 119, 154.2, 25.0]], foot: 12.4, east: 323.5 };
export const BUILD = {
  N: { y: 25.0, at: [307.6, 124.2], turn: deg(-4), box: [0, 13.4, 0, 25.2], t: 0.95, rooms: [[1.0, 6.6, 1.0, 8.2], [7.6, 12.4, 1.0, 8.2], [1.0, 12.4, 9.2, 11.4], [1.0, 4.6, 12.4, 19.6], [5.6, 12.4, 12.4, 19.6], [1.0, 12.4, 20.6, 22.0], [1.0, 12.4, 23.0, 24.2]], doors: [[6.6, 7.6, 4.0, 5.2], [3.2, 4.4, 8.2, 9.2], [2.2, 3.4, 11.4, 12.4], [4.6, 5.6, 15.4, 16.6], [8.4, 9.6, 11.4, 12.4], [9.6, 10.8, 19.6, 20.6], [2.4, 3.5, 22.0, 23.0], [12.4, 13.4, 9.7, 10.9], [0, 1.0, 9.7, 10.9]], podium: [7.6, 10.6, 14.2, 17.8] },
  S: { y: 27.2, at: [395.2, 466.6], turn: deg(-4), box: [0, 15.4, 0, 34.4], t: 0.95, rooms: [[2.2, 8.0, 1.0, 5.2], [9.0, 12.6, 1.0, 5.2], [1.0, 14.4, 6.2, 7.6], [1.6, 3.4, 8.6, 14.6], [4.4, 13.4, 8.6, 11.8], [4.4, 13.4, 12.8, 16.8], [0, 15.4, 18.9, 22.0], [1.0, 2.6, 23.0, 33.4], [3.4, 6.0, 25.0, 30.6], [6.8, 14.4, 23.0, 33.4]], doors: [[5.0, 6.2, 5.2, 6.2], [10.2, 11.4, 5.2, 6.2], [2.0, 3.2, 7.6, 8.6], [7.6, 8.9, 7.6, 8.6], [8.0, 9.2, 11.8, 12.8], [3.4, 4.4, 9.6, 10.8], [8.6, 9.9, 16.8, 18.9], [8.6, 9.9, 22.0, 23.0], [1.2, 2.4, 22.0, 23.0], [2.6, 3.4, 27.0, 28.2], [6.0, 6.8, 27.0, 28.2]] },
};
// the ways up today, as they are drawn on the open map, terrace frame, with their width; and to the unfinished tomb along the plain
export const PATHS = [
  { id: 'n1', w: 1.7, p: [[263, 204.1], [270.5, 202.4], [276, 199], [282.5, 189], [287.5, 176], [293.5, 166.5], [303, 170.5], [311, 176.5], [318.5, 176], [321.5, 168.5], [323.2, 160], [325.4, 155.4], [327.2, 151.5]] },
  { id: 'n2', w: 1.2, p: [[287.5, 176], [283, 160], [282, 144], [287, 131.5], [294.5, 118], [299.5, 111.2], [309, 111.4], [317.5, 113.6], [323.5, 119.4], [324.8, 126]] },
  { id: 's1', w: 1.7, p: [[276, 199], [281, 214], [286.5, 232], [293, 247], [299.5, 262], [302.5, 284], [303, 304], [297.5, 325], [299, 345], [304, 368], [318, 397], [334, 421], [352, 433], [365.5, 444], [376, 461], [385, 476], [391, 486.6], [396.5, 487.4], [403, 487.5], [411.5, 487.6]] },
  // trodden ways braided over the slope just behind the terrace (satellite, refs/missing/sat-g.png, ±1.5 m)
  { id: 'g1', w: 1.4, p: [[275, 196], [271, 184], [270.8, 168], [272.4, 154], [271, 145], [272.4, 133.5], [281, 127], [290, 124.6], [300, 111.5], [312, 98], [324, 88]] },
  { id: 'g2', w: 1.1, p: [[272.4, 154], [281, 157.5], [290, 160], [299, 164.5]] },
  { id: 'g3', w: 1.0, p: [[272.4, 133.5], [276, 118], [284, 104], [291, 88], [303, 74], [318, 63]] },
  { id: 'u1', w: 2.2, p: [[-28.9, 384.3], [-19.6, 422.6], [-12.4, 484.9], [-11, 575.8], [-7.2, 633.6], [-5.4, 666.6], [1.9, 716.4], [10.7, 815.4], [22, 846], [52, 850], [76, 842], [82, 834]] },
];

// ------------------------------------------------------------------ the frames
export function tombGroup(id, name) { const T = TOMB[id], site = terraceGroup(name), g = new Group(); g.position.set(T.cx, T.y0, T.cz); g.rotation.y = T.turn; site.add(g); return { site, g }; }
export function fromTomb(id, u, y, w) { const T = TOMB[id], c = Math.cos(T.turn), s = Math.sin(T.turn); return [T.cx + u * c + w * s, T.y0 + y, T.cz - u * s + w * c]; }
export function toTomb(id, x, z) { const T = TOMB[id], c = Math.cos(T.turn), s = Math.sin(T.turn), a = x - T.cx, b = z - T.cz; return [a * c - b * s, a * s + b * c]; }
export const tombSite = (id, u, y, w) => toSite(...fromTomb(id, u, y, w));
// how far the cut's side walls stand from the middle at w: [left, right]
export function cut(id, w) {
  const e = 0.5 * TOMB[id].W, k = Math.min(1, Math.max(0, (w - 3) / 8));
  if (id === 'N') return [-(e + 0.15 + 0.5 * k), e + 0.15 + 0.35 * k];
  return [-(e + 0.4 + 3.4 * k * k), e + 0.1 + 1.2 * k];
}
export const meta = {
  id: 'persepolis-site/tomb-plan', name: { fa: 'نقشهٔ آرامگاه‌های کوه', en: 'The plan of the tombs on the mountain' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
