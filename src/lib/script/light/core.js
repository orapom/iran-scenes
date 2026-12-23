// Reads packed writing (bake/pack.py): corners and curves -> outlines -> distance fields and calm far pictures. Runs in a worker (worker.js), so this is ONE function that
// needs nothing from outside it. pack.py reads every file it writes back through this one.
//   const C = core(); const t = C.open({ w, h, u, pens, n, d });      // decoded, in metres, x to the right, y down
//   C.field(t, pen, x0, y0, step, nx, ny, R)                         // Uint8: 128 on the edge of the letters, more inside, R texels each way; null: nothing near; step: metres a texel
//   C.cover(t, pen, x0, y0, step, nx, ny)                            // Uint8: how much of each texel is ink
//   C.loops(t, pen)                                                  // closed outlines, the parts melted into one, for geometry
export function core() {
  // ---- the range decoder, the mirror of Coder in pack.py
  function reader(b64) {
    const s = atob(b64), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i);
    let at = 0, rng = 0xffffffff, code = 0; const P = new Map(), next = () => (at < B.length ? B[at++] : 0);
    for (let i = 0; i < 4; i++) code = (code * 256 + next()) >>> 0;
    function bit(k) {
      const p = P.get(k) ?? 1024, r = (rng >>> 11) * p, n = p > 200 && p < 1848 ? 4 : 5; let b;
      if (code >= r) { code = (code - r) >>> 0; rng = (rng - r) >>> 0; P.set(k, p - (p >> n)); b = 1; } else { rng = r; P.set(k, p + ((2048 - p) >> n)); b = 0; }
      while (rng < 16777216) { rng = (rng * 256) >>> 0; code = (code * 256 + next()) >>> 0; }
      return b;
    }
    function uint(c) { let n = 0; while (bit(c + n)) if (++n > 30) throw new Error('script: broken data'); let v = 1; for (let i = n - 1; i >= 0; i--) v = v * 2 + bit(c + 20 + n * 4 + (i === n - 2 ? v & 1 : i === n - 1 ? 2 : 3)); return v - 1; }
    const int = (c, sign = 0) => { if (!bit(c + 199)) return 0; const neg = bit(c + 190 + sign), v = uint(c) + 1; return neg ? -v : v; };
    return { bit, uint, int };
  }
  const TURN = 512, ALPHA = 32, ang = (x, y) => Math.round(Math.atan2(y, x) / (2 * Math.PI) * TURN), wrap = (a) => ((a + TURN * 1.5) % TURN + TURN) % TURN - TURN / 2, sg = (v) => (v === 0 ? 0 : v > 0 ? 1 : 2);
  // -> [{ q: layer, p: rings }]; a ring: its corners and curves laid out as points, in steps
  function records(t) {
    const C = reader(t.d), out = [], seen = []; let px = 0, py = 0, last = 0;
    for (let k = 0; k < t.n; k++) {
      let q = 0; for (let i = 0; i < t.pens.length - 1; i++) q += C.bit(10 + i + 8 * last); last = q;
      const old = t.s && C.bit(50); px += C.int(1000); py += C.int(1200);
      if (old) { const o = seen[seen.length - 1 - C.uint(800)], dx = px - o.x, dy = py - o.y; out.push({ q, p: o.p.map((r) => r.map((v) => [v[0] + dx, v[1] + dy])) }); continue; }
      const m = C.uint(900) + 1, p = []; let ox = px, oy = py;
      for (let j = 0; j < m; j++) { const n = C.uint(100) + 2; if (j) { ox += C.int(1400); oy += C.int(1600); } p.push(ring(C, n, ox, oy)); }
      if (t.s) seen.push({ x: px, y: py, p }); out.push({ q, p });
    }
    return out;
  }
  function ring(C, n, x0, y0) {
    const K = [], out = []; let f = 2, x = x0, y = y0, sx = 0, sy = 0, first = 0, a0 = 0; for (let i = 0; i < n; i++) K.push(f = C.bit(700 + f));
    for (let i = 0; i < n; i++) {
      const end = i === n - 1, c0 = K[i], c1 = K[(i + 1) % n]; let dx, dy; if (end) { dx = x0 - x; dy = y0 - y; } else { dx = C.int(2000, 1 + sx); dy = C.int(2200, 1 + sy); sx = sg(dx); sy = sg(dy); }
      out.push([x, y]);
      if (!(c0 && c1 && C.bit(710))) {
        const c = ang(dx, dy), d0 = c0 || !i ? C.int(2400) : wrap(a0 - c); if (!i) first = c + d0; const d1 = c1 || !end ? C.int(2600) - d0 : wrap(first - c), h0 = C.int(2800) + 11, h1 = C.int(3000) + h0;
        const L = Math.hypot(dx, dy), g = 2 * Math.PI / TURN, l0 = L * h0 / ALPHA, l1 = L * h1 / ALPHA, x1 = x + Math.cos((c + d0) * g) * l0, y1 = y + Math.sin((c + d0) * g) * l0, x3 = x + dx, y3 = y + dy, x2 = x3 - Math.cos((c + d1) * g) * l1, y2 = y3 - Math.sin((c + d1) * g) * l1;
        const bend = Math.max(Math.hypot(x - 2 * x1 + x2, y - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x3, y1 - 2 * y2 + y3)), m = Math.min(24, Math.max(1, Math.ceil(Math.sqrt(bend * 0.75 / 0.06))));   // never more than 0.06 steps beside the true curve
        for (let j = 1; j < m; j++) { const u = j / m, v = 1 - u, a = v * v * v, b = 3 * v * v * u, e = 3 * v * u * u, h = u * u * u; out.push([a * x + b * x1 + e * x2 + h * x3, a * y + b * y1 + e * y2 + h * y3]); }
        a0 = c + d1;
      }
      x += dx; y += dy;
    }
    return out;
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // ---- one pen's shapes, in metres: S: shapes as edges { e: [x0 y0 x1 y1 ...], box }, seams: the true outer edge of all together
  function shapes(recs, kx, ky) {
    const S = [];
    for (const { p: rings } of recs) {
      const e = [], b = [1e9, 1e9, -1e9, -1e9]; for (const R of rings) { for (let i = 0; i < R.length; i++) { const p = R[i], s = R[(i + 1) % R.length]; e.push(p[0] * kx, p[1] * ky, s[0] * kx, s[1] * ky); b[0] = Math.min(b[0], p[0] * kx); b[1] = Math.min(b[1], p[1] * ky); b[2] = Math.max(b[2], p[0] * kx); b[3] = Math.max(b[3], p[1] * ky); } }
      S.push({ e: new Float64Array(e), b, odd: rings.length > 1 });
    }
    return S;
  }
  function within(s, x, y) { const e = s.e, b = s.b; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false; let w = 0; for (let i = 0; i < e.length; i += 4) { const y0 = e[i + 1], y1 = e[i + 3]; if (y0 <= y !== y1 <= y && e[i] + (y - y0) / (y1 - y0) * (e[i + 2] - e[i]) > x) w += y1 > y0 ? 1 : -1; } return s.odd ? (w & 1) !== 0 : w !== 0; }
  function grid(b, c) { const nx = Math.max(1, Math.ceil((b[2] - b[0]) / c)), ny = Math.max(1, Math.ceil((b[3] - b[1]) / c)), G = Array.from({ length: nx * ny }, () => []), X = (x) => clamp(Math.floor((x - b[0]) / c), 0, nx - 1), Y = (y) => clamp(Math.floor((y - b[1]) / c), 0, ny - 1); return { G, nx, each(x0, y0, x1, y1, f) { for (let j = Y(y0); j <= Y(y1); j++) for (let i = X(x0); i <= X(x1); i++) f(G[j * nx + i]); } }; }
  function layer(S, cell, whole) {                        // whole: melted already by the packer, no shape touches another
    const b = S.reduce((a, s) => [Math.min(a[0], s.b[0]), Math.min(a[1], s.b[1]), Math.max(a[2], s.b[2]), Math.max(a[3], s.b[3])], [1e9, 1e9, -1e9, -1e9]), ed = grid(b, cell), sh = grid(b, cell * 2), E = [], out = [], eps = cell * 5e-4;
    S.forEach((s, k) => { sh.each(...s.b, (g) => g.push(k)); for (let i = 0; i < s.e.length; i += 4) { const e = [s.e[i], s.e[i + 1], s.e[i + 2], s.e[i + 3], null, s]; E.push(e); ed.each(Math.min(e[0], e[2]), Math.min(e[1], e[3]), Math.max(e[0], e[2]), Math.max(e[1], e[3]), (g) => g.push(e)); } });
    if (!whole) for (const g of ed.G) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
      const a = g[i], c = g[j], ax = a[2] - a[0], ay = a[3] - a[1], cx = c[2] - c[0], cy = c[3] - c[1], D = ax * cy - ay * cx; if (Math.abs(D) < 1e-18) continue; const ox = c[0] - a[0], oy = c[1] - a[1], p = (ox * cy - oy * cx) / D, q = (ox * ay - oy * ax) / D;
      if (p > -1e-9 && p < 1 + 1e-9 && q > -1e-9 && q < 1 + 1e-9) { if (p > 1e-7 && p < 1 - 1e-7) (a[4] ||= []).push(p); if (q > 1e-7 && q < 1 - 1e-7) (c[4] ||= []).push(q); }
    }
    const inside = (x, y) => { let r = false; sh.each(x, y, x, y, (g) => { for (const k of g) if (!r && within(S[k], x, y)) r = true; }); return r; };
    for (const e of E) {
      const dx = e[2] - e[0], dy = e[3] - e[1], l = Math.hypot(dx, dy); if (l < 1e-12) continue; const c = [0, ...(e[4] ? e[4].sort((a, b) => a - b) : []), 1], nx = -dy / l * eps, ny = dx / l * eps;
      for (let i = 0; i < c.length - 1; i++) { if ((c[i + 1] - c[i]) * l < eps * 0.2) continue; const m = (c[i] + c[i + 1]) / 2, x = e[0] + dx * m, y = e[1] + dy * m, a = whole ? within(e[5], x + nx, y + ny) : inside(x + nx, y + ny), z = whole ? !a : inside(x - nx, y - ny); if (a === z) continue; const p = [e[0] + dx * c[i], e[1] + dy * c[i]], q = [e[0] + dx * c[i + 1], e[1] + dy * c[i + 1]]; a ? out.push(...p, ...q) : out.push(...q, ...p); }
    }
    const seams = new Float32Array(out), sg = grid(b, cell); for (let i = 0; i < seams.length; i += 4) sg.each(Math.min(seams[i], seams[i + 2]), Math.min(seams[i + 1], seams[i + 3]), Math.max(seams[i], seams[i + 2]), Math.max(seams[i + 1], seams[i + 3]), (g) => g.push(i));
    return { S, b, sh, seams, sg, mark: new Uint32Array(seams.length / 4), smark: new Uint32Array(S.length), turn: 0 };
  }
  // the ground's plant (pack.py, strokes): two ends, a bow, a swing and a breadth -> the leaf or stem itself. v: how many, where the drawing begins, how broad it is, in thousandths of the height
  function plant(t, by) {
    const C = reader(t.g), [n, X0, W] = t.v, G = 4; let px = Math.round(X0 / G), py = 0, last = 0;
    for (let i = 0; i < n; i++) {
      let k = C.bit(10 + 8 * last); k = k * 2 + C.bit(11 + 8 * last + k * 100); k = k * 2 + C.bit(12 + 8 * last + k * 100); last = k;
      px += C.int(1000); py += C.int(1200); const leaf = k & 1, o = 1000 * (1 + leaf), dx = C.int(1000 + o) * G, dy = C.int(1200 + o) * G, bow = C.int(1400 + o) * 3, sw = C.int(1600 + o) * 3, w = C.uint(1800 + o), L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = Math.max(6, Math.min(16, Math.round(L / 9))), P = [], A = [], B = [];
      for (let j = 0; j <= m; j++) { const u = j / m, h = 4 * u * (1 - u) * (bow + 2.6 * sw * (1 - 2 * u)); P.push([px * G + dx * u + nx * h, py * G + dy * u + ny * h]); }
      for (let j = 0; j <= m; j++) { const a = P[Math.max(0, j - 1)], b = P[Math.min(m, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = j / m, f = w / 2 * (leaf ? 0.1 + 0.9 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.88) * 0.985 + 0.03), 0.8) * (1 - 0.12 * u) : 1), x = -(b[1] - a[1]) / l * f, y = (b[0] - a[0]) / l * f; A.push([P[j][0] + x, P[j][1] + y]); B.unshift([P[j][0] - x, P[j][1] - y]); }
      by[(k >> 1) + 1].push({ p: [A.concat(B)] });
    }
    return { x0: X0, kx: t.w / W, ky: t.h / 1000 };
  }
  function open(t) {
    if (t.g) {                                             // letters by their outlines, melted already; the ground's strokes lie over one another and are melted here
      const kx = t.w / t.u[0], ky = t.h / t.u[1], by = t.pens.map(() => []), at = t.pens.map(() => []); for (const r of records(t)) by[r.q].push(r); const g = plant(t, at); for (const L of at) for (const r of L) for (const q of r.p) for (const v of q) v[0] -= g.x0;
      return { w: t.w, h: t.h, pens: t.pens, L: t.pens.map((_, i) => (at[i].length ? layer(shapes(at[i], g.kx, g.ky), 50 * t.h / 1000, false) : by[i].length ? layer(shapes(by[i], kx, ky), 50 * t.h / 1000, !t.s) : null)) };
    }
    const kx = t.w / t.u[0], ky = t.h / t.u[1], by = t.pens.map(() => []); for (const r of records(t)) by[r.q].push(r);
    return { w: t.w, h: t.h, pens: t.pens, L: by.map((r) => (r.length ? layer(shapes(r, kx, ky), 50 * t.h / 1000, !t.s) : null)) };
  }
  // a far picture (bake/far.mjs): how much ink each of nx * ny places holds, 0..7
  function grey(t) { const C = reader(t.d), v = new Uint8Array(t.nx * t.ny); for (let j = 0, o = 0; j < t.ny; j++) for (let i = 0; i < t.nx; i++, o++) { const k = ((i ? v[o - 1] : 0) * 8 + (j ? v[o - t.nx] : 0)) * 8; let q = C.bit(k + 1); q = q * 2 + C.bit(k + 2 + q); v[o] = q * 2 + C.bit(k + 4 + q); } return v; }
  const near = (l, x0, y0, x1, y1) => l && x1 > l.b[0] && y1 > l.b[1] && x0 < l.b[2] && y0 < l.b[3];
  // which shapes lie in a rectangle; the stretches [x, x) of a level line that are ink, melted into one another
  function pick(l, x0, y0, x1, y1) { const out = [], m = ++l.turn; l.sh.each(x0, y0, x1, y1, (g) => { for (const k of g) if (l.smark[k] !== m) { l.smark[k] = m; const b = l.S[k].b; if (x1 > b[0] && y1 > b[1] && x0 < b[2] && y0 < b[3]) out.push(l.S[k]); } }); return out; }
  function rows(list, y0, dy, ny) {                             // -> per row a flat list of from, to
    const R = Array.from({ length: ny }, () => []);
    for (const s of list) {
      const j0 = Math.max(0, Math.floor((s.b[1] - y0) / dy)), j1 = Math.min(ny - 1, Math.ceil((s.b[3] - y0) / dy)); if (j1 < j0) continue; const X = Array.from({ length: j1 - j0 + 1 }, () => []), e = s.e;
      for (let i = 0; i < e.length; i += 4) { const a = e[i + 1], b = e[i + 3]; if (a === b) continue; const up = b > a, lo = up ? a : b, hi = up ? b : a, k = (e[i + 2] - e[i]) / (b - a); for (let j = Math.max(j0, Math.floor((lo - y0) / dy)); j <= j1; j++) { const y = y0 + j * dy; if (y < lo) continue; if (y >= hi) break; X[j - j0].push([e[i] + (y - a) * k, up ? 1 : -1]); } }
      X.forEach((c, j) => { c.sort((p, q) => p[0] - q[0]); let w = 0, from = 0; for (const [x, d] of c) { const was = s.odd ? w & 1 : w; w += d; const is = s.odd ? w & 1 : w; if (!was && is) from = x; else if (was && !is) R[j0 + j].push([from, x]); } });
    }
    return R.map((r) => { if (r.length < 2) return r; r.sort((a, b) => a[0] - b[0]); const o = [r[0]]; for (const q of r) { const p = o[o.length - 1]; if (q[0] <= p[1]) p[1] = Math.max(p[1], q[1]); else o.push(q); } return o; });
  }
  // the distance to the letters' edge in texels, below 0 outside; null where nothing comes near
  function dist(l, x0, y0, step, nx, ny, R) {
    const m = R * step; if (!near(l, x0 - m, y0 - m, x0 + nx * step + m, y0 + ny * step + m)) return null;
    const D = new Float32Array(nx * ny).fill(R * R), s = l.seams, t = ++l.turn, list = []; l.sg.each(x0 - m, y0 - m, x0 + nx * step + m, y0 + ny * step + m, (g) => { for (const i of g) if (l.mark[i >> 2] !== t) { l.mark[i >> 2] = t; list.push(i); } });
    const ox = x0 + step / 2, oy = y0 + step / 2, k = 1 / step; let any = false;
    for (const i of list) {
      const ax = (s[i] - ox) * k, ay = (s[i + 1] - oy) * k, bx = (s[i + 2] - ox) * k, by = (s[i + 3] - oy) * k, dx = bx - ax, dy = by - ay, q = 1 / (dx * dx + dy * dy || 1), i0 = Math.max(0, Math.ceil(Math.min(ax, bx) - R)), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx) + R)), j0 = Math.max(0, Math.ceil(Math.min(ay, by) - R)), j1 = Math.min(ny - 1, Math.floor(Math.max(ay, by) + R));
      for (let j = j0; j <= j1; j++) for (let c = i0, o = j * nx + i0; c <= i1; c++, o++) { const px = c - ax, py = j - ay; let u = (px * dx + py * dy) * q; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = px - dx * u, ey = py - dy * u, d = ex * ex + ey * ey; if (d < D[o]) { D[o] = d; any = true; } }
    }
    const I = rows(pick(l, x0, y0, x0 + nx * step, y0 + ny * step), oy, step, ny); for (let i = 0; i < D.length; i++) D[i] = -Math.sqrt(D[i]);
    I.forEach((r, j) => { for (const [a, b] of r) { any = true; const i0 = Math.max(0, Math.ceil((a - ox) * k)), i1 = Math.min(nx, Math.ceil((b - ox) * k)); for (let c = i0; c < i1; c++) D[j * nx + c] = -D[j * nx + c]; } });
    return any ? D : null;
  }
  function field(t, p, x0, y0, step, nx, ny, R) { const D = dist(t.L[p], x0, y0, step, nx, ny, R); if (!D) return null; const o = new Uint8Array(D.length), k = 127 / R; for (let i = 0; i < o.length; i++) o[i] = 128 + Math.round(D[i] * k); return o; }
  function cover(t, p, x0, y0, step, nx, ny, sub = 8) {
    const l = t.L[p], o = new Uint8Array(nx * ny); if (!near(l, x0, y0, x0 + nx * step, y0 + ny * step)) return o; const A = new Float32Array(nx + 1), I = rows(pick(l, x0, y0, x0 + nx * step, y0 + ny * step), y0 + step / sub / 2, step / sub, ny * sub), k = 1 / step;
    for (let j = 0; j < ny; j++) {
      A.fill(0); for (let q = 0; q < sub; q++) for (const [u, v] of I[j * sub + q]) { const a = clamp((u - x0) * k, 0, nx), b = clamp((v - x0) * k, 0, nx), i = Math.floor(a), e = Math.floor(b); if (i === e) A[i] += b - a; else { A[i] += i + 1 - a; for (let c = i + 1; c < e; c++) A[c] += 1; A[e] += b - e; } }
      for (let i = 0; i < nx; i++) o[j * nx + i] = Math.min(255, Math.round(A[i] / sub * 255));
    }
    return o;
  }
  // the same with the letters `grow` metres broader all round (the dark line about them)
  function wide(t, p, x0, y0, step, nx, ny, grow) {
    const o = new Uint8Array(nx * ny), g = grow * 2 / step, D = dist(t.L[p], x0, y0, step / 2, nx * 2, ny * 2, g + 1.5); if (!D) return o; const f = (i) => clamp(D[i] + g + 0.5, 0, 1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * 4 * nx + i * 2; o[j * nx + i] = Math.round((f(a) + f(a + 1) + f(a + 2 * nx) + f(a + 2 * nx + 1)) * 63.75); } return o;
  }
  // closed outlines of the melted letters, in metres, the ink on the left hand of the way (y down)
  function loops(t, p) {
    const l = t.L[p], out = []; if (!l) return out; const s = l.seams, q = t.h * 2e-6, key = (x, y) => `${Math.round(x / q)},${Math.round(y / q)}`, from = new Map(), used = new Uint8Array(s.length / 4);
    for (let i = 0; i < s.length; i += 4) { const k = key(s[i], s[i + 1]); (from.get(k) || from.set(k, []).get(k)).push(i); }
    const find = (x, y) => { const a = Math.round(x / q), b = Math.round(y / q); for (let r = 0; r < 4; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; for (const e of from.get(`${a + i},${b + j}`) || []) if (!used[e >> 2]) return e; } return -1; };
    for (let i = 0; i < s.length; i += 4) { if (used[i >> 2]) continue; const R = []; let e = i; while (e >= 0) { used[e >> 2] = 1; R.push([s[e], s[e + 1]]); e = find(s[e + 2], s[e + 3]); } if (R.length > 2) out.push(R); }
    return out;
  }
  return { open, field, dist, cover, wide, loops, records, shapes, grey };
}
