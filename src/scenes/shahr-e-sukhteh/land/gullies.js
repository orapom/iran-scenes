// The gullies of the mound: lines traced from the satellite image (../plan/gullies.js) cut into the ground when it is drawn, with an uneven,
// broken edge, a steep side and a flat bed of silt; small rills run into them down the slope (by rule: too narrow for the image). Photos c2016-20, c2019-23.
import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { height as land } from './height.js';
import { GULLIES } from '../plan/gullies.js';
import { noise2, rng } from '../../../tex.js';
export const meta = { id: 'shahr-e-sukhteh/gullies', name: { fa: 'آبکندها', en: 'Gullies' }, kind: 'terrain', place: 'shahr-e-sukhteh', made: 'code', generator: 'src/scenes/shahr-e-sukhteh/gen/today-land.py', size: { w: 1800, d: 1900, h: 0.85 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#land'] };
const nA = noise2(271, 256), nB = noise2(638, 256), ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, S = 32;
// lines: { p: points, w: half width at the edge, h: depth, head, bed: a broad pale stream bed }
function unpack() {
  const b = atob(GULLIES), B = new Uint8Array(b.length); for (let i = 0; i < B.length; i++) B[i] = b.charCodeAt(i); const out = [], i8 = (v) => (v > 127 ? v - 256 : v);
  for (let i = 0; i < B.length;) { const w = B[i] / 40, n = B[i + 1] & 127, head = B[i + 1] > 127; let x = B[i + 2] | B[i + 3] << 8, z = B[i + 4] | B[i + 5] << 8; i += 6; const p = [[x / 10 - 1200, z / 10 - 1200]]; for (let k = 1; k < n; k++, i += 2) { x += i8(B[i]); z += i8(B[i + 1]); p.push([x / 10 - 1200, z / 10 - 1200]); } const bed = w > 5.5; out.push({ p, bed, head, w: bed ? Math.max(0.4, (w - 5.6) / 0.75 * 3.4) : 0.3 + w * 0.42, h: bed ? 0.12 + (w - 5.6) * 0.35 : Math.min(0.85, 0.28 + w * 0.2) }); }
  return out;
}
let LINES = null, grid = null; const cell = (i, j) => (i + 512) * 1024 + j + 512;
export function lines() {
  if (LINES) return LINES; LINES = unpack(); const r = rng(4021), more = [], fall = (x, z) => { const a = land(x + 5, z, 9) - land(x - 5, z, 9), b = land(x, z + 5, 9) - land(x, z - 5, 9), l = Math.hypot(a, b); return [a / (l || 1), b / (l || 1), l / 10]; };
  for (const L of LINES) for (let i = 1; i < L.p.length; i++) {
    const a = L.p[i - 1], b = L.p[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (r() > len / 4.2) continue; const t = r(); let x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; const side = r() < 0.5 ? 1 : -1, nx = -(b[1] - a[1]) / (len || 1) * side, nz = (b[0] - a[0]) / (len || 1) * side, n = 3 + (r() * 4 | 0), p = [[x, z]]; let dx = nx, dz = nz;
    for (let k = 0; k < n; k++) { const [gx, gz, s] = fall(x, z), up = Math.min(1, s * 12); dx = dx * 0.6 + gx * up * 0.6 + (r() - 0.5) * 0.9; dz = dz * 0.6 + gz * up * 0.6 + (r() - 0.5) * 0.9; const l = Math.hypot(dx, dz) || 1, st = 1.2 + r() * 1.5; x += dx / l * st; z += dz / l * st; p.push([x, z]); }
    more.push({ p: p.reverse(), w: 0.13 + r() * 0.2, h: 0.14 + r() * 0.24, head: true, small: true });
  }
  LINES.push(...more); return LINES;
}
function index() {
  grid = new Map(); for (const L of lines()) { const N = L.p.length; let run = 0; for (let i = 1; i < N; i++) { const a = L.p[i - 1], b = L.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k0 = L.head ? ss(0, 7, run + 0.4) : 1; run += l; const k1 = L.head ? ss(0, 7, run + 0.4) : 1, m = L.w * 1.5 + 1.2, s = { a, dx: b[0] - a[0], dz: b[1] - a[1], q: l * l || 1, w: L.w, h: L.h, k0, k1, bed: L.bed, m, x0: Math.min(a[0], b[0]) - m, x1: Math.max(a[0], b[0]) + m, z0: Math.min(a[1], b[1]) - m, z1: Math.max(a[1], b[1]) + m };
    for (let i2 = Math.floor(s.x0 / S); i2 <= s.x1 / S; i2++) for (let j2 = Math.floor(s.z0 / S); j2 <= s.z1 / S; j2++) { const c = cell(i2, j2), g = grid.get(c); if (g) g.push(s); else grid.set(c, [s]); } } }
}
// the cutter for a box at `res` metres a cell, or null: cut(x, z) fills { h: depth, bed: silt 0..1, side: broken earth 0..1 }
export function gullies(x0, z0, x1, z1, res) {
  if (res > 6 || x1 < -1100 || x0 > 1000 || z1 < -1150 || z0 > 1500) return null; if (!grid) index(); const set = new Set();
  for (let i = Math.floor(x0 / S); i <= x1 / S; i++) for (let j = Math.floor(z0 / S); j <= z1 / S; j++) for (const s of grid.get(cell(i, j)) || []) if (s.x1 > x0 && s.x0 < x1 && s.z1 > z0 && s.z0 < z1 && s.w * 2.2 > res) set.add(s);
  if (!set.size) return null; const L = [...set], o = { h: 0, bed: 0, side: 0, e: 9, bw: 0 }, fine = res < 0.2;   // e: metres to the brink (inside: less than 0), bw: how far from the brink the foot of the bank lies
  return (x, z) => {
    o.h = o.bed = o.side = o.bw = 0; o.e = 9; let e1 = -1, bite = 0, slump = 0;
    for (const s of L) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue; const px = x - s.a[0], pz = z - s.a[1], t = Math.min(1, Math.max(0, (px * s.dx + pz * s.dz) / s.q)), d = Math.hypot(px - s.dx * t, pz - s.dz * t); if (d > s.m) continue;
      if (e1 < 0) { e1 = (nA(x * 0.42, z * 0.42) - 0.5) * 1.1 + (res < 0.5 ? (nB(x * 1.9, z * 1.9) - 0.5) * 0.45 : 0) + 1; if (fine) { bite = (nB(x * 5.3, z * 5.3) - 0.5) * 0.13 + (nA(x * 15.7, z * 15.7) - 0.5) * 0.05; slump = ss(0.52, 0.7, nA(x * 0.62 + 40, z * 0.62)); } }   // (the edge breaks away in bites, large and small)
      const k = s.k0 + (s.k1 - s.k0) * t, w = s.w * (0.35 + 0.65 * k) * e1 + bite * Math.min(1, s.w * 2.5) * k;
      if (fine) {   // near by the earth breaks off short; here and there a piece has slid down and lies as a slope of clods
        const e = d - w, D = s.h * k; if (e > 0.4) continue; const bw = 0.03 + Math.min(0.5, w * 0.55) * slump + (s.bed ? 0.12 : 0), g = ss(0, -bw, e);
        const y = D * (g * (0.84 + 0.16 * ss(0, w * 0.7, -e - bw)) + 0.09 * (1 - ss(0, 0.4, e)) * (1 - g)) + slump * g * (1 - g) * (nB(x * 9, z * 9) - 0.5) * 0.3 * D; if (y > o.h) o.h = y;
        if (e < o.e) { o.e = e; o.bw = bw; } o.bed = Math.max(o.bed, ss(0, -0.12, e + bw) * k * (s.bed ? 1 : s.w < 0.34 ? 0.3 : 0.7)); o.side = Math.max(o.side, (1 - ss(0, 0.06, e)) * (1 - ss(0, 0.1, -e - bw)) * Math.min(1, D * 6)); continue;
      }
      const u = d / w, soft = Math.max(s.bed ? 0.12 : 0.22, res * 1.25 / w); if (u > 1 + soft * 1.6) continue;
      const g = 1 - ss(1 - soft, 1 + soft * 0.4, u), y = s.h * k * (g + 0.12 * (1 - ss(1, 1 + soft * 1.6, u)) * (1 - g)) * ss(s.w * 2.2, s.w * 0.9, res); if (y > o.h) o.h = y;
      o.bed = Math.max(o.bed, g * k * (s.bed ? 1 : s.w < 0.34 ? 0.3 : 0.7)); o.side = Math.max(o.side, 4 * g * (1 - g) * k * Math.min(1, s.h * 3));
    }
    return o;
  };
}
// is there a gully deep enough to be drawn in finer cells near this square?
export function deepIn(x0, z0, s, m) {
  if (!grid) index(); for (let i = Math.floor((x0 - m) / S); i <= (x0 + s + m) / S; i++) for (let j = Math.floor((z0 - m) / S); j <= (z0 + s + m) / S; j++) for (const q of grid.get(cell(i, j)) || []) if (q.h * Math.max(q.k0, q.k1) > 0.16 && q.x1 - q.m + q.w > x0 - m && q.x0 + q.m - q.w < x0 + s + m && q.z1 - q.m + q.w > z0 - m && q.z0 + q.m - q.w < z0 + s + m) return true; return false;
}
export function build() {   // alone (part viewer): 48 m of the slope at the western stream
  const x0 = -110, z0 = -260, n = 240, c = 0.2, g = new PlaneGeometry(n * c, n * c, n, n).rotateX(-Math.PI / 2), P = g.attributes.position, cut = gullies(x0, z0, x0 + n * c, z0 + n * c, c), y0 = land(x0 + 24, z0 + 24, 9);
  for (let i = 0; i < P.count; i++) { const x = x0 + 24 + P.getX(i), z = z0 + 24 + P.getZ(i); P.setY(i, land(x, z, c) - y0 - (cut ? cut(x, z).h : 0)); } g.computeVertexNormals(); return new Mesh(g, new MeshLambertMaterial({ color: '#ab906f' }));
}
