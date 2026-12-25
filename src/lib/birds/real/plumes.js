// Feathers, each one a blade of its own, laid in rows as they grow. A row knows four lines: where its feathers begin and end on the
// spread wing (metres: out from the middle, forward of the shoulder) and on the folded one (points of the side photo). Feather i of n
// stands between them, so the same feathers fold and spread. The inner feather lies over the outer one, as in life.
import { add, mul, norm, cross, dot, lerp, clamp, through, hash, ss } from './shape.js';

// the outline of a feather: half width 0..1 along its length
export function outline(kind, v) {
  const round = (a) => (v > a ? Math.sqrt(Math.max(0, 1 - ((v - a) / (1 - a)) ** 2)) : 1);
  switch (kind) {
    case 'quill': return (0.42 + 0.58 * ss(0, 0.35, v)) * round(0.86);
    case 'finger': return (0.5 + 0.5 * ss(0, 0.3, v)) * (1 - 0.4 * ss(0.44, 0.62, v)) * (1 - 0.5 * ss(0.7, 1, v)) * round(0.9);   // drawn in toward the tip: slotted primaries
    case 'blade': return (0.42 + 0.58 * ss(0, 0.4, v)) * (1 - 0.2 * ss(0.5, 0.95, v)) * round(0.78);
    case 'point': return (0.5 + 0.5 * ss(0, 0.35, v)) * (1 - 0.55 * ss(0.45, 1, v)) * round(0.86);
    case 'curl': return (0.5 + 0.5 * ss(0.1, 0.4, v)) * (1 - 0.72 * v) * round(0.92);
    case 'hair': return (0.6 + 0.4 * ss(0, 0.3, v)) * Math.sqrt(Math.max(0, 1 - v * v));
    default: return (0.55 + 0.45 * ss(0, 0.3, v)) * round(0.52);   // covert: broad and round
  }
}
const CUT = { quill: [0, 0.22, 0.45, 0.68, 0.86, 0.93, 0.97, 0.992, 1], finger: [0, 0.22, 0.42, 0.56, 0.74, 0.88, 0.95, 0.985, 1], blade: [0, 0.25, 0.5, 0.7, 0.85, 0.95, 1], point: [0, 0.3, 0.55, 0.75, 0.88, 0.96, 1], hair: [0, 0.35, 0.7, 1], curl: [0, 0.2, 0.36, 0.42, 0.47, 0.52, 0.57, 0.62, 0.67, 0.72, 0.77, 0.82, 0.87, 0.92, 0.97, 1], covert: [0, 0.3, 0.58, 0.74, 0.86, 0.95, 0.988, 1] };

export function plumer(st, sk, lod) {
  const close = lod === 'close', far = lod === 'far', rowsOut = [];
  let id = 0;   // the feather's number in the table: the same in every level of detail
  // f(v, x) and r(v, x) give { p, n } in flight and at rest; x metres across, + toward the wing's edge
  function blade(o) {
    const disc = close && o.disc, V = disc ? [0, 0.3, 0.6, 0.82, 1] : close ? CUT[o.shape] || CUT.covert : [0, 0.52, 0.88, 1], nx = close ? 3 : 2, grid = [], a = o.vane ?? 0.5;
    for (const v of V) {
      const w = disc ? 1 : v === 1 ? 0.42 : outline(o.shape, v), row = [];   // (disc: a plain strip; the fragment shader cuts its outline, round at any distance)
      if (v === 1 && close && !disc) { const f = o.f(1, 0), r = o.r(1, 0), i = st.vert(f.p, f.n, r.p, r.n, o.part(1), [0, 1, 1, o.id]); grid.push(Array(nx).fill(i)); continue; }
      for (let j = 0; j < nx; j++) { const x = nx === 3 ? j - 1 : j * 2 - 1, m = x * w * o.w * (x > 0 ? 2 * a : 2 * (1 - a)), f = o.f(v, m, x), r = o.r(v, m * (o.wr ?? 1), x); row.push(st.vert(f.p, f.n, r.p, r.n, o.part(v), [x, v, 1, o.id])); }
      grid.push(row);
    }
    for (let i = 0; i < grid.length - 1; i++) for (let j = 0; j < nx - 1; j++) {
      const [p, q, s, t] = [grid[i][j], grid[i][j + 1], grid[i + 1][j], grid[i + 1][j + 1]], k = o.side > 0;   // wound so that the top is the front
      if (k) st.tri(p, q, s); else st.tri(p, s, q); if (s !== t) (k ? st.tri(q, t, s) : st.tri(q, s, t));
    }
  }
  let puff = 1;   // how rounded a feather looks (row.puff): the light falls on its own curve
  const bend = (n, A, T, x, kx, kt) => norm(add(add(n, A, x * kx * puff), T, kt * puff));

  // a feather on a surface (folded wing, back, breast): from [z, th] to [z, th], `lay` metres out, tilted by `tip` across
  const onSurface = (S, a, b, side, lay, tip, droop = 0, root = 0.3) => {
    const P = (v) => { const z = lerp(a[0], b[0], v), th = lerp(a[1], b[1], v); return S.on(z, th); }, e = 0.02;
    const cache = new Map(), foot = (v) => { if (!cache.has(v)) { const o = P(v), T = norm(P(Math.min(1, v + e)).p.map((x, i) => x - P(Math.max(0, v - e)).p[i])), A = norm(cross(T, o.n));   // toward the lower edge
      const du = S.on(lerp(a[0], b[0], v), lerp(a[1], b[1], v) + 0.05).p.map((x, i) => (x - o.p[i]) / 0.05), l2 = Math.max(1e-7, dot(du, du)); cache.set(v, { o, T, A, dth: dot(A, du) / l2, dz: A[2] }); } return cache.get(v); };
    return (v, m, x = 0) => { const { T, A, dth, dz } = foot(v), z = lerp(a[0], b[0], v) + dz * m, th = clamp(lerp(a[1], b[1], v) + clamp(dth * m, -0.6, 0.6), -1.7, 1.75), s = S.on(z, th, lay * (root + (1 - root) * ss(0, 0.4, v)) + tip * x + droop * v * v), n = bend(s.n, A, T, x, 0.3, 0.32 * ss(0.7, 1, v));
      return { p: [s.p[0] * side, s.p[1], s.p[2]], n: [n[0] * side, n[1], n[2]] }; };
  };
  // a feather of the spread wing: flat, a little hollow, its tip bent by the air
  const inAir = (a, b, side, lay, tip, sh, cam) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, T = [(b[0] - a[0]) / L, -cam * 0.6, (b[1] - a[1]) / L], A = norm([-T[2], 0, T[0]]);   // toward the leading edge and the tip
    return (v, m, x = 0) => { const p = [sh[0] + a[0] + (b[0] - a[0]) * v + A[0] * m - sh[0], sh[1] + lay + tip * x - cam * L * v * v, sh[2] + a[1] + (b[1] - a[1]) * v + A[2] * m], n = bend([0, 1, 0], A, T, x, 0.22, 0.1 + 0.2 * ss(0.8, 1, v)); return { p: [p[0] * side, p[1], p[2]], n: [n[0] * side, n[1], n[2]] }; };
  };
  const jit = (i, k) => hash(i * 13.7 + k * 3.1) - 0.5;

  function row(R, sh) {   // a row on both wings
    puff = R.puff ?? 1;    const from = id, n = R.n; id += n; rowsOut.push({ key: R.key, from, n, L: [], W: R.w });
    const on = (list, k) => through(list, k), S = sk.wingOn, fold = (q) => (q.length === 3 ? [q[0], q[1]] : S.find(q)), rb = (R.rb || []).map(fold), rt = (R.rt || []).map(fold);
    const hand = R.hand || [0, 0], strip = [];
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) : 0.5, u = R.ease ? Math.pow(k, R.ease) : k, fb = on(R.fb, u), ft = on(R.ft, u); let b = on(rb, u), t = on(rt, u);
      const j = R.rough ?? 0.04; ft[0] += jit(i, from) * j * 0.03; ft[1] += jit(i, from + 7) * j * 0.06; t = [t[0] + jit(i, from + 3) * j * 0.05, t[1] + jit(i, from + 5) * j * 0.6];
      const L = Math.hypot(ft[0] - fb[0], ft[1] - fb[1]), w = typeof R.w === 'function' ? R.w(k) : R.w, h = lerp(hand[0], hand[1], u), shape = typeof R.shape === 'function' ? R.shape(k) : R.shape || 'covert';
      rowsOut[rowsOut.length - 1].L.push([L, w + (R.disc ? 1 : 0)]);
      if (far) { strip.push({ k, fb, ft, b, t, h, w }); continue; }
      for (const side of [1, -1]) blade({ id: from + i, disc: R.disc, side, shape, w, wr: R.wr ?? 1, vane: R.vane, f: inAir(fb, ft, side, R.lay[0], R.tip ?? 6e-4, sh, R.cam ?? 0.05), r: onSurface(S, b, t, side, R.lay[1], R.tip ?? 6e-4, R.droop ?? 0), part: (v) => [side, h, L * v, 1] });
    }
    if (far && R.far !== 0) {   // from far away the row is one strip; its colours still come feather by feather
      const N = Math.min(n, R.far || 3), e = 0.5 / n; for (const side of [1, -1]) { let last = null;
        for (let i = 0; i <= N; i++) { const q = i / N, g = (l) => { const P = strip.map((s) => s[l]), at = through(P, clamp((q - e) / (1 - 2 * e))); if (i && i < N) return at; const o = through(P, i ? 1 - 1 / n : 1 / n); return at.map((x, m) => x + (x - o[m]) * 0.7); }, fb = g('fb'), ft = g('ft'), b = g('b'), t = g('t'), h = lerp(hand[0], hand[1], q), x = from + q * n - (i === N ? 1e-3 : 0);
          const f = inAir(fb, ft, side, R.lay[0] * 2, 0, sh, R.cam ?? 0.05), r = onSurface(S, b, t, side, R.lay[1] * 1.5, 0), pair = [0, 1].map((v) => { const F = f(v, 0), G = r(v, 0); return st.vert(F.p, F.n, G.p, G.n, [side, h, 0, 1], [x, v * 0.98, 2, 0]); });
          if (last) { const [p, s] = last, [q2, t2] = pair; if (side > 0) { st.tri(p, q2, s); st.tri(q2, t2, s); } else { st.tri(p, s, q2); st.tri(q2, s, t2); } } last = pair; } }
    }
  }
  function onBody(R) {   // feathers growing on the body beside the wing (scapulars): on the wing at rest, on the back in flight
    puff = R.puff ?? 1;    const from = id, n = R.n; id += n; rowsOut.push({ key: R.key, from, n, L: [] }); const W = sk.wingOn, B = sk.trunk, f2 = (S) => (q) => (q.length === 3 ? [q[0], q[1]] : S.find(q)), rb = R.rb.map(f2(W)), rt = R.rt.map(f2(W)), fb = (R.fb || R.rb).map(f2(B)), ft = (R.ft || R.rt).map(f2(B)), strip = [];
    for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5, b = through(rb, k), t = through(rt, k), a = through(fb, k), c = through(ft, k), j = R.rough ?? 0.04; t[0] += jit(i, from) * j * 0.05; t[1] += jit(i, from + 5) * j * 0.6;
      const p0 = W.on(...b).p, p1 = W.on(...t).p, L = Math.hypot(...p0.map((x, m) => x - p1[m])), w = typeof R.w === 'function' ? R.w(k) : R.w; rowsOut[rowsOut.length - 1].L.push([L, w + (R.disc ? 1 : 0)]);
      if (far) { strip.push({ b, t, a, c }); continue; }
      for (const side of [1, -1]) blade({ id: from + i, disc: R.disc, side, shape: R.shape || 'covert', w, vane: R.vane, f: onSurface(B, a, c, side, R.lay[0], R.tip ?? 6e-4), r: onSurface(W, b, t, side, R.lay[1], R.tip ?? 6e-4, R.droop ?? 0, R.root), part: () => [0, 0, R.form0 ? 1 : 0, 2] }); }
    if (far && R.far !== 0) { const N = Math.min(n - 1, R.far || 2); for (const side of [1, -1]) { let last = null; for (let i = 0; i <= N; i++) { const q = i / N, g = (l) => through(strip.map((s) => s[l]), q), f = onSurface(B, g('a'), g('c'), side, R.lay[0] * 2, 0), r = onSurface(W, g('b'), g('t'), side, R.lay[1] * 1.4, 0), pair = [0, 1].map((v) => { const F = f(v, 0), G = r(v, 0); return st.vert(F.p, F.n, G.p, G.n, [0, 0, 0, 2], [from + q * n - (i === N ? 1e-3 : 0), v * 0.98, 2, 0]); });
      if (last) { const [p, s] = last, [q2, t2] = pair; if (side > 0) { st.tri(p, q2, s); st.tri(q2, t2, s); } else { st.tri(p, s, q2); st.tri(q2, s, t2); } } last = pair; } } }
  }
  // the coat: small feathers over breast, flank and belly, in rows round the body. Only near by: further off the skin shows the same rows.
  function belt(R) {   // a narrow band round the neck (the drake's collar) where the small feathers are left out: from station a at the back to b in front
    const from = id; id += 1; rowsOut.push({ key: R.key, from, n: 1, L: [[0.01, 0.01]] });
    const M = far ? 6 : close ? 60 : 14, ring = []; for (let j = 0; j <= M; j++) { const th = -Math.PI / 2 + j / M * Math.PI * 2, m = (1 - Math.sin(th)) / 2, pair = [0, 1].map((e) => { const s = lerp(R.s[0], R.s[1], m) + (e ? R.wide : 0) + (close ? jit(j % M, e * 5) * 0.06 : 0), p = sk.at(s, th), c = sk.at(s, 0); c[0] = 0; const n = norm(p.map((x, k) => x - c[k])), l = sk.local(add(p, n, close ? 0.0021 : 0.0012), s), nn = l.turn(n); return st.vert(l.o, nn, l.o, nn, [l.i, 0, 1, 3], [from + 0.5, e * 0.9, 2, 0]); }); ring.push(pair); }
    for (let j = 0; j < M; j++) { const [a, b] = ring[j], [c, d] = ring[j + 1]; st.tri(a, c, b); st.tri(c, d, b); }
  }
  function thighs(R) {   // loose feathers over the thigh, longer to the joint, in the standing leg's own frame (the leg's joint carries them)
    const from = id, L = R.leg, G = sk.F.G, H = G(L.hip), A = G(L.ankle), nz = R.along, na = R.around; id += nz * na; rowsOut.push({ key: R.key, from, n: nz * na, L: Array(nz * na).fill([R.L, R.w]) }); if (!close) return;
    const d = norm(A.map((x, i) => x - H[i])), fr = norm(cross([1, 0, 0], d)), len0 = Math.hypot(...A.map((x, i) => x - H[i])), rad = (u) => through(L.thigh, 0).length && (() => { const T = L.thigh; let i = 0; while (i < T.length - 2 && T[i + 1][0] < u) i++; const t = clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0])); return [lerp(T[i][1], T[i + 1][1], t), lerp(T[i][2], T[i + 1][2], t)]; })();
    for (const side of [1, -1]) for (let i = 0; i < nz; i++) for (let j = 0; j < na; j++) {
      const u0 = lerp(R.s[1], R.s[0], i / Math.max(1, nz - 1)), f0 = (j + 0.5 * (i % 2)) / na * Math.PI * 2, l = R.L / len0 * (1 + 0.5 * jit(i * 11 + j, 4)), hw = Math.PI / na * 1.25;
      const at = (v, x) => { const u = u0 + l * v, f = f0 + x * hw * (1 - 0.3 * v), [rx, rz] = rad(Math.min(u, R.s[1] + 0.25)), lift = 1.06 + 0.1 * v - 0.06 * x * x, o = add([Math.cos(f) * rx * lift, 0, 0], fr, Math.sin(f) * rz * lift), c = add(H, d, u * len0); c[0] = side * lerp(L.xHip, L.xFoot, u); return { p: add(c, o), n: norm(add(add([Math.cos(f) / rx, 0, 0], fr, Math.sin(f) / rz).map((q) => q * rx), d, 0.35 * v)) }; };
      const q0 = at(0.4, -0.5), q1 = at(0.4, 0.5), q2 = at(0.7, 0), out = dot(cross(q1.p.map((x, m) => x - q0.p[m]), q2.p.map((x, m) => x - q0.p[m])), q0.n) > 0;
      const g = [0, 0.45, 0.8, 1].map((v) => { const o = outline('hair', v); return (v === 1 ? [0, 0, 0] : [-1, 0, 1]).map((x) => { const q = at(v, x * o); return st.vert(q.p, q.n, q.p, q.n, [side, 0, 0, 4], [x, v, 1, from + i * na + j]); }); });
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const [p, q, r, t] = [g[a][b], g[a][b + 1], g[a + 1][b], g[a + 1][b + 1]]; if (out) { st.tri(p, q, r); if (a < 2) st.tri(q, t, r); } else { st.tri(p, r, q); if (a < 2) st.tri(q, r, t); } }
    }
  }
  function coat(R) {
    const nz = R.along, na = R.around, from = id; id += nz * na; rowsOut.push({ key: R.key || 'coat', from, n: nz * na, L: [], coat: R });
    for (let i = 0; i < nz; i++) for (let j = 0; j < na; j++) {
      const s = lerp(R.s[1], R.s[0], i / nz), ds = (R.s[1] - R.s[0]) / nz * (R.over ?? 2.1), th = -Math.PI / 2 + ((j + 0.5 * (i % 2)) / na) * Math.PI * 2, c = rowsOut[rowsOut.length - 1], P = sk.at(s, th); c.L.push([0.02, R.fray ? -0.01 : R.disc ? 1.01 : 0.01]); c.at = c.at || []; c.at.push([Math.max(0.05, s - ds * (1 - 0.6 / (R.over ?? 2.1))), th]);   // (its colour is that of the place where its end shows)

      if (!close || (R.skip && R.skip(s, th, sk.F.back(P)))) continue;
      const w = Math.PI / na * (R.wide ?? 1.25), side = 1, jt = jit(i * 31 + j, 2) * w * 0.4;
      const len1 = ds * (1 + (R.ragged ?? 0) * 2 * jit(i * 17 + j, 9)), pt = (v, x) => { const ss2 = Math.max(0, s - len1 * v), t2 = th + x + jt * v, p = sk.at(ss2, t2), a = sk.at(ss2 + 0.05, t2), b = sk.at(ss2, t2 + 0.03), c2 = sk.at(ss2, t2 - 0.03), ce = sk.at(ss2, 0); ce[0] = 0; let nn = norm(cross(a.map((q, m) => q - p[m]), b.map((q, m) => q - c2[m]))); if (dot(nn, p.map((q, m) => q - ce[m])) < 0) nn = mul(nn, -1); return { p, n: nn, a, s: ss2 }; };
      const V = R.disc ? [0, 0.5, 1] : R.few ? [0, 0.6, 1] : R.shape ? [0, 0.5, 0.82, 1] : [0, 0.45, 0.75, 0.93, 1], g = [], lift = (R.lift ?? 0.0012) * (R.blend ? lerp(0.12, 1, ss(R.s[1], R.s[1] - R.blend, s)) : 1) * (1 + (R.flare ?? 0) * ss(R.s[0] + 2, R.s[0], s));
      for (const v of V) { const o = R.disc ? 1 : outline(R.shape || 'covert', v), row2 = []; for (const x of v === 1 && !R.disc ? [0] : [-1, 0, 1]) { const q = pt(v, x * w * o), out = add(q.p, q.n, lift * (0.25 + v) * (1 - 0.35 * x * x) + (R.hang ?? 0) * v * v * Math.max(0, -Math.sin(th)) * (0.5 + jit(i * 13 + j, 21)) * ss(sk.sN + 1.6, sk.sN, s)), T = norm(q.p.map((m, k) => m - q.a[k])), A = norm(cross(q.n, T)), n = norm(add(add(q.n, T, 0.3 * ss(0.5, 1, v)), A, x * 0.16 * (R.round ?? 1))); let pos = out, nn = n, part = [0, 0, 0, 0];
        if (q.s > sk.sN) { const l = sk.local(out, q.s); pos = l.o; nn = l.turn(n); part = [l.i, 0, 0, 3]; } row2.push(st.vert(pos, nn, pos, nn, part, [x, v, 1, from + i * na + j])); } if (row2.length === 1) row2.push(row2[0], row2[0]); g.push(row2); }
      for (let a = 0; a < V.length - 1; a++) for (let b = 0; b < 2; b++) { const [p, q, r, t] = [g[a][b], g[a][b + 1], g[a + 1][b], g[a + 1][b + 1]]; st.tri(p, r, q); if (r !== t) st.tri(q, r, t); }   // (disc: a plain strip, its round end cut out by the fragment shader)
    }
  }
  function tail(R) {   // fan of n feathers, the middle ones on top; `spread` radians each way in flight, `shut` at rest
    const from = id, n = R.n; id += n; rowsOut.push({ key: R.key, from, n, L: [] }); const base = sk.F.B(R.at), dirR = R.down ?? 0; let last = null;
    for (let i = 0; i < n; i++) {
      const k = (i / (n - 1)) * 2 - 1, a = Math.abs(k), L = R.L * (1 - (R.round ?? 0) * a * a), w = R.w, lay = -a * n * 0.5 * (R.step ?? 5e-4) * (R.under ? -1 : 1) - (k < 0 ? 3e-4 : 0);
      rowsOut[rowsOut.length - 1].L.push([L, w]); if (far && R.key !== 'tail') continue; if (!close && R.near) continue;
      const mk = (ang, dn) => { const T = [Math.sin(ang), -Math.sin(dn) * Math.cos(ang), -Math.cos(ang) * Math.cos(dn)], A = norm(cross([0, 1, 0], T)), sg = k < 0 ? -1 : 1; return (v, m, x = 0) => { const p = add(add(base, [k * R.base, lay, 0]), T, L * v), q = add(p, A, -m * sg), c = R.curl && R.curl(v, L); q[1] -= (R.arch ?? 0.12) * Math.abs(q[0]) + (R.sag ?? 0.02) * L * v * v; if (c) { q[1] += c[0]; q[2] += c[1]; } return { p: q, n: norm(add(add([0, 1, 0], A, -x * sg * 0.25), T, 0.1 + 0.2 * ss(0.85, 1, v))) }; }; };
      if (far) { if (i % Math.ceil((n - 1) / 2) && i !== n - 1) continue; const f = mk(k * R.spread, 0), r = mk(k * R.shut, dirR); const p = [0, 1].map((v) => { const F = f(v, 0), G = r(v, 0); return st.vert(F.p, F.n, G.p, G.n, [k, 0, 0, 5], [from + i + 0.5, v * 0.98, 2, 0]); }); if (last) { const [s, t] = last; st.tri(s, p[0], t); st.tri(p[0], p[1], t); } last = p; continue; }
      blade({ id: from + i, side: k < 0 ? -1 : 1, shape: R.shape || 'quill', w, wr: 1, vane: a < 0.15 ? 0.5 : 0.36, f: mk(k * R.spread, 0), r: mk(k * R.shut, dirR), part: () => [k, 0, R.first ? 1 : 0, 5] });
    }
  }
  function curls(R) {   // the drake's curled tail feathers: narrow blades with a body, lying on the rump and rolled up and forward at their ends
    const from = id, n = R.n, F = sk.F, back = norm(F.B([400, 868]).map((x, i) => x - F.B([560, 812])[i])); id += n; rowsOut.push({ key: R.key, from, n, L: Array(n).fill([R.run, R.w[0]]) }); if (!close) return; back[0] = 0;
    const up = [0, -back[2], back[1]].map((x) => (back[2] < 0 ? x : -x)); for (let i = 0; i < n; i++) {
      const base = F.B(R.at[i], R.x[i]), r = R.r[i], N = 15, M = 6, A = R.turn[i], total = R.run + r * A, rings = []; for (let a = 0; a <= N; a++) { const v = a / N, s = v * total, f = Math.max(0, s - R.run) / r, tight = 1 - 0.28 * f / A, T = add(mul(back, Math.cos(f)), up, Math.sin(f)), O = add(mul(back, -Math.sin(f)), up, Math.cos(f)), c = add(add(base, back, Math.min(s, R.run) + r * tight * Math.sin(f)), up, r * (1 - tight * Math.cos(f)) - r * (1 - tight) + 0.0012), w = lerp(R.w[0], R.w[0] * 0.2, v) * ss(-0.15, 0.12, v) * Math.sqrt(Math.max(0.02, 1 - v ** 8)), h = R.w[1] * (1 - 0.6 * v); c[0] += R.x[i] * 0.9 * v;
        rings.push(Array.from({ length: M }, (_, j) => { const g = j / M * Math.PI * 2, nn = norm(add([Math.cos(g) * h, 0, 0], O, Math.sin(g) * w)); return st.vert(add(add(c, [1, 0, 0], Math.cos(g) * w), O, Math.sin(g) * h), nn, add(add(c, [1, 0, 0], Math.cos(g) * w), O, Math.sin(g) * h), nn, [0, 0, 1, 5], [Math.cos(g) * 0.9, 0.3 + 0.6 * v, 1, from + i]); })); if (!T) return; }
      for (let a = 0; a < N; a++) for (let j = 0; j < M; j++) { const p = rings[a][j], q = rings[a][(j + 1) % M], s = rings[a + 1][j], t = rings[a + 1][(j + 1) % M]; st.tri(p, s, q); st.tri(q, s, t); } }
  }
  return { row, onBody, curls, belt, thighs, coat, tail, rows: rowsOut, get count() { return id; } };
}
