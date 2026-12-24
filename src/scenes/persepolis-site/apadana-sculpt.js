// The Apadana relief figures' sculptor (pass 4): Web Workers turn a figure's solids (apadana-figures.js) into
//  - a height map (the figure seen straight on, its height over the relief's ground at each atlas texel), which
//    apadana-relief.js stamps into the relief atlas: the mid and far levels show the same modelled bodies;
//  - a mesh (marching cubes, near the surface only, the part inside the slab cut away), for the figures near the
//    camera: the real undercut outline, the rounded planes, the curls and folds as geometry.
// The field: the solids smooth-joined, the damage (flakes: a jagged patch broken off down to a floor, the same as the
// atlas' chips, so the mesh and the atlas lose the same pieces) cut out, then the strokes (grooves and ridges of a few
// mm that follow the surface). The worker body is one self-contained function, sent as source; one queue for all the
// workers, meshes before height maps (a mesh is wanted now, when the camera comes close).
import { BufferGeometry, BufferAttribute } from 'three';
import { edgeTable, triTable } from 'three/addons/objects/MarchingCubes.js';
import { headLib } from './apadana-head.js';
import { rasterLib } from './relief-raster.js';

export function workerMain(headLib, rasterLib) {
  let ET = null, TT = null;
  // pass 5c: the profile head (apadana-head.js) as a solid 'hf': its shapes sampled into a grid per kind of head and
  // resolution, kept (a few heads a worker)
  const HL = headLib(), RL = rasterLib(), GR = new Map();
  const headGrid = (P, res, fine, full = 0) => {
    const key = JSON.stringify(P.v) + '|' + res.toFixed(2) + (fine ? 'f' : '') + '|' + full.toFixed(5);
    let g = GR.get(key);
    if (!g) { if (GR.size > 40) GR.delete(GR.keys().next().value); g = HL.grid(P.v, res, fine, full ? [full / P.s, full / (P.zs * 0.001)] : null); GR.set(key, g); }
    return g;
  };
  const bil = (g, A, x, y) => {
    const fx = Math.min(g.nx - 1.001, Math.max(0, (x - g.x0) / g.res)), fy = Math.min(g.ny - 1.001, Math.max(0, (y - g.y0) / g.res));
    const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * g.nx + i;
    return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + g.nx] * (1 - u) + A[k + g.nx + 1] * u) * v;
  };
  const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  function prep(P) {
    if (P.t === 'cap') { const [ax, ay] = P.a, [bx, by] = P.b; P.bx = bx - ax; P.by = by - ay; P.l2 = Math.max(1e-12, P.bx * P.bx + P.by * P.by); P.bc = [(ax + bx) / 2, (ay + by) / 2]; P.br = Math.sqrt(P.l2) / 2 + Math.max(P.ra, P.rb); }
    else if (P.t === 'ell') { P.bc = [P.c[0], P.c[1]]; P.br = Math.max(P.r[0], P.r[1]); }
    else if (P.t === 'poly') { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } P.bc = [(x0 + x1) / 2, (y0 + y1) / 2]; P.br = Math.hypot(x1 - x0, y1 - y0) / 2; }
    else if (P.t === 'flk') { P.bc = [P.c[0], P.c[1]]; P.br = P.R * 1.3; }
    else if (P.t === 'seg') { P.bc = [(P.a[0] + P.b[0]) / 2, (P.a[1] + P.b[1]) / 2]; P.br = Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1]) / 2 + P.w; P.ex = P.b[0] - P.a[0]; P.ey = P.b[1] - P.a[1]; P.l2 = Math.max(1e-12, P.ex * P.ex + P.ey * P.ey); }
    else if (P.t === 'ring') { P.bc = P.c; P.br = P.R + P.w; }
    else if (P.t === 'hf') { const [a, b, c, d] = HL.box; P.bx0 = P.ox + a * P.s; P.bx1 = P.ox + c * P.s; P.by0 = P.oy - d * P.s; P.by1 = P.oy - b * P.s; P.bc = [(P.bx0 + P.bx1) / 2, (P.by0 + P.by1) / 2]; P.br = Math.hypot(P.bx1 - P.bx0, P.by1 - P.by0) / 2; P.zk = P.zs * 0.001; P.sk = P.zk / P.s; }
    P.br += (P.k || 0) + 0.004;
    return P;
  }
  // the solids are outlines in (x, y) raised to a height h in z by a low-relief profile: cut straight down at the
  // outline to wf of h, then rounding over to h in a quarter ellipse rd wide (tangent to the cut and to the top, so no
  // crease for the marching cubes to saw); a distance in the (outline, height) plane, scaled to stay 1-Lipschitz
  function lift(P, d2, z) {
    const wf = P.wf ?? 0.4, zw = P.h * wf, zt = P.h - zw, rd = P.rd, kk = Math.min(1, zt / rd);
    if (z <= zw) return d2 * kk;
    if (d2 <= -rd) return (z - P.h) * (rd / zt) * kk;
    return (Math.hypot(d2 + rd, (z - zw) * rd / zt) - rd) * kk;
  }
  function dist(P, x, y, z) {
    switch (P.t) {
      case 'cap': {
        const px = x - P.a[0], py = y - P.a[1], h = Math.min(1, Math.max(0, (px * P.bx + py * P.by) / P.l2));
        return lift(P, Math.hypot(px - P.bx * h, py - P.by * h) - (P.ra + (P.rb - P.ra) * h), z);
      }
      case 'ell': { const [rx, ry] = P.r, qx = (x - P.c[0]) / rx, qy = (y - P.c[1]) / ry; const k0 = Math.hypot(qx, qy), k1 = Math.hypot(qx / rx, qy / ry); return lift(P, k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry), z); }
      case 'poly': {
        const v = P.poly, n = v.length; let dd = 1e9, s = 1;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1];
          const h = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * h, by = wy - ey * h;
          dd = Math.min(dd, bx * bx + by * by);
          const c1 = y >= v[i][1], c2 = y < v[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return lift(P, s * Math.sqrt(dd), z);
      }
      case 'hf': {   // the head: height over the grid; the distance estimate divided by the local slope's bound
        const ox = Math.max(P.bx0 - x, x - P.bx1, 0), oy = Math.max(P.by0 - y, y - P.by1, 0);
        if (ox > 0 || oy > 0) return Math.hypot(ox, oy, Math.max(0, z)) + 0.0005 + P.full;
        const g = P.g, ax = (x - P.ox) / P.s, ay = (P.oy - y) / P.s, h = bil(g, g.form, ax, ay) * P.zk;
        if (h <= 0.00005) return Math.hypot(bil(g, g.out, ax, ay) * P.s, Math.max(0, z - bil(g, g.hn, ax, ay) * P.zk)) + P.full;
        // near the surface the local slope (so the mesh's fullness shifts a wall sideways, not the flat top beside it up)
        // (the height field's own gradient at the point; the bound over ~3 mm farther off, for the mesher's skipping)
        const dz = z - h; let sb;
        if (Math.abs(dz) < 0.004) { const e = g.res * 0.5; sb = Math.hypot(bil(g, g.form, ax + e, ay) - bil(g, g.form, ax - e, ay), bil(g, g.form, ax, ay + e) - bil(g, g.form, ax, ay - e)) / (2 * e); }
        else sb = bil(g, g.slope, ax, ay);
        const dv = dz / Math.sqrt(1 + (sb * P.sk) ** 2);
        // inside: no deeper than the way out sideways through the nearest wall (else the walls step with the cells)
        return (dz < 0 ? Math.max(dv, -bil(g, g.inn, ax, ay) * P.s) : dv) + P.full;
      }
      case 'flk': {   // the broken-off patch: inside the jagged outline and above the floor
        const dx = x - P.c[0], dy = y - P.c[1], n = P.rs.length;
        const an = (Math.atan2(-dy, P.dir * dx) / (Math.PI * 2) + 1) * n, i0 = Math.floor(an) % n, ft = an - Math.floor(an);
        const lim = P.R * (P.rs[i0] * (1 - ft) + P.rs[(i0 + 1) % n] * ft);
        return Math.max(Math.hypot(dx, dy) - lim, P.fl - z);
      }
    }
    return 1e9;
  }
  const near2 = (P, x, y, r) => Math.hypot(x - P.bc[0], y - P.bc[1]) - P.br < r;
  // out[0]: 1 on a fresh break
  function field(U, S, K, x, y, z, out) {
    let d = 1e9;
    for (let i = 0; i < U.length; i++) { const P = U[i]; d = smin(d, dist(P, x, y, z), P.k || 0); }
    let brk = 0;
    for (let i = 0; i < S.length; i++) { const ds = -dist(S[i], x, y, z); if (ds > d) { d = ds; brk = 1; } else if (ds > d - 0.002) brk = Math.max(brk, 0.5); }
    if (d < 0.012 && d > -0.012) for (let i = 0; i < K.length; i++) {
      const P = K[i]; let q;
      if (P.t === 'seg') { const wx = x - P.a[0], wy = y - P.a[1], h = Math.min(1, Math.max(0, (wx * P.ex + wy * P.ey) / P.l2)); q = Math.hypot(wx - P.ex * h, wy - P.ey * h) / P.w; }
      else q = Math.abs(Math.hypot(x - P.c[0], y - P.c[1]) - P.R) / P.w;
      if (q < 1) { const b = 1 - q * q; d -= P.h * b * b; }
    }
    if (out) out[0] = brk;
    return d;
  }
  // hres: the head grid's spacing in the head's mm for this job
  // full: the mesh's fullness (m), built into the head's grid (made that much fuller) and given back in its distance,
  // so the mesher's uniform offset leaves the head as it is (an offset through the estimate would bend its edges)
  function lists(job, hres = 1, full = 0) {
    const U = job.L.map(prep), S = (job.F || []).map(prep), K = (job.S || []).map(prep);
    for (const P of U) if (P.t === 'hf') { P.full = full; P.g = headGrid(P, Math.max(0.5, Math.min(2.5, hres / P.s * 0.001)), false, full); }
    return { U, S, K };
  }
  // the height map: from z = top down along each ray (sphere tracing, then a bisection for the exact surface)
  // base: a height field already there (field2): the solids lie over it, the strokes cut it too
  function height(job, base) {
    const { U, S, K } = lists(job, job.st * 1000 * 0.5), [x0, y0] = job.o, st = job.st, nx = job.nx, ny = job.ny, out = new Float32Array(nx * ny), T = 8;
    for (let ty = 0; ty < ny; ty += T) for (let tx = 0; tx < nx; tx += T) {
      const cx = x0 + (tx + T / 2) * st, cy = y0 + (ty + T / 2) * st, rr = T * st * 0.75 + 0.01;
      const u = U.filter((P) => near2(P, cx, cy, rr)); if (!u.length && !base) continue;
      const s = S.filter((P) => near2(P, cx, cy, rr)), k = K.filter((P) => near2(P, cx, cy, rr)); if (!u.length && !k.length) continue;
      for (let j = ty; j < Math.min(ny, ty + T); j++) for (let i = tx; i < Math.min(nx, tx + T); i++) {
        const x = x0 + (i + 0.5) * st, y = y0 + (j + 0.5) * st;
        const b0 = base ? base[j * nx + i] : 0;
        if (b0 > 0 && (!u.length || field(u, s, [], x, y, b0, null) > 0)) { let z = b0; for (const P of k) { let q; if (P.t === 'seg') { const wx = x - P.a[0], wy = y - P.a[1], h = Math.min(1, Math.max(0, (wx * P.ex + wy * P.ey) / P.l2)); q = Math.hypot(wx - P.ex * h, wy - P.ey * h) / P.w; } else q = Math.abs(Math.hypot(x - P.c[0], y - P.c[1]) - P.R) / P.w; if (q < 1) { const b = 1 - q * q; z += P.h * b * b; } } out[j * nx + i] = Math.max(0.0015, z); continue; }
        if (!u.length) continue;
        // straight down in steps of 2.5 mm (the field's slope in z is not 1 everywhere), then halve to the surface
        if (field(u, s, k, x, y, 0.0005, null) > 0) { out[j * nx + i] = 0; continue; }
        let z = 0.05, prev = z;
        while (z > 0.0005 && field(u, s, k, x, y, z, null) > 0) { prev = z; z -= 0.001; }
        let a = Math.max(0.0005, z), b = prev;
        for (let n = 0; n < 7; n++) { const m = (a + b) / 2; if (field(u, s, k, x, y, m, null) < 0) a = m; else b = m; }
        out[j * nx + i] = a;
      }
    }
    if (job.full && ny > nx * 1.4) fuller(out, nx, ny, st);   // standing figures only: a beast's body would swell over the face laid on it
    return out;
  }
  // a body's fullness: the whole silhouette swells from its outline inward (a quarter round over R, then level), so a figure
  // turns to the light as a carved body does and does not lie on the wall as a cut-out plate. The carved strokes ride on it.
  function fuller(h, nx, ny, st) {
    const n = nx * ny, d = new Float32Array(n), far = 1e6, D = Math.SQRT2;
    for (let i = 0; i < n; i++) { const x = i % nx; d[i] = h[i] > 0 && x && x < nx - 1 && i >= nx && i < n - nx ? far : 0; }
    for (let i = nx + 1; i < n - nx; i++) if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - nx] + 1, d[i - nx - 1] + D, d[i - nx + 1] + D);
    for (let i = n - nx - 2; i > nx; i--) if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + nx] + 1, d[i + nx + 1] + D, d[i + nx - 1] + D);
    const R = 0.11 * Math.min(nx, ny), amp = Math.min(0.03, R * st * 0.2), k = Math.max(1, Math.round(R * 0.16)), t = new Float32Array(n);
    for (let i = 0; i < n; i++) { const q = 1 - Math.min(1, d[i] / R); d[i] = d[i] ? amp * Math.sqrt(1 - q * q) : 0; }
    // the ridge along the middle of a limb smoothed away
    const box = (a, b, step, len, rows, rs) => { for (let j = 0; j < rows; j++) { let sum = 0; const o = j * rs; for (let i = -k; i < len; i++) { if (i + k < len) sum += a[o + (i + k) * step]; if (i - k - 1 >= 0) sum -= a[o + (i - k - 1) * step]; if (i >= 0) b[o + i * step] = sum / (2 * k + 1); } } };
    for (let m = 0; m < 2; m++) { box(d, t, 1, nx, ny, nx); box(t, d, nx, ny, nx, 1); }
    for (let i = 0; i < n; i++) if (h[i] > 0) h[i] += d[i];
  }
  function mesh(job) {
    // strokes finer than the cells would alias into dashes: those come from the atlas in the shader instead
    const { U: Uall, S: Sall, K: K0 } = lists(job, job.cell * 1000 / 3, 0.0012 + (job.fuller || 0)), Kall = K0.filter((P) => P.w >= job.cut);
    const [X0, Y0, X1, Y1] = job.box, Z0 = -0.002, Z1 = 0.032, h = job.cell, B = 4;
    const nx = Math.ceil((X1 - X0) / h / B) * B, ny = Math.ceil((Y1 - Y0) / h / B) * B, nz = Math.ceil((Z1 - Z0) / h / B) * B;
    const px = nx + 1, py = ny + 1, pz = nz + 1, F = new Float32Array(px * py * pz), done = new Uint8Array(px * py * pz);
    const bx = nx / B, by = ny / B, bz = nz / B, bs = h * B, bhd = bs * 0.866;
    const vid = new Map(), pos = [], nor = [], brk = [], low = [], idx = [], tmp = [0];
    const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    const EG = [[0, 1], [1, 2], [3, 2], [0, 3], [4, 5], [5, 6], [7, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const cv = new Float32Array(8), ci = new Int32Array(8), ev = new Int32Array(12);
    // the slab: below z = 0.0008 every point is outside (the figure stands on the ground; that face is never seen)
    // the mesh 1.2 mm fuller than the height map, so it covers the atlas' cut at its outline (no pale rim beside it)
    // pass 5c: the head part is meshed apart at a finer cell (job.part 'head'), the head's mesh 0.4 mm fuller;
    // the seam follows the head's own outline (where its cut wall is anyway), not a box: hd(x, y) the signed distance to
    // it (m, < 0 on the head); the body's mesh sinks away from 1 mm inside (10 mm a mm), the head's keeps triangles to 3 mm outside
    const full = 0.0012 + (job.fuller || 0), HP = Uall.find((P) => P.t === 'hf');
    const hd = (x, y) => { if (!HP) return 1; const g = HP.g, ax = (x - HP.ox) / HP.s, ay = (HP.oy - y) / HP.s;
      if (ax < g.x0 || ay < g.y0 || ax > g.x0 + (g.nx - 1) * g.res || ay > g.y0 + (g.ny - 1) * g.res) return 1;
      const o = bil(g, g.out, ax, ay); return (o > 0.01 ? o : -bil(g, g.inn, ax, ay)) * HP.s; };
    const HM = HP ? job.part : null, MARG = 0.003;
    // (and within the head mesh's margin it stands 1.2 mm leaner, so its coarser walls never show through the head's)
    const F2 = HM === 'body' ? (U, S, K, x, y, z, o) => { const h0 = hd(x, y), hi = -h0 - 0.001; return Math.max(field(U, S, K, x, y, z, o) - full + (hi > 0 ? hi * 10 : 0) + 0.0012 * Math.min(1, Math.max(0, (MARG - h0) / 0.002)), 0.0008 - z); }
      : (U, S, K, x, y, z, o) => Math.max(field(U, S, K, x, y, z, o) - full, 0.0008 - z);
    for (let J = 0; J < by; J++) for (let I = 0; I < bx; I++) {
      const cx = X0 + (I + 0.5) * bs, cy = Y0 + (J + 0.5) * bs, rr = bs * 0.75 + 0.012;
      const U = Uall.filter((P) => near2(P, cx, cy, rr));
      if (!U.length) continue;
      if (HM === 'head' && hd(cx, cy) > MARG + bs * 0.75) continue;
      const S = Sall.filter((P) => near2(P, cx, cy, rr)), K = Kall.filter((P) => near2(P, cx, cy, rr));
      for (let K3 = 0; K3 < bz; K3++) {
        const cz = Z0 + (K3 + 0.5) * bs, dc = F2(U, S, K, cx, cy, cz, null);
        if (Math.abs(dc) > bhd * 1.6 + 0.006) {
          const sv = dc > 0 ? 1 : -1;
          for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = (I * B + i) + px * ((J * B + j) + py * (K3 * B + k)); if (!done[q]) F[q] = sv; }
          continue;
        }
        for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) {
          const gi = I * B + i, gj = J * B + j, gk = K3 * B + k, q = gi + px * (gj + py * gk);
          if (done[q]) continue;
          F[q] = F2(U, S, K, X0 + gi * h, Y0 + gj * h, Z0 + gk * h, null); done[q] = 1;
        }
        for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
          const gi = I * B + i, gj = J * B + j, gk = K3 * B + k;
          let code = 0;
          for (let c = 0; c < 8; c++) { const o = CO[c], q = (gi + o[0]) + px * ((gj + o[1]) + py * (gk + o[2])); ci[c] = q; cv[c] = F[q]; if (cv[c] < 0) code |= 1 << c; }
          const bits = ET[code]; if (!bits) continue;
          for (let e = 0; e < 12; e++) {
            if (!(bits & (1 << e))) continue;
            const c0 = EG[e][0], c1 = EG[e][1], key = Math.min(ci[c0], ci[c1]) * 3 + (e >= 8 ? 2 : (e === 1 || e === 3 || e === 5 || e === 7) ? 1 : 0);
            let v = vid.get(key);
            if (v === undefined) {
              const t = cv[c0] / (cv[c0] - cv[c1]), o0 = CO[c0], o1 = CO[c1];
              const x = X0 + (gi + o0[0] + (o1[0] - o0[0]) * t) * h, y = Y0 + (gj + o0[1] + (o1[1] - o0[1]) * t) * h, z = Z0 + (gk + o0[2] + (o1[2] - o0[2]) * t) * h;
              const e2 = h * 0.3;
              const gx = F2(U, S, K, x + e2, y, z, null) - F2(U, S, K, x - e2, y, z, null);
              const gy = F2(U, S, K, x, y + e2, z, null) - F2(U, S, K, x, y - e2, z, null);
              const gz = F2(U, S, K, x, y, z + e2, null) - F2(U, S, K, x, y, z - e2, null);
              const gl = Math.hypot(gx, gy, gz) || 1;
              field(U, S, K, x, y, z, tmp);
              v = pos.length / 3; pos.push(x, y, z); nor.push(gx / gl, gy / gl, gz / gl); brk.push(tmp[0]); low.push(z < 0.0013 ? 1 : 0);
              vid.set(key, v);
            }
            ev[e] = v;
          }
          for (let t = code * 16; TT[t] !== -1; t += 3) {
            const a = ev[TT[t]], b = ev[TT[t + 1]], c = ev[TT[t + 2]];
            if (a === b || b === c || a === c) continue;
            if (low[a] && low[b] && low[c]) continue;   // the face on the slab
            if (HM === 'head' && hd((pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3, (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3) > MARG) continue;
            const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
            const wx = pos[c * 3] - pos[a * 3], wy = pos[c * 3 + 1] - pos[a * 3 + 1], wz = pos[c * 3 + 2] - pos[a * 3 + 2];
            const nx2 = uy * wz - uz * wy, ny2 = uz * wx - ux * wz, nz2 = ux * wy - uy * wx;
            if (nx2 * (nor[a * 3] + nor[b * 3] + nor[c * 3]) + ny2 * (nor[a * 3 + 1] + nor[b * 3 + 1] + nor[c * 3 + 1]) + nz2 * (nor[a * 3 + 2] + nor[b * 3 + 2] + nor[c * 3 + 2]) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
          }
        }
      }
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), brk: new Float32Array(brk), idx: new Uint32Array(idx) };
  }
  // the detail map (pass 5): the strokes finer than the mesh's cut (curls' spirals, lids, flutes, pleats, finger
  // bands) summed as a height offset over the figure's box at st, bytes 128 +- 127 for +-3 mm
  function detail(job) {
    const K = (job.S || []).filter((P) => P.w < job.cut).map(prep), [x0, y0] = job.o, st = job.st, nx = job.nx, ny = job.ny, out = new Uint8Array(job.pw * job.ph).fill(128), T = 16;
    // pass 5c: the head's fine grooves (its map only), sampled at a quarter texel and averaged (no aliasing)
    const HF = (job.L || []).filter((P) => P.t === 'hf').map((P) => { prep(P); P.gf = headGrid(P, Math.max(0.25, st / P.s * 0.001 / 2), true); return P; });
    const hfine = (x, y) => { let d = 0; for (const P of HF) { if (x < P.bx0 || x > P.bx1 || y < P.by0 || y > P.by1) continue; const g = P.gf; let a = 0;
      for (const [qx, qy] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) a += bil(g, g.fine, (x + qx * st - P.ox) / P.s, (P.oy - y - qy * st) / P.s);
      d += a * 0.25 * P.zk; } return d; };
    for (let ty = 0; ty < ny; ty += T) for (let tx = 0; tx < nx; tx += T) {
      const cx = x0 + (tx + T / 2) * st, cy = y0 + (ty + T / 2) * st, rr = T * st * 0.75;
      const k = K.filter((P) => near2(P, cx, cy, rr)), hk = HF.length && HF.some((P) => near2(P, cx, cy, rr)); if (!k.length && !hk) continue;
      for (let j = ty; j < Math.min(ny, ty + T); j++) for (let i = tx; i < Math.min(nx, tx + T); i++) {
        const x = x0 + (i + 0.5) * st, y = y0 + (j + 0.5) * st; let d = hk ? hfine(x, y) : 0;
        for (let n = 0; n < k.length; n++) {
          const P = k[n]; let q;
          if (P.t === 'seg') { const wx = x - P.a[0], wy = y - P.a[1], h = Math.min(1, Math.max(0, (wx * P.ex + wy * P.ey) / P.l2)); q = Math.hypot(wx - P.ex * h, wy - P.ey * h) / P.w; }
          else q = Math.abs(Math.hypot(x - P.c[0], y - P.c[1]) - P.R) / P.w;
          if (q < 1) { const b = 1 - q * q; d += P.h * b * b; }
        }
        out[j * job.pw + i] = Math.max(0, Math.min(255, Math.round(128 + d / 0.003 * 127)));
      }
    }
    return out;
  }
  // ---- the second sculptor (relief-raster.js): a figure with R is a height field; its solids L (the head; what a palace adds to
  // the figure) are laid over it, the strokes S cut in, the flakes F broken off
  function field2(job, box, st, fine) {
    const f = RL.soften(RL.build(job.R, box, st), 1), { H, nx, ny } = f, brk = new Uint8Array(H.length);
    const hf = (job.L || []).filter((P) => P.t === 'hf').map((P) => prep({ ...P })), rest = (job.L || []).filter((P) => P.t !== 'hf');
    if (rest.length || (job.S || []).length) {
      const h = height({ L: rest, S: job.S, F: [], o: [box[0], box[1]], st, nx, ny }, H); for (let k = 0; k < H.length; k++) if (h[k] > H[k] || (H[k] > 0 && h[k] > 0)) H[k] = h[k];
    }
    for (const P of hf) {
      const res = Math.max(0.3, Math.min(2.5, st / P.s * (fine ? 0.5 : 1))), g = headGrid(P, res, fine), c = 0.0045, cd = 0.005;
      const i0 = Math.max(0, Math.floor((P.bx0 - box[0]) / st)), i1 = Math.min(nx, Math.ceil((P.bx1 - box[0]) / st)), j0 = Math.max(0, Math.floor((P.by0 - box[1]) / st)), j1 = Math.min(ny, Math.ceil((P.by1 - box[1]) / st));
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const ax = (box[0] + (i + 0.5) * st - P.ox) / P.s, ay = (P.oy - box[1] - (j + 0.5) * st) / P.s, k = j * nx + i; let h = bil(g, g.form, ax, ay) * P.zk;
        if (h > 0.0004) { H[k] = h + (P.up || 0) * Math.min(1, bil(g, g.inn, ax, ay) * P.s / 0.004); if (fine) H[k] += bil(g, g.fine, ax, ay) * P.zk; }
        else if (H[k] > 0) { const q = 1 - bil(g, g.out, ax, ay) * P.s / c; if (q > 0) H[k] = Math.max(0.002, H[k] - cd * q); }
      }
    }
    if (job.R.over && job.R.over.length) RL.build({ ops: job.R.over }, box, st, H);   // the headgear, over the head
    for (const Q of job.F || []) {
      const P = prep({ ...Q }), i0 = Math.max(0, Math.floor((P.c[0] - P.br - box[0]) / st)), i1 = Math.min(nx, Math.ceil((P.c[0] + P.br - box[0]) / st)), j0 = Math.max(0, Math.floor((P.c[1] - P.br - box[1]) / st)), j1 = Math.min(ny, Math.ceil((P.c[1] + P.br - box[1]) / st));
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = j * nx + i, d = dist(P, box[0] + (i + 0.5) * st, box[1] + (j + 0.5) * st, 1); if (d < 0 && H[k] > P.fl) { const u = i * st * 90, v = j * st * 90; H[k] = Math.min(H[k], P.fl * (1 + 0.16 * Math.sin(u + 1.3 * Math.sin(v * 0.7)) * Math.sin(v * 1.1 + 0.8 * Math.sin(u * 0.6)) + 0.05 * Math.sin(u * 3.1 + v * 2.3))); brk[k] = 1; } }
    }
    f.brk = brk; return f;
  }
  // its height map: made finer than the texels asked for and averaged, so the outline has no steps
  function height2(job) {
    const q = Math.max(1, Math.min(3, Math.round(job.st / 0.0016))), st = job.st / q, box = [job.o[0], job.o[1], job.o[0] + job.nx * job.st, job.o[1] + job.ny * job.st], f = field2(job, box, st, job.st < 0.0021), out = new Float32Array(job.nx * job.ny);
    for (let j = 0; j < job.ny; j++) for (let i = 0; i < job.nx; i++) { let a = 0, n = 0; for (let v = 0; v < q; v++) for (let u = 0; u < q; u++) { const y = j * q + v, x = i * q + u; if (y < f.ny && x < f.nx) { a += f.H[y * f.nx + x]; n++; } } out[j * job.nx + i] = n ? a / n : 0; }
    return out;
  }
  // what a mesh of 3-4 mm cells can carry without a saw along every cut: the rest is the detail map's
  const meshField = (f) => { const H = f.H.slice(), g = RL.soften({ ...f, H }, 3); for (let i = 0; i < H.length; i++) if (f.H[i] <= 0) H[i] = 0; g.brk = f.brk; return g; };
  // its mesh: a grid carried by the heights, its rim moved onto the outline; the head part (box HB) at its own finer cell, its
  // vertices last (from hv0). The mesh's own height, for the detail map below, is the grid's
  function mesh2(job) {
    const pos = [], nor = [], brk = [], idx = [], st = 0.0015, f0 = field2(job, job.box, st, false), D = RL.outline(f0), f = meshField(f0), HB = job.head;
    const part = (b, c, skip) => {
      const nx = Math.ceil((b[2] - b[0]) / c), ny = Math.ceil((b[3] - b[1]) / c), id = new Int32Array((nx + 1) * (ny + 1)).fill(-1), base = pos.length / 3;
      const vert = (i, j) => {
        const q = j * (nx + 1) + i; if (id[q] >= 0) return id[q];
        let x = b[0] + i * c, y = b[1] + j * c; const d = RL.at(D, x, y), e = 0.002, rim = d < c * 0.55;
        if (rim) { const gx = RL.at(D, x + e, y) - RL.at(D, x - e, y), gy = RL.at(D, x, y + e) - RL.at(D, x, y - e), l = Math.hypot(gx, gy) || 1; const m = Math.max(-c * 1.5, Math.min(c * 0.55, d)); x -= gx / l * m; y -= gy / l * m; }
        const z = rim ? -0.001 : RL.at(f, x, y); let gx = (RL.at(f, x + e, y) - RL.at(f, x - e, y)) / (2 * e), gy = (RL.at(f, x, y + e) - RL.at(f, x, y - e)) / (2 * e);
        const l = Math.hypot(gx, gy, 1), v = pos.length / 3; pos.push(x, y, z); nor.push(-gx / l, -gy / l, 1 / l);
        const bi = Math.min(f.nx - 1, Math.max(0, Math.round((x - f.x0) / f.st - 0.5))), bj = Math.min(f.ny - 1, Math.max(0, Math.round((y - f.y0) / f.st - 0.5))); brk.push(f.brk[bj * f.nx + bi]);
        return (id[q] = v);
      };
      const on = new Uint8Array((nx + 1) * (ny + 1)); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) on[j * (nx + 1) + i] = RL.at(D, b[0] + i * c, b[1] + j * c) > 0 ? 1 : 0;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = b[0] + (i + 0.5) * c, y = b[1] + (j + 0.5) * c; if (skip && x > skip[0] + c * 1.5 && x < skip[2] - c * 1.5 && y > skip[1] + c * 1.5 && y < skip[3] - c * 1.5) continue;
        const q = j * (nx + 1) + i; if (!(on[q] || on[q + 1] || on[q + nx + 1] || on[q + nx + 2])) continue;
        const A = vert(i, j), B = vert(i + 1, j), C = vert(i + 1, j + 1), E = vert(i, j + 1); if ((i + j) & 1) idx.push(A, B, C, A, C, E); else idx.push(A, B, E, B, C, E);
      }
      return base;
    };
    part(job.box, job.cell, HB); const hv0 = HB ? part(HB, Math.min(job.cell, 0.0022), null) : pos.length / 3;
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), brk: new Float32Array(brk), idx: new Uint32Array(idx), hv0 };
  }
  // (+-6 mm in bytes)
  // its detail map: what the fine heights have over the mesh's (cell: the mesh's grid there), +-3 mm in bytes
  function detail2(job) {
    const [x0, y0] = job.o, st = job.st, box = [x0, y0, x0 + job.nx * st, y0 + job.ny * st], f = field2(job, box, st, true), c = job.cell, out = new Uint8Array(job.pw * job.ph).fill(128);
    const g = meshField(field2(job, job.gbox, 0.0015, false)), nx = Math.ceil((box[2] - job.gbox[0]) / c) + 2, ny = Math.ceil((box[3] - job.gbox[1]) / c) + 2, G = { H: new Float32Array(nx * ny), nx, ny, st: c, x0: job.gbox[0] - c / 2, y0: job.gbox[1] - c / 2 };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G.H[j * nx + i] = RL.at(g, job.gbox[0] + i * c, job.gbox[1] + j * c);
    for (let j = 0; j < Math.min(job.ny, f.ny); j++) for (let i = 0; i < Math.min(job.nx, f.nx); i++) { const h = f.H[j * f.nx + i]; if (h > 0.002) out[j * job.pw + i] = Math.max(0, Math.min(255, Math.round(128 + (h - RL.at(G, x0 + (i + 0.5) * st, y0 + (j + 0.5) * st)) / 0.006 * 127))); }
    return out;
  }
  self.onmessage = (e) => {
    const m = e.data;
    if (m.tables) { ET = m.tables.edge; TT = m.tables.tri; return; }
    const t0 = Date.now();
    if (m.job.kind === 'height') { const h = m.job.R ? height2(m.job) : height(m.job); self.postMessage({ id: m.id, h, ms: Date.now() - t0 }, [h.buffer]); }
    else if (m.job.kind === 'detail') { const d = m.job.R ? detail2(m.job) : detail(m.job); self.postMessage({ id: m.id, d, ms: Date.now() - t0 }, [d.buffer]); }
    else { const r = m.job.R ? mesh2(m.job) : mesh(m.job); self.postMessage({ id: m.id, ...r, ms: Date.now() - t0 }, [r.pos.buffer, r.nor.buffer, r.brk.buffer, r.idx.buffer]); }
  };
}

let POOL = null, ID = 0;
const WAIT = new Map(), QUEUE = [], IDLE = [];
function pool() {
  if (POOL) return POOL;
  const src = `(${workerMain.toString()})(${headLib.toString()}, ${rasterLib.toString()})`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 2));
  POOL = [];
  for (let i = 0; i < n; i++) {
    const w = new Worker(url);
    w.postMessage({ tables: { edge: Int32Array.from(edgeTable), tri: Int32Array.from(triTable) } });
    w.onmessage = (e) => { const f = WAIT.get(e.data.id); WAIT.delete(e.data.id); IDLE.push(w); pump(); f && f(e.data); };
    w.onerror = (e) => console.error('apadana-sculpt worker', e.message);
    POOL.push(w); IDLE.push(w);
  }
  return POOL;
}
// the relief sets share these workers: the set nearest the viewer goes first, looked at again before every job, so a visitor
// at one building does not wait for another's figures. Scene metres (x, z), a few points where each set is seen.
export const viewer = { cam: null };
const SEEN = {
  tombs: [[371, -3], [578, 302], [372, 745]],
  apadana: [[44, 28], [87, 47], [156, 59], [148, 100]],
  tachara: [[101, 221], [130, 200], [106, 213], [181, 187], [173, 112], [192, 160]],   // its ornament is on the Hadish's and the Tripylon's stairs too
  hadish: [[140, 214], [162, 247], [106, 213], [181, 187], [100, 227], [130, 200]],
  hundred: [[202, 43], [228, 112], [195, 79], [263, 79]],
  tripylon: [[168, 109], [173, 112], [179, 146], [192, 160]],
  treasury: [[321, 161], [312, 164], [306, 205], [255, 141], [219, 142], [211, 255]],
};
const priOf = (q) => { const c = viewer.cam?.position, P = SEEN[q.set]; if (!c || !P) return q.pri;
  let d = 1e9; for (const [x, z] of P) d = Math.min(d, Math.hypot(c.x - x, c.z - z)); return q.pri - Math.min(0.9, d / 1000); };
function pump() {
  while (IDLE.length && QUEUE.length) {
    let bi = 0, bp = -9; const memo = {};
    for (let i = 0; i < QUEUE.length; i++) { const e = QUEUE[i], k = e.set + ':' + e.pri, v = memo[k] ??= priOf(e); if (v > bp) { bp = v; bi = i; } }
    const q = QUEUE.splice(bi, 1)[0];
    if (q.cancelled && q.cancelled()) { q.res(null); continue; }
    WAIT.set(q.id, q.done); IDLE.pop().postMessage({ id: q.id, job: q.job });
  }
}
export const relay = { run: null };   // in the reliefs' worker (atlas-job.js): the page's sculptors do the work
export const sculptRun = (job, pri, set) => run(job, pri, null, set);
function run(job, pri, cancelled, set) {
  if (relay.run) return relay.run(job, pri, set);
  pool();
  return new Promise((res) => { const id = ++ID; QUEUE.push({ id, job, pri, set, res, cancelled, done: res }); pump(); });
}
// solids -> height map over the figure's box at st metres a texel: { h (Float32, metres), nx, ny, o: [x0, y0] }
export function sculptHeight(sol, st, set) {
  const [x0, y0, x1, y1] = sol.box, nx = Math.ceil((x1 - x0) / st), ny = Math.ceil((y1 - y0) / st);
  return run({ kind: 'height', R: sol.R, L: sol.L, S: sol.S, F: [], o: [x0, y0], st, nx, ny, full: set !== 'apadana' }, 0, null, set).then((d) => ({ h: d.h, nx, ny, o: [x0, y0], st, ms: d.ms }));
}
// strokes this wide and wider are cut in the mesh, finer ones go to the detail map
export const CUT = 0.003;
// solids -> the detail map over the figure's box at st metres a texel, into a pw x ph slot: { d (Uint8), pw, ph }
// (the heads' map, box given, after the meshes: a mesh shows without it and takes it when it lands)
export function sculptDetail(sol, st, pw, ph, box = null, cell = 0.004) {
  const [x0, y0, x1, y1] = box || sol.box, nx = Math.min(pw, Math.ceil((x1 - x0) / st)), ny = Math.min(ph, Math.ceil((y1 - y0) / st));
  if (sol.R) return run({ kind: 'detail', R: sol.R, S: sol.S, L: sol.L, o: [x0, y0], st, nx, ny, pw, ph, gbox: box || sol.box, cell: box ? Math.min(cell, 0.0022) : cell }, box ? 0.5 : 2).then((d) => ({ d: d.d, ms: d.ms }));
  return run({ kind: 'detail', S: sol.S, L: box ? sol.L.filter((P) => P.t === 'hf') : [], o: [x0, y0], st, nx, ny, pw, ph, cut: box ? Math.min(CUT, HCUT) : CUT }, box ? 0.5 : 2).then((d) => ({ d: d.d, ms: d.ms }));
}
// solids + flakes -> BufferGeometry (position, normal, aBrk) in the figure frame; cancelled(): drop it if no longer wanted
// pass 5c: a figure with a head part (sol.head, its box) is meshed in two jobs: the body at `cell` with the head
// sinking away, the head at HCELL; one geometry, the head's vertices last (userData.hv0 the first of them)
export const HCELL = 0.0024, HCUT = 0.002;
export function sculptMesh(sol, flakes, cell, cancelled) {
  const H = sol.head;
  if (sol.R) return run({ kind: 'mesh', R: sol.R, L: sol.L, S: sol.S, F: flakes, box: sol.box, cell, head: H }, 1, cancelled).then((d) => {
    if (!d) return null;
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(d.pos, 3)); g.setAttribute('normal', new BufferAttribute(d.nor, 3)); g.setAttribute('aBrk', new BufferAttribute(d.brk, 1)); g.setIndex(new BufferAttribute(d.idx, 1));
    g.computeBoundingSphere(); g.userData.ms = d.ms; g.userData.hv0 = d.hv0; return g;
  });
  const body = run({ kind: 'mesh', L: sol.L, S: sol.S, F: flakes, box: sol.box, cell, cut: CUT, part: H ? 'body' : null }, 1, cancelled);
  const head = H ? run({ kind: 'mesh', L: sol.L, S: sol.S, F: flakes, box: H, cell: Math.min(cell, HCELL), cut: Math.min(CUT, HCUT), fuller: 0.0004, part: 'head' }, 1, cancelled) : Promise.resolve(null);
  return Promise.all([body, head]).then(([d, e]) => {
    if (!d || (H && !e)) return null;
    const g = new BufferGeometry();
    if (e) {
      const n0 = d.pos.length / 3, cat = (A, B, C) => { const o = new C(A.length + B.length); o.set(A); o.set(B, A.length); return o; };
      const idx = new Uint32Array(d.idx.length + e.idx.length); idx.set(d.idx); for (let i = 0; i < e.idx.length; i++) idx[d.idx.length + i] = e.idx[i] + n0;
      d = { pos: cat(d.pos, e.pos, Float32Array), nor: cat(d.nor, e.nor, Float32Array), brk: cat(d.brk, e.brk, Float32Array), idx, ms: d.ms + e.ms };
      g.userData.hv0 = n0;
    }
    g.setAttribute('position', new BufferAttribute(d.pos, 3)); g.setAttribute('normal', new BufferAttribute(d.nor, 3));
    g.setAttribute('aBrk', new BufferAttribute(d.brk, 1)); g.setIndex(new BufferAttribute(d.idx, 1));
    g.computeBoundingSphere(); g.userData.ms = d.ms;
    return g;
  });
}
export const sculptQueue = () => QUEUE.length;
