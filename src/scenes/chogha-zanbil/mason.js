// The mason: writes brick and earth buildings as one geometry (indexed quads with a material id), in frames turned on the
// plan, and at the same time tells the footing where they can be walked on (footing.js). Metres everywhere; uv in metres.
//   const m = new Mason({ g: footing, ... });  m.lv = ['g'];  m.at(x, z, deg);  m.mat = M.brick;
//   m.box(x0, x1, y0, y1, z0, z1, { faces, mat, foot, lamp, ao, solid })
//   m.wall([x, z], [x, z], thick, y0, y1, { doors: [{ s, w, h, arch }], top: 'flat' | 'rag' | 'cren', ... })
//   m.steps(...)  m.vault(...)  m.turned(...)  m.mesh(material)
// aM = material id, shade (0 dark inside .. 1 open), foot (the height the wall rises from), lamp (0..1: lit by night).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh } from 'three';
import { FLAT, frame, place } from './footing.js';
import { rng } from '../../tex.js';

export const M = { brick: 0, plaster: 1, raw: 2, pave: 3, blue: 4, green: 5, gypsum: 6, wood: 7, bitumen: 8, gold: 9, torn: 10, reed: 11, plaque: 12, stone: 13, mud: 14, glazeG: 15, glazeB: 16, clay: 17, cloth: 18, hair: 19 };
export const COURSE = 0.105;
const q = (y) => Math.round(y / COURSE) * COURSE;

export class Mason {
  constructor(feet = {}, seed = 1) {
    this.p = []; this.n = []; this.uv = []; this.m = []; this.ix = []; this.feet = feet; this.lv = ['g'];
    this.f = FLAT; this.stack = []; this.mat = M.brick; this.ao = 1; this.lamp = 0; this.R = rng(seed); this.quiet = false; this.dy = 0;   // dy: everything is lifted by it (a building on higher ground)
  }
  at(x, z, deg = 0) { this.stack.push(this.f); this.f = frame(x, z, deg, this.f); return this; }
  back() { this.f = this.stack.pop(); return this; }
  on(lv, fn) { const w = this.lv; this.lv = [].concat(lv); fn(); this.lv = w; return this; }
  each(fn) {
    if (this.quiet) return; const d = this.dy;
    for (const l of this.lv) { const g = this.feet[l]; if (g) fn(d ? { box: (f, a, b, c, e, y) => g.box(f, a, b, c, e, y + d), fn: (f, a, b, c, e, h) => g.fn(f, a, b, c, e, (x, z) => h(x, z) + d), over: (f, a, b, c, e, y0, y1) => g.over(f, a, b, c, e, y0 + d, y1 + d), hole: (...q) => g.hole(...q) } : g, this.f); }
  }

  // a b c d counter-clockwise seen from outside, local [x, y, z]; uv of each; normal local
  quad(P, N, T, o = {}) {
    const f = this.f, i = this.p.length / 3, id = o.mat ?? this.mat, ao = o.ao ?? this.ao, dy = this.dy, foot = (o.foot ?? -99) + dy, lamp = o.lamp ?? this.lamp;
    const nn = Array.isArray(N[0]) ? N : null;
    P.forEach((v, k) => {
      const n = nn ? nn[k] : N;
      this.p.push(f.x + f.c * v[0] - f.s * v[2], v[1] + dy, f.z + f.s * v[0] + f.c * v[2]);
      this.n.push(f.c * n[0] - f.s * n[2], n[1], f.s * n[0] + f.c * n[2]);
      this.uv.push(T[k][0], T[k][1]); this.m.push(id, Array.isArray(ao) ? ao[k] : ao, foot, lamp);
    });
    this.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // faces: any of  E (+x) W (-x) S (+z) N (-z) t(op) u(nder)
  box(x0, x1, y0, y1, z0, z1, o = {}) {
    if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3 || z1 - z0 < 1e-3) return this;
    const F = o.faces ?? 'EWSNt', a = { foot: y0, ...o }, top = { ...a, mat: o.top ?? o.mat ?? this.mat, foot: -99, ...(o.top != null ? { ao: 1 } : null) };
    if (F.includes('E')) this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[-z1, y0], [-z0, y0], [-z0, y1], [-z1, y1]], a);
    if (F.includes('W')) this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]], a);
    if (F.includes('S')) this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], a);
    if (F.includes('N')) this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]], a);
    if (F.includes('t')) this.quad([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0], [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], top);
    if (F.includes('u')) this.quad([[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], [0, -1, 0], [[x0, z1], [x0, z0], [x1, z0], [x1, z1]], { ...a, foot: -99 });
    if (o.solid !== false) this.each((g, f) => (o.solid === 'over' ? g.over(f, x0, x1, z0, z1, y0, y1) : g.box(f, x0, x1, z0, z1, y1)));
    return this;
  }
  // a wall whose top is broken off, a course or so at a time: top(s) with s along the longer side
  rag(x0, x1, y0, top, z0, z1, o = {}) {
    const along = (o.along ?? (x1 - x0 > z1 - z0 ? 'x' : 'z')) === 'x', a = along ? x0 : z0, b = along ? x1 : z1, R = this.R, amp = o.amp ?? 0.25;
    const L = []; let s = a;
    while (s < b - 1e-3) { const w = Math.min(b - s, (o.piece ?? 1.1) * (0.5 + R())), e = b - s - w < 0.3 ? b : s + w; L.push([s, e, Math.max(y0 + 0.06, q((typeof top === 'function' ? top((s + e) / 2) : top) - amp * R() * R()))]); s = e; }
    if (o.fray) { const S = (g, i) => { const [s0, s1, h] = L[i]; if (s1 - s0 < 0.7) return; const n = Math.min(3, Math.floor((s1 - s0) / 0.36)), c = []; let k = 1 + Math.floor(R() * 2.3); for (let j = 0; j < n; j++) { c.push([0.24 + R() * 0.2, Math.max(y0 + 0.06, h - k * COURSE)]); k -= R() < 0.7 ? 1 : 0; if (k < 1) break; } let u = g < 0 ? s0 : s1; const add = []; for (const [w, y] of c) { const v = u - g * w; if (g < 0 ? v > s1 - 0.2 : v < s0 + 0.2) break; add.push(g < 0 ? [u, v, y] : [v, u, y]); u = v; } if (g < 0) L.splice(i, 1, ...add, [u, s1, h]); else L.splice(i, 1, [s0, u, h], ...add.reverse()); }; S(1, L.length - 1); S(-1, 0); if (L.length > 6 && R() < 0.8) S(R() < 0.5 ? -1 : 1, 2 + Math.floor(R() * (L.length - 4))); }   // (`fray`: the ends have lost some courses, brick by brick: w39)
    L.forEach(([s0, s1, h], i) => {
      const lo = L[i - 1]?.[2] ?? -1e9, hi = L[i + 1]?.[2] ?? -1e9, ends = o.faces ?? 'EWSN', side = along ? ['W', 'E'] : ['N', 'S'];
      let F = 't'; for (const c of 'EWSN') if (ends.includes(c) && !side.includes(c)) F += c;
      const g = (sx0, sx1, yy0, yy1, FF) => (along ? this.box(sx0, sx1, yy0, yy1, z0, z1, { ...o, faces: FF, foot: y0 }) : this.box(x0, x1, yy0, yy1, sx0, sx1, { ...o, faces: FF, foot: y0 }));
      g(s0, s1, y0, h, F);
      const was = this.quiet; this.quiet = true;
      if (lo < h && (i > 0 || ends.includes(side[0]))) g(s0, s1, Math.max(y0, i ? lo : y0), h, side[0]);
      if (hi < h && (i < L.length - 1 || ends.includes(side[1]))) g(s0, s1, Math.max(y0, i < L.length - 1 ? hi : y0), h, side[1]);
      this.quiet = was;
    });
    return this;
  }
  // a wall from a to b (local), its middle line; doors at s metres from a. o.ins: ao of its faces. The frame turns with it:
  // x along the wall, z across (0 = the middle)
  wall(a, b, t, y0, y1, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) return this;
    this.at(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
    const e = o.ext ?? t / 2, h = t / 2, D = (o.doors || []).slice().sort((p, r) => p.s - r.s);
    const piece = (s0, s1, i) => {
      if (s1 - s0 < 0.02) return;
      if (o.top === 'rag') this.rag(s0, s1, y0, o.h ?? y1, -h, h, { along: 'x', ...o });
      else this.box(s0, s1, y0, y1, -h, h, o);
    };
    let s = -e;
    for (const d of D) {
      piece(s, d.s - d.w / 2); s = d.s + d.w / 2;
      const yd = y0 + d.h + (d.sill ?? 0); if (o.top !== 'rag' && yd < y1) this.lintel(d.s - d.w / 2, s, yd, y1, -h, h, d.arch, o);
    }
    piece(s, L + e);
    if (o.top === 'cren') this.crenels(-e, L + e, y1, -h, h, o);
    return this.back();
  }
  // the masonry over a doorway, x0..x1 wide: a flat lintel, or a round arch springing `w/2` below yd
  lintel(x0, x1, yd, y1, z0, z1, arch, o = {}) {
    const w = x1 - x0, r = w / 2, xc = (x0 + x1) / 2, a = { ...o, solid: 'over', foot: -99, ao: Math.min(o.ao ?? this.ao, 0.8) };
    if (!arch) { this.box(x0, x1, yd, y1, z0, z1, { ...a, faces: 'tu' }); const q = this.quiet; this.quiet = true; this.box(x0, x1, yd, y1, z0, z1, { ...a, ...o.S, faces: 'S' }); this.box(x0, x1, yd, y1, z0, z1, { ...a, ...o.N, faces: 'N' }); this.quiet = q; return; }
    const n = w > 2.6 ? 16 : 10; for (let i = 0; i < n; i++) {
      const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n, xa = xc - Math.cos(a0) * r, xb = xc - Math.cos(a1) * r, ya = yd - r + Math.sin(a0) * r, yb = yd - r + Math.sin(a1) * r;
      this.quad([[xa, ya, z1], [xb, yb, z1], [xb, y1, z1], [xa, y1, z1]], [0, 0, 1], [[xa, ya], [xb, yb], [xb, y1], [xa, y1]], { ...a, ...o.S });
      this.quad([[xb, yb, z0], [xa, ya, z0], [xa, y1, z0], [xb, y1, z0]], [0, 0, -1], [[-xb, yb], [-xa, ya], [-xa, y1], [-xb, y1]], { ...a, ...o.N });
      const am = (a0 + a1) / 2; this.quad([[xa, ya, z1], [xa, ya, z0], [xb, yb, z0], [xb, yb, z1]], [Math.cos(am), -Math.sin(am), 0], [[z1, a0 * r], [z0, a0 * r], [z0, a1 * r], [z1, a1 * r]], { ...a, ao: 0.6 });
    }
    this.quad([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0], [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], a);
    this.each((g, f) => g.over(f, x0, x1, z0, z1, yd - 0.1, y1));
  }
  // small rounded crenels along a wall top (as on the small clay model of a tower from the time), on one or both edges
  crenels(x0, x1, y, z0, z1, o = {}) {
    const p = o.pitch ?? 1.1, w = p * 0.56, h = o.ch ?? 0.62, d = o.cd ?? 0.32, n = Math.max(1, Math.round((x1 - x0) / p)), P = (x1 - x0) / n, sides = o.edges ?? 'SN', a = { ...o, solid: false, foot: -99 };
    for (const sd of sides) {
      const za = sd === 'S' ? z1 - d : z0, zb = za + d;
      this.box(x0, x1, y, y + 0.32, za, zb, { ...a, faces: 'EWSNt' });
      for (let i = 0; i < n; i++) {
        const c = x0 + (i + 0.5) * P, yb = y + 0.32, r = w / 2, yt = yb + h - r, K = 4;
        this.box(c - r, c + r, yb, yt, za, zb, { ...a, faces: 'EWSN' });
        for (let k = 0; k < K; k++) {
          const a0 = Math.PI * k / K, a1 = Math.PI * (k + 1) / K, xa = c + Math.cos(a0) * r, xb = c + Math.cos(a1) * r, ya = yt + Math.sin(a0) * r, yc = yt + Math.sin(a1) * r, am = (a0 + a1) / 2;
          this.quad([[xa, ya, zb], [xa, ya, za], [xb, yc, za], [xb, yc, zb]], [Math.cos(am), Math.sin(am), 0], [[zb, a0], [za, a0], [za, a1], [zb, a1]], a);
          this.quad([[c, yt, zb], [xa, ya, zb], [xb, yc, zb], [c, yt, zb]], [0, 0, 1], [[c, yt], [xa, ya], [xb, yc], [c, yt]], a);
          this.quad([[c, yt, za], [xb, yc, za], [xa, ya, za], [c, yt, za]], [0, 0, -1], [[c, yt], [xb, yc], [xa, ya], [c, yt]], a);
        }
      }
      if (o.solid !== false) this.each((g, f) => g.box(f, x0, x1, za, zb, y + 1));
    }
  }
  // a straight flight rising along +x from (x0, y0) to (x1, y1), z0..z1 wide, solid below down to `base`
  steps(x0, x1, y0, y1, z0, z1, o = {}) {
    const n = o.n ?? Math.max(1, Math.round(Math.abs(y1 - y0) / 0.21)), run = (x1 - x0) / n, rise = (y1 - y0) / n, base = o.base;
    const was = this.quiet; this.quiet = true;
    for (let i = 0; i < n; i++) {
      const y = y0 + (i + 1) * rise, a = x0 + i * run, F = o.faces ?? 'Wt';
      this.box(a, a + run + 0.02, base ?? y - rise - 0.02, y, z0, z1, { ...o, faces: F, foot: -99 });
    }
    this.quiet = was;
    this.each((g, f) => g.fn(f, x0, x1, z0, z1, (lx) => y0 + Math.min(n, Math.floor((lx - x0) / run) + 1) * rise));
    return this;
  }
  // the inside of a barrel vault over x0..x1, springing at y(x) (a number or a function, so that it can climb), half-width r
  // about z; kind 'round' or 'point' (the steep, parabola-like Elamite vault). Seen from inside.
  vault(x0, x1, y, r, o = {}) {
    const H = o.rise ?? r, K = o.k ?? 14, n = o.n ?? 1, Y = typeof y === 'function' ? y : () => y, pr = (t) => (o.kind === 'point' ? 1 - (2 * t - 1) ** 2 : Math.sin(Math.PI * t)), zz = (t) => (o.kind === 'point' ? (2 * t - 1) * r : -Math.cos(Math.PI * t) * r), zc = o.z ?? 0, arc = [0]; for (let i = 0; i < K; i++) arc.push(arc[i] + Math.hypot(zz((i + 1) / K) - zz(i / K), (pr((i + 1) / K) - pr(i / K)) * H));   // (measured along the curve, so that the courses keep their height)
    for (let j = 0; j < n; j++) {
      const xa = x0 + (x1 - x0) * j / n, xb = x0 + (x1 - x0) * (j + 1) / n;
      for (let i = 0; i < K; i++) {
        const t0 = i / K, t1 = (i + 1) / K, za = zc + zz(t0), zb = zc + zz(t1), ha = pr(t0) * H, hb = pr(t1) * H , nt = (t) => { const e = 0.01, a = Math.max(0, t - e), b = Math.min(1, t + e), dz = zz(b) - zz(a), dh = (pr(b) - pr(a)) * H, q = Math.hypot(dz, dh); return [0, -dz / q, dh / q]; }, n0 = nt(t0), n1 = nt(t1), N = [n0, n0, n1, n1];
        this.quad([[xa, Y(xa) + ha, za], [xb, Y(xb) + ha, za], [xb, Y(xb) + hb, zb], [xa, Y(xa) + hb, zb]], N, [[xa, arc[i]], [xb, arc[i]], [xb, arc[i + 1]], [xa, arc[i + 1]]], { ao: 0.45, ...o });
      }
      this.each((g, f) => g.over(f, xa, xb, zc - r, zc - r * 0.8, Y(xa) + H * 0.35, Y(xa) + H + 1));
      this.each((g, f) => g.over(f, xa, xb, zc + r * 0.8, zc + r, Y(xa) + H * 0.35, Y(xa) + H + 1));
    }
    return this;
  }
  // a turned thing (altar, jar, column) at (x, z): profile [[r, y], ...] from the foot up
  turned(x, z, prof, o = {}) {
    const n = o.seg ?? 24, hard = o.hard;
    for (let j = 0; j < prof.length - 1; j++) {
      const [ra, ya] = prof[j], [rb, yb] = prof[j + 1], l = Math.hypot(rb - ra, yb - ya) || 1, ny = (ra - rb) / l, nr = (yb - ya) / l;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), rm = Math.max(ra, rb);
        this.quad([[x + ca * ra, ya, z + sa * ra], [x + ca * rb, yb, z + sa * rb], [x + cb * rb, yb, z + sb * rb], [x + cb * ra, ya, z + sb * ra]],
          [[ca * nr, ny, sa * nr], [ca * nr, ny, sa * nr], [cb * nr, ny, sb * nr], [cb * nr, ny, sb * nr]], [[a * rm, ya + (nr < 0.3 ? ra : 0)], [a * rm, yb + (nr < 0.3 ? rb : 0)], [b * rm, yb + (nr < 0.3 ? rb : 0)], [b * rm, ya + (nr < 0.3 ? ra : 0)]], { foot: prof[0][1], ...o });
      }
      if (hard && o.solid !== false) { const R = Math.max(ra, rb); this.each((g, f) => g.fn(f, x - R, x + R, z - R, z + R, (lx, lz) => (Math.hypot(lx - x, lz - z) < R ? yb : -1e9))); }
    }
    if (!hard && o.solid !== false) { const R = Math.max(...prof.map((v) => v[0])), top = Math.max(...prof.map((v) => v[1])); this.each((g, f) => g.fn(f, x - R, x + R, z - R, z + R, (lx, lz) => (Math.hypot(lx - x, lz - z) < R ? top : -1e9))); }
    return this;
  }
  world(x, z) { return place(this.f, x, z); }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2)); g.setAttribute('aM', new Float32BufferAttribute(this.m, 4));
    g.setIndex(new Uint32BufferAttribute(this.ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  mesh(material, name) { const m = new Mesh(this.geometry(), material); m.name = name || ''; m.castShadow = m.receiveShadow = true; this.p = this.n = this.uv = this.m = this.ix = null; return m; }
}
