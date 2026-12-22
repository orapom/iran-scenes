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
export const LINES = streets.map((s, k) => {
  const half = /زند/.test(s.name.fa) ? 3.5 : /میدان/.test(s.name.fa) ? 5.5 : 5, pts = [];
  s.line.forEach(([x, z], i) => { const n = s.line[i + 1]; if (!n) return pts.push([x, z]); const c = Math.max(1, Math.ceil(Math.hypot(n[0] - x, n[1] - z) / 4)); for (let j = 0; j < c; j++) pts.push([x + (n[0] - x) * j / c, z + (n[1] - z) * j / c]); });
  // where the square's own model already has the street, the mapped line is not drawn again
  return { k, half, pts, draw: ([x, z]) => NEAR.includes(s.id) ? !inSquare(x, z) : EAST.includes(s.id) ? x > 71 || !inSquare(x, z) : true };
});
export const roadGap = (x, z, skip = -1) => { let d = 1e9; for (const l of LINES) if (l.k !== skip) for (const [a, b] of l.pts) { const e = Math.hypot(a - x, b - z) - l.half; if (e < d) d = e; } return d; };

export const PARKS = around.filter((a) => a.kind === 'garden' || a.kind === 'area').map((a) => a.poly);
const LEVELS = { 'osm-80560975': 4, 'osm-449163609': 3, 'osm-464899235': 3, 'osm-1212223757': 1, 'osm-1270618302': 1 };
export const MAPPED = around.filter((a) => a.kind === 'building').map((a, i) => {
  const cx = a.poly.reduce((s, p) => s + p[0], 0) / a.poly.length, A = area(a.poly);
  return { poly: a.poly, levels: LEVELS[a.id] ?? (cx < 101 && cx > 78 ? 1 + (hash(i, 3) > .55) : A > 500 ? 3 : 2 + (hash(i, 5) > .6)), tone: i, near: true };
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
