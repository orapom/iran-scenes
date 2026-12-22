// The town round the square: street widths, storeys and the plain blocks between the mapped buildings. Metres, +x north, +z east.
// Outlines and street lines are OpenStreetMap's (sitemap-around.js). It gives no storeys here: heights are JUDGED from photo 020
// (low shops on the north side, three and four storeys behind them) and kept low, as no photo shows a tall block behind the citadel.
import { around, streets } from './sitemap-around.js';

export const SQUARE = { x: 100, z: 116 };   // the paved square and the two streets beside it are built in sculta/square.mjs
export const inSquare = (x, z, m = 0) => Math.abs(x) < SQUARE.x + m && Math.abs(z) < SQUARE.z + m;
export const STOREY = 3.5;
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const area = (p) => Math.abs(p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z; }, 0)) / 2;

// ---- streets: points every 4 m or less, half width judged from the gaps between the mapped buildings
const NEAR = ['osm-1328192852', 'osm-548009922'], EAST = ['osm-894875756', 'osm-749737701'];
// The two streets of the square's own model (sculta/square.mjs) lie a few metres off the mapped lines: the lines follow the model here,
// so that the kerbs of the roundabout and of the crossing open where the built streets arrive.
const BUILT = { 'osm-548009922': { line: [[-82, -78.5], [52.9, -78.5]], half: 6.2 }, 'osm-1328192852': { line: [[64.6, -84.7], [64.6, 113.9]], half: 6.3 },
  'osm-894875756': { line: streets.find((s) => s.id === 'osm-894875756').line.slice(0, 10) } };
// the bend between them: asphalt from the west street's kerb out to the two mapped carriageways, and its two kerb lines
export const BEND = { outer: [[8, -84.72], [22, -86.2], [36, -89.8], [48.2, -95.4]], inner: [[70.92, -72.2], [71.3, -75.5], [72.4, -80], [74.7, -84.8]] };
BEND.fill = [...BEND.outer, [60, -98], [76, -99], [80, -92], ...[...BEND.inner].reverse(), [70.7, -72.2], [70.7, -84.5], [8, -84.5]];
// Between the roundabout and z 388 the boulevard runs in a tunnel (OpenStreetMap: tunnel=yes, layer -1): on the ground there is the square's paving.
const TUNNEL = ['osm-28367058', 'osm-28367075'];
export const LINES = streets.filter((s) => !TUNNEL.includes(s.id)).map((s, k) => {
  const line = BUILT[s.id]?.line ?? s.line, half = BUILT[s.id]?.half ?? (/زند/.test(s.name.fa) ? 3.5 : /میدان/.test(s.name.fa) ? 5.5 : 5), pts = [];
  line.forEach(([x, z], i) => { const n = line[i + 1]; if (!n) return pts.push([x, z]); const c = Math.max(1, Math.ceil(Math.hypot(n[0] - x, n[1] - z) / 4)); for (let j = 0; j < c; j++) pts.push([x + (n[0] - x) * j / c, z + (n[1] - z) * j / c]); });
  // where the square's own model already has the street, the mapped line is not drawn again
  return { k, half, pts, draw: ([x, z]) => NEAR.includes(s.id) ? false : EAST.includes(s.id) ? x > (s.id === EAST[0] ? 49 : 71) : true };
});
export const roadGap = (x, z, skip = -1) => { let d = 1e9; for (const l of LINES) if (l.k !== skip) for (const [a, b] of l.pts) { const e = Math.hypot(a - x, b - z) - l.half; if (e < d) d = e; } return d; };

// The round island of the square before the municipality, and the paved walk over the tunnel
export const ISLAND = { x: -108.6, z: -66.9, r: 20.4 }, WALK = { x: [-119.5, -100], z: [-39, 215] };
// The north street as the drone photo shows it (refs/drone-soraya.jpg, 10.4 px to the metre after enlarging; towers as marks): cars at its two kerbs
// and three on the road, trees on its far pavement. The trees on the wall's side stand in square-planting.js.
const FAR = [60.7, 44.8, 40.9, 33.7, 27.5, 22.1, 16.8, 11.5, 6.5, 2.7, -1.8, -7.7, -11.4, -16.4, -21.7, -25.6, -35.7, -40.3, -47.7, -53.2, -58.8, -65, -69.7, -74.9].map((z) => [69.72, z]);
export const STREET_CARS = [...FAR, [59.42, 21.6], [59.42, 16.8], [59.42, -38.5], [60.9, 15.2], [64.4, -1], [67.2, 9.6]];
export const STREET_TREES = [[72.7, 64.5, 3.3], [72.6, 52, 2], [72.6, 47.2, 1.9], [72.8, 37.5, 3.1], [72.8, 10.6, 3], [72.6, -5.8, 1.7], [72.6, -11.6, 1.9], [72.7, -27, 2.4], [72.6, -62.6, 2], [72.6, -78, 1.9]];

export const PARKS = around.filter((a) => a.kind === 'garden' || a.kind === 'area').map((a) => a.poly);
const LEVELS = { 'osm-80560975': 4, 'osm-449163609': 3, 'osm-464899235': 3, 'osm-1212223757': 1, 'osm-1270618302': 1 };
export const MAPPED = around.filter((a) => a.kind === 'building').map((a, i) => {
  const cx = a.poly.reduce((s, p) => s + p[0], 0) / a.poly.length, A = area(a.poly);
  return { id: a.id, poly: a.poly, levels: LEVELS[a.id] ?? (cx < 101 && cx > 78 ? 1 + (hash(i, 3) > .55) : A > 500 ? 3 : 2 + (hash(i, 5) > .6)), tone: i, near: true };
});

// ---- between and beyond them: plain blocks on a jittered grid, out to where the haze takes over
export function fillers() {
  const out = [], boxes = MAPPED.map(({ poly }) => ({ poly, x0: Math.min(...poly.map((p) => p[0])), x1: Math.max(...poly.map((p) => p[0])), z0: Math.min(...poly.map((p) => p[1])), z1: Math.max(...poly.map((p) => p[1])) }));
  const R = 500, S = 23;
  for (let i = -R; i <= R; i += S) for (let j = -R; j <= R; j += S) {
    const h = (n) => hash(i + n * 7.3, j - n * 3.1), x = i + (h(1) - .5) * 5, z = j + (h(2) - .5) * 5, w = 7 + h(3) * 3.6, d = 7 + h(4) * 3.6, far = Math.hypot(x, z);
    if (far > R || h(5) < .07 || inSquare(x, z, 14)) continue;
    if (PARKS.some((p) => inside(p, x, z)) || roadGap(x, z) < 14) continue;
    if (boxes.some((b) => x > b.x0 - 10 && x < b.x1 + 10 && z > b.z0 - 10 && z < b.z1 + 10 && [[0, 0], [-w, -d], [w, -d], [w, d], [-w, d], [w, 0], [-w, 0], [0, d], [0, -d]].some(([a, c]) => inside(b.poly, x + a, z + c)))) continue;
    const t = -.09, c = Math.cos(t), s = Math.sin(t);
    out.push({ poly: [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]), levels: 1 + Math.floor(h(6) * 2.6) + (far > 260 && h(7) > .85 ? 1 : 0), tone: Math.floor(h(8) * 97), near: far < 210 });
  }
  return out;
}
