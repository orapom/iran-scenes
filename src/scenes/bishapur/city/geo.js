// The complete city's mesh builder: walls with doors, windows, niches and arches, in a turned frame (a, y, b), into one
// buffer with colours. Every wall is given by its two faces and its openings; `far` draws only the faces seen from outside,
// its openings as dark panels, so one plan serves the city seen from the columns and the house one stands in.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';

export class Geo {
  constructor() { this.tint = null; this.raw = false;   // raw: not plaster (wood, clay, cloth): no worn coat, no rubble showing through (plaster-material.js)
    this.P = []; this.N = []; this.C = []; this.H = []; this.frame(0, 0, 0, 0); }
  frame(u, v, phi, y) { this.u = u; this.v = v; this.c = Math.cos(phi); this.s = Math.sin(phi); this.y = y; return this; }
  // corners in the frame, turned to face n (its rough direction); col: one colour or one per corner
  quad(p, q, r, t, n, col) {
    let x1 = q[0] - p[0], y1 = q[1] - p[1], z1 = q[2] - p[2], x2 = t[0] - p[0], y2 = t[1] - p[1], z2 = t[2] - p[2];
    if (Math.abs(x1) + Math.abs(y1) + Math.abs(z1) < 1e-6) { x1 = r[0] - p[0]; y1 = r[1] - p[1]; z1 = r[2] - p[2]; }
    if (Math.abs(x2) + Math.abs(y2) + Math.abs(z2) < 1e-6) { x2 = r[0] - p[0]; y2 = r[1] - p[1]; z2 = r[2] - p[2]; }
    let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l;
    const back = nx * n[0] + ny * n[1] + nz * n[2] < 0; if (back) { nx = -nx; ny = -ny; nz = -nz; }
    const one = typeof col[0] === 'number', V = [p, q, r, t], ix = back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], wx = nx * this.c - nz * this.s, wz = nx * this.s + nz * this.c;
    for (const i of ix) { const e = V[i], f = this.tint ? this.tint(e[0], e[1], e[2], n) : 1, k0 = one ? col : col[i], k = f === 1 ? k0 : [k0[0] * f, k0[1] * f, k0[2] * f]; this.P.push(this.u + e[0] * this.c - e[2] * this.s, this.y + e[1], this.v + e[0] * this.s + e[2] * this.c); this.N.push(wx, ny, wz); this.C.push(k[0], k[1], k[2]); this.H.push(this.raw ? e[1] + 40 : e[1]); }
  }
  // what fn draws is not plaster
  prop(fn) { const r = this.raw; this.raw = true; fn(); this.raw = r; }
  // a level rectangle at height y, seen from above (up) or below
  flat(a0, b0, a1, b1, y, col, up = true) { this.quad([a0, y, b0], [a1, y, b0], [a1, y, b1], [a0, y, b1], [0, up ? 1 : -1, 0], col); }
  // soft: '[na, 0, nb]' the way the wall behind it faces: a shallow pier's or band's narrow sides take their light from it (drawn with their own, the
  // shadow map let the sun in along them as thin bright bars)
  box(a0, y0, b0, a1, y1, b1, col, o = '', soft = null) {
    const n0 = this.N.length;
    if (!o.includes('t')) this.flat(a0, b0, a1, b1, y1, col); if (o.includes('b')) this.flat(a0, b0, a1, b1, y0, col, false);
    this.quad([a0, y0, b0], [a1, y0, b0], [a1, y1, b0], [a0, y1, b0], [0, 0, -1], col); this.quad([a0, y0, b1], [a1, y0, b1], [a1, y1, b1], [a0, y1, b1], [0, 0, 1], col);
    this.quad([a0, y0, b0], [a0, y0, b1], [a0, y1, b1], [a0, y1, b0], [-1, 0, 0], col); this.quad([a1, y0, b0], [a1, y0, b1], [a1, y1, b1], [a1, y1, b0], [1, 0, 0], col);
    if (soft) { const x = soft[0] * this.c - soft[2] * this.s, z = soft[0] * this.s + soft[2] * this.c; for (let i = n0; i < this.N.length; i += 3) if (Math.abs(this.N[i + 1]) < 0.5) { this.N[i] = x; this.N[i + 2] = z; } }
  }
  // a wall along `ax` ('a' or 'b') from s0 to s1, its faces at c0 and c1, from y0 to y1. o: { ops: openings { at, w, sill, head,
  // arch (K: its segments), niche: depth (one face only: side 0 or 1; show: drawn from afar too), slit }, col, in0, in1: how light each face is, faces: '01', far, ends, notop,
  // wave: far only, how many metres its top dips and swells }
  wall(ax, s0, s1, c0, c1, y0, y1, o = {}) {
    const A = ax === 'a', pt = (s, y, c) => (A ? [s, y, c] : [c, y, s]), col = o.col ?? [1, 1, 1], ops = (o.ops || []).filter((q) => q.at - q.w / 2 > s0 + 0.05 && q.at + q.w / 2 < s1 - 0.05).sort((p, q) => p.at - q.at);
    const T = (k, y) => { const f = k * (1 - 0.2 * Math.max(0, 1 - y / 0.9)); return [col[0] * f, col[1] * f, col[2] * f]; };
    // the far wall's top, uneven like the near ones' coping (level at its ends, where the next wall meets it)
    const wn = Math.max(3, Math.round((s1 - s0) / 1.7)), wq = this.u * 1.7 + this.v * 2.3 + c0 * 3.1, wx = (i) => s0 + (s1 - s0) * i / wn, wh = (s) => o.wave * Math.min(1, (s - s0) / 1.5, (s1 - s) / 1.5) * (0.6 * Math.sin(s * 0.47 + wq) + 0.4 * Math.sin(s * 1.25 + wq * 1.9));
    [[0, c0, -1, o.in0 ?? 1], [1, c1, 1, o.in1 ?? 1]].forEach(([fi, c, sg, lit]) => {
      if (o.faces && !o.faces.includes(fi)) return;
      const n = A ? [0, 0, sg] : [sg, 0, 0];
      const panel = (a, b, ya, yb) => { if (b - a < 0.01 || yb - ya < 0.01) return; const m = ya < 0.8 && yb > 1 ? [ya, Math.max(0.9, ya + 0.1), yb] : [ya, yb]; for (let i = 0; i < m.length - 1; i++) this.quad(pt(a, m[i], c), pt(b, m[i], c), pt(b, m[i + 1], c), pt(a, m[i + 1], c), n, [T(lit, m[i]), T(lit, m[i]), T(lit, m[i + 1]), T(lit, m[i + 1])]); };
      const mine = ops.filter((q) => q.side === undefined || q.side === fi);
      if (o.far) {
        panel(s0, s1, y0, o.wave ? y1 - 0.2 : y1);
        if (o.wave) for (let i = 0; i < wn; i++) { const a = wx(i), b = wx(i + 1); this.quad(pt(a, y1 - 0.2, c), pt(b, y1 - 0.2, c), pt(b, y1 + wh(b), c), pt(a, y1 + wh(a), c), n, T(lit, 2)); }
        for (const q of mine) if (!q.niche || q.show) { const e = c + sg * 0.03, k = q.niche ? T(lit * 0.74, 2) : q.wood ? [0.2, 0.13, 0.08] : [0.09, 0.075, 0.06], h = q.arch ? q.head - q.w * 0.3 : q.head; this.quad(pt(q.at - q.w / 2, q.sill ?? 0, e), pt(q.at + q.w / 2, q.sill ?? 0, e), pt(q.at + q.w / 2, h, e), pt(q.at - q.w / 2, h, e), n, k); if (q.arch) this.quad(pt(q.at - q.w / 2, h, e), pt(q.at + q.w / 2, h, e), pt(q.at + q.w * 0.22, q.head, e), pt(q.at - q.w * 0.22, q.head, e), n, k); }
        return;
      }
      let s = s0;
      for (const q of mine) {
        const a = q.at - q.w / 2, b = q.at + q.w / 2, si = q.sill ?? Math.max(y0, 0), R = q.w / 2, rise = q.arch ? Math.min(R, q.rise ?? R) : 0, sp = q.head - rise, dp = q.niche ? sg * -q.niche : fi === 0 ? c1 - c0 : 0;
        panel(s, a, y0, y1); panel(a, b, y0, si); s = b;
        const K = q.arch ? q.K ?? 8 : 1, X = (k) => q.at - R * Math.cos(Math.PI * k / K), Y = (k) => (q.arch ? sp + rise * Math.sin(Math.PI * k / K) : q.head), x = (k) => (q.arch ? X(k) : k ? b : a);
        for (let k = 0; k < K; k++) this.quad(pt(x(k), Y(k), c), pt(x(k + 1), Y(k + 1), c), pt(x(k + 1), y1, c), pt(x(k), y1, c), n, T(lit, 2));
        if (!q.niche && fi === 1 && (o.faces ?? '01').length > 1) continue;   // (a way through is lined once)
        const e = c + dp, dk = T(lit * (q.niche ? 0.72 : 0.6), 2);
        this.quad(pt(a, si, c), pt(a, si, e), pt(a, sp, e), pt(a, sp, c), A ? [1, 0, 0] : [0, 0, 1], dk); this.quad(pt(b, si, c), pt(b, si, e), pt(b, sp, e), pt(b, sp, c), A ? [-1, 0, 0] : [0, 0, -1], dk);
        for (let k = 0; k < K; k++) this.quad(pt(x(k), Y(k), c), pt(x(k + 1), Y(k + 1), c), pt(x(k + 1), Y(k + 1), e), pt(x(k), Y(k), e), [0, -1, 0], T(lit * 0.45, 2));
        if (si > y0) this.quad(pt(a, si, c), pt(b, si, c), pt(b, si, e), pt(a, si, e), [0, 1, 0], T(lit * 0.9, 2));
        if (q.niche) for (let k = 0; k < K; k++) this.quad(pt(x(k), si, e), pt(x(k + 1), si, e), pt(x(k + 1), Y(k + 1), e), pt(x(k), Y(k), e), n, T(lit * 0.55, 2));
      }
      panel(s, s1, y0, y1);
    });
    const top = [col[0] * 0.95, col[1] * 0.92, col[2] * 0.86];
    if (o.far && o.wave && !o.notop) for (let i = 0; i < wn; i++) { const a = wx(i), b = wx(i + 1); this.quad(pt(a, y1 + wh(a), c0), pt(b, y1 + wh(b), c0), pt(b, y1 + wh(b), c1), pt(a, y1 + wh(a), c1), [0, 1, 0], top); }
    else if (!o.notop) A ? this.flat(s0, c0, s1, c1, y1, top) : this.flat(c0, s0, c1, s1, y1, top);
    if (o.ends) for (const [e, sg] of [[s0, -1], [s1, 1]]) this.quad(pt(e, y0, c0), pt(e, y0, c1), pt(e, y1, c1), pt(e, y1, c0), A ? [sg, 0, 0] : [0, 0, sg], T(1, 2));
  }
  // a hand-made coping over a wall's top at y: rounded, dipping and swelling a few cm along its length, never ruler straight
  coping(ax, s0, s1, c0, c1, y, col, seg = 0.55) {
    const n = Math.max(2, Math.round((s1 - s0) / seg)), pt = (s, h, c) => (ax === 'a' ? [s, h, c] : [c, h, s]), N = (sd, u) => (ax === 'a' ? [0, u, sd] : [sd, u, 0]), q = this.u * 1.7 + this.v * 2.3 + c0 * 3.1, w = (c1 - c0) * 0.24, top = [col[0] * 0.97, col[1] * 0.95, col[2] * 0.91];
    const h = (s) => 0.075 + 0.04 * Math.sin(s * 0.83 + q) + 0.03 * Math.sin(s * 2.17 + q * 1.9) + 0.022 * Math.sin(s * 5.3 + q * 0.7), at = (i) => s0 + (s1 - s0) * i / n;
    for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), A = h(a), B = h(b);
      for (const [f, g, sd] of [[c0, c0 + w, -1], [c1, c1 - w, 1]]) { this.quad(pt(a, y - 0.02, f), pt(b, y - 0.02, f), pt(b, y + B * 0.55, f), pt(a, y + A * 0.55, f), N(sd, 0), col); this.quad(pt(a, y + A * 0.55, f), pt(b, y + B * 0.55, f), pt(b, y + B, g), pt(a, y + A, g), N(sd, 1), top); }
      this.quad(pt(a, y + A, c0 + w), pt(b, y + B, c0 + w), pt(b, y + B, c1 - w), pt(a, y + A, c1 - w), [0, 1, 0], top); }
  }
  // a barrel vault's underside along `a`, over b0..b1, springing at sp
  vault(a0, a1, b0, b1, sp, col, K = 10) { const R = (b1 - b0) / 2, m = (b0 + b1) / 2, at = (k) => [m - R * Math.cos(Math.PI * k / K), sp + R * Math.sin(Math.PI * k / K)]; for (let k = 0; k < K; k++) { const [p, y] = at(k), [q, z] = at(k + 1), f = 0.8 + 0.2 * Math.abs(k + 0.5 - K / 2) / (K / 2); this.quad([a0, y, p], [a1, y, p], [a1, z, q], [a0, z, q], [0, -1, 0].map((v, i) => (i === 2 ? m - (p + q) / 2 : v)), col.map((v) => v * f)); } }
  // a turned thing (jar, basin): profile [[r, y], ...] from the foot up
  lathe(a, b, y, prof, col, seg = 9) { for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < seg; k++) { const t = k / seg * 6.2832, w = (k + 1) / seg * 6.2832, [r, h] = prof[i], [q, g] = prof[i + 1], m = (t + w) / 2, n0 = this.P.length, pt = (R, H, T) => [a + R * Math.cos(T), y + H, b + R * Math.sin(T)]; this.quad(pt(r, h, t), pt(r, h, w), pt(q, g, w), pt(q, g, t), [Math.cos(m) * (g - h), r - q, Math.sin(m) * (g - h)], col); if (this.P.length > n0 && Math.abs(g - h) > 0.02) for (let e = n0; e < this.P.length; e += 3) { const x = this.P[e] - this.u - a * this.c + b * this.s, z = this.P[e + 2] - this.v - a * this.s - b * this.c, l = Math.hypot(x, z) || 1, ny = this.N[e + 1], f = Math.sqrt(1 - ny * ny) * Math.sign(g - h); this.N[e] = x / l * f; this.N[e + 2] = z / l * f; } } }
  get tris() { return this.P.length / 9; }
  mesh(mat, name) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setAttribute('aH', new Float32BufferAttribute(this.H, 1)); const m = new Mesh(g, mat); m.name = name || ''; m.castShadow = m.receiveShadow = true; return m; }
}
