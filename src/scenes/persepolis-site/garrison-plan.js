// The buildings on the terrace's eastern side, north and east of the Hall of a Hundred Columns: the rooms east of the Unfinished Gate, the Hall of Thirty-two Columns with its portico, the garrison's long row of
// rooms. The measured plan in the TERRACE FRAME (x east, z south, metres), y the site's y. Read from the excavation report's plan of the whole terrace (fig. 21, where they are drawn in broken lines: walls
// traced on the ground, not dug by that expedition) and checked on the satellite, where they stand as restored footings: ±0.3 m on the plan, ±1 m between the two. PLAN.md, "Part 10".
// A building is its outline less what is open in it: rooms, doors, niches (mudworks.js).
import { add, cut, niches } from './mudworks.js';
export const yG = 0.05;              // the floors: the court's level (no level is given for them: A)
export const GH = { rooms: 5.0, hall: 6.6, porch: 5.4, north: 5.4, small: 3.8, beam: 5.0, porchBeam: 4.2, door: 2.4, shell: -0.4 };   // heights as built (the report: the quarters may have been about 5 m high); the hall's A

// ---------------------------------------------------------------- the rooms east of the Unfinished Gate
export const NR = {
  solid: [[219.6, 232.8, 5.2, 55.3], [232.7, 235.4, 47, 55.2], [236.7, 247.5, 47, 49.1], [240.7, 247.5, 49, 51], [235.3, 252, 53, 55.2]],
  rooms: [[221.5, 224.2, 8.1, 26.0], [221.5, 224.2, 27.6, 47.2], [224.1, 232.9, 8.1, 10.1], [225.4, 230.8, 11.9, 26.3], [225.4, 231.0, 27.4, 29.9], [225.4, 231.0, 31.3, 47.0], [221.7, 224.2, 49.1, 53.0], [225.5, 234.0, 49.1, 53.0], [234.9, 248.2, 51.0, 53.0], [235.0, 240.7, 49.1, 53.0]],
  doors: [[219.4, 221.6, 18.0, 19.1], [230.7, 232.9, 18.0, 20.0], [230.9, 232.9, 27.8, 29.5], [224.1, 225.5, 31.7, 32.9], [230.9, 232.9, 38.8, 40.7], [222.4, 223.7, 47.1, 49.2], [224.1, 225.6, 50.9, 52.1], [233.8, 235.1, 50.0, 51.9], [226.4, 227.4, 52.9, 55.4]],
  piers: [[225.3, 226.2, 13.8, 14.7], [230.0, 230.9, 13.8, 14.7], [225.3, 226.2, 23.1, 24.1], [230.0, 230.9, 23.1, 24.1], [225.3, 226.3, 33.2, 34.2], [230.1, 231.1, 33.2, 34.2], [225.3, 226.3, 44.0, 45.0], [230.1, 231.1, 44.0, 45.0]],
  // the thin walls behind them, under earth and grass today
  thin: [[234.6, 235.3, 17.0, 28.3], [234.6, 235.3, 29.2, 34.5], [235.3, 239.1, 17.4, 18.1], [239.0, 239.8, 14.8, 16.2], [239.0, 239.8, 18.0, 22.0], [239.0, 239.8, 23.2, 26.0], [239.0, 239.8, 27.2, 32.5], [239.7, 246, 18.1, 20.1], [246, 252.2, 19.5, 20.1], [253.6, 254.2, 14, 20.1], [252.2, 254.2, 19.5, 20.1], [239.7, 248.4, 27.4, 28.0], [247.7, 248.4, 20.1, 21.0], [247.7, 248.4, 22.0, 27.6], [249.4, 251.3, 21.8, 22.4], [250.7, 251.3, 22.4, 25.0], [248.4, 251.3, 24.8, 25.4], [235.3, 239.1, 30.0, 30.7]],
};
// ---------------------------------------------------------------- the Hall of Thirty-two Columns: 4 x 8, its western wall is the court's own (hundred-plan.js), the portico 2 x 8
export const H32 = {
  in: [231.0, 251.7, 55.1, 89.7], porch: [219.9, 228.9, 55.4, 89.9],
  cols: [234.9, 239.2, 243.4, 247.6].flatMap((x) => [59.0, 62.8, 66.6, 70.4, 74.2, 78.0, 81.8, 85.6].map((z) => [x, z])), pcols: [220.9, 224.6].flatMap((x) => [59.0, 62.9, 66.7, 70.5, 74.3, 78.0, 81.9, 85.7].map((z) => [x, z])),
  solid: [[251.7, 258.6, 53.0, 92.3], [231.0, 258.6, 89.7, 92.3], [247.4, 258.6, 53.0, 55.1]],
  rooms: [[253.6, 255.8, 55.1, 71.4], [253.7, 255.9, 73.1, 89.5]], doors: [[251.6, 253.8, 63.7, 65.5], [251.6, 253.8, 79.1, 80.9]],
};
// ---------------------------------------------------------------- the garrison: seven rooms in a row between two corridors, piers across four of them; the lane north of it is open to the east
export const GQ = {
  solid: [[230.2, 258.6, 96.7, 105.3], [227.3, 230.3, 96.1, 99.8], [227.4, 229.6, 101.4, 105.0], [232.9, 258.6, 105.2, 199.6], [229.6, 233.0, 196.4, 199.6], [229.6, 232.4, 192.3, 194.0]],
  rooms: [[229.6, 235.0, 99.4, 102.9], [236.6, 250.9, 99.2, 102.6], [253.8, 255.8, 99.4, 116.8], [253.8, 255.9, 117.9, 130.2], [253.8, 255.9, 131.2, 143.0], [253.9, 256.0, 143.9, 155.3], [254.0, 256.0, 156.3, 167.6], [254.1, 256.1, 168.6, 180.0], [254.2, 256.3, 181.0, 192.4],
    [235.1, 252.0, 105.2, 111.0], [235.2, 252.0, 113.2, 135.1], [235.4, 252.0, 136.1, 142.9], [235.4, 252.0, 144.0, 150.7], [235.3, 252.0, 151.7, 167.6], [235.3, 252.1, 168.6, 175.4], [235.3, 252.2, 176.4, 192.3], [229.8, 237.4, 194.0, 196.4], [238.8, 240.8, 193.9, 196.4], [243.9, 256.3, 193.9, 196.4]],
  doors: [[234.9, 236.7, 100.1, 101.5], [239.8, 241.2, 102.5, 105.4], [250.8, 253.9, 100.2, 101.5], [251.9, 253.9, 106.5, 107.7], [232.8, 235.3, 114.2, 115.9], [251.9, 253.9, 123.2, 124.7], [242.9, 244.5, 135.0, 136.2], [242.9, 244.5, 142.8, 144.1], [251.9, 254.0, 140.8, 142.3], [251.9, 254.0, 144.4, 146.0], [242.9, 244.5, 150.6, 151.8], [232.8, 235.4, 152.6, 154.2], [251.9, 254.1, 165.8, 167.1],
    [242.9, 244.4, 167.5, 168.7], [252.0, 254.2, 169.0, 170.6], [242.9, 244.4, 175.3, 176.5], [232.8, 235.4, 177.4, 179.0], [252.1, 254.3, 190.4, 191.9], [239.3, 240.5, 192.2, 194.0], [244.2, 245.5, 192.2, 194.0], [234.3, 235.9, 196.3, 199.8], [230.4, 232.4, 192.2, 194.1]],
  thin: [[238.3, 239.0, 113.1, 116.7], [238.2, 238.9, 151.6, 155.3], [238.2, 238.9, 176.3, 180.0]],
  piers: [[117.3, 113.2, 135.1], [130.6, 113.2, 135.1], [139.3, 136.1, 142.9], [147.3, 144, 150.7], [155.9, 151.7, 167.6], [180.6, 176.4, 192.3]],   // z of each row of four square piers, the room it stands in; x below
  px: [238.7, 242.1, 245.4, 248.6], ps: 0.72,
  yard: [229.6, 232.9, 105.3, 192.3],   // the lane along the Hundred Columns' eastern wall
};
const S = (L) => L.map((r) => add(r)), C = (L) => L.map((r) => cut(r)), piers = GQ.piers.flatMap(([z]) => [...GQ.px.map((x) => [x - GQ.ps, x + GQ.ps, z - GQ.ps, z + GQ.ps]), [235.0, 235.9, z - GQ.ps, z + GQ.ps], [251.5, 252.2, z - GQ.ps, z + GQ.ps]]);
export { piers as PIERS };
// today: [walls, openings] for cells(); what is added back after the rooms are cut (piers, thin walls) comes as a second list
export const TODAY = {
  north: { adds: S(NR.solid), cuts: [...C(NR.rooms), ...C(NR.doors), ...niches('v', 6, 54.5, 219.6, 1, { d: 0.45 }), ...niches('u', 220.5, 232, 5.2, 1, { d: 0.4 })], back: S(NR.piers) },
  hall: { adds: S(H32.solid), cuts: [...C(H32.rooms), ...C(H32.doors), ...niches('v', 60, 92, 258.6, -1, { d: 0.45 })], back: [] },
  garrison: { adds: S(GQ.solid), cuts: [...C(GQ.rooms), ...C(GQ.doors), ...niches('v', 97, 199, 258.6, -1, { d: 0.45 })], back: [...S(GQ.thin), ...S(piers)] },
};
export const meta = {
  id: 'persepolis-site/garrison-plan', name: { fa: 'پلان پادگان و تالار سی‌ودو ستون', en: 'Plan of the garrison and the Hall of Thirty-two Columns' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 195, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export async function build() { const { BoxGeometry, Mesh, MeshStandardMaterial, Group } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c }), k = new MeshStandardMaterial({ color: 0x5a5144 }); for (const [L, q, h] of [[[...NR.solid, ...H32.solid, ...GQ.solid], m, 0.1], [[...NR.rooms, ...H32.rooms, ...GQ.rooms, H32.in], k, 0.12]]) for (const [a, b, c, d] of L) g.add(new Mesh(new BoxGeometry(b - a, h, d - c).translate((a + b) / 2, h / 2, (c + d) / 2), q)); return g; }
