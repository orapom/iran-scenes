// The rooms behind the gold iwan, in the building's frame (plan.js; the zarih's own frame of NOTES.md, inside, 13 sits at u +1.2: then the dome, the piers'
// middle line and the main door fall on their axes). C: south and west riwaq, chamber, south piers, zarih, the three other tombs. Assumed, plain:
// the east and north riwaqs, the hall north of the chamber (the men's and women's mosques stand there, never photographed whole), the north-east pier.
export const meta = { id: 'bayn-al-haramayn/inside-rooms', name: { fa: 'نقشهٔ رواق‌ها و گنبدخانه', en: 'Plan of riwaqs and tomb chamber' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md', 'plans/husayn-inside.svg'], budget: { tris: 0 } };

export const IN = { u0: -16.5, u1: 18.3, v0: -28.3, v1: 11.8 };      // inner faces of the block's outer walls
export const ROOMS = {
  south: { u0: -16.5, u1: 18.3, v0: 6.8, v1: 11.8 }, west: { u0: -16.5, u1: -11.1, v0: -28.3, v1: 6.8 }, east: { u0: 13.3, u1: 18.3, v0: -28.3, v1: 6.8 }, north: { u0: -11.1, u1: 13.3, v0: -28.3, v1: -23.3 },
  chamber: { u0: -9.35, u1: 11.7, v0: -6.8, v1: 6.8 }, hall: { u0: -9.35, u1: 11.7, v0: -21.7, v1: -8.4 },
};
// heights over the floor (hi12, hi13: moulding 2.45, tile band 3.4 to 4.4; vaults must stay under the sunken roof at 8.3)
export const Y = { mould: 2.45, open: 3.25, b0: 3.4, b1: 4.4, spring: 4.85, crown: 7.35, top: 7.9, ring: 8.15 };
// openings through the inner walls: [low u, high u, low v, high v]
export const GAPS = [[-11.1, -9.35, -2.9, 2.9], [11.7, 13.3, -2.9, 2.9], [-11.1, -9.35, -17.4, -12.8], [11.7, 13.3, -17.4, -12.8], [-1.6, 3.8, -23.3, -21.7]];
export const DOOR = { u: -1.25, half: 1.6, leaf: 14.42 }, WEST = { v: 0, half: 1.7, end: -20.6 };      // passages to the main door and to the west one
// the four piers round the dome, plan outlines; the north ones are the south ones mirrored
const SW = [[-5.7, 3.5], [-3.8, 4.1], [-3.1, 6.0], [-3.3, 7.4], [-5.8, 6.1]], SE = [[5.7, 6.3], [5.1, 4.8], [3.1, 6.4], [2.6, 7.5]], flip = (p) => p.map(([u, v]) => [u, -v]).reverse();
export const PIERS = [SW, SE, flip(SW), flip(SE)], SLIM = [0.2, 7.0, 0.5];
// the tall open space over the middle of the chamber: canopies of the piers and low beams close the rest at the height of the band
const HALF = [[-9.35, 5.2], [-6.6, 5.2], [-6.6, 3.3], [-4.5, 3.2], [-2.7, 4.7], [-2.7, 5.2], [2.3, 5.2], [2.3, 4.9], [4.3, 3.9], [6.6, 4.0], [6.6, 5.2], [11.7, 5.2]];
export const VOID = [...HALF, ...HALF.map(([u, v]) => [u, -v]).reverse()], DOME = { r: 4.87, apex: 16.7 };
// the tombs: [u0, u1, v0, v1]
export const TOMB = { main: [-2.47, 3.4, -2.52, 2.52], akbar: [3.4, 4.87, -1.62, 1.62], habib: [-8.6, -5.9, 8.2, 10.1], martyrs: [6.7, 11.9, 5.35, 6.8], mujab: [-14.7, -12.95, -24.0, -21.5] };
export const SCREENS = [[[4.95, 1.9], [5.3, 4.6]], [[4.95, -1.9], [5.3, -4.6]], [[-16.4, 8.3], [-13.4, 8.3]], [[-9.3, -7.6], [-3.6, -7.6]], [[0.6, -7.6], [3.2, -7.6]], [[13.4, 9.4], [15.6, 9.4]]];      // they move from feast to feast; gaps are left to walk through (assumed)
export const LIGHTS = [[-1.25, 13.0, 3.05, 0.34, 0.34], [-13.8, -7.5, 4.2, 0.6, 0.6], [-13.8, 4.3, 4.2, 0.6, 0.6], [-13.8, -17.5, 4.2, 0.6, 0.6], [-9, 9.3, 4.2, 0.6, 0.6], [0.9, 9.3, 4.2, 0.6, 0.6], [10.8, 9.3, 4.2, 0.6, 0.6], [15.8, 0, 4.2, 0.6, 0.6], [15.8, -15, 4.2, 0.6, 0.6], [1.1, -25.8, 4.2, 0.6, 0.6], [-4.1, -15, 4.2, 0.6, 0.6], [6.4, -15, 4.2, 0.6, 0.6], [-7.2, 0, 4.9, 0.5, 0.5], [8.9, 0, 4.7, 0.55, 0.55], [0, 0, 6.9, 2.0, 1.6]];      // chandeliers: u, v, foot, scale across, scale up
