// Fortress masonry: one mass of rubble for each wall and tower of the plan, whole in 270, today the same mass worn down: tops broken in steps and dips, the
// face run through with gullies, slumped at the foot (f248, q01, q02, P1 fig. 8). Walls are ribbons along a line, towers rings round a middle.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';
import { groundY, fbm } from '../site.js';
import { TILE, relief } from './stone-tex.js';

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, pick = (v, i, n) => (Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v);
const ridge = (v) => 1 - Math.abs(v * 2 - 1);

export class Masonry {
  constructor(whole, step, rnd) { this.whole = whole; this.st = step; this.rnd = rnd; this.P = []; this.UV = []; this.C = []; this.I = []; this.tops = []; this.feet = []; this.slits = []; this.merl = []; this.proud = []; this.gc = new Map(); this.rel = step > 1 ? () => 0.5 : relief; }   // (from afar no stones: their picture, slow to draw, is not asked for)
  g(x, z) { const q = this.st > 1 ? 0.5 : 5, k = Math.round(x * q) * 100003 + Math.round(z * q); let v = this.gc.get(k); if (v === undefined) this.gc.set(k, v = groundY(x, z)); return v; }
  sheet(ni, nj, at, flip = false, skip = null) {
    const b = this.P.length / 3; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { const [x, y, z, u, v, t] = at(i, j); this.P.push(x, y, z); this.UV.push(u / TILE, v / TILE); this.C.push(t, t * 0.985, t * 0.965); }
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { if (skip && skip(i, j)) continue; const a = b + j * (ni + 1) + i, c = a + ni + 1; flip ? this.I.push(a, c, a + 1, a + 1, c, c + 1) : this.I.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  // the worn top: h over the ground, s along the wall, sd the wall's own number
  worn(h, s, sd, q = 0) {
    if (this.whole) return h; const a = fbm(s * 0.13 + sd, sd * 0.7, 3), b = fbm(s * 0.42 + sd * 2.1, 5.3 + q * 0.6, 2), c = fbm(s * 1.9 + sd, q * 1.4 + 2, 2), y = h + (a - 0.47) * Math.min(h * 1.1, 4.2) - Math.max(0, b - 0.58) * Math.min(h, 4) * 2;
    return Math.max(0.15, y * 0.6 + Math.floor(y / 0.24) * 0.24 * 0.4 + (c - 0.5) * 0.36);
  }
  // how far a face stands out at u along it, y: the stones, swells, the runs worn down it by rain; T its top, G the ground, w its half thickness. [out, tone]
  face(u, y, T, G, w, sd) {
    const H = Math.max(0.5, T - G), k = cl((y - G) / H), st = this.rel(u / TILE, y / TILE);
    if (this.whole) return [(st - 0.5) * 0.07 + (1 - k) * Math.min(0.5, H * 0.045), 0.98 + (fbm(u * 0.3 + sd, y * 0.3, 2) - 0.5) * 0.22 - 0.16 * sm(0.8, 0, y - G)];
    const gl = Math.pow(ridge(fbm(u * 0.17 + sd, y * 0.03 + 1.7, 2)), 5) * sm(0, 1.4, y - G) * Math.min(1.1, w * 0.32), sw = (fbm(u * 0.22 + sd * 1.3, y * 0.3, 2) - 0.5) * 0.5, crown = sm(1.1, 0, T - y) * Math.min(0.5, w * 0.3), lost = sm(0.555, 0.58, fbm(u * 0.24 + sd * 3, y * 0.36 + 7, 3) + (st - 0.5) * 0.05) * 0.42;
    return [(st - 0.5) * 0.22 + sw * Math.min(1, w * 0.5) - gl - crown - lost * Math.min(1, w) + (1 - k) * Math.min(1.3, H * 0.11) + (0.3 + 1.1 * Math.max(0, fbm(u * 0.21 + sd * 2, 3.1, 2) - 0.3)) * sm(Math.min(1.7, H * 0.45), 0, y - G) * Math.min(1, w), (0.95 + (fbm(u * 0.4 + sd, y * 0.5, 3) - 0.5) * 0.55) * (1 - 0.34 * cl(gl)) * (1 - 0.3 * lost / 0.42) * mix(0.78, 1, sm(-0.1, 0.9, y - G))];
  }
  slit(x, y, z, nx, nz) { this.slits.push([x, y, z, Math.atan2(nx, nz)]); }
  // stones standing out of a face where the mortar has gone: n a square metre
  stand(at, ni, nj, area, nx, nz) { if (this.whole || this.st > 0.5) return; for (let k = Math.round(area * 3.4); k > 0; k--) { const i = Math.floor(this.rnd() * ni), j = Math.floor(this.rnd() * nj), p = at(i, j), d = nx ? [nx(i), nz(i)] : null; if (p[1] < this.g(p[0], p[2]) - 0.05) continue; this.proud.push([p[0], p[1], p[2], Math.atan2(d[0], d[1]), 0.1 + Math.pow(this.rnd(), 1.6) * 0.17, p[5]]); } }
  // a wall of the plan
  wall(q, sd) {
    const { pts } = q, W = this.whole, n0 = pts.length, S = [0]; for (let i = 1; i < n0; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = S[n0 - 1], n = Math.max(2, Math.ceil(len / this.st)), N = Array.from({ length: n0 - 1 }, (_, i) => { const l = S[i + 1] - S[i]; return [-(pts[i + 1][1] - pts[i][1]) / l, (pts[i + 1][0] - pts[i][0]) / l]; });
    const val = (v, i, t) => mix(pick(v, i), pick(v, i + 1), t), st = [];
    for (let k = 0; k <= n; k++) {
      const s = len * k / n; let i = 0; while (i < n0 - 2 && S[i + 1] < s) i++; const t = cl((s - S[i]) / (S[i + 1] - S[i])), x = mix(pts[i][0], pts[i + 1][0], t), z = mix(pts[i][1], pts[i + 1][1], t);
      let nx = N[i][0], nz = N[i][1]; const e0 = s - S[i], e1 = S[i + 1] - s, R = Math.min(2.2, (S[i + 1] - S[i]) / 2); if (i > 0 && e0 < R) { const m = 0.5 - e0 / R / 2; nx = mix(nx, N[i - 1][0], m); nz = mix(nz, N[i - 1][1], m); } if (i < n0 - 2 && e1 < R) { const m = 0.5 - e1 / R / 2; nx = mix(nx, N[i + 1][0], m); nz = mix(nz, N[i + 1][1], m); } const l = Math.hypot(nx, nz); nx /= l; nz /= l;
      // (heights are read outside, where the wall stands highest over the slope)
      const w = val(q.w, i, t) / 2, g = [-1, 1].map((d) => this.g(x + nx * d * (w + 0.5), z + nz * d * (w + 0.5))), G = Math.min(...g), M = q.ret ? Math.max(...g) - (W ? 0 : Math.abs(g[0] - g[1]) * (0.1 + 0.5 * sm(0.42, 0.62, fbm(s * 0.09 + sd, 1.1, 2)))) : (g[0] + g[1]) / 2;   // (a terrace's wall is counted from the ground above it)
      const end = W ? 1 : 0.45 + 0.55 * sm(0, 1.8, Math.min(s + (q.on & 1 ? 9 : 0), len - s + (q.on & 2 ? 9 : 0)) + (fbm(s * 1.3 + sd, 3, 2) - 0.5));
      const h = val(W ? q.then : q.now, i, t), base = q.abs ? 0 : M; st.push({ s, x, z, nx, nz, w, g, G, h: q.abs ? Math.max(0.4, h - M) : h, base: q.abs ? M : base, end });
    }
    // in 270 the tops run in level stretches, a step at a time
    if (W) { const lv = []; for (let k = 0; k <= n; k++) { const j = Math.floor(st[k].s / 5.5); (lv[j] ??= []).push(st[k].base + st[k].h); } const L = lv.map((v) => v.reduce((a, b) => a + b, 0) / v.length); for (const c of st) c.h = L[Math.floor(c.s / 5.5)] - c.base; }
    const top = (c, e) => c.base + this.worn(c.h, c.s, sd, e) * c.end, skew = sd * 1.37, pos = [], holes = !W && (q.holes || q.mouths) || [];
    for (const d of [-1, 1]) {
      const T = st.map((c) => top(c, d * 0.8)), a = (d + 1) / 2, B = st.map((c, i) => Math.min(c.g[a], T[i]) - 1), nv = Math.min(70, Math.max(2, Math.ceil(Math.max(...st.map((c, i) => T[i] - B[i])) / this.st)));
      const at = (i, j) => { const c = st[i], y = B[i] + (T[i] - B[i]) * j / nv, u = c.s + skew + (d > 0 ? 1.7 : 0), [o, t] = this.face(u, y, T[i], c.g[a], c.w, sd + d), w = d * Math.max(0.12, c.w + o); return [c.x + c.nx * w, y, c.z + c.nz * w, u, y, t]; };
      const hole = holes.filter((h) => (h[3] ?? 1) === d);
      this.sheet(n, nv, at, d < 0, hole.length ? (i, j) => { const c = st[i], y = (at(i, j)[1] + at(i + 1, j + 1)[1]) / 2 - c.g[a], s = c.s + this.st / 2; return hole.some((h) => Math.abs(s - h[0]) < h[1] / 2 && y < h[2] - (h[1] / 2) + Math.sqrt(Math.max(0, (h[1] / 2) ** 2 - (s - h[0]) ** 2))); } : null);
      for (const h of hole) this.tunnel(st, h, d, a, sd); if (!hole.length) this.stand(at, n, nv, len * T.reduce((v, t, i) => v + Math.max(0, t - st[i].g[a]), 0) / (n + 1), (i) => st[i].nx * d, (i) => st[i].nz * d);
      if (q.slits && this.st < 0.5) for (let s = 2.2 + (sd % 1.4); s < len - 1.5; s += 4 + this.rnd() * 2.4) { const i = Math.round(s / len * n), c = st[i]; for (const [f, e] of [[T[i] - 2.4, 0], [T[i] - 4.8, 1.6]]) { const k = Math.min(n, i + Math.round(e / this.st)), y = f - 0.3 - this.rnd() * 0.7; if (y < c.g[a] + 1.5 || k > n || (!W && this.rnd() < 0.3)) continue; const j = Math.round((y - B[k]) / (T[k] - B[k]) * nv), p = at(k, Math.min(nv, j)); this.slit(p[0], y, p[2], c.nx * d, c.nz * d); } }
      if (W && q.merl === d) { for (let s = 0.95; s < len; s += 1.9) { const c = st[Math.round(s / len * n)]; this.merl.push([c.x + c.nx * d * c.w, c.base + c.h, c.z + c.nz * d * c.w, Math.atan2(c.nx * d, c.nz * d)]); } }
      for (let i = 0; i < n; i += Math.max(1, Math.round(0.5 / this.st))) { const c = st[i]; this.feet.push([c.x + c.nx * d * (c.w + 0.5), c.z + c.nz * d * (c.w + 0.5), c.nx * d, c.nz * d, Math.min(8, T[i] - c.g[a])]); }
    }
    const wm = Math.max(...st.map((c) => c.w)), nw = Math.max(2, Math.round(wm * 2 / this.st)), edge = [-1, 1].map((d) => st.map((c, i) => { const T = top(c, d * 0.8), [o] = this.face(c.s + skew + (d > 0 ? 1.7 : 0), T, T, c.g[(d + 1) / 2], c.w, sd + d); return [Math.max(0.12, c.w + o), T]; }));
    const cap = (i, j) => { const c = st[i], k = j / nw, w = mix(-edge[0][i][0], edge[1][i][0], k), y = j === 0 ? edge[0][i][1] : j === nw ? edge[1][i][1] : W ? c.base + c.h - (wm > 0.8 ? 0.02 : 0) : top(c, (k - 0.5) * 1.6) + Math.min(0.9, c.w * 0.3) * Math.sin(Math.PI * k) * (0.4 + fbm(c.s * 0.8 + sd, w, 2)); return [c.x + c.nx * w, y, c.z + c.nz * w, c.s + skew, w + sd + y - (edge[0][i][1] + edge[1][i][1]) / 2, W ? 0.98 : 0.86 + (fbm(c.s * 0.7, w + sd, 2) - 0.5) * 0.4]; };
    this.sheet(n, nw, cap, true); if (!W) for (let i = 0; i <= n; i++) for (let j = 0; j <= nw; j++) if (this.rnd() < 0.5) { const p = cap(i, j); this.tops.push([p[0], p[1], p[2]]); }
    for (const e of [0, n]) { const c = st[e], sg = e ? 1 : -1, G = Math.min(...c.g) - 1, m = Math.max(2, Math.ceil((c.base + c.h - G) / this.st / 1.5)); this.sheet(nw, m, (i, j) => { const p = cap(e, i), y = mix(G, p[1], j / m), o = W || !j || j === m ? 0 : (this.rel(i / nw * c.w * 2 / TILE, y / TILE) - 0.5) * 0.2 + (fbm(i / nw * c.w * 2 + sd, y * 0.7, 2) - 0.5) * 0.7; return [p[0] + c.nz * o * sg, y, p[2] - c.nx * o * sg, edge[0][e][0] * -1 + (edge[0][e][0] + edge[1][e][0]) * i / nw + sd, y, 0.88 + (fbm(i / nw * 2 + sd, y, 2) - 0.5) * 0.4]; }, !!e); }
  }
  // a dark vault behind an opening
  tunnel(st, [s0, w, h], d, a, sd) {
    const c = st.reduce((p, q) => (Math.abs(q.s - s0) < Math.abs(p.s - s0) ? q : p)), tx = c.nz, tz = -c.nx, r = w / 2 + 0.12, m = 10, D = 5, y0 = c.g[a] - 0.4, hs = h - w / 2 + 0.4;
    this.sheet(m + 4, D, (i, j) => { let x, y; if (i < 2) { x = -r; y = y0 + hs * i / 2; } else if (i > m + 2) { x = r; y = y0 + hs * (m + 4 - i) / 2; } else { const an = Math.PI * (1 - (i - 2) / m); x = Math.cos(an) * r; y = y0 + hs + Math.sin(an) * r; } const o = d * (c.w + 0.5 - j * 0.55), l = (fbm(x + sd, y + j, 2) - 0.5) * 0.2; return [c.x + tx * x + c.nx * o, y + l, c.z + tz * x + c.nz * o, x + i * 0.3, j * 0.5, j === 0 ? 0.6 : 0.34 * Math.pow(0.55, j - 1)]; }, d > 0);
    const o = d * (c.w + 0.5 - D * 0.55); this.sheet(1, 1, (i, j) => [c.x + tx * (i ? r : -r) + c.nx * o, j ? y0 + hs + r + 0.2 : y0, c.z + tz * (i ? r : -r) + c.nz * o, i, j, 0.05], d < 0);
  }
  // a tower or block
  tower(q, sd) {
    const W = this.whole, [cx, cz] = q.at, poly = q.poly, R = (a) => { if (!poly) return q.r; const dx = Math.cos(a), dz = Math.sin(a); let b = 0; for (let i = 0; i < poly.length; i++) { const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length], ex = bx - ax, ez = bz - az, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const t = ((ax - cx) * ez - (az - cz) * ex) / D, u = ((ax - cx) * dz - (az - cz) * dx) / D; if (t > 0 && u >= 0 && u <= 1) b = Math.max(b, t); } return b || 1; };
    let peri = 0, m = 0; const rr = []; for (let k = 0; k < 240; k++) { const r = R(k / 240 * 2 * Math.PI); rr.push(r); m = Math.max(m, r); } const arc = [0]; for (let k = 0; k < 240; k++) { const a = k / 240 * 2 * Math.PI, b = (k + 1) / 240 * 2 * Math.PI, r0 = rr[k], r1 = rr[(k + 1) % 240]; peri += Math.hypot(Math.cos(a) * r0 - Math.cos(b) * r1, Math.sin(a) * r0 - Math.sin(b) * r1); arc.push(peri); }
    const n = Math.max(12, Math.ceil(peri / this.st)), st = []; let i0 = 0; for (let k = 0; k <= n; k++) { const s = (k % n) / n * peri; if (k % n === 0) i0 = 0; while (i0 < 239 && arc[i0 + 1] < s) i0++; const an = (i0 + (s - arc[i0]) / (arc[i0 + 1] - arc[i0])) / 240 * 2 * Math.PI, r = R(an), dx = Math.cos(an), dz = Math.sin(an), g = this.g(cx + dx * (r + 0.5), cz + dz * (r + 0.5)); st.push({ s: k / n * peri, sn: s, dx, dz, r, g }); }
    const G = Math.min(...st.map((c) => c.g)), M = st.reduce((v, c) => v + c.g, 0) / st.length, top0 = q.abs ? (W ? q.then : q.now) : M + (W ? q.then : q.now), H = top0 - M, wrap = (c) => 2 * Math.abs(c.sn / peri - 0.5) * peri * 0.5;   // (mirrored, so the ring closes)
    const T = st.map((c) => (W ? top0 : M + Math.max(0.2, this.worn(H, wrap(c), sd) - (q.stump ? 0 : 0.6 * fbm(wrap(c) * 0.3, sd, 2))))), B = st.map((c, i) => Math.min(c.g, T[i]) - 1), nv = Math.min(80, Math.ceil((Math.max(...T) - Math.min(...B)) / this.st));
    const at = (i, j) => { const c = st[i], y = mix(B[i], T[i], j / nv), [o, t] = this.face(wrap(c) + sd * 2.3, y, T[i], c.g, c.r, sd), r = Math.max(0.4, (c.r + o) * (q.stump && !W ? 1 - 0.38 * sm(H * 0.35, H * 1.02, y - M) : 1)); return [cx + c.dx * r, y, cz + c.dz * r, c.s + sd, y, t]; };
    this.sheet(n, nv, at, true); this.stand(at, n, nv, peri * H, (i) => st[i].dx, (i) => st[i].dz); const nr = Math.max(2, Math.round(m / this.st));
    const cap = (i, j) => { const c = st[i], p = at(i, nv), k = j / nr; const x = mix(p[0], cx, k), z = mix(p[2], cz, k), y = W ? top0 : j === 0 ? p[1] : mix(p[1], M + H * (q.stump ? 1.02 : 0.97), sm(0, 0.6, k)) + (fbm(x * 0.9, z * 0.9 + sd, 2) - 0.5) * 0.7 * sm(0, 0.15, k) * (j === nr ? 0 : 1); return [x, y, z, x, z + y, W ? 0.98 : 0.86 + (fbm(x, z, 2) - 0.5) * 0.4]; };
    this.sheet(n, nr, cap, true); if (!W) for (let i = 0; i < n; i++) for (let j = 0; j < nr; j++) if (this.rnd() < 0.55 * (1 - j / nr) + 0.05) this.tops.push(cap(i, j).slice(0, 3));
    if (q.slits && this.st < 0.5) for (let s = 1.2; s < peri; s += 4 + this.rnd() * 2) { const i = Math.min(n - 1, Math.round(s / peri * n)), c = st[i]; for (const [f, e] of [[2.3, 0], [4.9, 1.5], [7.6, 0]]) { const k = (i + Math.round(e / this.st)) % n, y = T[k] - f - this.rnd() * 0.6; if (y < st[k].g + 2 || (!W && this.rnd() < 0.3)) continue; const p = at(k, Math.round((y - B[k]) / (T[k] - B[k]) * nv)); this.slit(p[0], y, p[2], st[k].dx, st[k].dz); } }
    if (W && q.merl) for (let s = 0.95; s < peri; s += 1.9) { const c = st[Math.round(s / peri * n)]; if (this.covered && this.covered(cx + c.dx * (c.r + 0.8), cz + c.dz * (c.r + 0.8), top0)) continue; this.merl.push([cx + c.dx * c.r, top0, cz + c.dz * c.r, Math.atan2(c.dx, c.dz)]); }
    for (let i = 0; i < n; i += Math.max(1, Math.round(0.5 / this.st))) { const c = st[i]; this.feet.push([cx + c.dx * (c.r + 0.6), cz + c.dz * (c.r + 0.6), c.dx, c.dz, Math.min(8, T[i] - c.g)]); }
  }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.UV, 2)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setIndex(new Uint32BufferAttribute(this.I, 1)); g.computeVertexNormals(); return g; }
}
