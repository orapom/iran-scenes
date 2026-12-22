// The White Palace's measured plan and levels, in the building's own frame. Every part of the building reads its
// numbers from here. Metres.
//   +x: out of the entrance front (bearing 109.5°, east-south-east); +z: out of the garden front (199.5°);
//   y = 0: the ground floor (the porch and loggia floor), at FLOOR_Y in the site frame.
// How it was measured (places/saadabad-palace/NOTES.md#white-palace): the plan is OpenStreetMap's outline (way
// 375114161), whose sides run at 109.5°; the heights and every opening come from six photographs whose cameras were
// solved together with the plan (white-palace-082, 117, 161, 166, 167, 168; 2-6 px rms). Openings read from two or three
// photos agree within ~0.1 m. No measured drawing of the building is published.
import { Group } from 'three';

export const AXIS = 109.5;                          // compass bearing of +x
export const TURN = (-(AXIS - 90) * Math.PI) / 180; // rotation about y that lays the frame in the site
export const FLOOR_Y = 1.5;                         // the ground floor in the site frame (1671.5 m; see levels.js)
const C = Math.cos(TURN), S = Math.sin(TURN);
export const toSite = (x, z) => [x * C + z * S, -x * S + z * C];
export const toLocal = (x, z) => [x * C - z * S, x * S + z * C];
// a group standing in the site frame, whose children are laid out in the building's frame
export function placed(name) { const g = new Group(); g.name = name; g.rotation.y = TURN; g.position.y = FLOOR_Y; return g; }

// ---- plan (x: the entrance side; z: the garden side)
export const XW = 18.0, XC = 21.45;                 // entrance front: the wings, the centre bay
export const ZN = -27.45, ZS = 15.45;               // the ends of the entrance front
export const ZC0 = -15.2, ZC1 = 3.2, ZC = -6.0;     // the centre bay and its axis
export const XB = -21.95, XR = -20.6;               // the west side and its recess (OSM has 19.7 +-1; the stair inside needs 20.6: rooms/plan.js)
export const ZR0 = -12.15, ZR1 = 2.2;               // the recess
export const GZ = 19.95, GX0 = -14.85, GX1 = 9.45;  // garden front: the centre bay
export const GZW = 16.3;                            // garden front: the west wing (0.85 m before the east wing)
export const OUTLINE = [[XW, ZN], [XW, ZC0], [XC, ZC0], [XC, ZC1], [XW, ZC1], [XW, ZS], [GX1, ZS], [GX1, GZ], [GX0, GZ], [GX0, GZW],
  [XB, GZW], [XB, ZR1], [XR, ZR1], [XR, ZR0], [XB, ZR0], [XB, ZN]];

// ---- levels (above the ground floor)
export const LEDGE = -0.6, LEDGE_H = 0.25;          // the ledge over the basement
export const SOFFIT = 14.6, FASCIA = 0.5, OVER = 1.05;   // one eave all round: soffit, slab edge, overhang
export const BOX = 5.5;                             // underside of the box over the porch
export const G_EAST = -4.5, G_GARDEN = -3.72;       // the forecourt; the garden at the loggia stair
export const UPPER = 7.08;                          // the upper loggia's floor

// ---- windows: [centre along the wall], sill, head, width
export const UP = { sill: 7.65, head: 11.1, w: 1.72 }, LOW = { sill: 0.78, head: 4.33, w: 1.86 }, BASE = { sill: -3.3, head: -1.95, w: 1.85 };
export const WING_S = [4.42, 7.5, 10.58, 13.65], WING_N = WING_S.map((z) => 2 * ZC - z);
export const GARDEN_WIN = { east: 13.55, west: -18.05 };  // one bay in each garden wing (x)
export const RETURN_WIN = 19.62;                          // the small window in each return of the centre bay (x)

// ---- the porch
export const PIERS = [[6.43, 7.55], [2.15, 3.22], [-3.22, -2.15], [-7.55, -6.43]];   // offsets from ZC, front face
export const PIER_D = 1.12, PORCH_BACK = 13.0, PORCH_HALF = 8.05, DADO = 1.05;
export const PORCH_DOORS = { centre: { w: 4.35, h: 4.38 }, side: { off: 5.75, w: 2.4, h: 4.38 } };
export const ARCHES = [{ c: ZC + 4.86, r: 1.58 }, { c: ZC, r: 2.1 }, { c: ZC - 4.86, r: 1.58 }];
export const ARCH_SILL = 7.2, SPRING = 10.55;

// ---- the garden loggia
export const LOG = { x0: -10.75, x1: 5.6, back: 16.1, open1: 6.26, open2: 13.16, cols: Array.from({ length: 6 }, (_, i) => -10.2 + i * 3.044), colZ: GZ - 0.45 };
export const LOG_AXIS = (LOG.x0 + LOG.x1) / 2;
export const LOG_DOORS = LOG.cols.slice(0, 5).map((x) => x + 1.522);

// ---- stairs: risers counted in white-palace-082 and 168
export const EAST_STAIR = { o0: 21.95, half: 8.42, wall: 0.78, nU: 16, treadU: 0.453, nL: 12, treadL: 0.5, side: 0.35, rise: 4.5 / 28, start: XW, capTo: 22.4, wallTop: 1.08, endHalf: 14.0 };
export const GARDEN_STAIR = { o0: 20.1, half: 8.42, wall: 0.78, nU: 14, treadU: 0.49, nL: 10, treadL: 0.5, side: 0.33, rise: 3.72 / 24, start: GZ, capTo: 20.55, wallTop: 0.92, endHalf: 13.1 };
