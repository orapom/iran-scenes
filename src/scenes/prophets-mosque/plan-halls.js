// The plan of the two Saudi enlargements inside their outline: the 6 m column grid, the squares of the 27 sliding domes,
// the two open courts of the first enlargement and the gates. The domes, courts and the line between the two enlargements
// are read from the straight-down photo air04 fitted to the OSM outline (good to 2-3 m) and moved to the nearest grid line.
import { SAUDI, MINARETS } from './plan.js';
export const meta = {
  id: 'prophets-mosque/plan-halls', name: { fa: 'نقشهٔ شبستان‌های سعودی', en: 'Plan of the Saudi halls' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#halls'], budget: { tris: 4000 },
};

// The sliding domes, 18 m squares: centres by matching one dome's picture 27 times in the satellite picture, laid over the drone photo air04 and
// OpenStreetMap's squares: they agree within a metre. NOTES.md#saudi-walls.
const DX = [-149, -124.5, -99.7, 99.4, 125, 150.6], DZ = [-95.5, -145.9, -201.1, -251.2];
const NX = [23.9, -1.1, -26.1];
export const DOMES = [...DX.flatMap((x) => DZ.map((z) => [x, z])), ...NX.map((x) => [x, DZ[3]])];
// The lines the columns stand on: 6 m apart in the middle, on a dome's edges and at its thirds, and even steps of 5.2-7.9 m between
const steps = (a, b, s) => { const n = Math.max(1, Math.round(Math.abs(b - a) / s)); return Array.from({ length: n }, (_, i) => a + (b - a) * i / n); }, at4 = (c, s = 1) => [-9, -3, 3, 9].map((d) => c + d * s);
export const XL = [...steps(-212, -158, 6), ...DX.slice(0, 3).flatMap((c) => at4(c)), ...steps(-84.7, -35.1, 6.2), ...[...NX].reverse().flatMap((c) => at4(c)), ...steps(38.9, 84.4, 6.5), 84.4, ...DX.slice(3).flatMap((c) => at4(c)), ...steps(165.6, 213.6, 6)];
export const ZL = [...steps(-57.7, -87.7, 6), ...DZ.flatMap((c, i) => [...at4(c, -1).slice(0, i < 3 ? 3 : 4), ...(i < 3 ? steps(c - 9, DZ[i + 1] + 9, 6.3) : [])]), ...steps(-267.6, -309.6, 6)];
// [x0, x1, z0 (south), z1 (north)]
export const COURTS = [[-22.8, 25.2, -74.9, ZL.find((z) => z < -111)], [-22.8, 25.2, ZL.find((z) => z < -130), ZL.find((z) => z < -166)]];
export const FIRST = { x0: -58.8, x1: 61.2, z1: -211.5 };   // the first enlargement, inside the U of the second
export const COURT_UMB = COURTS.flatMap(([x0, , , z1]) => [0, 1, 2].flatMap((i) => [0, 1].map((j) => [x0 + 8 + 16 * i, z1 + 27 - 18 * j])));

export function inPoly(x, z, P = SAUDI) { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > z) !== (P[b][1] > z) && x < P[b][0] + (P[a][0] - P[b][0]) * (z - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; }
export const inDome = (x, z, m = 9) => DOMES.some(([a, b]) => Math.abs(x - a) < m && Math.abs(z - b) < m);
export const inCourt = (x, z, e = 0) => COURTS.some(([a, b, c, d]) => x > a + e && x < b - e && z < c - e && z > d + e);
const clear = (x, z, m) => [[m, 0], [-m, 0], [0, m], [0, -m], [m, m], [-m, m], [m, -m], [-m, -m]].every(([a, b]) => inPoly(x + a, z + b));

// The doors by their numbers on the visitors' map (plan04), which also gives their places along the walls (+/-3 m, scaled on the 27 domes);
// names from OpenStreetMap. big: a gate house (they stand where the satellite picture shows a block, and at 4, 21 and 38); the others are
// single doorways in the wall. `at` is on the outline; the wall leaves gap(g) either side of it.
export const GAP = 6.6, gap = (g) => (g.big ? GAP : 3);
export const SGATES = [
  { id: 'd4', n0: 4, at: [-60, -73], big: 1, name: { fa: 'باب الهجره (در ۴)', en: 'Bab al-Hijrah (door 4)' } },
  { id: 'd5', n0: 5, at: [-121.2, -63.6], big: 1, name: { fa: 'باب قباء (در ۵)', en: 'Bab Quba (door 5)' } },
  { id: 'd6', n0: 6, at: [-181.5, -73], big: 0, name: { fa: 'در شمارهٔ ۶', en: 'Door 6' } },
  { id: 'd36', n0: 36, at: [187, -72], big: 0, name: { fa: 'در شمارهٔ ۳۶', en: 'Door 36' } },
  { id: 'd37', n0: 37, at: [127.5, -62.4], big: 1, name: { fa: 'باب مکه (در ۳۷)', en: 'Bab Makkah (door 37)' } },
  { id: 'd38', n0: 38, at: [66, -72], big: 1, name: { fa: 'باب بلال (در ۳۸)', en: 'Bab Bilal (door 38)' } },
  { id: 'd7', n0: 7, at: [-201, -94], big: 1, name: { fa: 'باب ملک سعود (در ۷)', en: 'King Saud gate (door 7)' } },
  { id: 'd8', n0: 8, at: [-197.4, -118.5], big: 0, name: { fa: 'باب ملک سعود (در ۸)', en: 'King Saud gate (door 8)' } },
  { id: 'd9', n0: 9, at: [-200.9, -147.8], big: 1, name: { fa: 'باب ملک سعود (در ۹)', en: 'King Saud gate (door 9)' } },
  { id: 'd10', n0: 10, at: [-189.4, -164.2], big: 0, name: { fa: 'باب عقیق (در ۱۰)', en: 'Bab al-Aqiq (door 10)' } },
  { id: 'd11', n0: 11, at: [-189.4, -208.6], big: 0, name: { fa: 'باب عقیق (در ۱۱)', en: 'Bab al-Aqiq (door 11)' } },
  { id: 'd12', n0: 12, at: [-200.5, -225.8], big: 1, name: { fa: 'باب مجیدی (در ۱۲)', en: 'Bab al-Majidi (door 12)' } },
  { id: 'd13', n0: 13, at: [-197.2, -252.5], big: 0, name: { fa: 'باب مجیدی (در ۱۳)', en: 'Bab al-Majidi (door 13)' } },
  { id: 'd14', n0: 14, at: [-200.2, -278], big: 1, name: { fa: 'باب مجیدی (در ۱۴)', en: 'Bab al-Majidi (door 14)' } },
  { id: 'd15', n0: 15, at: [-181, -293.8], big: 0, name: { fa: 'در شمارهٔ ۱۵', en: 'Door 15' } },
  { id: 'd16', n0: 16, at: [-146, -305.6], big: 1, name: { fa: 'باب عمر (در ۱۶)', en: 'Umar gate (door 16)' } },
  { id: 'd17', n0: 17, at: [-121, -303.2], big: 0, name: { fa: 'باب عمر (در ۱۷)', en: 'Umar gate (door 17)' } },
  { id: 'd18', n0: 18, at: [-95.4, -305.6], big: 1, name: { fa: 'باب عمر (در ۱۸)', en: 'Umar gate (door 18)' } },
  { id: 'd19', n0: 19, at: [-57, -294.3], big: 0, name: { fa: 'باب بدر (در ۱۹)', en: 'Bab Badr (door 19)' } },
  { id: 'd20', n0: 20, at: [-22.2, -305.6], big: 1, name: { fa: 'باب ملک فهد (در ۲۰)', en: 'King Fahd gate (door 20)' } },
  { id: 'd21', n0: 21, at: [2.9, -303], big: 1, name: { fa: 'باب ملک فهد (در ۲۱)', en: 'King Fahd gate (door 21)' } },
  { id: 'd22', n0: 22, at: [28, -305.6], big: 1, name: { fa: 'باب ملک فهد (در ۲۲)', en: 'King Fahd gate (door 22)' } },
  { id: 'd23', n0: 23, at: [66, -294.7], big: 0, name: { fa: 'باب احد (در ۲۳)', en: 'Bab Uhud (door 23)' } },
  { id: 'd24', n0: 24, at: [102.7, -305.6], big: 1, name: { fa: 'باب عثمان (در ۲۴)', en: 'Uthman gate (door 24)' } },
  { id: 'd25', n0: 25, at: [128, -303.2], big: 0, name: { fa: 'باب عثمان (در ۲۵)', en: 'Uthman gate (door 25)' } },
  { id: 'd26', n0: 26, at: [153.8, -305.6], big: 1, name: { fa: 'باب عثمان (در ۲۶)', en: 'Uthman gate (door 26)' } },
  { id: 'd27', n0: 27, at: [185.5, -294.8], big: 0, name: { fa: 'در شمارهٔ ۲۷', en: 'Door 27' } },
  { id: 'd28', n0: 28, at: [205, -276], big: 1, name: { fa: 'باب علی (در ۲۸)', en: 'Ali gate (door 28)' } },
  { id: 'd29', n0: 29, at: [202, -250.5], big: 0, name: { fa: 'باب علی (در ۲۹)', en: 'Ali gate (door 29)' } },
  { id: 'd30', n0: 30, at: [205, -223.9], big: 1, name: { fa: 'باب علی (در ۳۰)', en: 'Ali gate (door 30)' } },
  { id: 'd31', n0: 31, at: [192.9, -206.6], big: 0, name: { fa: 'باب ابوذر (در ۳۱)', en: 'Abu Dharr gate (door 31)' } },
  { id: 'd32', n0: 32, at: [192.9, -161.8], big: 0, name: { fa: 'باب ابوذر (در ۳۲)', en: 'Abu Dharr gate (door 32)' } },
  { id: 'd33', n0: 33, at: [205, -145.4], big: 1, name: { fa: 'باب ملک عبدالعزیز (در ۳۳)', en: 'King Abdulaziz gate (door 33)' } },
  { id: 'd34', n0: 34, at: [202, -118.8], big: 0, name: { fa: 'باب ملک عبدالعزیز (در ۳۴)', en: 'King Abdulaziz gate (door 34)' } },
  { id: 'd35', n0: 35, at: [205, -93.2], big: 1, name: { fa: 'باب ملک عبدالعزیز (در ۳۵)', en: 'King Abdulaziz gate (door 35)' } },
];
// the wall as runs [ax, az, bx, bz] without the gates (and without the side open to the old hall); gates get their facing
export const RUNS = [];
SAUDI.forEach(([ax, az], i) => {
  const [bx, bz] = SAUDI[(i + 1) % SAUDI.length]; if (ax === -47.2 || (ax === 43.2 && az < -72.5)) return;   // the old hall stands there
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, cut = [];
  for (const g of SGATES) { const t = (g.at[0] - ax) * dx + (g.at[1] - az) * dz, off = Math.abs((g.at[0] - ax) * -dz + (g.at[1] - az) * dx); if (t > 1 && t < L - 1 && off < 0.8) { cut.push([t - gap(g), t + gap(g)]); g.n = [-dz, dx]; g.at = [ax + dx * t, az + dz * t]; } }
  let s = ax === 43.2 ? 0.7 : 0; for (const [a, b] of [...cut.sort((p, q) => p[0] - q[0]), [L, L]]) { if (a - s > 0.4) RUNS.push([ax + dx * s, az + dz * s, ax + dx * a, az + dz * a]); s = b; }
});

// The moving stairs up to the roof, six on the visitors' map: by doors 6, 15, 27 and 36 and in the middle block of either long side, where the
// satellite picture shows a dark roof light of 4.5 x 11 m. [foot x, z on its middle line, turn (0: rising east), side of the hall (+1: right of the rise)]
export const ESC = { len: 24.2, w: 6.4 };
export const ESCALATORS = [[-175.4, -78.4, 0, -1], [181.4, -77.4, Math.PI, 1], [-175.4, -288.6, 0, 1], [180, -289.6, Math.PI, -1], [-191, -174.8, Math.PI / 2, 1], [196.6, -173.0, Math.PI / 2, -1]];
export const escRect = ([x, z, a], m = 0, u0 = 0, u1 = ESC.len) => { const c = Math.round(Math.cos(a)), s = -Math.round(Math.sin(a)), p = [x + c * u0, x + c * u1], q = [z + s * u0, z + s * u1], w = ESC.w / 2; return [Math.min(...p) - (c ? 0 : w) - m, Math.max(...p) + (c ? 0 : w) + m, Math.max(...q) + (c ? w : 0) + m, Math.min(...q) - (c ? w : 0) - m]; };
export const inEsc = (x, z, m = 0) => ESCALATORS.some((e) => { const [a, b, c, d] = escRect(e, m); return x > a && x < b && z < c && z > d; });
// the way in behind a door: no column stands in it
const inWay = (x, z) => SGATES.some((g) => { if (!g.n) return false; const u = x - g.at[0], v = z - g.at[1], t = -(u * g.n[0] + v * g.n[1]), s = Math.abs(u * g.n[1] - v * g.n[0]); return t > -1 && t < (g.big ? 7.5 : 4.5) && s < (g.big ? 3.7 : 2.6); });

// a ceiling square that the outer wall cuts: the largest piece of it that lies inside (on a 12 x 12 raster), without a chandelier
const EDGE = SAUDI.map(([a, b], i) => { const [c, d] = SAUDI[(i + 1) % SAUDI.length]; return [Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d)]; });
const N12 = 12, within = (q) => { const [x, z, sx, sz] = q, u = 3 * sx + 0.7, w = 3 * sz + 0.7; if (!EDGE.some(([a, b, c, d]) => b > x - u && a < x + u && d > z - w && c < z + w)) return q;   // most lie far from any wall
  const in4 = (u, v) => [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]].every(([a, b]) => inPoly(u + a, v + b)), on = (i, j) => in4(x + ((i + 0.5) / N12 - 0.5) * 6 * sx, z + ((j + 0.5) / N12 - 0.5) * 6 * sz), M = Array.from({ length: N12 }, (_, j) => Array.from({ length: N12 }, (_, i) => on(i, j))); if (M.every((r) => r.every(Boolean))) return q;
  let best = 0, B = null; for (let j0 = 0; j0 < N12; j0++) { const ok = Array(N12).fill(true); for (let j1 = j0; j1 < N12; j1++) { let run = 0; for (let i = 0; i < N12; i++) { ok[i] = ok[i] && M[j1][i]; run = ok[i] ? run + 1 : 0; const a = run * (j1 - j0 + 1); if (a > best) { best = a; B = [i - run + 1, i + 1, j0, j1 + 1]; } } } }
  if (best < 8) return null; const [a, b, c, d] = B.map((v) => v / N12 - 0.5); return [x + (a + b) * 3 * sx, z + (c + d) * 3 * sz, sx * (b - a), sz * (d - c), false]; };

// the columns, and what each carries: arches to the east and north, and the ceiling square north-east of it
// AX, AZ: [x, z, span over 6 m]; T: [x, z, and its two sides over 6 m, a chandelier hangs here]
export const HALLS = (() => {
  const nx = XL.length, nz = ZL.length, on = new Set(), k = (i, j) => i * 1000 + j, C = [], AX = [], AZ = [], T = [], old = (x, z) => x > -48 && x < 48.5 && z > -75;
  XL.forEach((x, i) => ZL.forEach((z, j) => { if (clear(x, z, 2.2) && !inDome(x, z, 8.9) && !inCourt(x, z, 0.1) && !inEsc(x, z, 0.95) && !inWay(x, z) && !MINARETS.some((m) => Math.abs(m.x - x) < 4.4 && Math.abs(m.z - z) < 4.4) && !(x > -48 && x < 48.5 && z > -75.5)) { on.add(k(i, j)); C.push([x, z]); } }));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = XL[i], z = ZL[j];
    if (i + 1 < nx && on.has(k(i, j)) && on.has(k(i + 1, j))) { const m = (x + XL[i + 1]) / 2; if (!inDome(m, z, 8.9)) AX.push([m, z, (XL[i + 1] - x) / 6]); }
    if (j + 1 < nz && on.has(k(i, j)) && on.has(k(i, j + 1))) { const m = (z + ZL[j + 1]) / 2; if (!inDome(x, m, 8.9)) AZ.push([x, m, (z - ZL[j + 1]) / 6]); }
    if (i + 1 < nx && j + 1 < nz) { const u = (x + XL[i + 1]) / 2, v = (z + ZL[j + 1]) / 2; if (clear(u, v, 0.4) && !inDome(u, v) && !inCourt(u, v) && !inEsc(u, v, 2.4) && !old(u, v)) T.push([u, v, (XL[i + 1] - x) / 6, (z - ZL[j + 1]) / 6, i % 4 === 1 && j % 6 === 2]); } }
  return { C, AX, AZ, T: T.map(within).filter(Boolean) };
})();

// alone: the grid as dots
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Matrix4 } from 'three';
export function build() { const im = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0xcabfae }), HALLS.C.length); HALLS.C.forEach(([x, z], i) => im.setMatrixAt(i, new Matrix4().makeTranslation(x, 0.5, z))); return im; }
