// The ground round the White Palace, solved from the stairs instead of the elevation data (which is a surface model on a
// 30 m grid and shows a 9 m slope here): the forecourt lies 4.5 m (28 risers) below the ground floor, the garden 3.7 m
// (24 risers), a few steps between them at the south-east corner; on the north the ground stands almost at the floor's
// level (white-palace-264) and falls along the north-east corner by a flight of steps (white-palace-084); the west side
// between north and garden is a plain slope (not photographed). 1 inside this area, easing to the elevation data over FADE metres.
import { toLocal, FLOOR_Y, ZN, ZS, GZW, XB, XW, G_EAST, G_GARDEN, OUTLINE } from './plan.js';

export const AREA = { x0: -36, x1: 54, z0: -37, z1: 47 }, FADE = 24, NORTH = 0.2;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
export const CORNER = { x0: 17.0, x1: 18.6, n: 5 };                      // the steps between garden and forecourt
export const NE_STEPS = { x0: 6.5, x1: 18.6, z0: ZN - 4.6, z1: ZN };     // the flight along the north wall
// the ground in the building's frame, above the ground floor
export function localLevel(x, z) {
  if (z < ZN) return mix(NORTH, G_EAST, sm(5.5, 19.2, x));
  const west = mix(NORTH, G_GARDEN, sm(ZN, GZW, z)) + 1.5 * sm(-17, -32, x) * sm(GZW - 8, GZW, z) * (1 - sm(28, 44, z));
  if (x < XB) return west; if (z < ZS && x < XW) return G_EAST - 0.1;
  const g = mix(G_GARDEN, west, sm(-16, -20, x));
  return mix(g, G_EAST, sm(CORNER.x0, CORNER.x1, x));
}
export function inOutline(x, z) { let c = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const a = OUTLINE[i], b = OUTLINE[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
// site frame: { y, w, d (metres outside the area), inner (metres inside its edge) } or null
export function palaceGround(X, Z) {
  if (X * X + Z * Z > 1e4) return null; const [x, z] = toLocal(X, Z), A = AREA;
  const d = Math.hypot(Math.max(A.x0 - x, 0, x - A.x1), Math.max(A.z0 - z, 0, z - A.z1)); if (d >= FADE) return null;
  return { y: FLOOR_Y + localLevel(Math.min(A.x1, Math.max(A.x0, x)), Math.min(A.z1, Math.max(A.z0, z))), w: 1 - sm(0, FADE, d), d, x, z, inner: Math.min(x - A.x0, A.x1 - x, z - A.z0, A.z1 - z) };
}

// the park's canopy stands as a hump in the elevation data before both fronts, where the photos show a lawn falling gently
// away (white-palace-118, 166, 262) and a level drive (131): the data is capped there, easing out over the last 30 m
export function capGround(X, Z, h) {
  if (X * X + Z * Z > 3e4) return h; const [x, z] = toLocal(X, Z);
  const s = sm(AREA.z1 - 1, AREA.z1 + 6, z) * (1 - sm(110, 140, z)) * sm(-60, -35, x) * (1 - sm(50, 75, x)), e = sm(AREA.x1 - 1, AREA.x1 + 6, x) * (1 - sm(95, 125, x)) * sm(-45, -25, z) * (1 - sm(50, 75, z));
  // north-east of the stair a low grass bank climbs gently along the drive (131, 167), not the data's 10 m of tree tops
  const b = (1 - sm(AREA.z0 - 6, AREA.z0 + 1, z)) * sm(-150, -115, z) * sm(8, 24, x) * (1 - sm(80, 110, x)), cb = FLOOR_Y + G_EAST + 0.11 * Math.max(0, AREA.z0 + 4 - z); if (b > 0 && h > cb) h = mix(h, cb, b);
  // north-west of it the lawn rises just as gently from the ground floor's level (264), where the data climbs 13 m in 20
  const nw = (1 - sm(AREA.z0 - 6, AREA.z0 + 1, z)) * sm(-150, -115, z) * sm(-85, -50, x) * (1 - sm(8, 24, x)), cn = FLOOR_Y + NORTH + 0.09 * Math.max(0, AREA.z0 + 4 - z); if (nw > 0 && h > cn) h = mix(h, cn, nw);
  const cs = FLOOR_Y + G_GARDEN - 0.028 * Math.max(0, z - 52), ce = FLOOR_Y + G_EAST - 0.012 * (x - AREA.x1);
  if (s > 0 && h > cs) h = mix(h, cs, s); if (e > 0 && h > ce) h = mix(h, ce, e); return h;
}
