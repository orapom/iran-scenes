// A small builder for the things people made here: boxes, tubes, prisms and walls gathered into one mesh per material.
import { BufferGeometry, Float32BufferAttribute, Mesh, Color, ShapeUtils, Vector2, MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
import { groundY } from './field.js';

const c0 = new Color();
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.k = []; this.col = [1, 1, 1]; this.kind = 0; this.m = null; }
  color(v) { c0.set(v); this.col = [c0.r, c0.g, c0.b]; return this; }
  of(kind) { this.kind = kind; return this; }
  // a frame for what follows: origin and turn about y (local x along the turned east)
  at(x = 0, y = 0, z = 0, turn = 0) { this.m = [x, y, z, Math.cos(turn), Math.sin(turn)]; return this; }
  _v(p, n, u) { const m = this.m; if (m) { const [x, y, z, c, s] = m; this.p.push(x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c); this.n.push(n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c); } else { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); } this.c.push(...this.col); this.u.push(u[0], u[1]); this.k.push(this.kind); }
  tri(a, b, c, n, ua = [0, 0], ub = [0, 0], uc = [0, 0], nb, nc) {   // the winding follows the normal
    const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2]; if ((ey * fz - ez * fy) * n[0] + (ez * fx - ex * fz) * n[1] + (ex * fy - ey * fx) * n[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; [nb, nc] = [nc, nb]; }
    this._v(a, n, ua); this._v(b, nb || n, ub); this._v(c, nc || n, uc); }
  // a, b, c, d anticlockwise seen from the front
  quad(a, b, c, d, u0 = [0, 0], u1) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; let l = Math.hypot(...n);
    if (l < 1e-9) { const g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [g[1] * f[2] - g[2] * f[1], g[2] * f[0] - g[0] * f[2], g[0] * f[1] - g[1] * f[0]]; l = Math.hypot(...n) || 1; } n = n.map((q) => q / l);
    const w = Math.hypot(...e), h = Math.hypot(...f), U = u1 || [u0[0] + w, u0[1] + h]; this.tri(a, b, c, n, u0, [U[0], u0[1]], U); this.tri(a, c, d, n, u0, U, [u0[0], U[1]]); return this;
  }
  // a box by its middle and size, turned about y in the present frame
  box(x, y, z, w, h, d, turn = 0) {
    const C = Math.cos(turn), S = Math.sin(turn), q = (a, b, e) => { const lx = a * w / 2, lz = e * d / 2; return [x + lx * C + lz * S, y + b * h / 2, z - lx * S + lz * C]; };
    this.quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)); this.quad(q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1)); this.quad(q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1)); this.quad(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1));
    this.quad(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)); this.quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1)); return this;
  }
  // a tube through points [[x, y, z, r, width over height], ...], closed at its ends
  tube(P, n = 8, caps = true) {
    const rings = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map((q) => q / l); const up = Math.abs(t[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0]; let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; const m = Math.hypot(...s); s = s.map((q) => q / m); const w = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
      return Array.from({ length: n + 1 }, (_, k) => { const g = k / n * Math.PI * 2, x = Math.cos(g) * (p[4] || 1), y = Math.sin(g), d = [s[0] * x + w[0] * y, s[1] * x + w[1] * y, s[2] * x + w[2] * y]; return [[p[0] + d[0] * p[3], p[1] + d[1] * p[3], p[2] + d[2] * p[3]], d]; }); });
    let v = 0; for (let i = 0; i < P.length - 1; i++) { const h = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]), A = rings[i], B = rings[i + 1]; for (let k = 0; k < n; k++) { const u = k / n * 6.28 * P[i][3], u2 = (k + 1) / n * 6.28 * P[i][3]; this.tri(A[k][0], B[k][0], B[k + 1][0], A[k][1], [u, v], [u, v + h], [u2, v + h], B[k][1], B[k + 1][1]); this.tri(A[k][0], B[k + 1][0], A[k + 1][0], A[k][1], [u, v], [u2, v + h], [u2, v], B[k + 1][1], A[k + 1][1]); } v += h; }
    if (caps) for (const [i, j] of [[0, 1], [P.length - 1, P.length - 2]]) { if (P[i][3] < 0.004) continue; const a = P[i], b = P[j], d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...d) || 1, nn = d.map((q) => q / l); for (let k = 0; k < n; k++) { const A = rings[i][k][0], B = rings[i][k + 1][0]; if (i) this.tri([a[0], a[1], a[2]], B, A, nn); else this.tri([a[0], a[1], a[2]], A, B, nn); } }
    return this;
  }
  // a flat or sloping floor over a plan polygon; y: a number or (x, z) => y; skirt: how far its edge goes down
  floor(poly, y, skirt = 0) {
    const Y = typeof y === 'function' ? y : () => y, V = poly.map(([x, z]) => new Vector2(x, z)), F = ShapeUtils.triangulateShape(V, []);
    const p = poly.map(([x, z]) => [x, Y(x, z), z]), e = 0.5, cx = poly[0][0], cz = poly[0][1], gx = (Y(cx + e, cz) - Y(cx - e, cz)) / (2 * e), gz = (Y(cx, cz + e) - Y(cx, cz - e)) / (2 * e), l = Math.hypot(gx, 1, gz), n = [-gx / l, 1 / l, -gz / l];
    for (const [a, b, c] of F) { const A = p[a], B = p[b], C = p[c], up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]) > 0; const q = up ? [A, B, C] : [A, C, B]; this.tri(q[0], q[1], q[2], n, [q[0][0], q[0][2]], [q[1][0], q[1][2]], [q[2][0], q[2][2]]); }
    if (skirt) { const cw = ShapeUtils.area(V) > 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], [A, B] = cw ? [a, b] : [b, a]; this.quad([B[0], B[1] - skirt, B[2]], [A[0], A[1] - skirt, A[2]], A, B); } }
    return this;
  }
  mesh(mat, name) {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.u, 2)); g.setAttribute('aKind', new Float32BufferAttribute(this.k, 1));
    const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; if (name) m.name = name; return m;
  }
}
export const lengthOf = (L) => { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return s; };
// a point at distance s along a plan line: [x, z, y, dx, dz]
export function along(L, s) { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === L.length - 1) { const t = s / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } s -= l; } }
// the line moved sideways by d (to its right, seen along it), mitred
export function offset(L, d) { return L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], h = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }; const n1 = i ? h(a, p) : h(p, b), n2 = i < L.length - 1 ? h(p, b) : n1; let nx = n1[0] + n2[0], nz = n1[1] + n2[1]; const q = nx * nx + nz * nz, k = 2 / q; nx *= k; nz *= k; return [p[0] + nx * d, p[1] + nz * d, ...p.slice(2)]; }); }

const SETS = new WeakMap();
// the plain materials: one for painted, wooden and metal things (vertex colours), with a little grain
export function plain(ctx) {
  shared(ctx); let m = SETS.get(ctx); if (m) return m;
  m = patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), {
    key: 'made', vHead: 'attribute float aKind; varying vec2 vU; varying float vK;', vert: 'vU = uv; vK = aKind;',
    head: 'uniform sampler2D uTile; varying vec2 vU; varying float vK; vec4 gG;',
    // kinds: 0 smooth, 1 wood (grain along v), 2 stone or concrete, 3 woven carpet, 9 shining lamp (night)
    color: `{ vec2 q = vK > 0.5 && vK < 1.5 ? vU * vec2(1.7, 0.14) : vU * 0.6 + vWP.xz * 0.13; gG = texture2D(uTile, q); float k = vK < 0.5 ? 0.12 : 0.5; if (vK > 2.5 && vK < 3.5) { vec2 r = vU * vec2(3.2, 3.2), f = abs(fract(r) - 0.5); float d = f.x + f.y, id = mod(floor(r.x) + floor(r.y), 3.0); vec3 a = id < 0.5 ? vec3(0.32, 0.03, 0.03) : id < 1.5 ? vec3(0.04, 0.05, 0.14) : vec3(0.10, 0.02, 0.02); diffuseColor.rgb = mix(mix(a, vec3(0.6, 0.5, 0.36), step(0.40, d) * step(d, 0.47)), vec3(0.42, 0.10, 0.04), step(d, 0.16)); }
      diffuseColor.rgb *= 1.0 - k * 0.55 + k * 1.1 * gG.b; diffuseColor.rgb *= 0.86 + 0.28 * texture2D(uTile, vWP.xz * 0.05 + vWP.y * 0.07).a; }`,
    normal: '{ if (vK > 0.5 && vK < 8.0) { vec3 t = normalize(cross(wn, vec3(0.31, 0.9, 0.29))), b = cross(wn, t); wn = normalize(wn - (t * (gG.r - 0.5) + b * (gG.g - 0.5)) * 1.3); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); } }',
    light: 'if (vK > 8.5) totalEmissiveRadiance += diffuseColor.rgb * 3.2 * uLampOn;',
  });
  SETS.set(ctx, m); return m;
}
export { groundY };
