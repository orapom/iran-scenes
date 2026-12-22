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
export const IMAMS = { x: 290, z: 27, across: 13.7, floor: 0.55 };
// [x, z, width in x, depth in z] of the other kerbed graves (attributions: PLAN.md 2.4)
export const ENCLOSURES = [[274, -1, 5, 4], [284, -13, 5, 6], [285, -19, 7, 5], [322, -34, 3, 3], [402, -42, 10, 4], [539, -91, 5.5, 5.5], [546, -39, 5, 5], [617, -127, 9, 5]];
// centre lines and widths of the paved ways
export const PATHS = [
  { w: 7, p: [[238, 3], [252, 1], [268, -3], [280, -8], [280.5, -23], [292, -25]] },
  { w: 8, p: [[272, 3], [280.5, 20], [282, 33], [290, 37.5]] },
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
export const pathDist = (x, z) => { const l = near.get(nk(Math.floor(x / Q), Math.floor(z / Q))); let m = 1e9; if (l) for (let i = 0; i < l.length; i++) { const s = l[i], d = segD(x, z, s[0], s[1], s[2], s[3]) - s[4]; if (d < m) m = d; } return m > 2 ? 1e9 : m; };
const EDGES = OUTLINE.map((p, i) => { const q = OUTLINE.at(i - 1); return [p[0], p[1], q[0], q[1]]; }), Z0 = -160, ROWS = Array.from({ length: 110 }, (_, k) => EDGES.filter((e) => Math.min(e[1], e[3]) <= Z0 + k * 4 + 4 && Math.max(e[1], e[3]) >= Z0 + k * 4));
export const inside = (x, z) => { const l = ROWS[Math.floor((z - Z0) / 4)]; let c = false; if (l) for (let i = 0; i < l.length; i++) { const e = l[i], b = e[1], f = e[3]; if ((b > z) !== (f > z) && x < (e[2] - e[0]) * (z - b) / (f - b) + e[0]) c = !c; } return c; };
export const nearestEdge = (x, z) => { let m = 1e9, r = 0, s = 0; for (let i = 0; i < OUTLINE.length; i++) { const p = OUTLINE[i], q = OUTLINE[(i + 1) % OUTLINE.length], u = q[0] - p[0], v = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v))), a = p[0] + u * t, b = p[1] + v * t, d = (x - a) * (x - a) + (z - b) * (z - b); if (d < m) { m = d; r = a; s = b; } } return { d: Math.sqrt(m), p: [r, s] }; };
const LV = [[245, 0], [282, 0.5], [300, 1.5], [330, 2.2], [550, 4], [750, 5], [820, 5]];
export function height(x, z) {
  let y = x <= 245 ? 0 : 5;
  for (let i = 1; i < LV.length; i++) if (x > LV[i - 1][0] && x <= LV[i][0]) { const t = (x - LV[i - 1][0]) / (LV[i][0] - LV[i - 1][0]); y = LV[i - 1][1] + (LV[i][1] - LV[i - 1][1]) * t * t * (3 - 2 * t); }
  y += Math.min(1, Math.max(0, (x - 262) / 40)) * 0.22 * (Math.sin(x * 0.071 + z * 0.043) + Math.sin(z * 0.093 - x * 0.031));
  const r = Math.hypot(x - IMAMS.x, z - IMAMS.z), k = Math.min(1, Math.max(0, (r - 7.4) / 2.4)); return IMAMS.floor + (y - IMAMS.floor) * k;
}
// the opening view (PLAN.md 4) and a second one from the west side; compass headings in degrees
export const CAMS = {
  path: { pos: [346, height(346, 19) + 1.65, 19], heading: 283, pitch: 8, fov: 42 },
  east: { pos: [590, height(590, -46) + 1.65, -46], heading: 277.5, pitch: 2, fov: 38 },
};
import { Shape, ShapeGeometry, Mesh, MeshStandardMaterial } from 'three';
export function build() { const g = new ShapeGeometry(new Shape(OUTLINE.map(([x, z]) => ({ x, y: -z })))); g.rotateX(-Math.PI / 2); return new Mesh(g, new MeshStandardMaterial({ color: 0xb08d68 })); }
