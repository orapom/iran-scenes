// The plan of the two Saudi enlargements inside their outline: the 6 m column grid, the squares of the 27 sliding domes,
// the two open courts of the first enlargement and the gates. The domes, courts and the line between the two enlargements
// are read from the straight-down photo air04 fitted to the OSM outline (good to 2-3 m) and moved to the nearest grid line.
import { SAUDI } from './plan.js';
export const meta = {
  id: 'prophets-mosque/plan-halls', name: { fa: 'نقشهٔ شبستان‌های سعودی', en: 'Plan of the Saudi halls' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#halls'], budget: { tris: 4000 },
};

export const G0 = { x: 1.2, z: 2.5, s: 6 };   // columns stand at x = 1.2 + 6 i, z = 2.5 - 6 j
export const DOMES = (() => {
  const D = [];
  for (const x of [100.2, 124.2, 148.2, -91.8, -115.8, -139.8]) for (const z of [-96.5, -144.5, -198.5, -246.5]) D.push([x, z]);
  for (const x of [28.2, 4.2, -19.8]) D.push([x, -246.5]);
  return D;
})();
// [x0, x1, z0 (south), z1 (north)]
export const COURTS = [[-22.8, 25.2, -73.4, -111.5], [-22.8, 25.2, -129.5, -165.5]];
export const FIRST = { x0: -58.8, x1: 61.2, z1: -213.5 };   // the first enlargement, inside the U of the second
export const COURT_UMB = COURTS.flatMap(([x0, , , z1]) => [0, 1, 2].flatMap((i) => [0, 1].map((j) => [x0 + 8 + 16 * i, z1 + 27 - 18 * j])));

export function inPoly(x, z, P = SAUDI) { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > z) !== (P[b][1] > z) && x < P[b][0] + (P[a][0] - P[b][0]) * (z - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; }
export const inDome = (x, z, m = 9) => DOMES.some(([a, b]) => Math.abs(x - a) < m && Math.abs(z - b) < m);
export const inCourt = (x, z, e = 0) => COURTS.some(([a, b, c, d]) => x > a + e && x < b - e && z < c - e && z > d + e);
const clear = (x, z, m) => [[m, 0], [-m, 0], [0, m], [0, -m], [m, m], [-m, m], [m, -m], [-m, -m]].every(([a, b]) => inPoly(x + a, z + b));

// the gates: a point on the outline, the opening's half width; the wall leaves GAP either side of it
export const GAP = 6.6;
export const SGATES = [
  { id: 's1', at: [-120, -61.35], name: { fa: 'دروازهٔ جنوبی باختری', en: 'South-west gate' } }, { id: 's2', at: [139.6, -62.9], name: { fa: 'دروازهٔ جنوبی خاوری', en: 'South-east gate' } },
  { id: 's3', at: [-72, -72.95], name: { fa: 'دروازهٔ جنوبی نزدیک باب‌السلام', en: 'South gate by Bab as-Salam' } }, { id: 's4', at: [84, -71.2], name: { fa: 'دروازهٔ جنوبی نزدیک باب جبرئیل', en: 'South gate by Bab Jibril' } },
  { id: 'w1', at: [-201.05, -86.6], name: { fa: 'دروازهٔ باختری نخست', en: 'First west gate' } }, { id: 'w2', at: [-201.15, -183], name: { fa: 'دروازهٔ باختری میانی', en: 'Middle west gate' } }, { id: 'w3', at: [-198.4, -243], name: { fa: 'دروازهٔ باختری سوم', en: 'Third west gate' } },
  { id: 'e1', at: [214.4, -129], name: { fa: 'دروازهٔ خاوری نخست', en: 'First east gate' } }, { id: 'e2', at: [213.35, -185], name: { fa: 'دروازهٔ خاوری میانی', en: 'Middle east gate' } }, { id: 'e3', at: [208.95, -247], name: { fa: 'دروازهٔ خاوری سوم', en: 'Third east gate' } },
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
export const HALLS = (() => {
  const s = G0.s, ok = new Set(), key = (x, z) => Math.round(x * 10) + ',' + Math.round(z * 10), C = [], AX = [], AZ = [], T = [];
  for (let i = -34; i <= 36; i++) for (let j = 10; j <= 52; j++) {
    const x = G0.x + s * i, z = G0.z - s * j; if (!clear(x, z, 2.2) || inDome(x, z, 8.9) || inCourt(x, z, 0.1) || (x > -45 && x < 51 && z > -74)) continue;
    ok.add(key(x, z)); C.push([x, z]);
  }
  for (const [x, z] of C) {
    if (ok.has(key(x + s, z)) && !inDome(x + 3, z, 8.9)) AX.push([x + 3, z]);
    if (ok.has(key(x, z - s)) && !inDome(x, z - 3, 8.9)) AZ.push([x, z - 3]);
  }
  for (let i = -35; i <= 36; i++) for (let j = 9; j <= 52; j++) { const x = G0.x + s * i + 3, z = G0.z - s * j - 3; if (clear(x, z, 0.4) && !inDome(x, z) && !inCourt(x, z) && !(x > -45 && x < 51 && z > -73)) T.push([x, z]); }
  return { C, AX, AZ, T };
})();

// alone: the grid as dots
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Matrix4 } from 'three';
export function build() { const im = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0xcabfae }), HALLS.C.length); HALLS.C.forEach(([x, z], i) => im.setMatrixAt(i, new Matrix4().makeTranslation(x, 0.5, z))); return im; }
