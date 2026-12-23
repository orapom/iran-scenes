// The plan of Al-Baqi today in scene metres: x east, z south, y up; the same origin and axes as the Prophet's Mosque scene
// (24.4672 N, 39.6111 E), so its coordinates are used unchanged. Outline: OpenStreetMap way 65541621 (ODbL). Paths and
// enclosures: read from satellite on a metre grid (+/-1 m). Levels are estimates (PLAN.md 2.5, grade D).
export const meta = {
  id: 'baqi/plan', name: { fa: 'نقشهٔ بقیع', en: 'Site plan' }, kind: 'terrain', place: 'baqi', made: 'code',
  size: { w: 576, d: 425, h: 0.1 }, sources: ['src/scenes/baqi/PLAN.md#2-today'], budget: { tris: 200 },
};
export const OUTLINE = [[349.5, 167], [349.3, 139.2], [330.6, 139.5], [309.2, 95.4], [303.4, 89], [298.2, 80], [268.8, 73.5], [257.2, 70.5], [241.6, 67.1],
  [241.7, 3.8], [241.8, -70.6], [326.7, -97.2], [388.8, -117.8], [431, -129.3], [575.9, -139.5], [761.1, -152.7], [794.2, -153.9], [805.6, -149.3],
  [813.7, -140], [816.6, -129.9], [816.7, -100.6], [815.6, -79.2], [813.3, -56.2], [809.5, -32.1], [802.3, 0.1], [792.9, 32.8], [775.7, 76.9],
  [756, 115.9], [730.3, 153.3], [697.6, 196.7], [681, 215.4], [649.1, 248.3], [625.2, 270.9], [615.6, 264.7], [551.6, 212.2], [524.5, 191],
  [501.2, 176.5], [481.7, 172], [454.4, 168.3]];
export const GATE = { x: 241.7, z: 3.8, half: 4.3 };
// the tall lamp poles outside the north wall (night-commons-2007; NOTES.md, the lamp poles)
export const POLES = [[247, -78], [346, -110], [383, -122], [429, -135], [476, -139]];
export const IMAMS = { x: 290, z: 27, across: 13.7, floor: 1.7 };
// [x, z, width in x, depth in z] of the other kerbed graves (attributions: PLAN.md 2.4)
export const ENCLOSURES = [[274, -1, 5, 4], [285, -12.5, 5, 5.5], [285.6, -18.8, 6.6, 5], [322, -34, 3, 3], [402, -42, 10, 4], [539, -91, 5.5, 5.5], [546, -39, 5, 5], [617, -127, 9, 5]];
// centre lines and widths of the paved ways
export const PATHS = [
  { w: 7, p: [[238, 3], [250, 1], [262, -2.5], [271, -6.5], [277, -12.5], [278.2, -20], [280, -24.5], [292, -25]] },
  { w: 9, p: [[270, 2.5], [277, 17], [282, 31], [290, 37.5]] },
  { w: 5.5, p: [[297.5, -82], [301.5, -62], [305.3, -41]] }, { w: 4.5, p: [[305.3, -39.5], [296.5, -36], [294.5, -27]] }, { w: 4, p: [[306, -39], [322, -38.5], [338, -43], [356, -41.5], [372, -28]] },
  { w: 6.5, p: [[250.6, -68], [250.6, -30]] },
  { w: 4, p: [[290, 37.5], [313, 48], [321, 55], [328, 70], [344, 108], [404, 109], [446, 132], [530, 126]] },
  { w: 5, p: [[292, -25], [320, -19], [343, -19], [372, -26], [404, -30], [445, -40], [505, -78], [527, -84], [580, -90]] },
  { w: 4, p: [[296, -21], [320, 2], [345, 16], [411, 59], [478, 35], [545, -35]] },
  { w: 3.5, p: [[245, -25], [280.5, -25]] },
  { w: 4, p: [[350, -93], [402, -66], [443, -66], [505, -92], [509, -132]] }, { w: 3.5, p: [[360, -86], [372, -27]] },
  { w: 3.5, p: [[402, -66], [410, -31]] }, { w: 3.5, p: [[449, -38], [541, -43], [536, -84]] }, { w: 9, p: [[546, -46], [546, -32]] },
  { w: 3.5, p: [[578, -136], [583, -90], [590, 25], [594, 97]] }, { w: 3.5, p: [[636, -112], [642, -43], [649, 25], [654, 92]] },
  { w: 3.5, p: [[708, -143], [716, -43], [725, 25], [730, 85]] }, { w: 3.5, p: [[747, -147], [750, -43], [751, 86]] },
  { w: 3.5, p: [[511, -107], [580, -112], [747, -122], [812, -124]] }, { w: 3.5, p: [[586, -41], [716, -47], [808, -53]] },
  { w: 3.5, p: [[531, 32], [590, 25], [725, 18], [796, 14]] }, { w: 3.5, p: [[478, 35], [519, 97], [594, 97], [751, 86]] },
  { w: 3.5, p: [[534, 32], [534, 97], [534, 192]] }, { w: 3.5, p: [[534, 126], [656, 115], [752, 110]] }, { w: 3.5, p: [[594, 122], [600, 246]] },
];
const area = OUTLINE.reduce((s, p, i) => { const q = OUTLINE[(i + 1) % OUTLINE.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const inset = (d) => OUTLINE.map((p, i) => {
  const a = OUTLINE.at(i - 1), b = OUTLINE[(i + 1) % OUTLINE.length], n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]), s = Math.sign(area); return [-(v[1] - u[1]) / l * s, (v[0] - u[0]) / l * s]; };
  const m = n(a, p), k = n(p, b), c = 1 + m[0] * k[0] + m[1] * k[1]; return [p[0] + (m[0] + k[0]) / c * d, p[1] + (m[1] + k[1]) / c * d];
});
PATHS.push({ w: 4.5, p: inset(4).slice(10).concat([inset(4)[0]]) });   // the way along the inside of the north, east and south wall
export const SEGS = PATHS.flatMap(({ w, p }) => p.slice(1).map((b, i) => [p[i][0], p[i][1], b[0], b[1], w / 2]));
const segD = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); return Math.hypot(x - a - u * t, z - b - v * t); };
// The three questions below are asked for every grave, kerb and ground point, so the plan's lines are sorted into strips and
// squares once and only the near ones are looked at.
const Q = 12, near = new Map(), nk = (i, j) => (i + 64) * 256 + j + 64;
SEGS.forEach((s) => { const r = s[4] + 2; for (let i = Math.floor((Math.min(s[0], s[2]) - r) / Q); i <= Math.floor((Math.max(s[0], s[2]) + r) / Q); i++) for (let j = Math.floor((Math.min(s[1], s[3]) - r) / Q); j <= Math.floor((Math.max(s[1], s[3]) + r) / Q); j++) {
  if (segD((i + 0.5) * Q, (j + 0.5) * Q, s[0], s[1], s[2], s[3]) > r + Q * 0.7072) continue; const k = nk(i, j); if (!near.has(k)) near.set(k, []); near.get(k).push(s); } });
// metres to the nearest paved edge (negative: on the paving); exact up to 2 m, beyond that only "far" (1e9)
export const pathDist = (x, z) => { let g = 1e9; if (x < 327 && z > -92 && z < 73) { if (PADS.some((P) => within(P, x, z))) return -1; for (const [a, b] of RETAIN) g = Math.min(g, segD(x, z, a[0], a[1], b[0], b[1]) - 0.35); } const l = near.get(nk(Math.floor(x / Q), Math.floor(z / Q))); let m = 1e9; if (l) for (let i = 0; i < l.length; i++) { const s = l[i], d = segD(x, z, s[0], s[1], s[2], s[3]) - s[4]; if (d < m) m = d; } m = Math.min(m, g); return m > 2 ? 1e9 : m; };
const EDGES = OUTLINE.map((p, i) => { const q = OUTLINE.at(i - 1); return [p[0], p[1], q[0], q[1]]; }), Z0 = -160, ROWS = Array.from({ length: 110 }, (_, k) => EDGES.filter((e) => Math.min(e[1], e[3]) <= Z0 + k * 4 + 4 && Math.max(e[1], e[3]) >= Z0 + k * 4));
export const inside = (x, z) => { const l = ROWS[Math.floor((z - Z0) / 4)]; let c = false; if (l) for (let i = 0; i < l.length; i++) { const e = l[i], b = e[1], f = e[3]; if ((b > z) !== (f > z) && x < (e[2] - e[0]) * (z - b) / (f - b) + e[0]) c = !c; } return c; };
export const nearestEdge = (x, z) => { let m = 1e9, r = 0, s = 0; for (let i = 0; i < OUTLINE.length; i++) { const p = OUTLINE[i], q = OUTLINE[(i + 1) % OUTLINE.length], u = q[0] - p[0], v = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v))), a = p[0] + u * t, b = p[1] + v * t, d = (x - a) * (x - a) + (z - b) * (z - b); if (d < m) { m = d; r = a; s = b; } } return { d: Math.sqrt(m), p: [r, s] }; };
// Levels: estimates (grade D) held to what the photos show: one climbs to the gate and on to the crossing north of the wives' graves;
// the northern field lies about 1.3 m below the strip beside it (duas-baqee3); the graves east of the way to the Imams stand about 1.2 m over
// it behind a rubble wall (today-commons-imams).
const LV = [[250, 1.2], [280, 2.1], [300, 2.4], [330, 2.7], [550, 4.1], [750, 5], [820, 5]];
const line = (a, b) => (x, z) => a + (b - a) * Math.min(1, Math.max(0, (z + 80) / 38));
// [outline, level or how much over the ground, metres over which it is reached from the outline]
const BANKS = [
  [[[236, -39.6], [262, -39], [302, -41], [309.4, -41], [305.5, -62], [301.4, -88], [292.5, -88], [236, -72]], () => 0.8, 0.8], [[[293.6, -88], [301, -88], [305.2, -62], [309.2, -40.6], [300.6, -40.6], [297.4, -62]], line(0.8, 2.3), 0.9],
  [[[258.4, -38.6], [302.5, -40.4], [303, -37.5], [293.5, -37], [291.5, -28], [281, -22.6], [258.4, -22.6]], () => 2.15, 0.8],
  [[[246.6, 8], [266, 8], [265.6, 71], [243, 71]], () => 1.2, 1], [[[267, 5], [275, 4.2], [287.6, 20.4], [299, 25], [301, 41], [283, 41], [269, 11]], () => 1.75, 1.2],
  [[[275.4, 4.6], [279.2, 0], [277, -4.2], [282.4, -9.2], [288.4, -9.2], [290, -21.6], [294.5, -20.5], [314, 0], [338, 15], [338, 27], [321, 48], [301, 40], [299.5, 24.5], [292.6, 19.3], [287.6, 19.9]], () => 3.0, 3],
];
export const RETAIN = [[[259, -38.8], [282, -39.6]], [[282, -39.6], [302, -40.7]], [[275.1, 4.2], [281, 11.6]], [[281, 11.6], [287, 19.4]], [[258.8, 9.6], [261.4, 42]], [[261.4, 42], [264.6, 68.6]], [[281.8, -22.2], [281.8, -10]], [[281.8, -10], [276.4, -4.4]], [[276.4, -4.4], [278, -0.6]], [[278, -0.6], [274.6, 3.4]], [[301.1, -81.5], [306.6, -53]], [[301.3, -82], [324.5, -89.27]]];
// the way along the north wall climbs from the low northern field to the ground east of it: 1.7 m in 24 m, held on its south side by the last wall above
const RAMP = { x0: 301, x1: 325, y0: 0.8 }, rampSide = (x, z) => z + 64.05 + (x - 241.8) * 0.3133;   // metres south of the way's south edge
// paved ground that is no path: the forecourt and the lane beside it (satellite picture of 26 Sept 2025)
export const PADS = [[[248, 9], [250, 14], [250.2, 50], [252, 56.5], [255, 61], [264.3, 68.8], [258.4, 9.5]], [[243, 4], [247, 5], [248, 9], [250, 14], [250.2, 50], [252, 56.5], [255, 61], [263, 67.6], [243, 67.6]]];
function within(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const rim = (P, x, z) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) m = Math.min(m, segD(x, z, P[j][0], P[j][1], P[i][0], P[i][1])); return m; };
export function height(x, z) {
  let y = x <= 250 ? 1.2 : 5;
  for (let i = 1; i < LV.length; i++) if (x > LV[i - 1][0] && x <= LV[i][0]) { const t = (x - LV[i - 1][0]) / (LV[i][0] - LV[i - 1][0]); y = LV[i - 1][1] + (LV[i][1] - LV[i - 1][1]) * t * t * (3 - 2 * t); }
  if (x < 339 && z > -89 && z < 72) for (const [P, to, f] of BANKS) if (within(P, x, z)) { const k = Math.min(1, Math.max(0, rim(P, x, z) - 0.1) / f); y += (to(x, z) - y) * k; }
  if (x > 291 && x < RAMP.x1 && z < -78) { const s = rampSide(x, z); if (s < 1.5) { const t = Math.max(0, (x - RAMP.x0) / (RAMP.x1 - RAMP.x0)), r = RAMP.y0 + (y - RAMP.y0) * t; y = Math.min(y, r + (y - r) * Math.max(0, (s - 0.75) / 0.75)); } }
  y += Math.min(1, Math.max(0, (x - 300) / 40)) * 0.22 * (Math.sin(x * 0.071 + z * 0.043) + Math.sin(z * 0.093 - x * 0.031));
  const r = Math.hypot(x - IMAMS.x, z - IMAMS.z), k = Math.min(1, Math.max(0, (r - 7.4) / 2.4)); return IMAMS.floor + (y - IMAMS.floor) * k;
}
// the opening view (PLAN.md 4) and a second one from the west side; compass headings in degrees
export const CAMS = {
  path: { pos: [346, height(346, 19) + 1.65, 19], heading: 283, pitch: 8, fov: 42 },
  east: { pos: [590, height(590, -46) + 1.65, -46], heading: 277.5, pitch: 2, fov: 38 },
};
import { Shape, ShapeGeometry, Mesh, MeshStandardMaterial } from 'three';
export function build() { const g = new ShapeGeometry(new Shape(OUTLINE.map(([x, z]) => ({ x, y: -z })))); g.rotateX(-Math.PI / 2); return new Mesh(g, new MeshStandardMaterial({ color: 0xb08d68 })); }
