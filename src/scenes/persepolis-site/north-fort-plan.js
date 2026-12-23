// The north fortification: the great bastion with its corridors and stair, the store rooms along the wall in three groups. The measured plan in the FORT'S OWN FRAME: u along the terrace's northern edge toward the east, v from that edge
// inward (south), origin where the straight part of the edge begins; the frame stands 8.7 degrees off the terrace axes. M for the bastion (dug in the 1930s, drawn filled in the report's plan of the terrace, fig. 21), T for the rest
// (the same plan's broken lines and the satellite, where they stand as restored footings): ±0.5 m. PLAN.md, "Part 10".
import { Group } from 'three';
import { terraceGroup, yN } from './frame.js';
import { add, cut } from './mudworks.js';
export const NF = { x: 142.8, z: -47.2, a: Math.atan2(12.8, 83.5), y: yN, wall: 9.5, tower: 12.5, low: 4.2, door: 2.2 };
export const northGroup = (name) => { const site = terraceGroup(name), g = new Group(); g.position.set(NF.x, NF.y, NF.z); g.rotation.y = -NF.a; site.add(g); return { site, g }; };
export const toTer = (u, v) => [NF.x + u * Math.cos(NF.a) - v * Math.sin(NF.a), NF.z + u * Math.sin(NF.a) + v * Math.cos(NF.a)];
// the bastion's mass and what is open in it
export const BAST = { solid: [[84.6, 112.6, -13.6, 0.2], [76.0, 112.4, 0, 9.6], [90.8, 97.2, 8.2, 25.0], [97.2, 103.4, 8.2, 13.0]],
  open: [[90.0, 106.4, -7.4, -5.3], [92.6, 106.4, -3.9, -2.1], [93.4, 103.0, -0.9, 0.9], [104.2, 106.4, -7.4, 8.2], [89.0, 91.0, -7.4, -0.6], [76.0, 108.4, 6.3, 8.2]],
  doors: [[90.8, 92.8, -3.7, -2.4], [102.9, 104.4, -0.8, 0.8], [98.6, 99.8, 8.0, 13.2], [103.5, 104.6, 8.0, 9.8]], nooks: [[92, 93.2, -8.2, -7.3], [98.2, 99.6, -8.2, -7.3], [104.6, 105.8, -8.2, -7.3], [106.3, 107.1, -2.0, -0.8], [106.3, 107.1, 3.0, 4.2]] };
// the rooms south of the bastion's passage, and the two groups of stores further west with their own walls
export const STORES = { solid: [[76.4, 91.0, 8.2, 20.6], [-7.6, 10.4, 0.6, 20.0], [35.2, 48.8, 1.8, 20.0]],
  rooms: [[77.6, 79.6, 9.6, 19.0], [82.0, 84.8, 9.6, 19.0], [86.4, 89.0, 13.0, 19.3], [-5.2, -1.6, 0.0, 17.4], [0, 8.6, 4.8, 6.9], [0, 8.6, 9.0, 11.7], [0, 8.6, 13.7, 16.4], [8.6, 10.6, 0, 1.6], [37.0, 38.3, 0, 17.4], [38.3, 47.0, 4.6, 6.9], [38.3, 47.0, 8.6, 11.0], [38.3, 47.0, 13.2, 16.2]],
  doors: [[77.9, 79.1, 8.0, 9.7], [82.6, 83.9, 8.0, 9.7], [87.0, 88.2, 8.0, 13.2], [-1.8, 0.2, 5.2, 6.4], [-1.8, 0.2, 9.7, 11.0], [-1.8, 0.2, 14.4, 15.7], [-5.0, -3.4, 17.2, 20.2], [36.9, 38.4, 5.0, 6.2]],
  low: [[10.2, 35.4, 17.4, 20.0], [48.6, 76.6, 16.2, 18.6], [75.0, 76.6, 0.4, 18.6]] };   // the long wall that closes them toward the south
const A = (L) => L.map((r) => add(r)), C = (L) => L.map((r) => cut(r));
export const TODAY = { bastion: [A(BAST.solid), [...C(BAST.open), ...C(BAST.doors), ...C(BAST.nooks)]], stores: [[...A(STORES.solid), ...A(STORES.low)], [...C(STORES.rooms), ...C(STORES.doors)]] };
// the wall over the terrace's edge as built: a run along each stretch of the outline (terrace frame), its outer face on the terrace's
export const EDGE = [[[10.5, -105.4], [101.2, -89.6]], [[100.8, -83], [108, -81.7]], [[107, -74.6], [133, -70.6]], [[131.6, -63], [144.6, -60.8]]];
export const meta = {
  id: 'persepolis-site/north-fort-plan', name: { fa: 'پلان استحکامات شمالی', en: 'Plan of the north fortification' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 121, d: 39, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export async function build() { const { BoxGeometry, Mesh, MeshStandardMaterial } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c }), k = new MeshStandardMaterial({ color: 0x5a5144 }); for (const [L, q, h] of [[[...BAST.solid, ...STORES.solid, ...STORES.low], m, 0.1], [[...BAST.open, ...STORES.rooms], k, 0.12]]) for (const [a, b, c, d] of L) g.add(new Mesh(new BoxGeometry(b - a, h, d - c).translate((a + b) / 2, h / 2, (c + d) / 2), q)); return g; }
