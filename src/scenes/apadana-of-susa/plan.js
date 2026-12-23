// The plan of Darius's palace at Susa, in the palace's own frame, used by both eras and by the site map.
//   FRAME: metres; origin at the centre of the Apadana's hall (32.192747 N, 48.249337 E); +x palace east, -z palace
//   north (19.2° east of true north), +y up; y = 0 is the palace floor (about 86 m above the sea).
// Walls were traced from the excavated plan and a satellite view laid over each other (they agree to about 1 m): NOTES.md.
export const NORTH = 19.2, ORIGIN = { lat: 32.192747, lon: 48.249337, alt: 86 };
export const COLS = [-21.22, -12.73, -4.24, 4.24, 12.73, 21.22];           // the hall's column axes, both ways
export const PORTICO = { n: [-43.8, -51.9], w: [-43.4, -52.0], e: [43.4, 52.0] };

const W = [];   // { x0, z0, x1, z1, g: group, door: lintel over a doorway }
const H = (g, z0, z1, list, o) => run(g, list, (a, b) => [a, z0, b, z1], o), V = (g, x0, x1, list, o) => run(g, list, (a, b) => [x0, a, x1, b], o);
function run(g, list, f, o = {}) {
  list.forEach(([a, b], k) => {
    const r = f(a, b); W.push({ x0: r[0], z0: r[1], x1: r[2], z1: r[3], g });
    const n = list[k + 1]; if (n && n[0] - b < 4.6 && !o.open) { const q = f(b, n[0]); W.push({ x0: q[0], z0: q[1], x1: q[2], z1: q[3], g, door: true }); }
  });
}
// ---- the Apadana: the square hall, its walls, the corner towers, the rooms on the south
H('hall', -35, -29, [[-35, -9.4], [-6.8, 6.8], [9.4, 35]]); H('hall', 29, 35.5, [[-35, -10.2], [-7.2, 7.2], [10.2, 35]]);
V('hall', -35, -29, [[-29, -1.6], [1.6, 29]]); V('hall', 29, 35, [[-29, -1.6], [1.6, 29]]);
for (const s of [-1, 1]) {
  const X = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
  // the towers at the northern corners, each round a stair, and at the southern ones
  for (const [z0, z1] of [[-55.5, -35], [32.5, 53]]) {
    H('tower', z0, z0 + 3.4, [X(35.5, 56.6)]); H('tower', z1 - 3.4, z1, [X(35.5, 56.6)]);
    V('tower', ...X(53.2, 56.6), [[z0 + 3.4, z1 - 3.4]]); V('tower', ...X(35.5, 38.9), z0 < 0 ? [[z0 + 3.4, -47], [-44.4, z1 - 3.4]] : [[z0 + 3.4, 41], [43.6, z1 - 3.4]]); H('tower', (z0 + z1) / 2 - 1, (z0 + z1) / 2 + 1, [X(42.6, 49.5)]);
  }
}
// the corners where the towers meet the hall
for (const s of [-1, 1]) for (const [a, b] of [[-35.4, -34], [32.4, 35.5]]) W.push({ x0: s < 0 ? -35.6 : 34.9, x1: s < 0 ? -34.9 : 35.6, z0: a, z1: b, g: 'hall' });
H('south', 50, 53, [[-35.5, -21], [-18.4, -9], [4.8, 18.4], [21, 35.5]], { open: true }); H('south', 50, 53, [[-9, -8.5]]);
V('south', -10.9, -8.5, [[35.5, 41], [43.4, 50]]); V('south', 4.5, 6.9, [[35.5, 41], [43.4, 50]]); V('south', -23.6, -21.2, [[35.5, 41], [43.4, 50]]); V('south', 18.6, 21, [[35.5, 41], [43.4, 50]]);
// ---- the two ways from the Apadana to the residence
V('link', -11, -8.5, [[53, 66], [69, 86.5]]); V('link', 4.5, 7, [[53, 63], [66, 86.5]]);
V('link', -58.5, -56, [[53, 84]]); V('link', -51.5, -49, [[53, 66], [69, 84]]);
// ---- the residence: north front and corridor
H('res', 86.5, 89.5, [[-105.5, -82.5], [-80.5, -71.5], [-69.5, -62.5], [-61, -35.5], [-33.5, -24.5], [-22, -11], [-9.5, 17]]);
H('res', 81.3, 83.3, [[-105.5, -56.2], [-51.6, -33]], { open: true }); V('res', -105.5, -103, [[83.3, 86.5]]);
// west range and the first (western) court
V('res', -105.5, -103, [[89.5, 124.5]]); V('res', -89.5, -86.5, [[89.5, 104], [106.5, 117], [119.5, 124.5]]); V('res', -97.5, -95, [[89.5, 94], [96, 106], [109, 113], [115, 124.5]]);
H('res', 98.5, 100, [[-103, -97.5], [-95, -89.5]], { open: true }); H('res', 106.5, 109, [[-103, -97.5], [-95, -89.5]], { open: true }); H('res', 117, 119, [[-103, -97.5], [-95, -89.5]], { open: true });
V('res', -57, -53.5, [[89.5, 104.5], [107.5, 117], [120.5, 124.5]]); V('res', -48.5, -45.5, [[89.5, 107], [109, 117], [120.5, 124.5]]); V('res', -41, -38, [[89.5, 107.5], [109, 117], [120.5, 124.5]]);
H('res', 93, 94.5, [[-45.5, -44], [-42.4, -41]]); H('res', 99, 100.5, [[-45.5, -44], [-42.4, -41]]); H('res', 103.5, 105, [[-53.5, -51.6], [-50, -48.5]]); H('res', 111.5, 113.5, [[-45.5, -41]]);
// between the second court and the eastern one
V('res', -6, -3, [[89.5, 99.5], [103.5, 113.5], [117, 124.5]]); V('res', 4.5, 7, [[89.5, 92], [94, 101], [104, 118], [120, 124.5]]); H('res', 97, 98.5, [[-3, 4.5], [7, 14]], { open: true }); H('res', 118, 120, [[-3, 4.5], [7, 14]], { open: true });
V('res', 14, 17, [[66.5, 106], [110.5, 140.2]]);
// the southern front of the courts: the doors into the king's rooms
H('res', 124.5, 127.5, [[-140, -122.5], [-120.5, -112], [-110, -76], [-67.5, -33], [-31, -23.5], [-20.5, -12], [-10.5, 14]]);
W.push({ x0: -76, z0: 124.5, x1: -67.5, z1: 127.5, g: 'king', door: true, wide: true });
// ---- the king's suite: two long halls one behind the other, and the rooms at the back
V('king', -100, -97.5, [[127.5, 163.8]]); V('king', -90, -88, [[127.5, 132], [134, 138]]); V('king', -54.5, -52, [[127.5, 131], [134, 146], [148.5, 163.8]]);
H('king', 138, 141.5, [[-97.5, -74.5], [-68.5, -52]]); W.push({ x0: -74.5, z0: 138, x1: -68.5, z1: 141.5, g: 'king', door: true, wide: true });
H('king', 150.2, 153, [[-97.5, -87.5], [-85.5, -73.5], [-69, -61.5], [-60, -57.5], [-56, -54.5]]);
V('king', -78, -76.5, [[153, 156], [158, 160.5]]); V('king', -65.5, -64, [[153, 156], [158, 160.5]]); V('king', -59.5, -58, [[153, 160.5]]); V('king', -90, -88, [[141.5, 145], [147, 150.2]]); H('king', 160.5, 163.8, [[-97.5, -52]]);
// ---- the eastern part of that range: rooms, corridors, stores
V('east', -48, -46, [[127.5, 143], [146, 164]]); H('east', 130.3, 131.5, [[-46, -41], [-39.4, -24], [-22.4, -6], [-4.4, 14]]);
for (const x of [-35, -30.5]) V('east', x - 0.8, x + 0.8, [[131.5, 136], [137.8, 142.5]]); V('east', -13, -10, [[131.5, 142.5]]); V('east', 8, 9.6, [[131.5, 136], [137.8, 142.5]]);
H('east', 142.5, 143.7, [[-46, -40], [-38.4, -33], [-31.4, -20], [-18.4, -2], [-0.4, 14]]); H('east', 146.3, 148.5, [[-46, -43], [-41.4, -38], [-36.4, -33], [-31.4, -28.4], [-26.8, -22.6], [-21, -16.8], [-15.2, -12.6], [-11, -7.6], [-6, 2], [3.6, 14]]);
for (const x of [-39.5, -35, -30, -25.5, -18, -14, -9.5, -4]) V('east', x - 0.7, x + 0.7, [[148.5, 162.6]]);
H('east', 162.6, 163.8, [[-46, 14]]); H('res', 166.2, 168.7, [[-100, -50.5], [-49, -20.5], [-19, 19]]); V('res', -100, -97.5, [[163.8, 166.2]]); V('east', 14, 17, [[140.2, 143.7], [146.3, 166.2]]);
// ---- the western stores
V('store', -142.5, -140, [[124.5, 166]]); H('store', 143, 144.5, [[-140, -98]]); H('store', 147.5, 149, [[-140, -98]].flatMap(() => Array.from({ length: 8 }, (_, k) => [-140 + k * 5.25 + (k ? 1 : 0), -140 + (k + 1) * 5.25 - 0.6]))); H('store', 163.5, 166, [[-140, -97.5]]);
for (let k = 1; k < 8; k++) { const x = -140 + k * 5.25; V('store', x - 0.65, x + 0.65, [[127.5, 130], [131.6, 143]]); V('store', x - 0.65, x + 0.65, [[149, 163.5]]); }
// ---- the eastern court (of the lions), the range beyond it, the outer wall and its gate
H('ec', 66.5, 71, [[17, 31], [32.8, 44], [46.4, 59.5], [61.3, 77]]); V('ec', 74, 77.5, [[71, 74], [76, 90.5], [95.5, 109], [111, 128], [130, 140.2]]);
V('ec', 84.8, 88, [[50, 54], [56, 72], [74.5, 90.5], [95.5, 111], [113.5, 128], [130.5, 139]]); for (const z of [71, 79.5, 107, 118, 128]) H('ec', z - 0.9, z + 0.9, [[77.5, 84.8], [88, 97]], { open: true });
V('ec', 97, 101, [[47, 90.5], [95.5, 139]]); H('ec', 89, 90.5, [[77.5, 80], [82, 84.8], [88, 91.5], [93.5, 97]], { open: true }); H('ec', 95.5, 97, [[77.5, 84.8], [88, 97]], { open: true }); H('ec', 47, 50, [[84.8, 97]]); V('ec', 77.5, 79, [[62, 66.5]]);
for (const [x0, x1] of [[74, 77.5], [84.8, 88], [97, 101]]) W.push({ x0, z0: 90.5, x1, z1: 95.5, g: 'ec', door: true, wide: true });   // the broad passage out to the terrace
// the southern range: four long walls and one way through them all, x 45.5 to 49.3 (satellite view)
H('ec', 135.7, 140.2, [[17, 45.5], [49.3, 74]]); H('ec', 137, 139, [[77.5, 101]]);
H('sh', 147, 151, [[17, 45.5], [49.3, 77]]); H('sh', 159.3, 163.6, [[17, 45.5], [49.3, 77]]); H('sh', 166.8, 169.4, [[19, 45.5], [49.3, 77]]); V('sh', 74, 77, [[140.2, 142], [144.4, 147], [151, 166.8]]);
// ---- the Gate of Darius, on the terrace's eastern edge
{ const X = 172, Z = 140;
  V('gate', X - 14, X - 10.6, [[Z - 20, Z - 2.6], [Z + 2.6, Z + 20]]); V('gate', X + 10.6, X + 14, [[Z - 20, Z - 2.6], [Z + 2.6, Z + 20]]); W.push({ x0: X - 14, z0: Z - 2.6, x1: X - 10.6, z1: Z + 2.6, g: 'gate', door: true, wide: true }, { x0: X + 10.6, z0: Z - 2.6, x1: X + 14, z1: Z + 2.6, g: 'gate', door: true, wide: true });
  H('gate', Z - 13.6, Z - 10.6, [[X - 10.6, X - 1.2], [X + 1.2, X + 10.6]]); H('gate', Z + 10.6, Z + 13.6, [[X - 10.6, X - 1.2], [X + 1.2, X + 10.6]]); H('gate', Z - 20, Z - 17, [[X - 10.6, X + 10.6]]); H('gate', Z + 17, Z + 20, [[X - 10.6, X + 10.6]]); }
// ---- the outer gate (Propylaeum) on the Royal City's edge, beyond the causeway
{ const X = 271.5, Z = 172.5;
  H('prop', Z - 9, Z - 6.2, [[X - 12, X - 1.6], [X + 1.6, X + 12]]); H('prop', Z + 6.2, Z + 9, [[X - 12, X - 1.6], [X + 1.6, X + 12]]); V('prop', X - 12, X - 9.4, [[Z - 13.5, Z + 13.5]]); V('prop', X + 9.4, X + 12, [[Z - 13.5, Z + 13.5]]); H('prop', Z - 1.2, Z + 1.2, [[X - 9.4, X - 1.6], [X + 1.6, X + 9.4]]); }
export const WALLS = W.slice();   // what the excavation and the satellite view show: both eras
// ---- the north-western corner, complete era only: the general plan (c108) draws a fourth, small court there; the satellite view shows the lines of
// a wall at z 103 and another at x -137, and the long southern wall has a doorway in the middle of that court. The rooms round it are inferred.
V('res', -142.5, -140, [[81.3, 124.5]]); H('res', 81.3, 83.3, [[-140, -105.5]]); H('res', 86.5, 89.5, [[-137.5, -123], [-121, -108.5], [-106.9, -105.5]]);
V('res', -137.5, -135, [[89.5, 92], [93.6, 113], [115, 124.5]]); H('res', 101.5, 104, [[-135, -126], [-123.5, -109.5], [-107.9, -105.5]]); V('res', -114.5, -112, [[104, 112], [114, 124.5]]);
for (const x of [-129, -117]) V('res', x, x + 2, [[89.5, 94], [95.8, 101.5]]); H('res', 115, 116.5, [[-112, -109.5], [-107.9, -105.5]]);
// ---- the long wall that runs north and south from the Gate of Darius (c108: about 190 m; here as far as the platform goes; its height is inferred)
for (const [a, b] of [[61.2, 120], [160, 203.8]]) W.push({ x0: 170.8, z0: a, x1: 173.2, z1: b, g: 'gate', h: 7 });
/** the walls of the complete palace: the corridor runs on where its western end is closed today */
export const FULL = W.filter((w) => !(w.x0 === -105.5 && w.z0 === 83.3 && w.x1 === -103));

// roofs of the complete palace: [x0, z0, x1, z1, height of the roof's underside]; the courts stay open
export const ROOFS = [
  ['hall', -35, -35, 35, 35.5, 21.2], ['tower', -56.6, -55.5, -35.5, -35, 23], ['tower', 35.5, -55.5, 56.6, -35, 23], ['tower', -56.6, 32.5, -35.5, 53, 23], ['tower', 35.5, 32.5, 56.6, 53, 23],
  ['portN', -35.5, -55.5, 35.5, -35, 21.2], ['portW', -56.6, -35, -35, 32.5, 21.2], ['portE', 35, -35, 56.6, 32.5, 21.2], ['south', -35.5, 35.5, 35.5, 53, 12],
  ['link', -11, 53, 7, 86.5, 7.5], ['link', -58.5, 53, -49, 81.3, 7.5],
  ['res', -105.5, 81.3, 17, 89.5, 9], ['res', -105.5, 89.5, -86.5, 124.5, 9], ['res', -142.5, 81.3, -105.5, 104, 9], ['res', -142.5, 104, -135, 124.5, 9], ['res', -114.5, 104, -105.5, 124.5, 9], ['res', -57, 89.5, -38, 124.5, 9], ['res', -6, 89.5, 17, 124.5, 9], ['res', 14, 66.5, 17, 81.3, 9],
  ['store', -142.5, 124.5, -100, 166, 6.5], ['king', -100, 124.5, -52, 163.8, 12], ['res', -52, 124.5, 17, 163.8, 9], ['res', -100, 163.8, 19, 168.7, 6.5],
  ['ec', 17, 66.5, 77.5, 71, 9], ['ec', 74, 71, 101, 139, 9], ['ec', 84.8, 47, 101, 71, 9], ['ec', 17, 135.7, 74, 140.2, 9], ['sh', 17, 140.2, 77, 169.4, 9],
  ['gate', 158, 120, 186, 160, 13], ['prop', 259.5, 159, 283.5, 186, 9],
];
export const roofAt = (x, z) => { let h = 0; for (const r of ROOFS) if (x >= r[1] && x <= r[3] && z >= r[2] && z <= r[4]) h = Math.max(h, r[5]); return h; };
export const COURTS = { west: [-86.5, 89.5, -57, 124.5], middle: [-38, 89.5, -6, 124.5], east: [17, 71, 74, 135.7] };
export const SMALL = [-135, 104, -114.5, 124.5];   // the fourth court (complete era)
export const GATE = { x: 172, z: 140 }, PROP = { x: 271.5, z: 172.5 };
// the terrace of the complete era (its outline is inferred from the mound's edge: README.md)
export const TERRACE = [[-150, -150], [140, -150], [140, 60], [192, 60], [192, 205], [-150, 205]];
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const edgeDist = (P, x, z) => { let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], ux = P[i][0] - ax, uz = P[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; };
