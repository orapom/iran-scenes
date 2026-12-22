// The ground height of the Saadabad complex at any (x, z) of the site frame (metres above DATUM): the elevation data
// (dem.js; Catmull-Rom on the 15 m grid near the complex, bilinear on the 150 m grid beyond, blended over 90 m), each
// building's pad made level with a 5 m apron easing back to the slope (layout.js BUILDINGS[].pad), and the river's bed
// cut into it (an estimate until measured: a channel ~4 m wide and ~2 m deep with sloping banks; NOTES.md).
// Every part that stands on the ground asks this, so paths, pads, water and buildings agree.
import { NEAR, FAR } from './dem.js';
import { BUILDINGS, RIVER } from './layout.js';
import { palaceGround, capGround } from './white-palace/levels.js';
import { greenGround } from './green-palace/plan.js';

const decode = (G) => {
  const b = Uint8Array.from(atob(G.b64), (c) => c.charCodeAt(0));
  const v = new Int16Array(b.buffer), h = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) h[i] = v[i] * G.scale;
  return h;
};
const HN = decode(NEAR), HF = decode(FAR);
const NX1 = NEAR.x0 + NEAR.dx * (NEAR.nx - 1), NZ1 = NEAR.z0 + NEAR.dz * (NEAR.nz - 1);

const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
function near(x, z) {
  const fx = (x - NEAR.x0) / NEAR.dx, fz = (z - NEAR.z0) / NEAR.dz;
  const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j;
  const at = (a, b) => HN[Math.min(NEAR.nz - 1, Math.max(0, b)) * NEAR.nx + Math.min(NEAR.nx - 1, Math.max(0, a))];
  const r = [];
  for (let k = -1; k <= 2; k++) r.push(cr(at(i - 1, j + k), at(i, j + k), at(i + 1, j + k), at(i + 2, j + k), tx));
  return cr(r[0], r[1], r[2], r[3], tz);
}
function far(x, z) {
  const fx = Math.min(FAR.nx - 1.001, Math.max(0, (x - FAR.x0) / FAR.dx)), fz = Math.min(FAR.nz - 1.001, Math.max(0, (z - FAR.z0) / FAR.dz));
  const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, n = FAR.nx;
  const a = HF[j * n + i], b = HF[j * n + i + 1], c = HF[(j + 1) * n + i], d = HF[(j + 1) * n + i + 1];
  return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
}
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// the elevation data alone (no pads, no river)
export function demHeight(x, z) {
  const m = Math.min(x - NEAR.x0, NX1 - x, z - NEAR.z0, NZ1 - z);   // distance inside the near grid
  if (m <= 0) return far(x, z);
  const w = smooth(0, 90, m);
  return w >= 1 ? near(x, z) : near(x, z) * w + far(x, z) * (1 - w);
}

// ---- the pads
export const APRON = 5;
// a building's pad: the elevation data's, or the solved ground's where the White Palace's levels reach (white-palace/levels.js)
export function padOf(b) {
  const x = b.poly.reduce((a, p) => a + p[0], 0) / b.poly.length, z = b.poly.reduce((a, p) => a + p[1], 0) / b.poly.length, q = palaceGround(x, z), h = capGround(x, z, b.pad);
  return q ? h + (q.y - h) * q.w : h;
}
const PADS = BUILDINGS.filter((b) => b.key !== 'white-palace' && b.key !== 'green-palace').map((b) => {
  const xs = b.poly.map((p) => p[0]), zs = b.poly.map((p) => p[1]);
  return { b, poly: b.poly, pad: padOf(b), x0: Math.min(...xs) - APRON, x1: Math.max(...xs) + APRON, z0: Math.min(...zs) - APRON, z1: Math.max(...zs) + APRON };
});
export function insidePoly(P, x, z) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i], b = P[j];
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
export function distToPoly(P, x, z) {   // to the outline (0 inside is not implied: test insidePoly first)
  let d = Infinity;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) d = Math.min(d, segDist(P[j][0], P[j][1], P[i][0], P[i][1], x, z));
  return d;
}
function segDist(ax, az, bx, bz, x, z) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  const t = L > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / L)) : 0;
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}
// the building whose pad holds (x, z), with its weight (1 on the pad, easing to 0 at the apron's edge)
export function padAt(x, z) {
  let best = null, bw = 0;
  for (const p of PADS) {
    if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) continue;
    const w = insidePoly(p.poly, x, z) ? 1 : 1 - smooth(0, APRON, distToPoly(p.poly, x, z));
    if (w > bw) { bw = w; best = p; }
  }
  return best ? { pad: best.pad, w: bw, building: best.b } : null;
}

// ---- the river's bed (open stretches only: OSM layer -1 runs in a culvert)
export const RIVER_W = 4, RIVER_D = 2, RIVER_BANK = 3;
const SEGS = [];
for (const r of RIVER) if (r.layer !== '-1') for (let i = 0; i < r.pts.length - 1; i++) {
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], m = RIVER_W / 2 + RIVER_BANK;
  SEGS.push({ ax, az, bx, bz, x0: Math.min(ax, bx) - m, x1: Math.max(ax, bx) + m, z0: Math.min(az, bz) - m, z1: Math.max(az, bz) + m });
}
export function riverDist(x, z) {
  let d = Infinity;
  for (const s of SEGS) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) d = Math.min(d, segDist(s.ax, s.az, s.bx, s.bz, x, z));
  return d;
}
export function riverCut(x, z) {
  const d = riverDist(x, z);
  if (d >= RIVER_W / 2 + RIVER_BANK) return 0;
  return RIVER_D * (1 - smooth(RIVER_W / 2, RIVER_W / 2 + RIVER_BANK, d));
}

// the ground: the data, levelled on the pads, the river cut in
export function groundY(x, z) {
  let h = capGround(x, z, demHeight(x, z));
  const p = padAt(x, z);
  if (p) h += (p.pad - h) * p.w;
  const q = palaceGround(x, z); if (q) h += (q.y - h) * q.w;   // round the White Palace: levels solved from its stairs
  const v = greenGround(x, z); if (v) h += (v.y - h) * v.w;   // the Green Palace's terrace
  return h - riverCut(x, z);
}
