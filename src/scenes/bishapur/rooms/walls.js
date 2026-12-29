// The rubble walls of the rooms round the columns: each wall of the plan as one broken mass, its faces bulging and set with the stones' own
// relief, its top worn down in dips, breaks and steps, with loose stones and grass on it and fallen stones at its foot (b041, b023, b079, f339).
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, IcosahedronGeometry, Mesh } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../site.js';
import { rubble, rubbleMat, TILE } from './rubble-tex.js';
import { WAYS } from './plan.js';

export const meta = { id: 'bishapur/rooms-walls', name: { fa: 'دیوارهای لاشه‌سنگی اتاق‌های پیرامون ستون‌ها', en: 'Rubble walls of the rooms round the columns' }, kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 48, d: 42, h: 3.6 }, sources: ['NOTES.md#round-the-columns', 'p2-plan9', 'b010', 'b023', 'b041', 'f339'], budget: { tris: 420000 } };
// in a way through no stone may stand
const way = (x, z) => WAYS.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.8);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export class Mass {
  constructor(rnd, ground) { this.rnd = rnd; this.g = ground; this.P = []; this.N = null; this.UV = []; this.C = []; this.I = []; this.stones = []; this.tufts = []; this.T = rubble(); }
  // a sheet of points at(i, j) -> [x, y, z, u, v (metres along the masonry), tone, earth 0-1, core 0-1 (0: the laid face, 1: the wall's bare inside)]; skip(i, j): leave that square out; flip: the other side is seen
  // arc: lay the masonry out by the sheet's own length over its ups and downs, so that nothing stretches on steep places
  sheet(ni, nj, at, flip = false, skip = null, arc = false) {
    const b = this.P.length / 3, q = []; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) q.push(at(i, j));
    if (arc) { const d = (m, n) => Math.hypot(q[m][0] - q[n][0], q[m][1] - q[n][1], q[m][2] - q[n][2]), W = ni + 1, u0 = q[0][3], v0 = q[0][4]; let u = u0, v = v0; const U = [u], V = [v]; for (let i = 1; i <= ni; i++) { let s = 0; for (let j = 0; j <= nj; j++) s += d(j * W + i, j * W + i - 1); U.push(u += s / (nj + 1)); } for (let j = 1; j <= nj; j++) { let s = 0; for (let i = 0; i <= ni; i++) s += d(j * W + i, (j - 1) * W + i); V.push(v += s / (ni + 1)); } for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { q[j * W + i][3] = U[i]; q[j * W + i][4] = V[j]; } }
    for (const [x, y, z, u, v, t = 1, e = 0, k = 1] of q) { this.P.push(x, y, z); this.UV.push(u / TILE, v / TILE); this.C.push(t * (1 - e) + 0.62 * e, t * 0.985 * (1 - e) + 0.58 * e, t * 0.96 * (1 - e) + 0.45 * e, k); }
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { if (skip && skip(i, j)) continue; const a = b + j * (ni + 1) + i, c = a + ni + 1; flip ? this.I.push(a, c, a + 1, a + 1, c, c + 1) : this.I.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  tuft(x, y, z, s, green) { this.tufts.push([x, y, z, s, this.rnd() * 6.3, green]); }
  stone(x, y, z, s, flat = 0.65, tone = 1) { const r = this.rnd; if (way(x, z)) return; this.stones.push([x, y, z, s * (0.85 + r() * 0.6), s * flat * (0.8 + r() * 0.4), s * (0.75 + r() * 0.4), (r() - 0.5) * 0.7, r() * 6.3, (r() - 0.5) * 0.7, tone * (0.72 + r() * 0.36), r()]); }
  // a stone standing proud of a face: laid along it (yaw), out of it by a few centimetres
  proud(x, y, z, yaw, s, d = 0.16) { const r = this.rnd; if (way(x, z)) return; this.stones.push([x, y, z, s * (0.9 + r() * 0.5), s * (0.55 + r() * 0.4), d, (r() - 0.5) * 0.3, yaw + (r() - 0.5) * 0.3, (r() - 0.5) * 0.6, 0.84 + r() * 0.3, r(), 1]); }
  // a wall in metres: from a to b, t thick, its top over the paving, how broken, which ends run on; o.step: the mesh's step
  wall(ax, az, bx, bz, t, top, broken = 0.4, on = 3, o = {}) {
    broken = Math.min(0.75, broken + (o.sound ? 0 : 0.1));
    const r = this.rnd, L = Math.hypot(bx - ax, bz - az); if (L < 0.2) return;
    const dx = (bx - ax) / L, dz = (bz - az) / L, nx = -dz, nz = dx, sd = r() * 60, st = o.step ?? 0.13, n = Math.max(2, Math.ceil(L / st)), lean = (r() - 0.5) * 0.1, tone = 0.92 + r() * 0.16, gy = this.g;
    const G = [-1, 1].map((s) => Array.from({ length: n + 1 }, (_, i) => { const u = L * i / n, w = s * (t / 2 + 0.12); return gy(ax + dx * u + nx * w, az + dz * u + nz * w); })), low = Math.min(...G[0], ...G[1]);
    // the top: long dips, breaks down to half, stones gone; lower where the wall ends free
    const topAt = (u, w = 0) => { const h = top - low, a = fbm(u * 0.24 + sd, sd * 0.7, 3), b = fbm(u * 0.5 + sd * 3.1, 9.1, 2), q = fbm(u * 2.3 + sd, w * 2.2 + 4, 2), e = Math.min(on & 1 ? 9 : u, on & 2 ? 9 : L - u); let y = h * (1 - broken * cl((a - 0.4) * 2.6)); if (b > 0.6) y *= 1 - broken * cl((b - 0.6) * 5, 0, 0.8); y *= 0.26 + 0.74 * cl(e / 1.7 + (fbm(e * 1.7 + sd, 2, 2) - 0.5) * 0.3); return low + Math.max(0.12, Math.floor(y / 0.17) * 0.17 * 0.5 + y * 0.5 + (q - 0.5) * 0.32); };
    // where the laid face has come away and the core lies bare: towards the top, at free ends, in patches
    const bare = (u, y, s, T = topAt(u, s)) => { const e = Math.min(on & 1 ? 9 : u, on & 2 ? 9 : L - u); return cl((fbm(u * 0.42 + sd * 5 + s * 13, y * 0.5 + 2, 3) - 0.53 + broken * 0.12) * 6 + cl(1 - (T - y) / 0.4) * 0.45 + cl(1 - e / 0.6) * 0.7); };
    const skew = r() * TILE, swell = (u, y, s) => (fbm(u * 0.4 + sd + s * 9, y * 0.55, 2) - 0.5) * 0.2;
    for (const s of [-1, 1]) {
      const g = G[(s + 1) / 2]; let nv = 2; for (let i = 0; i <= n; i++) nv = Math.max(nv, Math.ceil((topAt(L * i / n) - g[i] + 0.2) / st)); nv = Math.min(nv, 30);
      const y0 = g.map((v) => v - 0.2), tops = y0.map((_, i) => topAt(L * i / n, s)), Y = (i, j) => { const T = tops[i]; return Math.min(T, y0[i] + (T - y0[i]) * j / nv); }, buried = (i) => tops[i] < g[i] + 0.02;   // (the top once for each column of points, not for each point)
      this.sheet(n, nv, (i, j) => {
        const u = L * i / n, y = Y(i, j), uu = u + skew + (s > 0 ? 1.3 : 0), c = bare(u, y, s, tops[i]), h = this.T.relief(uu / TILE, y / TILE, c), k = j / nv, foot = cl((g[i] + 0.35 - y) / 0.35), w = s * (t / 2 + swell(u, y, s) + (h - 0.5) * 0.15 - c * (0.07 + 0.16 * cl(fbm(u * 1.3 + sd, y * 1.2 + s, 2) - 0.35)) + lean * s * k - 0.07 * cl((j - nv + 1)) + foot * 0.05);
        return [ax + dx * u + nx * w, y, az + dz * u + nz * w, uu, y, tone * (0.94 + (fbm(u * 0.9 + sd, y * 0.8, 2) - 0.5) * 0.44), cl(foot * 0.6 + cl((fbm(u * 0.5 + sd * 2, y * 0.9 + 3, 3) - 0.56) * 5) * 0.3), c];
      }, s > 0 ? false : true, (i) => buried(i) && buried(i + 1));
    }
    // single stones standing out of the face, in its courses (b049, b070): more where the mortar has washed away, few in the bare core
    const yaw = -Math.atan2(dz, dx); for (const s of [-1, 1]) for (let k = Math.round(L * (top - low) * (o.step ? 0.8 : 2.6)); k > 0; k--) { const u = r() * L, T = topAt(u, s), y = low + r() * (T - low), i = Math.round(u / L * n), q = 0.1 + Math.pow(r(), 1.8) * 0.17, c = bare(u, y, s); if (y < G[(s + 1) / 2][i] - 0.03 || y > T - 0.04 || (c > 0.5 ? r() < 0.55 : fbm(u * 0.6 + sd * 4 + s * 7, y * 0.7, 2) < 0.4)) continue; const w = s * (t / 2 + swell(u, y, s) - 0.055 + r() * 0.04 - c * 0.1) + lean * (y - low) / (top - low); this.proud(ax + dx * u + nx * w, y, az + dz * u + nz * w, yaw, c > 0.5 ? q * 0.7 : q); }
    for (const [e, bit] of [[0, 1], [1, 2]]) if (!(on & bit)) for (let k = Math.round((topAt(e ? L : 0) - low) * t * 26); k > 0; k--) { const u = (e ? L : 0) + (e ? 1 : -1) * (r() * 0.16 - 0.05), w = (r() - 0.5) * t, y = low + r() * (topAt(e ? L : 0, w / t * 2) - low); this.stone(ax + dx * u + nx * w, y, az + dz * u + nz * w, 0.13 + r() * 0.2, 0.7); }
    const nw = Math.max(2, Math.round(t / 0.17));
    this.sheet(n, nw, (i, j) => { const u = L * i / n, w = (j / nw - 0.5) * (t - 0.1) + (swell(u, topAt(u), j < nw / 2 ? -1 : 1)) * (j === 0 ? -1 : j === nw ? 1 : 0), y = topAt(u, (j / nw - 0.5) * 2) + (j && j < nw ? (fbm(u * 2.1 + sd, w * 3, 2) - 0.42) * 0.22 : 0); return [ax + dx * u + nx * w, y, az + dz * u + nz * w, u + skew, w + sd, 0.95, cl((fbm(u * 0.8 + sd, w + 7, 2) - 0.42) * 2.4, 0, 0.75)]; }, true, null, true);
    for (const e of [0, 1]) {   // the ends: broken across (closed too where the wall runs on into another, which may be the lower one)
      const i = e ? n : 0, u = e ? L : 0, d = e ? 1 : -1, m = 7, door = WAYS.some((p) => Math.hypot(p[0] - ax - dx * u, p[1] - az - dz * u) < 0.9), T0 = topAt(u), g0 = Math.min(G[0][i], G[1][i]) - 0.2; this.sheet(nw, m, (a, b) => { const w = (a / nw - 0.5) * (t - 0.02), y = g0 + (T0 - 0.35 * Math.pow(Math.abs(w / t * 2), 3) - Math.max(0, fbm(w * 3.1 + sd, 5, 2) - 0.35) * 0.8 - g0) * b / m, h = this.T.relief((w + sd) / TILE, y / TILE), q = (h - 0.45) * 0.12 + (fbm(w * 2 + sd, y * 1.4, 2) - 0.5) * 0.6 * (b ? 1 : 0.3), o2 = d * (door ? Math.min(-0.08, q * 0.4 - 0.08) : q); return [ax + dx * (u + o2) + nx * w, y, az + dz * (u + o2) + nz * w, w + sd, y, tone, cl((g0 + 0.5 - y) / 0.4, 0, 0.6)]; }, !!e, null, true); }
    // loose stones and grass on the top, fallen ones at the foot
    for (let u = 0.1; u < L; u += 0.1 + r() * 0.17) { const w = (r() - 0.5) * (t - 0.12), y = topAt(u, w / t * 2), x = ax + dx * u + nx * w, z = az + dz * u + nz * w; if (r() < 0.75) this.stone(x, y - 0.05, z, 0.13 + Math.pow(r(), 1.6) * 0.26); if (r() < 0.42) this.tuft(x + (r() - 0.5) * 0.2, y - 0.02, z + (r() - 0.5) * 0.2, 0.5 + r() * 0.8, r() < 0.45); }
    for (let k = Math.round(L * (o.step ? 1 : 2.2 + broken * 4)); k > 0; k--) { const u = r() * L, s = r() < 0.5 ? -1 : 1, w = s * (t / 2 + 0.06 + Math.pow(r(), 1.7) * 0.75), x = ax + dx * u + nx * w, z = az + dz * u + nz * w, q = 0.07 + Math.pow(r(), 2.2) * 0.27; if (WAYS.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.8)) continue; this.stone(x, gy(x, z) + q * 0.12, z, q); for (let m = 0; m < 2; m++) if (r() < 0.7) { const a = x + (r() - 0.5) * 0.5, b = z + (r() - 0.5) * 0.5; this.tuft(a, gy(a, b) - 0.02, b, 0.6 + r() * 1.0, r() < 0.65); } }
    // here and there a piece has come down: a heap of its stones against the foot (f339, b070)
    if (!o.step && !o.sound) for (let u = 0.8 + r() * 3; u < L - 0.6; u += 2.6 + r() * 4) { const s = r() < 0.5 ? -1 : 1, R2 = 0.4 + r() * 0.5, H2 = R2 * (0.45 + r() * 0.25), cx = ax + dx * u + nx * s * (t / 2 + R2 * 0.35), cz = az + dz * u + nz * s * (t / 2 + R2 * 0.35); if (WAYS.some((p) => Math.hypot(p[0] - cx, p[1] - cz) < 1.5) || Math.hypot(cx, cz) < 5.2) continue; const hy = (x, z) => H2 * Math.pow(Math.max(0, 1 - Math.hypot((x - cx) * dx + (z - cz) * dz, ((x - cx) * nx + (z - cz) * nz) * 1.4) / (R2 * 1.45)), 1.15), M3 = 14;
      this.sheet(M3, 5, (i, j) => { const a = i / M3 * 6.2832, q = R2 * 1.5 * j / 5, x = cx + dx * Math.cos(a) * q + nx * Math.sin(a) * q / 1.4, z = cz + dz * Math.cos(a) * q + nz * Math.sin(a) * q / 1.4; return [x, gy(x, z) + hy(x, z) - 0.05 + (fbm(x * 3, z * 3, 2) - 0.5) * 0.08, z, x + sd, z, 0.9, 0.35]; });
      for (let k = Math.round(R2 * 60); k > 0; k--) { const a = r() * 6.3, q = Math.pow(r(), 0.7) * R2 * 1.5, x = cx + dx * Math.cos(a) * q + nx * Math.sin(a) * q / 1.4, z = cz + dz * Math.cos(a) * q + nz * Math.sin(a) * q / 1.4; this.stone(x, gy(x, z) + hy(x, z), z, 0.09 + Math.pow(r(), 2) * 0.24); } }
  }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.UV, 2)); g.setAttribute('color', new Float32BufferAttribute(this.C, 4)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}
// one wall alone
export function build(ctx = {}) { const B = new Mass(ctx.rng ? ctx.rng(5) : Math.random, () => 0); B.wall(-3, 0, 3, 0, 0.7, 2.4, 0.5, 0); return new Mesh(B.geometry(), rubbleMat()); }
// flat faces, each with its own light: broken stone has edges
const facets = (g) => { const f = g.toNonIndexed(); f.deleteAttribute('normal'); f.computeVertexNormals(); return f; };
const hash = (seed) => (k) => { const s = Math.sin(seed * 91.7 + k * 37.3) * 43758.5; return s - Math.floor(s); };
// a loose stone: split limestone, five to nine flats struck off a lump
export function cobble(seed, det) {
  let g = new IcosahedronGeometry(0.5, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); const p = g.attributes.position, h = hash(seed);
  const cuts = Array.from({ length: 9 }, (_, k) => { const a = h(k) * 6.283, b = (h(k + 9) - 0.5) * 2.6; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.2 + h(k + 20) * 0.17]; });
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 0.95 + fbm(x * 2.4 + seed * 7.3, y * 2.4 + z * 1.9 + seed, 2) * 0.24; x *= n; y *= n; z *= n; for (const [a, b, c, d] of cuts) { const t = x * a + y * b + z * c - d; if (t > 0) { x -= a * t; y -= b * t; z -= c * t; } } p.setXYZ(i, x, y, z); }
  return facets(g);
}
// a stone of the face: a rough block, its corners knocked, its front (+z and -z) bulging
export function block(seed) {
  let g = new BoxGeometry(1, 1, 1, 2, 2, 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); const p = g.attributes.position, h = hash(seed + 40);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const c = Math.abs(x) + Math.abs(y), k = c > 0.9 ? 0.78 + h(i) * 0.16 : c > 0.4 ? 0.92 + h(i) * 0.12 : 1; p.setXYZ(i, x * k + (h(i + 30) - 0.5) * 0.1, y * k + (h(i + 60) - 0.5) * 0.1, z * (c > 0.9 ? 0.72 : c > 0.4 ? 0.88 : 1.15) + (h(i + 90) - 0.5) * 0.12); }
  return facets(g);
}
