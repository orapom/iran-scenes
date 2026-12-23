// The ground drawn: square tiles of 48 x 48 cells, halved again and again toward the eye (from 98 km down to 6 m), finer
// where there is a dig. A tile is made when it is wanted, a few milliseconds' worth a frame, and stands in for its
// quarters until all four are there; skirts hide the steps between sizes.
import { BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from 'three';
import { alone } from './alone.js';
export const meta = { id: 'shahr-e-sukhteh/ground', name: { fa: 'زمین تپه و دشت', en: 'The mound and the plain' }, kind: 'terrain', place: 'shahr-e-sukhteh', made: 'code', size: { w: 98304, d: 98304, h: 1560 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#land'], budget: { tris: 1500000 } };
const N = 48, V = N + 1, M = V + 2, ROOT = 98304;
let index = null;
function indices() {
  if (index) return index; const id = [], at = (i, j) => j * V + i;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); if ((i + j) & 1) id.push(a, c, b, b, c, d); else id.push(a, c, d, a, d, b); }
  let s = V * V; const edge = (f, flip) => { for (let k = 0; k < N; k++) { const a = f(k), b = f(k + 1), c = s + k, d = s + k + 1; if (flip) id.push(a, b, c, b, d, c); else id.push(a, c, b, b, c, d); } s += V; };
  edge((k) => at(k, 0), true); edge((k) => at(k, N), false); edge((k) => at(0, k), false); edge((k) => at(N, k), true);
  return (index = new BufferAttribute(new Uint16Array(id), 1));
}
export function makeTerrain(G, mat, { split = 1, fine = 2.8, near = 1.5, leaf = 3 } = {}) {
  const group = new Group(); group.name = 'ground'; const tiles = new Map(), Y = new Float32Array(M * M), XZ = new Float32Array(M * M * 2), SL = new Float32Array(V * V * 3); let shown = [], frame = 0, made = 0;
  const finest = (x, z, s) => { let c = 9; for (const f of G.fields) if (f.c < c && f.x1 > x && f.x0 < x + s && f.z1 > z && f.z0 < z + s) c = f.c; return c; };   // the finest dig under a square: its tiles need not be finer
  const digs = (x, z, s) => G.fields.some((f) => f.x1 > x && f.x0 < x + s && f.z1 > z && f.z0 < z + s);
  // a vertex near the brink of a gully is moved onto it, or onto the foot of the bank: the broken edge is a line of its own and not the steps of the grid
  const E = 0.03; function snap(cut, x, z, c) {
    let u = cut(x, z), e = u.e; const bw = u.bw; if (e > c * 0.8 || e < -c * 2.4) return null; const gx = Math.min(1, cut(x + E, z).e) - Math.min(1, cut(x - E, z).e), gz = Math.min(1, cut(x, z + E).e) - Math.min(1, cut(x, z - E).e), l = Math.hypot(gx, gz); if (l < E) return null;
    const nx = gx / l, nz = gz / l, slope = l / (2 * E), t = e / (c * (Math.abs(nx) + Math.abs(nz))); let to; if (Math.abs(t) <= 0.5) to = 0.012; else if (t < 0 && t > -1.55 && bw < c * 1.3) to = -bw - 0.012; else return null;
    const m = Math.max(-c * 1.6, Math.min(c * 1.6, (to - e) / Math.max(0.7, slope))); return [x + nx * m, z + nz * m];
  }
  // the same for the upper edge of a wall
  function snapWall(D, x, z, c) {
    const b = Math.max(0.065, c * 0.55), e = D(x, z) - b; if (Math.abs(e) > c * 0.75) return null; const q = Math.max(0.1, c), gx = D(x + q, z) - D(x - q, z), gz = D(x, z + q) - D(x, z - q), l = Math.hypot(gx, gz); if (l < q || l > q * 3) return null;
    const nx = gx / l, nz = gz / l; if (Math.abs(e) > c * 0.5 * (Math.abs(nx) + Math.abs(nz))) return null; return [x - nx * e, z - nz * e];
  }
  function make(x0, z0, s) {
    const c = s / N, rd = G.reader(x0 - c, z0 - c, x0 + s + c, z0 + s + c, c), n = V * V + 4 * V, P = new Float32Array(n * 3), Q = new Int8Array(n * 3), A = new Uint8Array(n * 4), L = new Uint8Array(n * 2); SL.fill(0);
    let lo = 1e9, hi = -1e9;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      let x = x0 + (i - 1) * c, z = z0 + (j - 1) * c; if (rd.edge) { const w = snap(rd.edge, x, z, c); if (w) { x = w[0]; z = w[1]; } } if (rd.wall) { const w = snapWall(rd.wall, x, z, c); if (w) { x = w[0]; z = w[1]; } } XZ[(j * M + i) * 2] = x; XZ[(j * M + i) * 2 + 1] = z; const inn = i > 0 && j > 0 && i < M - 1 && j < M - 1;
      if (!inn) { Y[j * M + i] = rd(x, z); continue; }
      const o = rd(x, z, true), q = (j - 1) * V + i - 1; Y[j * M + i] = o.y; if (o.y < lo) lo = o.y; if (o.y > hi) hi = o.y;
      P[q * 3] = x - x0; P[q * 3 + 1] = o.y; P[q * 3 + 2] = z - z0; A[q * 4] = o.coat * 255; A[q * 4 + 1] = o.salt * 255; A[q * 4 + 2] = o.raw * 255; A[q * 4 + 3] = o.way * 127; L[q * 2] = o.ao * 255; L[q * 2 + 1] = o.torn * 255; if (o.sl) { SL[q * 3] = o.sl; SL[q * 3 + 1] = o.nx; SL[q * 3 + 2] = o.nz; }
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const m = (j + 1) * M + i + 1, w = (j * V + i) * 3, a = SL[w] * 2 * c, q = (j * V + i) * 3;
      if ((rd.edge || rd.wall) && !a) { const ax = XZ[m * 2 + 2] - XZ[m * 2 - 2], ay = Y[m + 1] - Y[m - 1], az = XZ[m * 2 + 3] - XZ[m * 2 - 1], bx = XZ[(m + M) * 2] - XZ[(m - M) * 2], by = Y[m + M] - Y[m - M], bz = XZ[(m + M) * 2 + 1] - XZ[(m - M) * 2 + 1], ux = by * az - bz * ay, uy = bz * ax - bx * az, uz = bx * ay - by * ax, k = 127 / (Math.hypot(ux, uy, uz) || 1); Q[q] = ux * k; Q[q + 1] = uy * k; Q[q + 2] = uz * k; continue; }
      const dx = a ? a * SL[w + 1] : Y[m + 1] - Y[m - 1], dz = a ? a * SL[w + 2] : Y[m + M] - Y[m - M], k = 127 / Math.hypot(dx, 2 * c, dz); Q[q] = -dx * k; Q[q + 1] = 2 * c * k; Q[q + 2] = -dz * k; }
    let t = V * V; const sk = Math.max(s <= 192 && digs(x0, z0, s) ? 1.8 : rd.edge ? 0.7 : 0.25, c * 2.5);
    for (const f of [(k) => k, (k) => N * V + k, (k) => k * V, (k) => k * V + N]) for (let k = 0; k < V; k++, t++) { const a = f(k); for (let e = 0; e < 3; e++) { P[t * 3 + e] = P[a * 3 + e]; Q[t * 3 + e] = Q[a * 3 + e]; } P[t * 3 + 1] -= sk; for (let e = 0; e < 4; e++) A[t * 4 + e] = A[a * 4 + e]; L[t * 2] = L[a * 2]; L[t * 2 + 1] = L[a * 2 + 1]; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(Q, 3, true)); g.setAttribute('aS', new BufferAttribute(A, 4, true)); g.setAttribute('aL', new BufferAttribute(L, 2, true)); g.setIndex(indices());
    g.boundingSphere = new Sphere(new Vector3(s / 2, (lo + hi) / 2, s / 2), Math.hypot(s * 0.7072, (hi - lo) / 2 + sk));
    const m = new Mesh(g, mat); m.position.set(x0, 0, z0); m.updateMatrix(); m.matrixAutoUpdate = false; m.receiveShadow = s <= 384; m.castShadow = s <= 48; m.visible = false; group.add(m); made++;
    return { m, lo, hi };
  }
  const key = (x, z, s) => `${x},${z},${s}`;
  // the tiles for an eye; `ms`: how long it may work now. true when something new is shown
  function update(eye, ms = 4) {
    const t0 = performance.now(), want = []; frame++; let busy = false;
    const get = (x, z, s, force) => { const k = key(x, z, s); let t = tiles.get(k); if (!t && (force || performance.now() - t0 < ms)) { t = make(x, z, s); tiles.set(k, t); } if (t) t.used = frame; else busy = true; return t; };
    // the tiles that cover this square, or null when they are not all there. `under`: a larger tile can stand in for it; where
    // none can, the square's own tile is made whatever the time, so the ground never has a hole
    const up = eye.y - G.height(eye.x, eye.z), wide = up > 60 ? 0.72 : up > 15 ? 0.85 : 1;   // from the air larger tiles will do
    const visit = (x, z, s, under) => {
      let t = tiles.get(key(x, z, s)); const dx = Math.max(x - eye.x, 0, eye.x - x - s), dz = Math.max(z - eye.z, 0, eye.z - z - s), dy = Math.max(0, eye.y - (t ? t.hi : 20)), d = Math.hypot(dx, dy, dz);
      if (s > leaf && d < s *  (s <= 6 ? (finest(x, z, s) < 0.3 ? near : G.gully && G.gully(x, z, s) ? 0.8 : 0) : s <= 48 && s > finest(x, z, s) * N * 1.2 ? fine * wide : split * wide)) {
        if (!t && !under) t = get(x, z, s, true); if (t) t.used = frame; const h = s / 2, out = []; let ok = true;
        for (const [a, b] of [[0, 0], [h, 0], [0, h], [h, h]]) { const r = visit(x + a, z + b, h, true); if (r) out.push(...r); else ok = false; } return ok ? out : t ? [t] : null;
      }
      const o = get(x, z, s, !under); return o ? [o] : null;
    };
    const H = ROOT / 2; for (const [x, z] of [[-H, -H], [0, -H], [-H, 0], [0, 0]]) { const r = visit(x, z, H, false); if (r) want.push(...r); }
    const set = new Set(want); let changed = want.length !== shown.length; if (!changed) for (const t of shown) if (!set.has(t)) { changed = true; break; }
    if (changed) { for (const t of shown) t.m.visible = false; for (const t of want) t.m.visible = true; shown = want; }
    if (tiles.size > 900) for (const [k, t] of tiles) if (t.used < frame - 200 && !set.has(t)) { group.remove(t.m); t.m.geometry.dispose(); tiles.delete(k); }
    group.userData.busy = busy; return changed;
  }
  return { group, update, stats: () => ({ tiles: tiles.size, shown: shown.length, made }) };
}
export function build(ctx) {   // alone (part viewer): the 192 m round Building 1
  const g = new Group(); g.add(alone(ctx, makeTerrain)); return g;
}
