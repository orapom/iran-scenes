// Sculpted stone figures for the Gate of All Nations (the bulls, the winged man-bulls, the double-bull capital):
// each figure is a signed distance field made of simple solids (round cones, ellipsoids, rounded boxes, a torus,
// extruded outlines), smooth-joined as a sculptor's masses are, with the breaks of the damage cut out of it as rough
// hollows, a little weathering noise over all, and the part that lies inside the jamb block cut away. The field is
// meshed by marching cubes, but only near its surface (coarse blocks first, fine cells only where the surface is),
// in a Web Worker so the page shows at once and the figures arrive a moment later. Every vertex carries the region
// of the solid it lies on (plain, curls, feathers, beard, crown ...), which the gate's stone shader carves.
//
// The worker body is one self-contained function (no imports, no closures): it is sent to the worker as source.
import { BufferGeometry, BufferAttribute } from 'three';
import { edgeTable, triTable } from 'three/addons/objects/MarchingCubes.js';

function workerMain() {
  let ET = null, TT = null;
  const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const a = hash3(xi, yi, zi), b = hash3(xi + 1, yi, zi), c = hash3(xi, yi + 1, zi), d = hash3(xi + 1, yi + 1, zi);
    const e = hash3(xi, yi, zi + 1), f = hash3(xi + 1, yi, zi + 1), g = hash3(xi, yi + 1, zi + 1), h = hash3(xi + 1, yi + 1, zi + 1);
    const l0 = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v, l1 = e + (f - e) * u + (g - e) * v + (e - f - g + h) * u * v;
    return l0 + (l1 - l0) * w - 0.5;
  };
  const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);

  // ---- the solids: distance from p = [x, y, z]
  function prep(P) {
    // bounds (centre, radius) for culling, and precomputed bits
    if (P.t === 'cap') { const [ax, ay, az] = P.a, [bx, by, bz] = P.b; P.ba = [bx - ax, by - ay, bz - az]; P.l2 = P.ba[0] ** 2 + P.ba[1] ** 2 + P.ba[2] ** 2; P.bc = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2]; P.br = Math.sqrt(P.l2) / 2 + Math.max(P.ra, P.rb); }
    else if (P.t === 'ell') { P.bc = P.c; P.br = Math.max(...P.r); }
    else if (P.t === 'box') { P.bc = P.c; P.br = Math.hypot(...P.h) + (P.rr || 0); }
    else if (P.t === 'tor') { P.bc = P.c; P.br = P.R + P.r; const l = Math.hypot(...P.n); P.n = P.n.map((v) => v / l); }
    else if (P.t === 'cyl') { P.bc = P.c; P.br = Math.hypot(P.r, P.h); }
    else if (P.t === 'poly') { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } P.bc = [(x0 + x1) / 2, (y0 + y1) / 2, (P.z0 + P.z1) / 2]; P.br = Math.hypot(x1 - x0, y1 - y0, P.z1 - P.z0) / 2; }
    // a box round the solid itself (rough included), for a cheap lower bound on its distance (lb below)
    { const c = P.bc; let h;
      if (P.t === 'cap') h = [0, 1, 2].map((i) => Math.abs(P.ba[i]) / 2 + Math.max(P.ra, P.rb));
      else if (P.t === 'ell') h = P.r;
      else if (P.t === 'box') h = P.m ? [0, 1, 2].map((i) => Math.abs(P.m[i]) * P.h[0] + Math.abs(P.m[i + 3]) * P.h[1] + Math.abs(P.m[i + 6]) * P.h[2]) : P.h;
      else if (P.t === 'tor') h = P.n.map((v) => P.r + P.R * Math.sqrt(Math.max(0, 1 - v * v)));
      else if (P.t === 'cyl') h = [P.r, P.h, P.r];
      else if (P.t === 'poly') { const v = P.poly; h = [Math.max(...v.map((q) => Math.abs(q[0] - c[0]))), Math.max(...v.map((q) => Math.abs(q[1] - c[1]))), (P.z1 - P.z0) / 2]; }
      else h = [P.br, P.br, P.br];
      const e = (P.rough || 0) * 1.05 + 1e-4; P.lo = [c[0] - h[0] - e, c[1] - h[1] - e, c[2] - h[2] - e]; P.hi = [c[0] + h[0] + e, c[1] + h[1] + e, c[2] + h[2] + e]; }
    P.br += (P.k || 0) + (P.rough || 0) * 2 + 0.05;
    return P;
  }
  function dist(P, x, y, z) {
    let d;
    switch (P.t) {
      case 'cap': { // round cone between a (radius ra) and b (radius rb)
        const px = x - P.a[0], py = y - P.a[1], pz = z - P.a[2], [bx, by, bz] = P.ba;
        const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / P.l2));
        d = Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (P.ra + (P.rb - P.ra) * h); break;
      }
      case 'ell': { const [rx, ry, rz] = P.r, qx = (x - P.c[0]) / rx, qy = (y - P.c[1]) / ry, qz = (z - P.c[2]) / rz; const k0 = Math.hypot(qx, qy, qz), k1 = Math.hypot(qx / rx, qy / ry, qz / rz); d = k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); break; }
      case 'box': {
        let px = x - P.c[0], py = y - P.c[1], pz = z - P.c[2];
        if (P.m) { const m = P.m, a = m[0] * px + m[1] * py + m[2] * pz, b = m[3] * px + m[4] * py + m[5] * pz, c = m[6] * px + m[7] * py + m[8] * pz; px = a; py = b; pz = c; }
        const r = P.rr || 0, qx = Math.abs(px) - P.h[0] + r, qy = Math.abs(py) - P.h[1] + r, qz = Math.abs(pz) - P.h[2] + r;
        d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; break;
      }
      case 'tor': {
        const px = x - P.c[0], py = y - P.c[1], pz = z - P.c[2], [nx, ny, nz] = P.n, a = px * nx + py * ny + pz * nz;
        const rx = px - nx * a, ry = py - ny * a, rz = pz - nz * a; d = Math.hypot(Math.hypot(rx, ry, rz) - P.R, a) - P.r; break;
      }
      case 'cyl': { const r = P.rr || 0, dx = Math.hypot(x - P.c[0], z - P.c[2]) - P.r + r, dy = Math.abs(y - P.c[1]) - P.h + r; d = Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r; break; }
      case 'poly': { // an outline in (x, y) extruded along z, edges rounded by rr
        const v = P.poly, n = v.length; let dd = 1e9, s = 1;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1];
          const h = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * h, by = wy - ey * h;
          dd = Math.min(dd, bx * bx + by * by);
          const c1 = y >= v[i][1], c2 = y < v[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        const r = P.rr || 0, d2 = s * Math.sqrt(dd) + r, dz = Math.abs(z - (P.z0 + P.z1) / 2) - (P.z1 - P.z0) / 2 + r;
        d = Math.min(Math.max(d2, dz), 0) + Math.hypot(Math.max(d2, 0), Math.max(dz, 0)) - r; break;
      }
      default: d = 1e9;
    }
    if (P.rough) d += P.rough * (vnoise(x * P.rf, y * P.rf, z * P.rf) * 1.4 + vnoise(x * P.rf * 2.7 + 7, y * P.rf * 2.7, z * P.rf * 2.7) * 0.6);
    return d;
  }
  const boxD = (B, x, y, z) => { const qx = Math.max(B[0] - x, x - B[3]), qy = Math.max(B[1] - y, y - B[4]), qz = Math.max(B[2] - z, z - B[5]); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0); };

  // the field and the region at a point, from a list of solids; out[0] = region, out[1] = 1 if on the jamb cut
  // noclip: the figure whole, the part inside the jamb kept (for the occlusion, which counts the jamb as solid)
  // a lower bound on a solid's distance: the distance to its box
  const lb = (P, x, y, z) => { const qx = Math.max(P.lo[0] - x, x - P.hi[0], 0), qy = Math.max(P.lo[1] - y, y - P.hi[1], 0), qz = Math.max(P.lo[2] - z, z - P.hi[2], 0); return Math.sqrt(qx * qx + qy * qy + qz * qz); };
  function field(job, U, S, x, y, z, out, noclip) {
    let d = 1e9, best = 1e9, reg = 0, bq = 1e9, bn = 1e9;
    // a solid whose box is farther than the field so far plus its blend cannot change it (the long lists of the
    // colossi's small solids: locks, feathers, coverts); the lists run big masses first, so most are skipped
    for (let i = 0; i < U.length; i++) { const P = U[i]; if (d < 1e8 && lb(P, x, y, z) > d + (P.k || 0)) continue; const di = dist(P, x, y, z); d = smin(d, di, P.k || 0); if (di < best) { best = di; reg = P.reg || 0; } if (P.q) { if (di < bq) bq = di; } else if (di < bn) bn = di; }
    for (let i = 0; i < S.length; i++) { const P = S[i]; if (lb(P, x, y, z) > Math.max(P.k || 0, 0.02) - d) continue; const ds = -dist(P, x, y, z), nd = smax(d, ds, P.k || 0); if (ds > d - 0.02) reg = P.reg ?? 9; d = nd; }
    // quiet: [x, y] past which (the carved head) the weathering noise falls to a quarter, so curls and lids keep their edges
    // q: solids marked as fine carving (the colossi's locks, feathers and coverts): where they are the surface the
    // noise falls to 30% (blended over 6 cm), so 3-5 cm relief keeps its edges under the weathering
    if (job.noise) d += job.noise * (job.quiet ? 1 - 0.75 * Math.min(1, Math.max(0, Math.min(x - job.quiet[0], y - job.quiet[1]) / 0.3)) : 1) * (1 - 0.7 * Math.min(1, Math.max(0, (bn - bq) / 0.06 + 0.5))) * (vnoise(x * 2.3, y * 2.3, z * 2.3) * 1.6 + vnoise(x * 7.1 + 3, y * 7.1, z * 7.1) * 0.6 + vnoise(x * 19 + 1, y * 19, z * 19) * 0.25);
    // the jamb's course joints running through the figure: a hairline, opened up and chipped along its edges in
    // places (blocks' arrises lost), cut only into the skin so the courses stay one stone
    if (job.joints) for (let i = 0; i < job.joints.length; i++) {
      const yj = job.joints[i], dy = Math.abs(y - yj); if (dy > 0.2) continue;
      // crisp (as built): a tight joint, no arrises lost
      const w = job.crisp ? 0.003 : 0.006 + 0.045 * Math.max(0, vnoise(x * 1.6 + i * 7, yj, z * 1.6) * 2.2 - 0.35) + 0.015 * Math.max(0, vnoise(x * 6, y * 2, z * 6));
      d = Math.max(d, Math.min(w - dy, d + 0.06));
    }
    if (job.vj) for (let i = 0; i < job.vj.length; i++) {
      const [ya, yb, xj] = job.vj[i]; if (y < ya - 0.05 || y > yb + 0.05) continue;
      const dx = Math.abs(x - xj); if (dx > 0.2) continue;
      const w = job.crisp ? 0.003 : 0.008 + 0.06 * Math.max(0, vnoise(y * 1.8 + i * 3, z * 1.8, xj) * 2.2 - 0.3);
      d = Math.max(d, Math.min(w - dx, d + 0.1));
    }
    let cut = 0;
    if (job.clip && !noclip) { const c = -boxD(job.clip, x, y, z); if (c >= d) { d = c; cut = 1; } }
    if (out) { out[0] = reg; out[1] = cut; }
    return d;
  }

  function build(job) {
    // { t: 'fine', c, h, cell } in the list: a box meshed again on a finer grid (the man-bulls' wing: feathers 3-5 cm
    // deep need ~3.6 cm cells), for the near mesh only (5 cm); the 5 cm mesh leaves out the box but for a band 7.5 cm
    // wide along its edges, which the two meshes share so no gap opens between them
    const fineP = job.prims.filter((p) => p.t === 'fine');
    const all = job.prims.filter((p) => p.t !== 'fine').map(prep), Uall = all.filter((p) => p.op !== 's'), Sall = all.filter((p) => p.op === 's');
    const PL = [-7, -1.6, -0.735, 0.2, 0, 0.735], OH = [0.1, 0.22, 0.4], OW = [0.45, 0.35, 0.2], occ = job.clip ? [] : null;
    const pos = [], nor = [], reg = [], cut = [], idx = [], tmp = [0, 0];
    const bd = job.bounds, fines = [];
    if (job.cell === 0.05) for (const f of fineP) {
      const fc = f.cell, lo = [0, 1, 2].map((i) => f.c[i] - f.h[i]), hi = [0, 1, 2].map((i) => f.c[i] + f.h[i]);
      // the fine box within the job's bounds, on the box's own grid (so split jobs' fine parts meet on one grid)
      const a = [0, 1, 2].map((i) => Math.max(lo[i], lo[i] + Math.round(Math.max(0, bd[i] - lo[i]) / fc) * fc)), b = [0, 1, 2].map((i) => Math.min(hi[i], bd[i + 3]));
      if (a.some((v, i) => v >= b[i] - fc)) continue;
      const m = 0.075, sl = [0, 1, 2].map((i) => (lo[i] < bd[i] - 1e-6 ? -1e9 : a[i] + m)), sh = [0, 1, 2].map((i) => (hi[i] > bd[i + 3] + 1e-6 ? 1e9 : b[i] - m));
      fines.push({ b: [...a, ...b], cell: fc, sl, sh });
    }
    const inFine = fines.length ? (x, y, z) => fines.some((f) => x > f.sl[0] && x < f.sh[0] && y > f.sl[1] && y < f.sh[1] && z > f.sl[2] && z < f.sh[2]) : null;
    march(job.bounds, job.cell, inFine, null);
    for (const f of fines) march(f.b, f.cell, null, f.b);
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), reg: new Float32Array(reg), idx: new Uint32Array(idx), occ: occ ? new Float32Array(occ) : null };

  // marching cubes over bounds at cell h, appending to the arrays above; skip(x, y, z): leave out the cells whose
  // centre it holds; lim: leave out the cells whose centre lies outside it
  function march(bounds, h, skip, lim) {
    const [X0, Y0, Z0, X1, Y1, Z1] = bounds, B = 4;
    const nx = Math.ceil((X1 - X0) / h / B) * B, ny = Math.ceil((Y1 - Y0) / h / B) * B, nz = Math.ceil((Z1 - Z0) / h / B) * B;
    const px = nx + 1, py = ny + 1, pz = nz + 1, F = new Float32Array(px * py * pz), done = new Uint8Array(px * py * pz);
    const bx = nx / B, by = ny / B, bz = nz / B, bs = h * B, bhd = bs * 0.866;
    // occlusion (the colossi, which have a jamb clip): how much of the open air round each vertex is stone, from the
    // field sampled out along the normal at 10, 22 and 40 cm, the figure, the jamb's block and the plinth all solid;
    // it darkens the stone between the legs, under the belly and in the angle where the body meets the jamb's face
    const vid = new Map(), cand = (list, cx, cy, cz, r) => list.filter((P) => { const dx = cx - P.bc[0], dy = cy - P.bc[1], dz = cz - P.bc[2], q = r + P.br; return dx * dx + dy * dy + dz * dz < q * q; });
    // the solids are gathered first for groups of 4 x 4 x 4 blocks, then for each block from its group's short list
    const SB = 4, sup = new Map();
    const cv = [0, 0, 0, 0, 0, 0, 0, 0], ci = [0, 0, 0, 0, 0, 0, 0, 0];
    const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    const EG = [[0, 1], [1, 2], [3, 2], [0, 3], [4, 5], [5, 6], [7, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const ev = new Int32Array(12);
    for (let K = 0; K < bz; K++) for (let J = 0; J < by; J++) for (let I = 0; I < bx; I++) {
      const cx = X0 + (I + 0.5) * bs, cy = Y0 + (J + 0.5) * bs, cz = Z0 + (K + 0.5) * bs;
      // margin: how far past a block the solids are gathered; each solid's radius already holds its blend, so 0.1 is
      // enough for the surface (the complete heads, ~1000 small solids each, use it; the rest keep 0.4); any list of
      // more than 800 solids (the colossi, ~1600-2800 each) gathers 0.12
      const mg = job.margin ?? (all.length > 800 ? 0.12 : 0.4), sk = ((K / SB) | 0) * 1e6 + ((J / SB) | 0) * 1e3 + ((I / SB) | 0);
      let G = sup.get(sk);
      if (!G) { const gx = X0 + (((I / SB) | 0) * SB + SB / 2) * bs, gy = Y0 + (((J / SB) | 0) * SB + SB / 2) * bs, gz = Z0 + (((K / SB) | 0) * SB + SB / 2) * bs, gr = bhd * SB + mg;
        G = { U: cand(Uall, gx, gy, gz, gr), S: cand(Sall, gx, gy, gz, gr) }; sup.set(sk, G); }
      const U = cand(G.U, cx, cy, cz, bhd + mg), S = cand(G.S, cx, cy, cz, bhd + mg);
      if (!U.length) { continue; }
      const dc = field(job, U, S, cx, cy, cz, null);
      if (Math.abs(dc) > bhd * 1.6 + 0.04) {
        // no surface in this block: fill its points with the sign only
        const sv = dc > 0 ? 1 : -1;
        for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = (I * B + i) + px * ((J * B + j) + py * (K * B + k)); if (!done[q]) F[q] = sv; }
        continue;
      }
      for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) {
        const gi = I * B + i, gj = J * B + j, gk = K * B + k, q = gi + px * (gj + py * gk);
        if (done[q]) continue;
        F[q] = field(job, U, S, X0 + gi * h, Y0 + gj * h, Z0 + gk * h, null); done[q] = 1;
      }
      // the cells of this block
      for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
        const gi = I * B + i, gj = J * B + j, gk = K * B + k;
        if (skip || lim) { const qx = X0 + (gi + 0.5) * h, qy = Y0 + (gj + 0.5) * h, qz = Z0 + (gk + 0.5) * h;
          if (skip && skip(qx, qy, qz)) continue;
          if (lim && (qx < lim[0] || qy < lim[1] || qz < lim[2] || qx > lim[3] || qy > lim[4] || qz > lim[5])) continue; }
        let code = 0;
        for (let c = 0; c < 8; c++) { const o = CO[c], q = (gi + o[0]) + px * ((gj + o[1]) + py * (gk + o[2])); ci[c] = q; cv[c] = F[q]; if (cv[c] < 0) code |= 1 << c; }
        const bits = ET[code]; if (!bits) continue;
        for (let e = 0; e < 12; e++) {
          if (!(bits & (1 << e))) continue;
          const [c0, c1] = EG[e], key = Math.min(ci[c0], ci[c1]) * 3 + (e >= 8 ? 2 : (e === 1 || e === 3 || e === 5 || e === 7) ? 1 : 0);
          let v = vid.get(key);
          if (v === undefined) {
            const t = cv[c0] / (cv[c0] - cv[c1]), o0 = CO[c0], o1 = CO[c1];
            const x = X0 + (gi + o0[0] + (o1[0] - o0[0]) * t) * h, y = Y0 + (gj + o0[1] + (o1[1] - o0[1]) * t) * h, z = Z0 + (gk + o0[2] + (o1[2] - o0[2]) * t) * h;
            const e2 = h * 0.35;
            const gx = field(job, U, S, x + e2, y, z, null) - field(job, U, S, x - e2, y, z, null);
            const gy = field(job, U, S, x, y + e2, z, null) - field(job, U, S, x, y - e2, z, null);
            const gz = field(job, U, S, x, y, z + e2, null) - field(job, U, S, x, y, z - e2, null);
            const gl = Math.hypot(gx, gy, gz) || 1;
            field(job, U, S, x, y, z, tmp);
            v = pos.length / 3; pos.push(x, y, z); nor.push(gx / gl, gy / gl, gz / gl); reg.push(tmp[0]); cut.push(tmp[1]);
            if (occ) { let o = 0; const ux = gx / gl, uy = gy / gl, uz = gz / gl;
              for (let q = 0; q < 3; q++) { const hq = OH[q], qx = x + ux * hq, qy = y + uy * hq, qz = z + uz * hq;
                const dq = Math.min(field(job, U, S, qx, qy, qz, null, true), boxD(job.clip, qx, qy, qz), boxD(PL, qx, qy, qz));
                o += OW[q] * Math.min(1, Math.max(0, 1 - dq / hq)); }
              occ.push(Math.min(1, o * 1.15)); }
            vid.set(key, v);
          }
          ev[e] = v;
        }
        for (let t = code * 16; TT[t] !== -1; t += 3) {
          const a = ev[TT[t]], b = ev[TT[t + 1]], c = ev[TT[t + 2]];
          if (a === b || b === c || a === c) continue;
          if (cut[a] && cut[b] && cut[c]) continue;   // the face of the cut inside the jamb: never seen
          // wind to face the field's gradient
          const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
          const wx = pos[c * 3] - pos[a * 3], wy = pos[c * 3 + 1] - pos[a * 3 + 1], wz = pos[c * 3 + 2] - pos[a * 3 + 2];
          const nx2 = uy * wz - uz * wy, ny2 = uz * wx - ux * wz, nz2 = ux * wy - uy * wx;
          if (nx2 * (nor[a * 3] + nor[b * 3] + nor[c * 3]) + ny2 * (nor[a * 3 + 1] + nor[b * 3 + 1] + nor[c * 3 + 1]) + nz2 * (nor[a * 3 + 2] + nor[b * 3 + 2] + nor[c * 3 + 2]) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
        }
      }
    }
  }
  }

  self.onmessage = (e) => {
    const m = e.data;
    if (m.tables) { ET = m.tables.edge; TT = m.tables.tri; return; }
    const t0 = Date.now(), r = build(m.job);
    self.postMessage({ id: m.id, ...r, ms: Date.now() - t0 }, [r.pos.buffer, r.nor.buffer, r.reg.buffer, r.idx.buffer, ...(r.occ ? [r.occ.buffer] : [])]);
  };
}

// a small pool of workers; sculpt(job) -> Promise<BufferGeometry> (attributes position, normal, aReg)
let POOL = null, NEXT = 0, ID = 0;
const WAIT = new Map();
function pool() {
  if (POOL) return POOL;
  const src = `(${workerMain.toString()})()`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
  POOL = [];
  for (let i = 0; i < n; i++) {
    const w = new Worker(url);
    w.postMessage({ tables: { edge: Int32Array.from(edgeTable), tri: Int32Array.from(triTable) } });
    w.onmessage = (e) => { const f = WAIT.get(e.data.id); WAIT.delete(e.data.id); f && f(e.data); };
    POOL.push(w);
  }
  return POOL;
}
export function sculpt(job) {
  return new Promise((res) => {
    const id = ++ID; WAIT.set(id, (d) => {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(d.pos, 3)); g.setAttribute('normal', new BufferAttribute(d.nor, 3));
      g.setAttribute('aReg', new BufferAttribute(d.reg, 1)); if (d.occ) g.setAttribute('aOcc', new BufferAttribute(d.occ, 1)); g.setIndex(new BufferAttribute(d.idx, 1));
      g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.ms = d.ms;
      res(g);
    });
    const P = pool(); P[(NEXT++) % P.length].postMessage({ id, job });
  });
}
