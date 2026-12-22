// The Green Palace's measured plan and levels, in the building's own frame. Metres.
//   +z: out of the entrance front (bearing 321.5°, north-west); +x: to the right of one who faces that front (south-west);
//   y = 0: the paving before the entrance, at FLOOR_Y in the site frame (71 m: the elevation data's pad, ±3 m).
// How it was measured (places/saadabad-palace/NOTES.md#green-palace): eight photographs whose cameras were solved together with
// OpenStreetMap's outline (way 375114125): green-palace-012, 165, 185 (entrance), 118, 019, 021 (south-west side), 162, 059 (garden front);
// 1.4-8 px rms on ~1000 px. No drawing of the building is published. The north-east side was never photographed: it mirrors the south-west one.
import { Group } from 'three';

export const AXIS = 321.5, FLOOR_Y = 71.0, ORIGIN = [-169.0, -483.2];
const T = Math.atan2(-0.62230, -0.78278); export const TURN = T; const C = Math.cos(T), S = Math.sin(T);
export const toSite = (x, z) => [ORIGIN[0] + x * C + z * S, ORIGIN[1] - x * S + z * C];
export const toLocal = (X, Z) => { const x = X - ORIGIN[0], z = Z - ORIGIN[1]; return [x * C - z * S, x * S + z * C]; };
export function placed(name) { const g = new Group(); g.name = name; g.rotation.y = TURN; g.position.set(ORIGIN[0], FLOOR_Y, ORIGIN[1]); return g; }

// ---- plan: half widths and depths
export const HX = 15.7, HL = 15.35;                 // half the entrance block's width, and of the loggias' part behind it
export const XB = 7.09, XG = 4.57;                  // half the entrance bay and the garden bay
export const ZE = 10.4, ZB = 12.62;                 // the entrance wings and bay
export const ZG = -10.46, ZGB = -11.4;              // the garden front and its bay
export const ZS = 1.46;                             // where the sides step back
export const LOG = { x: 11.8, z: -6.2, bay: 5.5, t: 0.5 };   // the corner loggias: the inner corner of their back walls; the wall beside the garden bay; the arcade's thickness
// the north-east side's bay: known only from inside (green-palace-031, 047, 053, 065, 167: three lights behind the bed, their glass about 1.6 m beyond the room's wall, +-0.25); its look outside is not known
export const BAY_NE = { z: 5.67, p: [[-HX, 7.7], [-16.78, 6.72], [-16.78, 4.62], [-HX, 3.64]], mid: 1.57, side: 0.72, top: 5.93, shoulder: 5.7 };
export const OUTLINE = [[HX, ZS], [HX, ZE], [XB, ZE], [XB, ZB], [-XB, ZB], [-XB, ZE], [-HX, ZE], ...BAY_NE.p, [-HX, ZS], [-HL, ZS], [-HL, ZG], [-XG, ZG], [-XG, ZGB], [XG, ZGB], [XG, ZG], [HL, ZG], [HL, ZS]];
// ---- levels
export const FOOT = -1.0, DADO = 2.08, TOP = 9.2, FRIEZE = 8.62, GARDEN = -0.5;     // the dado's ledge, the walls' head, the carved band's foot; the garden side's paving
export const EAVE = { out: 1.05, y: TOP, bay: TOP + 0.3 };
// ---- openings: centre, width; sill, springing of the flat arch, its crown
export const WIN = { w: 1.86, sill: 2.89, edge: 5.62, top: 5.92 };
export const BAY_WIN = 4.61, WING_WIN = [9.1, 12.68], SIDE_WIN = [7.62, 3.84];
export const LOW = { w: 1.46, v0: 0.18, edge: 1.22, top: 1.4 };                       // the basement's windows in the dado
export const SIDE_LOW = [7.62, 3.84, -0.77, -4.07, -7.42], GARDEN_LOW = [7.7, 11.6];
export const PORTAL = { half: 2.36, col: 1.79, arch: 1.45, cap0: 5.33, cap1: 6.16, crown: 7.46, out: 0.36, head: 8.0, deep: 0.95, lattice: [3.9, 5.4], door: 3.7 };
export const ARC = { side: { c: [-0.4, -3.55, -6.75], cols: [-1.98, -5.15], ends: [1.2, -8.32] }, garden: { c: [7.45, 11.6], pair: 9.66, ends: [5.95, 13.35] }, cap0: 6.15, cap1: 6.72, crown: 7.72, r: 0.2 };
export const GREAT = { w: 4.14, sill: 2.28, spring: 6.25, top: 7.73, transom: 5.16, pil: [2.8, 4.17] };
export const POOL = { x: -0.8, z: 24.8, r: 3.3 };
export const POSTS = [[-10.3, 19.6], [10.3, 19.6], [-10.3, 33], [10.3, 33]];
// ---- the ground: a level terrace, half a metre lower on the garden side
export const AREA = { x0: -21, x1: 38, z0: -30, z1: 31 }, FADE = 19;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const localLevel = (x, z) => GARDEN * sm(-1, -10.5, z) * (0.45 + 0.55 * Math.max(sm(17, 11, Math.abs(x)), sm(-10.5, -14, z)));
// the garden on the entrance's axis is level too (086, 122, 181: from its far end the palace stands on the eye's own level); the elevation data climbs 9 m there, over the plane trees' crowns
export const WALKS = { x: 15, z1: 95 };
// site frame: { y, w, d (metres outside the paved terrace), inner (metres inside its edge) } or null
export function greenGround(X, Z) {
  if (Math.hypot(X - ORIGIN[0], Z - ORIGIN[1]) > 125) return null; const [x, z] = toLocal(X, Z), A = AREA, d = Math.hypot(Math.max(A.x0 - x, 0, x - A.x1), Math.max(A.z0 - z, 0, z - A.z1)), e = Math.min(d, Math.hypot(Math.max(Math.abs(x) - WALKS.x, 0), Math.max(A.z1 - z, 0, z - WALKS.z1))); if (e >= FADE) return null;
  return { y: FLOOR_Y + localLevel(x, Math.max(A.z0, z)), w: 1 - sm(5.5, FADE, e), d, x, z, inner: Math.min(x - A.x0, A.x1 - x, z - A.z0, A.z1 - z) };
}
// kept clear of the park's trees: the terrace and the garden's axis before the entrance
export function greenOpen(X, Z) { if (Math.hypot(X - ORIGIN[0], Z - ORIGIN[1]) > 110) return false; const [x, z] = toLocal(X, Z); return (x > AREA.x0 - 1 && x < AREA.x1 + 1 && z > AREA.z0 && z < AREA.z1) || (Math.abs(x) < 10.5 && z > 0 && z < 95); }
