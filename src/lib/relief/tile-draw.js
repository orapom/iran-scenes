// Flat ornament, step 1: a drawing (a text) -> pieces with their outlines. No canvas, no three.js: runs anywhere. The lines of a drawing (its own units, y down):
//   panel x y w h | mirror x (the half left of x is drawn; `whole`: a piece on the axis, drawn once) | palette name=#rrggbb or name=#dark..#bright (each piece takes its own shade between) ...
//   look mosaic|painted | joint= (breadth of the plaster) warp= (how unsteady the hand) tile= tiley= at=x,y (painted: size of the square tiles and where their grid begins) worn= specks=
//   ground colour | cells=                 what is left between the motifs, cut into pieces from motif to motif      bit | x,y[,shade 0..1] ...   a piece read off the original: its middle and its shade
//   area colour | x,y ... | [crisp]        stem colour | x,y[,breadth] ... | w= [cut= length of its pieces]          band colour | way | w= core= cw= bead= at=x,y,... square=x,y,...
//   flower colour | x,y,r[,turn] | petals= colours= [round] core= cr= heart= hr=                                     A point said twice is a corner. shade= on any line: its shade in the palette's range
//   motif name [turn=n] ... end            lines used again (turn: n times round 0,0)                                put name | x,y[,turn] ... | [scale=]
//   flake | x,y ... | a= col=          paint or glaze gone there, in patches (a: how much of it)              wash=colour wd=  on any line of a painted drawing (ground too): the colour its inside turns to, from wd units off its edge
//   net name | x0,y0 ax,ay bx,by | nx= ny= the motif on a lattice                                                    within | x,y ... (crisp)   what follows is cut off at this outline; `within all`: no more
export function parseTile(text) {
  const T = { panel: [0, 0, 1000, 1000], mirror: null, palette: {}, look: { kind: 'mosaic' }, bits: [], flakes: [], items: [], motifs: {} }; let into = T.items, within = 0; T.within = [null];
  const opts = (c) => { const o = {}; for (const q of c.split(/\s+/)) if (q) { const [k, v] = q.split('='); o[k] = v === undefined ? true : v.includes(',') ? v.split(',').map((x) => (isNaN(x) ? x : +x)) : isNaN(v) ? v : +v; } return o; };
  const pts = (b) => b.split(/\s+/).filter(Boolean).map((q) => q.split(',').map(Number));
  for (const raw of text.split('\n')) {
    const ln = raw.trim(); if (!ln || ln[0] === '#') continue; const [a, b = '', c = ''] = ln.split('|').map((s) => s.trim()), [kind, col, more] = a.split(/\s+/);
    if (kind === 'panel') T.panel = a.split(/\s+/).slice(1).map(Number);
    else if (kind === 'mirror') T.mirror = +col;
    else if (kind === 'palette') for (const q of a.split(/\s+/).slice(1)) { const [k, v] = q.split('='); T.palette[k] = v; }
    else if (kind === 'look') T.look = { kind: col, ...opts(b) };
    else if (kind === 'bit') T.bits.push(...pts(b));
    else if (kind === 'flake') T.flakes.push({ p: pts(b), o: opts(c) });
    else if (kind === 'motif') into = T.motifs[col] = Object.assign([], { turn: more ? +more.split('=')[1] : 1 });
    else if (kind === 'end') into = T.items;
    else if (kind === 'within') { if (col === 'all') within = 0; else { T.within.push(pts(b)); within = T.within.length - 1; } }
    else into.push({ kind, col, within, o: opts(kind === 'ground' ? b : c), p: kind === 'ground' ? [] : pts(b) });
  }
  return T;
}
// a smooth way through the points, sampled every `step`; a point said twice is a corner
export function way(P, step = 2, closed = false, crisp = false) {
  if (closed) P = [...P, P[0]]; const segs = []; let a = 0;
  for (let i = 1; i < P.length; i++) if (P[i][0] === P[i - 1][0] && P[i][1] === P[i - 1][1]) { if (i - a > 1) segs.push(P.slice(a, i)); a = i; }
  segs.push(P.slice(a)); const out = [], loop = closed && segs.length === 1;
  for (const S of segs) { const n = S.length; if (n < 2) continue;
    for (let i = 0; i < n - 1; i++) {
      const p1 = S[i], p2 = S[i + 1], p0 = S[i - 1] || (loop ? S[n - 2] : p1), p3 = S[i + 2] || (loop ? S[1] : p2), L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(1, Math.round(L / step));
      const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || L, d3 = Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) || L;
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t;
        const h = (j) => { if (crisp) return p1[j] + (p2[j] - p1[j]) * t; const m1 = (p1[j] - p0[j]) / d1 * L * L / (d1 + L) + (p2[j] - p1[j]) / L * d1 * L / (d1 + L), m2 = (p2[j] - p1[j]) / L * d3 * L / (d3 + L) + (p3[j] - p2[j]) / d3 * L * L / (d3 + L); return (2 * t3 - 3 * t2 + 1) * p1[j] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[j] + (t3 - t2) * m2; };
        out.push([h(0), h(1), p1[2] === undefined || p2[2] === undefined ? p1[2] ?? p2[2] : p1[2] + (p2[2] - p1[2]) * t]); } }
    out.push(S[n - 1]); }
  return out;
}
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// every piece as { c: colour, ring: [[x, y], ...], id, item: the line it comes from, shade, within }, in the order they are laid
export function pieces(T) {
  const out = [], [px, py, pw, ph] = T.panel, small = T.look.kind === 'painted'; let id = 1, item = 0, it = null; const add = (c, ring, shade) => out.push({ c, ring, id: id++, item, shade: shade ?? it.o.shade, within: it.within, o: it.o });
  const strip = (Q, w0, a = 0, b = 1e9) => { const L = [], R = []; let s = 0; for (let i = 0; i < Q.length; i++) { if (i) s += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (s < a - 1e-6 || s > b + 2.1) continue; const p = Q[Math.max(0, i - 1)], q = Q[Math.min(Q.length - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = (Q[i][2] ?? w0) / 2; L.push([Q[i][0] - dy / l * w, Q[i][1] + dx / l * w]); R.push([Q[i][0] + dy / l * w, Q[i][1] - dx / l * w]); } return [...L, ...R.reverse()]; };
  const len = (Q) => Q.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - Q[i - 1][0], q[1] - Q[i - 1][1]) : 0), 0);
  const circle = (x, y, r, n = 20, f = () => 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, k = r * f(a); return [x + Math.cos(a) * k + (small ? 0 : (hash(x + i) - .5) * r * .05), y + Math.sin(a) * k + (small ? 0 : (hash(y + i) - .5) * r * .05)]; });
  const make = {
    area: () => add(it.col, way(it.p, 2, true, it.o.crisp)),
    stem: () => { const Q = way(it.p, 2, false, it.o.crisp), n = it.o.cut ? Math.max(1, Math.round(len(Q) / it.o.cut)) : 1, l = len(Q); let a = 0; for (let k = 0; k < n; k++) { const b = k === n - 1 ? l : (k + 1 + (hash(out.length) - .5) * .6) * l / n; add(it.col, strip(Q, it.o.w, a, b)); a = b; } },
    band: () => { const { o } = it, Q = way(it.p, 2), P = o.at || [], S = o.square || [], at = [], L = len(Q); for (let k = 0, n = Math.max(1, Math.round(L / (o.cut || 1e9))); k < n; k++) add(it.col, strip(Q, o.w, k * L / n, (k + 1) * L / n));
      for (let i = 1; i < it.p.length - 2; i++) { const c = it.p[i], d = it.p[i + 1]; if (c[0] !== d[0] || c[1] !== d[1]) continue; const f = Q.findIndex((q) => q[0] === c[0] && q[1] === c[1]), u = Q[Math.max(0, f - 3)], v = Q[Math.min(Q.length - 1, f + 4)], n1 = Math.hypot(c[0] - u[0], c[1] - u[1]) || 1, n2 = Math.hypot(v[0] - c[0], v[1] - c[1]) || 1, a = [(c[0] - u[0]) / n1, (c[1] - u[1]) / n1], b = [(v[0] - c[0]) / n2, (v[1] - c[1]) / n2], s = Math.sign(a[0] * b[1] - a[1] * b[0]) * o.w / 2, den = 1 + a[0] * b[0] + a[1] * b[1]; if (den < .3 || !s) continue;      // the outer corner is filled to its point
        const A = [c[0] + a[1] * s, c[1] - a[0] * s], B = [c[0] + b[1] * s, c[1] - b[0] * s]; const last = out[out.length - 1]; const e = 1 - (a[0] * b[0] + a[1] * b[1]), P = [(a[1] - b[1]) * s / e, (b[0] - a[0]) * s / e]; if (e > .3) out.push({ ...last, ring: [[c[0] + (a[1] + b[1]) * s / den, c[1] - (a[0] + b[0]) * s / den], [c[0] + P[0], c[1] + P[1]], [c[0] - (a[1] + b[1]) * s / den, c[1] + (a[0] + b[0]) * s / den], [c[0] - P[0], c[1] - P[1]]] }); out.push({ ...last, ring: Array.from({ length: 24 }, (_, i) => [c[0] + Math.cos(i * Math.PI / 12) * o.w * .49, c[1] + Math.sin(i * Math.PI / 12) * o.w * .49]) }, { ...last, ring: [[c[0] - a[0] * 2, c[1] - a[1] * 2], [A[0] - a[0] * 2, A[1] - a[1] * 2], [c[0] + (a[1] + b[1]) * s / den, c[1] - (a[0] + b[0]) * s / den], [B[0] + b[0] * 2, B[1] + b[1] * 2], [c[0] + b[0] * 2, c[1] + b[1] * 2]] }); }
      const where = (x, y) => { let s = 0, m = 1e9, r = 0; Q.forEach((q, i) => { if (i) s += Math.hypot(q[0] - Q[i - 1][0], q[1] - Q[i - 1][1]); const d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; r = s; } }); return r; };
      for (let i = 0; i < P.length; i += 2) at.push([where(P[i], P[i + 1]), P[i], P[i + 1], 0]); for (let i = 0; i < S.length; i += 2) at.push([where(S[i], S[i + 1]), S[i], S[i + 1], 1]); at.sort((a, b) => a[0] - b[0]);
      let a = 0; for (const [s, x, y, sq] of [...at, [L + 14]]) { if (s - 14 - a > 8) add(o.core, strip(Q, o.cw, a, s - 14)); a = s + 14; if (x === undefined) continue; add(o.bead, sq ? [[x - 6.5, y - 6], [x + 6, y - 6.5], [x + 6.5, y + 6], [x - 6, y + 6.5]] : circle(x, y, 6.6)); } },
    flower: () => { const [x, y, r, turn = 0] = it.p[0], { o } = it, n = o.petals || 0, t = turn * Math.PI / 180, k = n || 6, cs = [].concat(o.colours || 'brown'), deep = n ? (n === 3 ? .3 : .17) : r > 15 ? .14 : 0;
      add(it.col, circle(x, y, r, 60, (a) => 1 - deep + deep * Math.abs(Math.cos((a - t) * k / 2)) ** .7));
      for (let i = 0; i < n; i++) { const a = t + i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), w = r * (o.round ? .25 : Math.min(.3, 1.4 / n)), l0 = r * (o.round ? .4 : .16), l1 = r * .87, at = (u, v) => [x + c * u - s * v, y + s * u + c * v], j = 1 + (hash(out.length) - .5) * .16;
        add(cs[i % cs.length], o.round ? circle(...at((l0 + l1) / 2, 0), w * j, 18) : way([at(l0, 0), at(l0, 0), at(l0 + (l1 - l0) * .55, w * .9 * j), at(l0 + (l1 - l0) * .86, w * .8), at(l1, 0), at(l0 + (l1 - l0) * .86, -w * .8), at(l0 + (l1 - l0) * .55, -w * .9 * j)], 2, true)); }
      if (o.core) add(o.core, circle(x, y, o.cr, 24, (a) => 1 + .12 * Math.cos(a * (n || 6)))); if (o.heart) add(o.heart, circle(x, y, o.hr, 18, (a) => 1 + .06 * Math.cos(a * 2 + x))); } };
  const place = (name, x, y, turn = 0, k = 1, within = 0) => { const M = T.motifs[name]; if (!M) throw new Error('no motif ' + name); for (let i = 0; i < M.turn; i++) { const a = turn * Math.PI / 180 + i / M.turn * 2 * Math.PI, c = Math.cos(a) * k, s = Math.sin(a) * k; for (const q of M) { if (q.kind === 'put') { for (const [u, v, t = 0] of q.p) place(q.col, x + c * u - s * v, y + s * u + c * v, turn + i / M.turn * 360 + t, k * (q.o.scale || 1), within); continue; } it = { ...q, within }; item++; const n = out.length; make[q.kind](); for (const z of out.slice(n)) z.ring = z.ring.map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]); } } };
  for (const q of T.items) { it = q; item++; const n = out.length, { o, p } = q;
    if (q.kind === 'put') for (const [x, y, t] of p) place(q.col, x, y, t, o.scale, q.within);
    else if (q.kind === 'net') { const [[x, y], [ax, ay], [bx, by]] = p; for (let j = 0; j < o.ny; j++) for (let i = 0; i < o.nx; i++) place(q.col, x + i * ax + j * bx, y + i * ay + j * by, o.turn, o.scale, q.within); }
    else if (make[q.kind]) make[q.kind](); else continue;
    if (T.mirror !== null && !o.whole) for (const z of out.slice(n)) { item += .5; it = { ...q, within: z.within }; add(z.c, z.ring.map(([x, y]) => [2 * T.mirror - x + (hash(z.id) - .5) * 1.6, y + (hash(z.id + .5) - .5) * 1.6]), z.shade); item -= .5; } }
  return out.filter((q) => q.ring.length > 2 && q.ring.some(([x]) => x > px) && q.ring.some(([x]) => x < px + pw) && q.ring.some(([, y]) => y > py) && q.ring.some(([, y]) => y < py + ph));
}
