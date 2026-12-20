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

function workerMain() {
  let ET = null, TT = null;
  const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  function prep(P) {
    if (P.t === 'cap') { const [ax, ay] = P.a, [bx, by] = P.b; P.bx = bx - ax; P.by = by - ay; P.l2 = Math.max(1e-12, P.bx * P.bx + P.by * P.by); P.bc = [(ax + bx) / 2, (ay + by) / 2]; P.br = Math.sqrt(P.l2) / 2 + Math.max(P.ra, P.rb); }
    else if (P.t === 'ell') { P.bc = [P.c[0], P.c[1]]; P.br = Math.max(P.r[0], P.r[1]); }
    else if (P.t === 'poly') { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } P.bc = [(x0 + x1) / 2, (y0 + y1) / 2]; P.br = Math.hypot(x1 - x0, y1 - y0) / 2; }
    else if (P.t === 'flk') { P.bc = [P.c[0], P.c[1]]; P.br = P.R * 1.3; }
    else if (P.t === 'seg') { P.bc = [(P.a[0] + P.b[0]) / 2, (P.a[1] + P.b[1]) / 2]; P.br = Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1]) / 2 + P.w; P.ex = P.b[0] - P.a[0]; P.ey = P.b[1] - P.a[1]; P.l2 = Math.max(1e-12, P.ex * P.ex + P.ey * P.ey); }
    else if (P.t === 'ring') { P.bc = P.c; P.br = P.R + P.w; }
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
  function lists(job) {
    const U = job.L.map(prep), S = (job.F || []).map(prep), K = (job.S || []).map(prep);
    return { U, S, K };
  }
  // the height map: from z = top down along each ray (sphere tracing, then a bisection for the exact surface)
  function height(job) {
    const { U, S, K } = lists(job), [x0, y0] = job.o, st = job.st, nx = job.nx, ny = job.ny, out = new Float32Array(nx * ny), T = 8;
    for (let ty = 0; ty < ny; ty += T) for (let tx = 0; tx < nx; tx += T) {
      const cx = x0 + (tx + T / 2) * st, cy = y0 + (ty + T / 2) * st, rr = T * st * 0.75 + 0.01;
      const u = U.filter((P) => near2(P, cx, cy, rr)); if (!u.length) continue;
      const s = S.filter((P) => near2(P, cx, cy, rr)), k = K.filter((P) => near2(P, cx, cy, rr));
      for (let j = ty; j < Math.min(ny, ty + T); j++) for (let i = tx; i < Math.min(nx, tx + T); i++) {
        const x = x0 + (i + 0.5) * st, y = y0 + (j + 0.5) * st;
        // straight down in steps of 2.5 mm (the field's slope in z is not 1 everywhere), then halve to the surface
        if (field(u, s, k, x, y, 0.0005, null) > 0) { out[j * nx + i] = 0; continue; }
        let z = 0.15, prev = z;
        while (z > 0.0005 && field(u, s, k, x, y, z, null) > 0) { prev = z; z -= 0.0025; }
        let a = Math.max(0.0005, z), b = prev;
        for (let n = 0; n < 7; n++) { const m = (a + b) / 2; if (field(u, s, k, x, y, m, null) < 0) a = m; else b = m; }
        out[j * nx + i] = a;
      }
    }
    return out;
  }
  function mesh(job) {
    // strokes finer than the cells would alias into dashes: those come from the atlas in the shader instead
    const { U: Uall, S: Sall, K: K0 } = lists(job), Kall = K0.filter((P) => P.w >= job.cell * 0.75);
    const [X0, Y0, X1, Y1] = job.box, Z0 = -0.004, Z1 = 0.135, h = job.cell, B = 4;
    const nx = Math.ceil((X1 - X0) / h / B) * B, ny = Math.ceil((Y1 - Y0) / h / B) * B, nz = Math.ceil((Z1 - Z0) / h / B) * B;
    const px = nx + 1, py = ny + 1, pz = nz + 1, F = new Float32Array(px * py * pz), done = new Uint8Array(px * py * pz);
    const bx = nx / B, by = ny / B, bz = nz / B, bs = h * B, bhd = bs * 0.866;
    const vid = new Map(), pos = [], nor = [], brk = [], low = [], idx = [], tmp = [0];
    const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    const EG = [[0, 1], [1, 2], [3, 2], [0, 3], [4, 5], [5, 6], [7, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const cv = new Float32Array(8), ci = new Int32Array(8), ev = new Int32Array(12);
    // the slab: below z = 0.0015 every point is outside (the figure stands on the ground; that face is never seen)
    // the mesh 3 mm fuller than the height map, so it covers the atlas' cut at its outline (no pale rim beside it)
    const F2 = (U, S, K, x, y, z, o) => Math.max(field(U, S, K, x, y, z, o) - 0.003, 0.0015 - z);
    for (let J = 0; J < by; J++) for (let I = 0; I < bx; I++) {
      const cx = X0 + (I + 0.5) * bs, cy = Y0 + (J + 0.5) * bs, rr = bs * 0.75 + 0.012;
      const U = Uall.filter((P) => near2(P, cx, cy, rr));
      if (!U.length) continue;
      const S = Sall.filter((P) => near2(P, cx, cy, rr)), K = Kall.filter((P) => near2(P, cx, cy, rr));
      for (let K3 = 0; K3 < bz; K3++) {
        const cz = Z0 + (K3 + 0.5) * bs, dc = F2(U, S, K, cx, cy, cz, null);
        if (Math.abs(dc) > bhd * 1.6 + 0.014) {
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
              v = pos.length / 3; pos.push(x, y, z); nor.push(gx / gl, gy / gl, gz / gl); brk.push(tmp[0]); low.push(z < 0.0025 ? 1 : 0);
              vid.set(key, v);
            }
            ev[e] = v;
          }
          for (let t = code * 16; TT[t] !== -1; t += 3) {
            const a = ev[TT[t]], b = ev[TT[t + 1]], c = ev[TT[t + 2]];
            if (a === b || b === c || a === c) continue;
            if (low[a] && low[b] && low[c]) continue;   // the face on the slab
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
  self.onmessage = (e) => {
    const m = e.data;
    if (m.tables) { ET = m.tables.edge; TT = m.tables.tri; return; }
    const t0 = Date.now();
    if (m.job.kind === 'height') { const h = height(m.job); self.postMessage({ id: m.id, h, ms: Date.now() - t0 }, [h.buffer]); }
    else { const r = mesh(m.job); self.postMessage({ id: m.id, ...r, ms: Date.now() - t0 }, [r.pos.buffer, r.nor.buffer, r.brk.buffer, r.idx.buffer]); }
  };
}

let POOL = null, ID = 0;
const WAIT = new Map(), QUEUE = [], IDLE = [];
function pool() {
  if (POOL) return POOL;
  const src = `(${workerMain.toString()})()`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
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
function pump() {
  while (IDLE.length && QUEUE.length) {
    let bi = 0; for (let i = 1; i < QUEUE.length; i++) if (QUEUE[i].pri > QUEUE[bi].pri) bi = i;
    const q = QUEUE.splice(bi, 1)[0];
    if (q.cancelled && q.cancelled()) { q.res(null); continue; }
    WAIT.set(q.id, q.done); IDLE.pop().postMessage({ id: q.id, job: q.job });
  }
}
function run(job, pri, cancelled) {
  pool();
  return new Promise((res) => { const id = ++ID; QUEUE.push({ id, job, pri, res, cancelled, done: res }); pump(); });
}
// solids -> height map over the figure's box at st metres a texel: { h (Float32, metres), nx, ny, o: [x0, y0] }
export function sculptHeight(sol, st) {
  const [x0, y0, x1, y1] = sol.box, nx = Math.ceil((x1 - x0) / st), ny = Math.ceil((y1 - y0) / st);
  return run({ kind: 'height', L: sol.L, S: sol.S, F: [], o: [x0, y0], st, nx, ny }, 0).then((d) => ({ h: d.h, nx, ny, o: [x0, y0], st, ms: d.ms }));
}
// solids + flakes -> BufferGeometry (position, normal, aBrk) in the figure frame; cancelled(): drop it if no longer wanted
export function sculptMesh(sol, flakes, cell, cancelled) {
  return run({ kind: 'mesh', L: sol.L, S: sol.S, F: flakes, box: sol.box, cell }, 1, cancelled).then((d) => {
    if (!d) return null;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(d.pos, 3)); g.setAttribute('normal', new BufferAttribute(d.nor, 3));
    g.setAttribute('aBrk', new BufferAttribute(d.brk, 1)); g.setIndex(new BufferAttribute(d.idx, 1));
    g.computeBoundingSphere(); g.userData.ms = d.ms;
    return g;
  });
}
export const sculptQueue = () => QUEUE.length;
