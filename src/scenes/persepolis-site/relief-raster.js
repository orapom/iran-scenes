// The relief figures' second sculptor: a figure as a height field built up the way a carver works, mass over mass, and cut into.
// The first one (apadana-sculpt.js) joins solids; it is right for heads and beasts of muscle, but limbs came out as tubes and
// robes as plates. Here every part is an outline or a limb of joints, raised with a rounded edge, laid over what lies
// under it with a cut run round it (cm-04: each arm, sleeve and bow case stands clear in a dark line), and the drapery is made
// of stepped folds, each one edge lying over the next, not of grooves.
//
// It is one self-contained function, sent into the workers as source. A figure's R is { ops: [...] } in metres (x the way it
// faces, y up, 0 the sole), done in order:
//   m  a mass: p outline, h height at the middle, r the rounding's width, e the edge's share of h, c [width, depth] the cut round it
//   l  a limb: p centre line, r radius at each point, h, e, c
//   f  a fold: p its edge line, w how far the step runs back to the full height, d its depth; the low side is on the line's left
//   g  a groove (d < 0) or a ridge: p line, w half width
//   b  beads along p: R radius, d height, s spacing in radii
//   u  rows of snail curls in the region p: R, d
//   s  locks of hair or feathers in the region p: n their size, d the step, a their direction
// Folds, grooves, beads and curls touch only what is already carved, and with q (an outline) only inside it.
export function rasterLib() {
  const INF = 1e12;
  // exact squared distance transform (parabolas), in cells; g: 0 on the set, INF off it
  function edt(g, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    const pass = (off, step, len) => {
      let any = false; for (let i = 0; i < len; i++) { f[i] = g[off + i * step]; if (f[i] < INF) any = true; }
      if (!any) return;
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) {
        let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k] && k > 0) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        if (s <= z[k]) { v[0] = q; k = 0; z[0] = -INF; z[1] = INF; continue; }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; g[off + q * step] = Math.min(INF, (q - v[k]) * (q - v[k]) + f[v[k]]); }
    };
    for (let x = 0; x < w; x++) pass(x, w, h);
    for (let y = 0; y < h; y++) pass(y * w, 1, w);
    return g;
  }
  const bbox = (p, m) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - m, b - m, c + m, d + m]; };
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  // the figure over box at st metres a cell (row 0 at the foot): heights in metres
  function build(R, box, st, over) {
    const [X0, Y0, X1, Y1] = box, nx = Math.ceil((X1 - X0) / st), ny = Math.ceil((Y1 - Y0) / st), H = over || new Float32Array(nx * ny);
    const X = (i) => X0 + (i + 0.5) * st, Y = (j) => Y0 + (j + 0.5) * st;
    const win = (b) => { const x0 = Math.min(nx, Math.max(0, Math.floor((b[0] - X0) / st))), y0 = Math.min(ny, Math.max(0, Math.floor((b[1] - Y0) / st))); return [x0, y0, Math.max(x0, Math.min(nx, Math.ceil((b[2] - X0) / st))), Math.max(y0, Math.min(ny, Math.ceil((b[3] - Y0) / st)))]; };
    const smax = (a, b, k) => { const q = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + q * q * k * 0.25; };
    const dome = (t) => (t >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))));
    // lay a mass: ds(i) the signed distance (m, > 0 inside), t(i) 0..1 its rounding
    const lay = (o, k, d, t, h) => {
      const old = H[k];
      if (d > 0) { const e = o.e ?? 0.5, v = h * (e + (1 - e) * dome(t)); H[k] = old > 0 && o.k !== 0 ? smax(old, v, o.k ?? 0.0014) : Math.max(old, v); }
      else if (o.c && old > 0) { const q = 1 + d / o.c[0]; if (q > 0) H[k] = Math.max(0.002, old - o.c[1] * q * q * (3 - 2 * q)); }
    };
    // the distance to a line within `reach` (m), over a window: each segment looks only at the cells round it. d (m, big where
    // farther), t how far along (0..n-1), s its side (1 left)
    const near = (p, reach, [x0, y0, x1, y1]) => {
      const w = x1 - x0, h = y1 - y0, d = new Float32Array(w * h).fill(1e9), t = new Float32Array(w * h), sd = new Int8Array(w * h);
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, l2 = ex * ex + ey * ey + 1e-15, r2 = reach * reach;
        const i0 = Math.max(x0, Math.floor((Math.min(ax, ax + ex) - reach - X0) / st)), i1 = Math.min(x1, Math.ceil((Math.max(ax, ax + ex) + reach - X0) / st)), j0 = Math.max(y0, Math.floor((Math.min(ay, ay + ey) - reach - Y0) / st)), j1 = Math.min(y1, Math.ceil((Math.max(ay, ay + ey) + reach - Y0) / st));
        for (let j = j0; j < j1; j++) for (let k = i0; k < i1; k++) { const wx = X(k) - ax, wy = Y(j) - ay, q = Math.min(1, Math.max(0, (wx * ex + wy * ey) / l2)), dx = wx - ex * q, dy = wy - ey * q, D = dx * dx + dy * dy, c = (j - y0) * w + k - x0; if (D < r2 && D < d[c]) { d[c] = D; t[c] = i - 1 + q; sd[c] = ex * wy - ey * wx >= 0 ? 1 : -1; } }
      }
      for (let i = 0; i < d.length; i++) if (d[i] < 1e8) d[i] = Math.sqrt(d[i]);
      return { d, t, s: sd, w };
    };
    for (const o of R.ops) {
      if (o.o === 'm') {
        const mg = (o.c ? o.c[0] : 0) + st * 3, [x0, y0, x1, y1] = win(bbox(o.p, mg)), w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) continue;
        const A = new Float64Array(w * h), row = [];
        for (let j = 0; j < h; j++) {
          const y = Y(y0 + j); row.length = 0;
          for (let i = 0, q = o.p.length - 1; i < o.p.length; q = i++) { const a = o.p[i], b = o.p[q]; if ((a[1] > y) !== (b[1] > y)) row.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]); }
          row.sort((a, b) => a - b);
          for (let r = 0; r + 1 < row.length; r += 2) { const a = Math.max(0, Math.ceil((row[r] - X0) / st - 0.5) - x0), b = Math.min(w - 1, Math.floor((row[r + 1] - X0) / st - 0.5) - x0); for (let i = a; i <= b; i++) A[j * w + i] = INF; }
        }
        edt(A, w, h);
        // (within a few cells of the outline the distance is taken from the line itself: the cells' own would ripple the rounding)
        const E = near([...o.p, o.p[0]], Math.max(st * 5, (o.c ? o.c[0] : 0) + st), [x0, y0, x1, y1]).d;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i; if (A[q] > 0) { const d = E[q] < st * 4 ? E[q] : (Math.sqrt(A[q]) - 0.5) * st; lay(o, (y0 + j) * nx + x0 + i, d + 1e-6, d / o.r, o.h); } else if (o.c && E[q] < o.c[0]) lay(o, (y0 + j) * nx + x0 + i, -E[q], 0, o.h); }
      } else if (o.o === 'l') {
        const rm = Math.max(...o.r), mg = rm + (o.c ? o.c[0] : 0) + st, [x0, y0, x1, y1] = win(bbox(o.p, mg));
        const N = near(o.p, mg, [x0, y0, x1, y1]);
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = (j - y0) * N.w + i - x0, d = N.d[q]; if (d > 1e8) continue; const t = N.t[q], a = Math.floor(t), r = o.r[a] + (o.r[Math.min(o.r.length - 1, a + 1)] - o.r[a]) * (t - a); if (d < r + mg - rm) lay(o, j * nx + i, r - d, (r - d) / r, o.h); }
      } else if (o.o === 'f' || o.o === 'g') {
        const [x0, y0, x1, y1] = win(bbox(o.p, o.w + st)), L = o.p.length - 1, N = near(o.p, o.w, [x0, y0, x1, y1]);
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
          const k = j * nx + i, n = (j - y0) * N.w + i - x0, d = N.d[n]; if (d >= o.w || H[k] <= 0) continue; const t = N.t[n], s = N.s[n]; if (o.q && !inside(o.q, X(i), Y(j))) continue;
          const end = Math.min(1, Math.min(t, L - t) * 1.6 + (o.open ?? 0.15));   // the cut fades in and out at its ends
          if (o.o === 'g') { const q = 1 - (d / o.w) ** 2; H[k] = Math.max(0.0015, H[k] + o.d * q * q * end); }
          else if (s > 0) H[k] = Math.max(0.0015, H[k] - o.d * (1 - d / o.w) ** 1.3 * end * Math.min(1, d / st));
          else if (d < o.w * 0.45) H[k] += o.d * 0.35 * (1 - d / (o.w * 0.45)) * end;
        }
      } else if (o.o === 'b') {
        let left = 0; const step = o.R * (o.s ?? 2.1);
        for (let i = 1; i < o.p.length; i++) { const [a, b] = [o.p[i - 1], o.p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < L; t += step) knob(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, o.R, o.d); left = t - L; }
      } else if (o.o === 'u') {
        const [a, b, c, d] = bbox(o.p, 0); let row = 0;
        for (let y = b + o.R; y < d; y += o.R * 1.8, row++) for (let x = a + o.R * (1 + row % 2); x < c; x += o.R * 2.08) if (inside(o.p, x, y)) knob(x + (hash(x, y) - 0.5) * o.R * 0.2, y, o.R, o.d, true);
      } else if (o.o === 's') {
        // locks: leaf tips in staggered rows, each lying over the next one along a
        const [a, b, c, d] = bbox(o.p, 0), ca = Math.cos(o.a), sa = Math.sin(o.a), n = o.n, [x0, y0, x1, y1] = win([a, b, c, d]);
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
          const k = j * nx + i; if (H[k] <= 0) continue; const x = X(i), y = Y(j); if (!inside(o.p, x, y)) continue;
          const u = (x * ca + y * sa) / n, v = (-x * sa + y * ca) / (n * 0.7); let best = -0.5;
          for (let r = Math.floor(u) - 1, done = false; r <= Math.floor(u) && !done; r++) {   // the tip of each lies over the root of the next
            const off = (r & 1) * 0.5 + (hash(r, 3) - 0.5) * 0.3, c = Math.floor(v - off), t = (u - r - 0.12 * hash(r, c)) / 1.75; if (t < 0 || t > 1) continue;
            const lat = Math.abs(v - off - c - 0.5) * 2, wd = Math.sqrt(1 - t ** 3); if (lat < wd) { best = t - 0.5 - 0.45 * (lat / wd) ** 2 - 0.12 * Math.max(0, Math.cos((v - off - c) * 18.8)); done = true; }
          }
          H[k] += o.d * best;
        }
      }
    }
    function knob(cx, cy, r, d, spiral) {
      const [x0, y0, x1, y1] = win([cx - r, cy - r, cx + r, cy + r]);
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const k = j * nx + i; if (H[k] <= 0) continue; const dx = X(i) - cx, dy = Y(j) - cy, q = Math.hypot(dx, dy) / r; if (q >= 1) continue;
        let v = Math.sqrt(1 - q * q) - 0.45; if (spiral && q > 0.22) { const a = Math.atan2(dy, dx) / (Math.PI * 2); v -= 0.35 * Math.max(0, Math.cos((a + q * 1.6 + cx * 90) * Math.PI * 2)); } H[k] += d * v; }
    }
    return { H, nx, ny, st, x0: X0, y0: Y0 };
  }
  // a light blur (the hand's softness): one pass of 1 2 1 each way, on what is carved
  function soften(F, passes = 1) { const { H, nx, ny } = F, t = new Float32Array(H.length); for (let q = 0; q < passes; q++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; t[k] = 0.5 * H[k] + 0.25 * (H[i ? k - 1 : k] + H[i < nx - 1 ? k + 1 : k]); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; H[k] = 0.5 * t[k] + 0.25 * (t[j ? k - nx : k] + t[j < ny - 1 ? k + nx : k]); } } return F; }
  const at = (F, x, y) => { const fx = Math.min(F.nx - 1.001, Math.max(0, (x - F.x0) / F.st - 0.5)), fy = Math.min(F.ny - 1.001, Math.max(0, (y - F.y0) / F.st - 0.5)), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * F.nx + i, H = F.H; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + F.nx] * (1 - u) + H[k + F.nx + 1] * u) * v; };
  // the signed distance to the outline of what is carved (m, > 0 inside)
  function outline(F) { const n = F.H.length, a = new Float64Array(n), b = new Float64Array(n), o = new Float32Array(n); for (let i = 0; i < n; i++) { const c = F.H[i] > 0.0025; a[i] = c ? INF : 0; b[i] = c ? 0 : INF; } edt(a, F.nx, F.ny); edt(b, F.nx, F.ny); for (let i = 0; i < n; i++) o[i] = (a[i] > 0 ? Math.sqrt(a[i]) - 0.5 : 0.5 - Math.sqrt(b[i])) * F.st; return { ...F, H: o }; }
  return { build, soften, at, outline, inside, bbox };
}
