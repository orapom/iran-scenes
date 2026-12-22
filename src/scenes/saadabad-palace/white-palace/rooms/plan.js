// The White Palace's rooms: every measure of the ground floor's built rooms (vestibule, entrance hall, the two column alcoves, the main
// stair, and round them the great waiting hall, small reception hall, office and small waiting hall), in the building's own frame
// (../plan.js: +x out of the entrance front, +z out of the garden front, y = 0 the ground floor). How they were found
// (places/saadabad-palace/NOTES.md#white-palace-rooms): the hall from white-palace-092, 058, 212 and 253 solved together (3-7 px rms; scale from
// the museum panel's 6 m ceiling); the four rooms from the museum's panoramas 033, 154, 155, 157 (strips of 270 degrees) with 142, 095, 145,
// 096, 178, against the outer windows' known spacing (1-4 px rms); the stair from the panorama 148; what adjoins what from three walk-through
// videos. All of them, the garden loggia and the roof lantern lie on one axis, x = AX. No plan of the palace is published.
import { ZC, PORCH_BACK, XC } from '../plan.js';

export const AX = -2.59;                              // the axis of the garden loggia, the small rooms, the hall and the lantern
export const H = {                                    // the entrance hall: a square of ~16.8 m
  x0: AX - 8.4, x1: AX + 8.4, z0: ZC - 8.4, z1: ZC + 8.4, top: 5.66, ceil: 6.0,     // top: underside of the beams and cornice
  colX: [AX - 4.65, AX + 4.65], colZ: [ZC - 4.55, ZC + 4.55], colR: 0.43,
  pil: 0.68, pilU: 4.54,                              // pilaster strips on the walls: width, distance from each wall's axis
  stair: 1.4, stairH: 5.6,                            // half width and head of the stair's opening (west wall)
  doorU: [1.86, 3.66], doorH: 3.28,                   // the west wall's two doors (clear opening, inside a 14 cm casing)
  mouth: 3.22, mouthH: 4.98,                          // the alcoves' openings (north and south walls)
  eDoor: 1.86, eDoorH: 4.8,                           // the opening to the vestibule (east wall)
};
export const HX = AX;
export const ALC = { depth: 5.0, half: 3.93, top: 5.78, wall: 0.4, colU: 2.74, colD: 0.42, colR: 0.31, plinth: 0.52 };   // colD: behind the hall's wall face
export const V = { x0: H.x1 + 0.4, x1: PORCH_BACK - 0.42, half: 3.1, top: 5.3 };                // the vestibule
export const RISE = 0.165;
export const ST = { n1: 23, t1: 0.30, n2: 17, t2: 0.285, half: 4.0, w: 1.4, wall: 0.3, x0: -20.12, ceil: 13.4, slab: 0.74 };
export const LAND_Y = ST.n1 * RISE, LAND_X = H.x0 - (ST.n1 - 1) * ST.t1;                        // the landing and its edge
export const GAL_Y = LAND_Y + ST.n2 * RISE, GAL_X = LAND_X + (ST.n2 - 1) * ST.t2;               // the gallery at the first floor and its edge
export const WINDOW = { half: 2.2, sill: LAND_Y + 0.7, head: 11.1 };                            // the stair's window (west): a guess in height and width (D)

// ---- the rooms round the hall: inner faces of their walls; top: where the cornice begins; ceil: the flat ceiling
export const GREAT = { x0: 1.95, x1: 17.35, z0: -26.95, z1: -14.85, top: 5.66, ceil: 6.12 };     // north-east corner; 15.4 x 12.1
export const RECEP = { x0: AX - 4.05, x1: AX + 4.05, z0: -30.85, z1: -20.15, top: 5.45, ceil: 6.25 };   // 8.1 x 10.7: the panel's carpet of 86 m2
export const OFFICE = { x0: -15.4, x1: -7.2, z0: -26.95, z1: -16.6, top: 5.5, ceil: 6.25 };       // 8.2 x 10.35
export const WAIT = { x0: AX - 4.18, x1: AX + 4.18, z0: 8.15, z1: 15.5, top: 5.6, ceil: 6.25 };   // 8.4 x 7.35, behind the loggia
// ---- their windows, by the outer ones (../walls.js WINDOWS, ../door.js): centres along the wall
export const WINS = { greatN: [3.8, 6.78, 9.75, 12.73, 15.7], greatE: [-25.65, -22.58, -19.5, -16.42], office: [-14.25, -11.3, -8.35], recepN: [AX - 2.96, AX, AX + 2.96], recepS: -29.4, wait: [AX - 3.044, AX, AX + 3.044] };
// ---- the open doors, clear width and height; c: the middle along the wall (x for a wall that faces north or south, z else)
export const NA = H.z0 - ALC.wall, NE = NA - ALC.depth, SE = H.z1 + ALC.wall + ALC.depth;        // the north alcove's near and far face, the south alcove's far face
export const DOORS = {
  recep: { c: AX, w: 1.76, h: 3.28, axis: 'z', a: NE, b: RECEP.z1 },                              // from the north alcove on into the reception hall
  great: { c: -16.95, w: 1.72, h: 3.25, axis: 'x', a: AX + ALC.half, b: GREAT.x0 },               // from its east side into the great waiting hall
  office: { c: -18.62, w: 1.5, h: 3.1, axis: 'x', a: AX - ALC.half, b: OFFICE.x1 },               // from its west side into the office
  officeRecep: { c: -21.75, w: 1.6, h: 3.25, axis: 'x', a: RECEP.x0, b: OFFICE.x1 },
  greatRecep: { c: -25.14, w: 1.8, h: 3.3, axis: 'x', a: RECEP.x1, b: GREAT.x0 },
  wait: { c: AX, w: 3.68, h: 4.23, axis: 'z', a: SE, b: WAIT.z0 },                                // four glazed leaves, the middle two open
};
export const CORRIDOR = { c: -15.75, w: 1.3, h: 3.1 };                                            // the service corridor's door in the alcove; its mirror image in the south alcove is closed
export const GAMES = { c: 10.65, w: 1.5, h: 3.1 };                                                // the painted doors at both ends of the small waiting hall (closed)
// the games room, under the resting room: five frames of three walk-throughs solved together (3-6 px rms); its door mirrors the office's, 0.2 m further south (the jamb must leave the whole bookcase in view). The service corridor
// behind the office: two frames (4-6 px), slid 2 m west (2 sigma) so that its glass door faces the office's middle window, as the video shows; the lift lobby at its end
export const GMS = { x0: -13.28, x1: -7.08, z0: 5.86, z1: 15.5, top: 5.2, ceil: 5.9, wins: [AX - 3 * 3.044, AX - 2 * 3.044], shelf: [9.49, 12.37], dado: 1.04 };
export const COR = { x0: -15.1, x1: -6.92, z0: -16.4, z1: -14.75, top: 4.2, ceil: 4.3 };
export const LOB = { x0: -21.5, x1: -15.4, z0: -16.6, z1: -14.55, top: 3.9, ceil: 3.95, stair: [-17.6, -16.25] };
Object.assign(DOORS, {
  games: { c: 6.82, w: 1.56, h: 3.1, axis: 'x', a: AX - ALC.half, b: GMS.x1 },
  corridor: { c: CORRIDOR.c, w: CORRIDOR.w, h: CORRIDOR.h, axis: 'x', a: AX - ALC.half, b: COR.x1 },
  lobby: { c: -15.62, w: 1.12, h: 2.65, axis: 'x', a: COR.x0, b: LOB.x1 },
});
export const GLASSDOOR = { c: -11.0, w: 1.5, h: 2.75 };                                            // the glass door from the corridor into the office (closed)

// ---- the first floor (NOTES.md#white-palace-first-floor), heights above its own floor (GAL_Y). The upper hall («سرسرای دوم»): 170, 100, 099 and 048
// solved together (2-3 px rms; scale from the hall's columns, which stand over the ones below); its lantern's well with the four canvases; the family
// sitting hall: 089, 172, 086 against the loggia's windows (1.6-6 px); the ceremonies hall: the panorama 018 and 125 against the arched windows (2-7 px).
export const UP = {
  x0: AX - 8.2, x1: AX + 8.2, z0: ZC - 8.2, z1: ZC + 8.2, top: 6.3, ceil: 6.86, half: 8.2, colX: H.colX, colZ: H.colZ, colR: 0.43, colTop: 6.62,
  pilU: 4.65, pil: 0.5,                               // the capitals under the beams' ends, over a pair of narrow fields
  well: { hx: 3.87, hz: 3.8, y0: 6.62, p0: 6.76, p1: 10.02, w0: 10.36, w1: 11.41, dw: 2.55, ceil: 11.95 },     // the opening, the canvases, the clerestory, the lantern's ceiling
  corner: { u: 6.48, w: 1.16, h: 2.9 },               // the doors in the corner bays of the north and south walls (closed: not built behind)
};
export const FAM = { x0: AX - 4.19, x1: AX + 4.19, z0: 2.6, z1: 15.5, top: 5.3, ceil: 6.15, doorC: 11.2, doorW: 1.76, doorH: 3.5, hearth: 9.15, wins: [AX - 3.044, AX, AX + 3.044] };
export const CER = { x0: 7.3, x1: XC - 0.5, z0: ZC - 8.2, z1: ZC + 8.2, top: 6.17, ceil: 7.05, doorC: 14.25, doorW: 1.62, doorH: 3.42, wins: [ZC - 4.86, ZC, ZC + 4.86], ret: 19.62 };
// the state dining hall: 036, 124, 177, 162 and 114 solved together (3-9 px rms) against the north and east windows; the south and west walls and the heights are what came out
export const DIN = { x0: -6.94, x1: 17.35, z0: -26.95, z1: -14.85, top: 6.13, ceil: 7.15, frieze: 5.18, axis: -20.9, winN: [-5.55, -2.59, 0.37, 3.8, 6.78, 9.75, 12.73, 15.7], winE: [-25.65, -22.58, -19.5, -16.42],
  side: { c: 3.89, w: 1.7, h: 3.4 }, east: { c: 14.25, w: 1.7, h: 3.4 }, lamps: [-2.9, 5.2, 13.3], carpet: { x0: -1.6, x1: 12.6, z0: -26.0, z1: -15.8 } };
// the resting room: the panorama 156 (a crop of 270 x 180 degrees), its corners 65.7 and 115.2 degrees apart and its cornice taken at the family hall's height; its two windows then
// fall on the loggia's upper doors, its east door on the family hall's west one, its north door before the upper hall's corner door. Between them the passage (its depth is what is left).
export const RST = { x0: -13.28, x1: -7.08, z0: 5.86, z1: 15.5, top: 5.3, ceil: 6.15, wins: [AX - 3 * 3.044, AX - 2 * 3.044], east: { c: 10.95, w: 1.76, h: 3.5 }, near: { c: 7.6, w: 1.4, h: 3.5 }, far: { c: 13.85, w: 1.3, h: 3.5 }, bed: 10.6 };
export const PAS = { x0: -10.4, x1: -7.1, z0: 2.5, z1: 5.5, top: 3.9, ceil: 4.2 };
// the queen's bedroom: the panorama 151 (270 x 180 degrees); its three windows are the office's below, so is its footprint
export const QBR = { x0: OFFICE.x0, x1: OFFICE.x1, z0: OFFICE.z0, z1: OFFICE.z1, top: 5.25, ceil: 6.1, wins: [-14.25, -11.3, -8.35], small: { c: -25.9, w: 0.85, h: 2.5 }, deep: { c: -25.65, w: 1.2, h: 3.35 }, bed: -21.1 };
export const PASN = { x0: -10.4, x1: -7.2, z0: -16.3, z1: -14.5, top: 3.9, ceil: 4.2 };
export const DOORS_UP = {
  passageN: { c: AX - 6.48, w: 1.16, h: 2.44, axis: 'z', a: PASN.z1, b: UP.z0 },
  queen: { c: AX - 6.48, w: 1.4, h: 3.35, axis: 'z', a: QBR.z1, b: PASN.z0 },
  passage: { c: AX - 6.48, w: 1.16, h: 2.44, axis: 'z', a: UP.z1, b: PAS.z0 },
  resting: { c: -8.71, w: 1.4, h: 3.5, axis: 'z', a: PAS.z1, b: RST.z0 },
  stair: { c: ZC + 2.85, w: 1.7, h: 3.4, axis: 'x', a: H.x0, b: UP.x0 },                         // from the gallery (its southern door; the northern one is closed)
  family: { c: AX, w: 2.92, h: 3.2, axis: 'z', a: UP.z1, b: FAM.z0 },
  dining: { c: AX, w: 2.92, h: 3.2, axis: 'z', a: DIN.z1, b: UP.z0 },
  ceremonies: { c: ZC, w: 2.94, h: 3.35, axis: 'x', a: UP.x1, b: CER.x0 },
};
