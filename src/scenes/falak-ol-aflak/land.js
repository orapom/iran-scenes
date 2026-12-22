// The hill and the way up it: the ground's height anywhere (a thin-plate surface through the measured heights of the
// towers' feet, the road and the park), the road's corridor cut into it, the paved yard before the gate, and what grows
// or lies where. Heights in the scene's metres (the park 0, the first court G0).
import { Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { TOWERS, WALLS, OUTLINE, ROAD, ROADW, YARD, G0, polyDist, outDist, S } from './plan.js';

export const meta = {
  id: 'falak-ol-aflak/land', name: { fa: 'تپه و راه دروازه', en: 'The hill and the road to the gate' },
  kind: 'terrain', place: 'falak-ol-aflak', made: 'code', size: { w: 300, d: 300, h: 19 },
  sources: ['NOTES.md#the-plan', 'NOTES.md#heights'], budget: { tris: 110000 },
};

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const YARD_H = -4.75;

// the nearest point of the road: [distance to its middle, height there, half width, side (+ left of the way up), distance along]
const RL = []; { let s = 0; for (let i = 0; i < ROAD.length; i++) { if (i) s += Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]); RL.push(s); } }
export const ROAD_LEN = RL[RL.length - 1];
export function roadAt(x, z) {
  let b = [1e9, 0, 0, 1, 0];
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [ax, az, ah] = ROAD[i], [bx, bz, bh] = ROAD[i + 1], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez;
    const t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / L2)), dx = x - ax - ex * t, dz = z - az - ez * t, d = Math.hypot(dx, dz);
    if (d < b[0]) b = [d, ah + (bh - ah) * t, ROADW[i] + (ROADW[i + 1] - ROADW[i]) * t, Math.sign(ex * dz - ez * dx) || 1, RL[i] + Math.sqrt(L2) * t];
  }
  return b;
}
// a point on the road at distance s along it, `off` metres to its side: [x, z, height, side's direction x, z]
export function roadPoint(s, off = 0) {
  let i = 0; while (i < ROAD.length - 2 && RL[i + 1] < s) i++;
  const t = (s - RL[i]) / (RL[i + 1] - RL[i]), a = ROAD[i], b = ROAD[i + 1];
  const dir = (k) => { const p = ROAD[Math.max(0, k)], q = ROAD[Math.min(ROAD.length - 1, k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const d0 = dir(i), dA = i ? dir(i - 1) : d0, dB = i < ROAD.length - 2 ? dir(i + 1) : d0;     // the turn is spread over the joints
  let ex = d0[0], ez = d0[1];
  if (t < 0.5) { const k = 0.5 - t; ex += (dA[0] - ex) * k; ez += (dA[1] - ez) * k; } else { const k = t - 0.5; ex += (dB[0] - ex) * k; ez += (dB[1] - ez) * k; }
  const l = Math.hypot(ex, ez), nx = -ez / l, nz = ex / l, w = ROADW[i] + (ROADW[i + 1] - ROADW[i]) * t, o = off * w;
  return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + nz * o, a[2] + (b[2] - a[2]) * t, nx, nz, w];
}

// the surface: control points [x, z, height over the court]
const CTRL = (() => {
  const c = [], put = (x, z, h) => { if (c.every((q) => Math.hypot(q[0] - x, q[1] - z) > 1.6)) c.push([x, z, h]); };
  for (let i = 0; i < ROAD.length; i++) { put(ROAD[i][0], ROAD[i][1], ROAD[i][2]); }
  // the foot of the long retaining wall, on the park's side of the road, and the bank beyond it
  for (const [x, z, h] of [[-42, 30, -19.7], [-24.5, 38.2, -19.4], [-7.6, 48.6, -18.6], [9.4, 59.2, -16.6], [17, 58, -16], [0, 58, -19], [-20, 50, -19.6], [10, 70, -17.6], [22, 62, -16.8], [4, 78, -19], [24, 76, -18.6], [38, 62, -18.2],
    [24, 47, -14.2], [30.5, 34, -13.6], [36.5, 23, -12.6], [42, 14, -11.6], [42, 5, -10.8], [44, 34, -16.6], [54, 16, -15.8], [50, -8, -14.4], [60, -20, -17.4]]) put(x, z, h);
  // the slope under the great tower, between its foot and the long wall
  for (const [x, z, h] of [[-1, 17, -9.7], [6.5, 13.4, -8.0], [-9.5, 13, -10.4], [2, 26, -11.6], [2, 38, -13.9], [-14, 24, -13.2], [-16, 32, -15.8], [-28, 18, -15.6], [-34, 26, -18.4], [12, 20, -8.6], [14, 34, -11.6], [20, 12, -7.6]]) put(x, z, h);
  // the feet of the towers and walls
  const cx = 0.5 * (S(100, 250)[0] + S(700, 300)[0]), cz = 0.5 * (S(100, 250)[1] + S(700, 300)[1]);
  for (const t of TOWERS) {
    const [x, z] = S(...t.c);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, qx = x + Math.cos(a) * (t.r0 + 0.8), qz = z + Math.sin(a) * (t.r0 + 0.8); if (polyDist(OUTLINE, qx, qz) > 0.3 && roadAt(qx, qz)[0] > 5 && polyDist(YARD, qx, qz) > 3) put(qx, qz, t.foot); }
  }
  for (const w of WALLS) if (w.id !== 'gate' && w.id !== 'curtain' && w.id !== '8-in') for (let i = 0; i < w.p.length - 1; i++) {
    const [ax, az] = S(...w.p[i]), [bx, bz] = S(...w.p[i + 1]), mx = (ax + bx) / 2, mz = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az);
    let nx = -(bz - az) / l, nz = (bx - ax) / l; if (polyDist(OUTLINE, mx + nx * 2, mz + nz * 2) < 0) { nx = -nx; nz = -nz; }
    put(mx + nx, mz + nz, w.foot);
  }
  // down to the town on every side: steep rock behind, the river's bank to the right
  for (let k = 0; k < 26; k++) {
    const a = k / 26 * 6.2832, ux = Math.cos(a), uz = Math.sin(a);
    for (let r = 10; r < 130; r += 1) { const x = cx + ux * r, z = cz + uz * r, d = polyDist(OUTLINE, x, z); if (d < 22) continue; if (z < 0) { put(x, z, -16.8); put(x + ux * 16, z + uz * 16, -19); } break; }
  }
  for (const [x, z] of [[-60, 40], [-75, 5], [-85, -40], [-70, -95], [-20, -125], [40, -110], [75, -60], [85, -10], [80, 45], [60, 80], [20, 92], [-15, 85], [-45, 70]]) put(x, z, -19);
  return c;
})();
// thin-plate spline through them
const TPS = (() => {
  const n = CTRL.length, m = n + 3, A = Array.from({ length: m }, () => new Float64Array(m + 1)), U = (r2) => (r2 < 1e-9 ? 0 : r2 * Math.log(r2));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) A[i][j] = U((CTRL[i][0] - CTRL[j][0]) ** 2 + (CTRL[i][1] - CTRL[j][1]) ** 2);
    A[i][i] += 60; A[i][n] = A[n][i] = 1; A[i][n + 1] = A[n + 1][i] = CTRL[i][0]; A[i][n + 2] = A[n + 2][i] = CTRL[i][1]; A[i][m] = CTRL[i][2];
  }
  for (let c = 0; c < m; c++) {
    let p = c; for (let k = c + 1; k < m; k++) if (Math.abs(A[k][c]) > Math.abs(A[p][c])) p = k; [A[c], A[p]] = [A[p], A[c]];
    for (let k = 0; k < m; k++) if (k !== c) { const f = A[k][c] / A[c][c]; if (f) for (let q = c; q <= m; q++) A[k][q] -= f * A[c][q]; }
  }
  const w = A.map((q, i) => q[m] / q[i]);
  return (x, z) => { let s = w[n] + w[n + 1] * x + w[n + 2] * z; for (let i = 0; i < n; i++) s += w[i] * U((x - CTRL[i][0]) ** 2 + (z - CTRL[i][1]) ** 2); return s; };
})();
const BX = { x0: -96, x1: 96, z0: -136, z1: 102, c: 3 }, BN = (BX.x1 - BX.x0) / BX.c + 1, BM = Math.floor((BX.z1 - BX.z0) / BX.c) + 1;
let base = null;
function surface(x, z) {
  if (!base) { base = new Float32Array(BN * BM); for (let j = 0; j < BM; j++) for (let i = 0; i < BN; i++) base[j * BN + i] = TPS(BX.x0 + i * BX.c, BX.z0 + j * BX.c); }
  const e = Math.max(BX.x0 - x, x - BX.x1, BX.z0 - z, z - BX.z1);
  const fx = Math.min(BN - 2.001, Math.max(1, (x - BX.x0) / BX.c)), fz = Math.min(BM - 2.001, Math.max(1, (z - BX.z0) / BX.c)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const row = (q) => { const k = q * BN + i; return cr(base[k - 1], base[k], base[Math.min(k + 1, q * BN + BN - 1)], base[Math.min(k + 2, q * BN + BN - 1)], u); };
  const h = cr(row(j - 1), row(j), row(j + 1), row(Math.min(BM - 1, j + 2)), v);
  return e > -12 ? h + (-19 - h) * smooth(-12, 0, e) : h;
}

export function makeLand({ noise, fbm }) {
  const inYard = (x, z) => polyDist(YARD, x, z);
  // the natural hill with its roughness, before the road and the castle
  const hillAt = (x, z) => {
    const h = Math.max(-19.1, surface(x, z)), up = smooth(-19, -15, h);
    return G0 + h + ((fbm(noise, x * 0.05, z * 0.05, 4) - 0.5) * 1.7 + (fbm(noise, x * 0.23 + 5, z * 0.23, 3) - 0.5) * 0.5) * up * smooth(0, 5, outDist(x, z));
  };
  const heightAt = (x, z) => {
    let y = hillAt(x, z);
    if (z > 95) return Math.min(y, 0);
    const [rd, rh, rw, side] = roadAt(x, z), yd = inYard(x, z), od = outDist(x, z);
    const ry = G0 + rh;
    if (yd < 1.2) { const k = smooth(1.2, 0.2, yd); y += (G0 + YARD_H - 0.12 - y) * k; }
    if (rd < rw + 1.4) {
      const e = rd - rw;
      if (e < (side > 0 && rh < -6 ? -0.9 : 0)) y = ry - 0.12;
      else { const k = smooth(1.4, 0.35, e), drop = side > 0 && rh < -6; if (drop) y = Math.min(y, ry - 1.5); else if (!(yd < 0.3)) y += (ry - 0.12 - y) * k; }
    }
    if (od < -0.9) y = G0 - 6.5;      // under the castle: below every floor
    return y;
  };
  // what is where: 'court' under the castle, 'pave' the road and the yard, 'top' the planted slope between the walls and
  // the long retaining wall, 'ivy' the bank below it, 'dry' the bare sides of the hill, 'park'
  const lineZ = (x) => { for (let i = 0; i < 5; i++) if (x < ROAD[i + 1][0]) { const a = ROAD[i], b = ROAD[i + 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return ROAD[5][1]; };
  const zoneAt = (x, z) => {
    if (outDist(x, z) < -0.3) return 'court';
    const [rd, , rw] = roadAt(x, z); if (rd < rw + 0.55 || inYard(x, z) < 0.3) return 'pave';
    const y = hillAt(x, z);
    if (x > ROAD[0][0] && x < 40 && z > 1 && z < lineZ(x) && !(x > 24 && z > 40 - (x - 24) * 2)) return 'top';
    if (x > -60 && x < 27 && z >= lineZ(x) && z < 84) return 'ivy';
    if (y < 0.9 && (z > 60 || Math.abs(x) > 70 || z < -110)) return 'park';
    return z > 76 ? 'park' : 'dry';
  };
  return { hillAt, heightAt, zoneAt, inYard, lineZ };
}
// alone, for the part viewer: the hill as a bare surface
export function build({ noise2, fbm }) {
  const { heightAt } = makeLand({ noise: noise2(9, 64), fbm }), g = new PlaneGeometry(200, 220, 160, 176).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i) - 10));
  g.computeVertexNormals(); return new Mesh(g, new MeshStandardMaterial({ color: 0x8a7d62, roughness: 1 }));
}
