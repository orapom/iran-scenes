// The eastern fortification behind the Treasury and the garrison's houses under it: the measured plan, TERRACE FRAME (metres), y the site's y. M: the excavation report's 1:200 plan of the one tower it dug and its text (tower
// 19.5 x 19 m, curtains 10 m thick, levels), and its count of seven mounds in a row; T: the satellite, where the western faces of the towers and curtains have been set up again: two towers and the curtain between
// them measured there (19.5, 19.8 and 19 m), hence a pitch of 39.4 m that meets the mounds too. PLAN.md, "Part 10".
import { add, cut, niches } from './mudworks.js';
export const PITCH = 39.4, TOWERS = [108.2, 147.6, 187.0, 226.4, 265.8, 305.4, 344.8].slice(0, 6), T_HALF = 9.75;
export const FE = { face: 268.3, back: 287.8, in: 275.8, out: 286.4, top: 3.45, street: -3.12, house: -2.3, wall: 11, tower: 14.5, foot: -2.9, gate: [199.8, 205.2] };
// today's faces: [west, z0, z1] from north to south (satellite); the restored tops are flat behind them
export const FACES = [[265.4, 163.4, 199.2], [269.0, 205.6, 237.2], [272.0, 237.2, 245.0], [275.0, 245.0, 256.0], [268.3, 256.0, 275.5], [275.8, 275.5, 295.5], [268.3, 295.5, 315.3], [275.6, 315.3, 318.2]];
export const faceAt = (z, C) => C ? (z < 98 || z > 352 ? 271 : TOWERS.concat(344.8).some((t) => Math.abs(z - t) < T_HALF) ? FE.face : FE.in) : (FACES.find(([, a, b]) => z >= a && z < b) || [271])[0];
// the garrison's houses along the street: outer walls, the row of small rooms behind them, a second strip toward the fortification
export const HOUSE = {
  solid: [[258.4, 260.0, 271.2, 340.5], [258.4, 266.0, 271.2, 272.4], [264.8, 265.9, 272.0, 315.6], ...[274.7, 279.3, 283.8, 290.9, 295.2, 300.6, 306.6, 311.9, 315.8].map((z) => [260, 264.9, z - 0.45, z + 0.45]), [263.4, 264.4, 316, 329], ...[319.4, 322.3, 326.7, 330.4, 335.2, 340.0].map((z) => [260, 264.0, z - 0.4, z + 0.4]), [264.0, 264.8, 329, 340.4],
    [265.4, 266.3, 316, 326.5], [266.2, 270.5, 316.6, 317.4], [266.2, 270.5, 323.4, 324.2], [269.9, 270.8, 316.8, 324.0], [265.9, 271.0, 284.9, 285.7], [269.2, 270.0, 285.5, 294.5]],
  doors: [[258.2, 260.2, 281.0, 282.2], [258.2, 260.2, 303.0, 304.2], [258.2, 260.2, 324.0, 325.2], ...[277, 281.5, 287.4, 293.1, 298, 303.6, 309.3, 313.9].map((z) => [264.7, 266, z - 0.55, z + 0.55]), [263.3, 264.5, 317.2, 318.3], [263.3, 264.5, 320.4, 321.4], [263.3, 264.5, 324, 325], [263.9, 264.9, 332, 333], [263.9, 264.9, 337, 338], [266.2, 268.2, 284.8, 285.8], [269.1, 270.1, 288.5, 289.6], [269.8, 270.9, 319.6, 320.7]],
  niche: niches('v', 272, 340, 258.4, 1, { p: 4.6, w: 2.3, d: 0.35 }),
  roofed: [[260.0, 264.8, 272.0, 340.0], [265.9, 270.4, 316.6, 324.0]], h: 4.6,   // about 5 m high (the report)
};
export const houseCells = () => [HOUSE.solid.map((r) => add(r)), [...HOUSE.doors.map((r) => cut(r)), ...HOUSE.niche]];
export const meta = {
  id: 'persepolis-site/east-fort-plan', name: { fa: 'پلان استحکامات شرقی', en: 'Plan of the eastern fortification' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 30, d: 256, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export async function build() { const { BoxGeometry, Mesh, MeshStandardMaterial, Group } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c }); for (const [a, b, c, d] of [...HOUSE.solid, ...TOWERS.map((z) => [FE.face, FE.back, z - T_HALF, z + T_HALF]), [FE.in, FE.out, 98, 315]]) g.add(new Mesh(new BoxGeometry(b - a, 0.1, d - c).translate((a + b) / 2, 0.05, (c + d) / 2), m)); return g; }
