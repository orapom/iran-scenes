// The Apadana's corner towers and southern storerooms: the measured plan, TERRACE FRAME (metres). M for the north-eastern and south-eastern towers and the eastern half of the storerooms (dug by the 1930s expedition: filled black on the
// report's plan of the terrace, fig. 21), T for the western half (hatched there: rebuilt from it by symmetry); the plan is laid on this model's hall (1.0 and 0.3 m east, 1.5 and 2.5 m north). The satellite shows which stand as footings
// today: the hall's own walls, both eastern towers and the eastern storerooms. A building is its outline less what is open in it.
import { add, cut } from './mudworks.js';
import { APA } from './apadana-plan.js';
export const AX = [APA.cx - APA.outer, APA.cx - APA.half, APA.cx + APA.half, APA.cx + APA.outer], AZ = [APA.cz - APA.outer, APA.cz - APA.half, APA.cz + APA.half, APA.cz + APA.outer];
export const TI = 29.9;   // the towers' inner faces, from the hall's middle: they stand past the hall's corner, over the ends of its walls
const NE = { solid: [[77.3, 102.6, 67.8, 93.0]], rooms: [[81.2, 84.7, 70.7, 79.4], [81.2, 84.7, 81.2, 89.5], [86.6, 88.4, 70.7, 84.0], [89.9, 91.8, 70.7, 84.0], [93.5, 95.7, 70.7, 84.0], [86.6, 95.7, 82.5, 84.0], [81.2, 100.7, 86.6, 89.5], [99.4, 100.7, 70.7, 86.7], [97.1, 98.3, 70.7, 74.5], [97.1, 100.7, 70.7, 72.0]], doors: [[77.1, 81.3, 81.8, 84.7], [77.1, 81.3, 73.7, 75.6], [84.6, 86.7, 77.4, 78.8], [84.6, 86.7, 82.5, 83.8]], nooks: [] };
const SE = { solid: [[77.4, 102.6, 152.7, 178.2]], rooms: [[81.5, 90.3, 156.6, 160.0], [92.0, 99.8, 156.6, 160.0], [81.3, 84.4, 161.8, 176.6], [86.7, 99.8, 161.8, 163.8], [86.7, 99.8, 165.6, 167.2], [86.7, 99.8, 169.2, 171.0], [86.7, 88.1, 161.8, 171.0], [84.3, 99.8, 175.2, 176.6], [94.0, 99.8, 172.7, 174.0], [98.6, 99.8, 172.7, 176.6]], doors: [[86.0, 88.9, 152.5, 156.7], [81.9, 83.5, 159.8, 162.0], [86.7, 88.0, 159.8, 162.0], [92.9, 94.0, 159.8, 162.0]], nooks: [[95.4, 96.9, 152.5, 154.6]] };
const flip = (L) => L.map(([a, b, c, d]) => [2 * APA.cx - b, 2 * APA.cx - a, c, d]), side = (P) => ({ solid: flip(P.solid), rooms: flip(P.rooms), doors: flip(P.doors), nooks: flip(P.nooks) });
// between the southern towers: two long corridors behind the hall's wall, stores off them, a way through to the south
const ST = { solid: [[17.2, 77.6, 158.4, 176.9]], rooms: [[17.3, 46.6, 159.2, 162.6], [48.2, 77.5, 159.2, 162.6],
  [33.8, 36.7, 164.4, 168.2], [38.0, 41.7, 164.4, 168.2], [33.8, 41.7, 169.5, 174.4], [43.6, 56.0, 164.4, 166.6], [43.6, 45.4, 166.5, 174.4], [46.6, 48.4, 166.5, 174.4], [49.7, 51.4, 166.5, 174.4], [53.5, 56.0, 166.5, 174.4], [59.2, 61.0, 162.5, 177.0], [63.9, 77.5, 164.4, 166.6], [63.9, 66.2, 166.5, 174.4], [68.6, 70.3, 166.5, 174.4], [71.7, 73.3, 166.5, 174.4], [75.2, 77.5, 166.5, 174.4]],
  west: [[17.3, 31.7, 164.4, 166.6], [17.3, 20.6, 166.5, 174.4], [22.3, 24.2, 166.5, 174.4], [25.7, 27.3, 166.5, 174.4], [29.2, 31.7, 166.5, 174.4]],
  doors: [[46.4, 48.4, 160.2, 161.6], [36.7, 38.1, 165.6, 166.9], [34.6, 36.0, 162.5, 164.5], [35.0, 36.4, 168.1, 169.6], [44.0, 45.4, 162.5, 164.5], [64.4, 66.0, 162.5, 164.5], [29.6, 31.0, 162.5, 164.5]] };
// the hall's walls with their doorways (apadana-plan.js: two in the north, two in the south, one east, one west)
const [x0, x1, x2, x3] = AX, [z0, z1, z2, z3] = AZ, c = APA.cx, m = APA.cz;
const HALL = { solid: [[x0, x3, z0, z1], [x0, x3, z2, z3], [x0, x1, z0, z3], [x2, x3, z0, z3]], doors: [[c - 10.95, c - 6.35, z0 - 0.2, z1 + 0.2], [c + 6.35, c + 10.95, z0 - 0.2, z1 + 0.2], [c - 9.95, c - 7.35, z2 - 0.2, z3 + 1], [c + 7.35, c + 9.95, z2 - 0.2, z3 + 1], [x0 - 0.2, x1 + 0.2, m - 2.65, m + 2.65], [x2 - 0.2, x3 + 0.2, m - 2.65, m + 2.65]] };
const S = (L) => L.map((r) => add(r)), K = (L) => L.map((r) => cut(r)), E = ([a, b, p, q]) => [Math.max(a, 32.3), b, p, q];
export const TODAY = {
  hall: [S(HALL.solid), K(HALL.doors)], ne: [S(NE.solid), K([...NE.rooms, ...NE.doors])],
  south: [S([...SE.solid, E(ST.solid[0])]), K([...SE.rooms, ...SE.doors, ...ST.rooms.map(E).filter((r) => r[1] > r[0]), ...ST.doors.filter((r) => r[0] > 32), ...HALL.doors])],
};
// the south-eastern tower's stair (mud-brick steps 1.40 m wide, risers 16 cm, treads 34.5 cm on average, the lowest six well preserved, going up eastward from the guards' passage; a landing about 6 m up, then back
// westward: the report p. 74); the south-western tower's by symmetry. The shafts are open up to TOP over the floor
export const SHAFT = { up: [84.3, 99.8, 175.2, 176.6], land: [98.6, 99.8, 172.7, 176.6], back: [94.0, 99.8, 172.7, 174.0], TOP: 10.6 };
const SHAFTS = [SHAFT.up, SHAFT.land, SHAFT.back], isShaft = (r) => SHAFTS.some((q) => q.every((v, i) => Math.abs(v - r[i]) < 1e-6));
// as built, in the hall's own frame (u, v): the towers and the stores from the floor F up to their tops, the rooms h high
export function whole(F, tower, roof, h = 3.9, door = 2.9) {
  const uv = ([a, b, p, q]) => [a - c, b - c, p - m, q - m], T = [NE, SE, side(NE), side(SE)], R = APA.edge - 0.3, up = (r, y) => add(uv(r), F - 0.05, y), rooms = [...T.flatMap((t) => t.rooms.filter((r) => !isShaft(r) && !isShaft(flip([r])[0]))), ...ST.rooms, ...ST.west].map(uv), shafts = [...SHAFTS, ...flip(SHAFTS)].map(uv);
  const adds = [...[1, -1].flatMap((s) => [1, -1].map((t) => add([Math.min(s * TI, s * R), Math.max(s * TI, s * R), Math.min(t * TI, t * R), Math.max(t * TI, t * R)], F - 0.05, tower))), add([-TI, TI, APA.outer, R], F - 0.05, roof)]; void up;
  return { adds, cuts: [...rooms.map((r) => cut(r, F - 1, F + h)), ...shafts.map((r) => cut(r, F - 1, F + SHAFT.TOP)), ...[...T.flatMap((t) => t.doors), ...ST.doors].map((r) => cut(uv(r), F - 1, F + door)), cut(uv([59.2, 61.0, 176.8, 179]), F - 1, F + door)], rooms, shafts };
}
export const PLAN = { NE, SE, NW: side(NE), SW: side(SE), ST };
export const ROOMS = [...NE.rooms, ...SE.rooms, ...ST.rooms.map(E).filter((r) => r[1] > r[0])];
export const meta = {
  id: 'persepolis-site/apadana-stores-plan', name: { fa: 'پلان برج‌ها و انبارهای آپادانا', en: 'Plan of the Apadana\'s towers and storerooms' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 111, d: 111, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export async function build() { const { BoxGeometry, Mesh, MeshStandardMaterial, Group } = await import('three'), g = new Group(), a = new MeshStandardMaterial({ color: 0x9a8f7c }), k = new MeshStandardMaterial({ color: 0x5a5144 }); for (const [L, q, h] of [[[...HALL.solid, ...NE.solid, ...SE.solid, ...ST.solid], a, 0.1], [ROOMS, k, 0.12]]) for (const [p, b, d, e] of L) g.add(new Mesh(new BoxGeometry(b - p, h, e - d).translate((p + b) / 2, h / 2, (d + e) / 2), q)); return g; }
