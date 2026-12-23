// The plan of the two Saudi enlargements inside their outline: the 6 m column grid, the squares of the 27 sliding domes,
// the two open courts of the first enlargement and the gates. The domes, courts and the line between the two enlargements
// are read from the straight-down photo air04 fitted to the OSM outline (good to 2-3 m) and moved to the nearest grid line.
import { SAUDI } from './plan.js';
export const meta = {
  id: 'prophets-mosque/plan-halls', name: { fa: 'نقشهٔ شبستان‌های سعودی', en: 'Plan of the Saudi halls' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#halls'], budget: { tris: 4000 },
};

// The sliding domes, 18 m squares: centres from the satellite picture (its lean at 16 m taken out) and OpenStreetMap's squares (traced
// 3.6 m too far east, as their roofs lean) agree within a metre; the three northern ones are up to 2.6 m off, moved onto the columns' lines.
const DX = [-149, -124.5, -99.7, 99.4, 125, 150.6], DZ = [-96.7, -147.1, -202.5, -252.6];
export const DOMES = [...DX.flatMap((x) => DZ.map((z) => [x, z])), ...[22.2, -1.8, -25.8].map((x) => [x, DZ[3]])];
// The lines the columns stand on: 6 m apart in the middle, on a dome's edges and at its thirds, and even steps of 5.2-7.9 m between
const steps = (a, b, s) => { const n = Math.max(1, Math.round(Math.abs(b - a) / s)); return Array.from({ length: n }, (_, i) => a + (b - a) * i / n); }, at4 = (c, s = 1) => [-9, -3, 3, 9].map((d) => c + d * s);
export const XL = [...steps(-212, -158, 6), ...DX.slice(0, 3).flatMap((c) => at4(c)), ...steps(-82.8, 85.2, 6), 85.2, ...DX.slice(3).flatMap((c) => at4(c)), ...steps(165.6, 213.6, 6)];
export const ZL = [...steps(-57.7, -87.7, 6), ...DZ.flatMap((c, i) => [...at4(c, -1).slice(0, i < 3 ? 3 : 4), ...(i < 3 ? steps(c - 9, DZ[i + 1] + 9, 6.3) : [])]), ...steps(-267.6, -309.6, 6)];
// [x0, x1, z0 (south), z1 (north)]
export const COURTS = [[-22.8, 25.2, -73.4, ZL.find((z) => z < -111)], [-22.8, 25.2, ZL.find((z) => z < -130), ZL.find((z) => z < -166)]];
export const FIRST = { x0: -58.8, x1: 61.2, z1: -211.5 };   // the first enlargement, inside the U of the second
export const COURT_UMB = COURTS.flatMap(([x0, , , z1]) => [0, 1, 2].flatMap((i) => [0, 1].map((j) => [x0 + 8 + 16 * i, z1 + 27 - 18 * j])));

export function inPoly(x, z, P = SAUDI) { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > z) !== (P[b][1] > z) && x < P[b][0] + (P[a][0] - P[b][0]) * (z - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; }
export const inDome = (x, z, m = 9) => DOMES.some(([a, b]) => Math.abs(x - a) < m && Math.abs(z - b) < m);
export const inCourt = (x, z, e = 0) => COURTS.some(([a, b, c, d]) => x > a + e && x < b - e && z < c - e && z > d + e);
const clear = (x, z, m) => [[m, 0], [-m, 0], [0, m], [0, -m], [m, m], [-m, m], [m, -m], [-m, -m]].every(([a, b]) => inPoly(x + a, z + b));

// the gates: a point on the outline, the opening's half width; the wall leaves GAP either side of it
export const GAP = 6.6;
export const SGATES = [
  { id: 's1', at: [-126.6, -61.35], name: { fa: 'دروازهٔ جنوبی باختری', en: 'South-west gate' } }, { id: 's2', at: [133, -62.9], name: { fa: 'دروازهٔ جنوبی خاوری', en: 'South-east gate' } },
  { id: 's3', at: [-72, -72.95], name: { fa: 'دروازهٔ جنوبی نزدیک باب‌السلام', en: 'South gate by Bab as-Salam' } }, { id: 's4', at: [84, -71.2], name: { fa: 'دروازهٔ جنوبی نزدیک باب جبرئیل', en: 'South gate by Bab Jibril' } },
  { id: 'w1', at: [-201.05, -86.6], name: { fa: 'دروازهٔ باختری نخست', en: 'First west gate' } }, { id: 'w2', at: [-201.15, -183], name: { fa: 'دروازهٔ باختری میانی', en: 'Middle west gate' } }, { id: 'w3', at: [-198.4, -243], name: { fa: 'دروازهٔ باختری سوم', en: 'Third west gate' } },
  { id: 'e1', at: [207.75, -129], name: { fa: 'دروازهٔ خاوری نخست', en: 'First east gate' } }, { id: 'e2', at: [206.75, -185], name: { fa: 'دروازهٔ خاوری میانی', en: 'Middle east gate' } }, { id: 'e3', at: [202.35, -247], name: { fa: 'دروازهٔ خاوری سوم', en: 'Third east gate' } },
  { id: 'n1', at: [130.6, -305.15], name: { fa: 'دروازهٔ شمالی خاوری', en: 'North-east gate' } }, { id: 'n2', at: [8.6, -304.95], name: { fa: 'دروازهٔ شمالی میانی', en: 'Middle north gate' } }, { id: 'n3', at: [-120, -302.2], name: { fa: 'دروازهٔ شمالی باختری', en: 'North-west gate' } },
];
// the wall as runs [ax, az, bx, bz] without the gates (and without the side open to the old hall); gates get their facing
export const RUNS = [];
SAUDI.forEach(([ax, az], i) => {
  const [bx, bz] = SAUDI[(i + 1) % SAUDI.length]; if (az > -73.5 && ax === -44.4) return; if (ax > 45 && ax < 51 && az > -72 && bx < 60) return;
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, cut = [];
  for (const g of SGATES) { const t = (g.at[0] - ax) * dx + (g.at[1] - az) * dz, off = Math.abs((g.at[0] - ax) * -dz + (g.at[1] - az) * dx); if (t > 1 && t < L - 1 && off < 0.8) { cut.push([t - GAP, t + GAP]); g.n = [-dz, dx]; g.at = [ax + dx * t, az + dz * t]; } }
  let s = ax === 45.1 ? 6 : 0; for (const [a, b] of [...cut.sort((p, q) => p[0] - q[0]), [L, L]]) { if (a - s > 0.4) RUNS.push([ax + dx * s, az + dz * s, ax + dx * a, az + dz * a]); s = b; }
});

// the columns, and what each carries: arches to the east and north, and the ceiling square north-east of it
// AX, AZ: [x, z, span over 6 m]; T: [x, z, and its two sides over 6 m, a chandelier hangs here]
export const HALLS = (() => {
  const nx = XL.length, nz = ZL.length, on = new Set(), k = (i, j) => i * 1000 + j, C = [], AX = [], AZ = [], T = [], old = (x, z) => x > -45 && x < 51 && z > -73;
  XL.forEach((x, i) => ZL.forEach((z, j) => { if (clear(x, z, 2.2) && !inDome(x, z, 8.9) && !inCourt(x, z, 0.1) && !(x > -45 && x < 51 && z > -74)) { on.add(k(i, j)); C.push([x, z]); } }));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = XL[i], z = ZL[j];
    if (i + 1 < nx && on.has(k(i, j)) && on.has(k(i + 1, j))) { const m = (x + XL[i + 1]) / 2; if (!inDome(m, z, 8.9)) AX.push([m, z, (XL[i + 1] - x) / 6]); }
    if (j + 1 < nz && on.has(k(i, j)) && on.has(k(i, j + 1))) { const m = (z + ZL[j + 1]) / 2; if (!inDome(x, m, 8.9)) AZ.push([x, m, (z - ZL[j + 1]) / 6]); }
    if (i + 1 < nx && j + 1 < nz) { const u = (x + XL[i + 1]) / 2, v = (z + ZL[j + 1]) / 2; if (clear(u, v, 0.4) && !inDome(u, v) && !inCourt(u, v) && !old(u, v)) T.push([u, v, (XL[i + 1] - x) / 6, (z - ZL[j + 1]) / 6, i % 4 === 1 && j % 6 === 2]); } }
  return { C, AX, AZ, T };
})();

// alone: the grid as dots
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Matrix4 } from 'three';
export function build() { const im = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0xcabfae }), HALLS.C.length); HALLS.C.forEach(([x, z], i) => im.setMatrixAt(i, new Matrix4().makeTranslation(x, 0.5, z))); return im; }
