// The rubble masonry of the palace's neighbours: a mortar core with an uneven face, clothed stone by stone in wandering courses, and loose
// stones on its broken top. Two hands of work, as the photos show: squared stones in even courses (f033 left, b087 the two N blocks) and big
// flat-faced field stones fitted by eye (f006, b087 the towers). Laid in patches of ground 9 m square, drawn finer or coarser by distance.
import { BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, Vector3 } from 'three';
import { nearShapes, midShapes, farShapes, ROUGH, SQUARED, LOOSE } from '../palace/stone-shapes.js';
import { fbm } from '../site.js';
import { mulberry } from '../palace/plan.js';
import { cl, ss } from './plan.js';

export const meta = {
  id: 'bishapur/neighbours-stonework', name: { fa: 'سنگ‌چین لاشه‌سنگی بناهای پیرامون کاخ', en: 'Rubble masonry of the buildings round the palace' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.4, d: 0.12, h: 0.28 },
  sources: ['f006', 'f033', 'b087', 'f099', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 1500000 },
};

const PATCH = 9, CLOSE = 13, MID = 30;
// limestone, cream to buff, some rosy, some grey-crusted (f006, f033, b087)
export function toneOf(r) {
  const q = r(), b = 0.8 + Math.pow(r(), 0.8) * 0.34, c = q < 0.36 ? [0.95, 0.88, 0.68] : q < 0.56 ? [0.9, 0.8, 0.57] : q < 0.74 ? [0.76, 0.73, 0.61] : q < 0.86 ? [1.03, 0.98, 0.81] : q < 0.92 ? [0.92, 0.79, 0.6] : [0.56, 0.54, 0.46];
  return c.map((v) => v * b);
}
const STYLES = {
  neat: { h: [0.17, 0.25], l: [0.95, 1.9], squared: 0.94, wave: 0.03, turn: 0.05, open: 0.02, bare: 0.86, d: [0.05, 0.09] },
  mixed: { h: [0.2, 0.31], l: [0.85, 1.7], squared: 0.45, wave: 0.1, turn: 0.2, open: 0.03, bare: 0.82, d: [0.07, 0.13] },
  poly: { h: [0.24, 0.4], l: [0.8, 1.55], squared: 0.12, wave: 0.18, turn: 0.45, open: 0.03, bare: 0.8, d: [0.08, 0.15] },
  field: { h: [0.2, 0.44], l: [0.65, 1.6], squared: 0.26, wave: 0.3, turn: 0.9, open: 0.03, bare: 0.69, d: [0.09, 0.18] },
  slabs: { h: [0.1, 0.19], l: [1.3, 2.7], squared: 0.6, wave: 0.09, turn: 0.1, open: 0.012, bare: 0.66, d: [0.035, 0.07] },     // the bridges: thin stones laid flat, courses to be seen (g1-pl09, 4)
  drum: { h: [0.14, 0.17], l: [1.05, 1.5], squared: 0.66, wave: 0.01, turn: 0.09, open: 0.026, bare: 0.97, d: [0.075, 0.095], snug: 1.12 },
  bedded: { h: [0.15, 0.27], l: [0.9, 1.8], squared: 0.12, wave: 0.14, turn: 0.45, open: 0.04, bare: 0.8, d: [0.08, 0.14], snug: 1.12 },     // rubble deep in its mortar (r35-fig07-09)     // the mosque's round piers: small squared stones in level courses (i02)
  core: { h: [0.11, 0.26], l: [1, 2.1], squared: 0.24, wave: 0.2, turn: 0.45, open: 0.03, bare: 0.55, d: [0.05, 0.16] },     // the same where the facing broke away: rubble and mortar
  old: { h: [0.13, 0.29], l: [0.85, 1.75], squared: 0.1, wave: 0.2, turn: 0.55, open: 0.018, bare: 0.95, d: [0.07, 0.13], snug: 1.22 },     // the madrasa's first walls: field stones of every size, close set, light mortar (u-nom-75-madrasa-se)
  mend: { h: [0.15, 0.2], l: [1, 1.8], squared: 0.72, wave: 0.015, turn: 0.09, open: 0.018, bare: 0.97, d: [0.07, 0.1], snug: 1.12 },     // the squared courses laid over them by the repairers
  small: { h: [0.15, 0.29], l: [0.85, 1.8], squared: 0.22, wave: 0.12, turn: 0.35, open: 0.04, bare: 0.8, d: [0.07, 0.13] },
};
export class Stonework {
  constructor(seed, plain = 0) { this.plain = plain; /* a tone: smooth coated faces without single stones (270) */ this.r = mulberry(seed); this.P = []; this.C = []; this.U = []; this.patches = new Map(); this.sd = seed % 97; }
  patch(x, z, y) { const k = Math.floor(x / PATCH) + ',' + Math.floor(z / PATCH); let p = this.patches.get(k); if (!p) this.patches.set(k, p = { S: Array.from({ length: 12 }, () => []), T: Array.from({ length: 12 }, () => []), at: new Vector3((Math.floor(x / PATCH) + 0.5) * PATCH, y, (Math.floor(z / PATCH) + 0.5) * PATCH) }); return p; }
  // one stone lying on a face with the outward normal n: l long, h high, d proud, turned by a in the face
  put(x, y, z, n, l, h, d, a, kind, tone) {
    const ca = Math.cos(a), sa = Math.sin(a), ux = n[1], uz = -n[0], p = this.patch(x, z, y);
    p.S[kind].push([ux * ca * l, sa * l, uz * ca * l, 0, -ux * sa * h, ca * h, -uz * sa * h, 0, n[0] * d, 0, n[1] * d, 0, x, y, z, 1]); p.T[kind].push(tone);
  }
  loose(x, y, z, s, tone, tilt = 1.1) {
    const r = this.r, a = r() * 6.283, b = (r() - 0.5) * tilt, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), lx = s * (1 + r() * 0.7), ly = s * (0.75 + r() * 0.5), k = LOOSE + Math.floor(r() * 3), p = this.patch(x, z, y);
    p.S[k].push([ca * lx, 0, -sa * lx, 0, sa * sb * ly, cb * ly, ca * sb * ly, 0, sa * cb * s, -sb * s, ca * cb * s, 0, x, y + ly * 0.25, z, 1]); p.T[k].push(tone ?? toneOf(r));
  }
  // the core's triangles; c: tone
  quad(a, b, c, d, t, uv) { for (const [p, q] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { this.P.push(...p); const k = Array.isArray(t) ? t[q] : t; this.C.push(k, k * 0.96, k * (this.plain ? 0.86 : 0.9)); if (uv) this.U.push(...uv[q]); else this.U.push((p[0] + p[2]) / 3, p[1] / 3); } }
  // a face: L metres long; at(u) -> [x, z, nx, nz]; lo(u), hi(u): its foot and broken top; hole(u, y, m): true within m of an opening
  face(L, at, lo, hi, o = {}) {
    const S = STYLES[o.style ?? 'poly'], r = this.r, drop = o.drop ?? 0, sd = this.sd + (o.seed ?? 0) * 3.1, st = o.step ?? 0.3, n = Math.max(1, Math.ceil(L / st)), hole = o.hole ?? null;
    const out = (u, y) => (fbm(u * 0.7 + sd, y * 0.9 + 3, 2) - 0.5) * (this.plain ? 0.02 : 0.12) - (this.plain ? 0 : 0.035);
    // ---- the core
    // (open: an opening from u = a to b under top(u), over its sill if it has one: the core is cut exactly along it)
    const bed = o.bed ?? 0; if (o.open && o.core !== false) {
      const { a, b, top, sill } = o.open, U = [0, L, ...(a > 0 ? [a] : []), ...(b < L ? [b] : [])]; for (let i = 1; i < n; i++) { const u = L * i / n; if (U.every((v) => Math.abs(v - u) > st * 0.3)) U.push(u); } U.sort((p, q) => p - q);
      const vt = (u, y) => { const [x, z, nx, nz] = at(u), k = u <= 0 || u >= L || Math.abs(u - a) < 1e-6 || Math.abs(u - b) < 1e-6 ? 0 : out(u, y) + bed; return [[x + nx * k, y, z + nz * k], 0.72 * (0.85 + (fbm(u * 0.9 + sd, y, 2) - 0.5) * 0.7), [u / 2.4, y / 2.4]]; };
      for (let i = 1; i < U.length; i++) { const p = U[i - 1], q = U[i], m = (p + q) / 2, [x, z, nx, nz] = at(p), [x2, z2] = at(q), rt = (x2 - x) * nz - (z2 - z) * nx > 0, H = (u) => hi(u) - drop; for (const [f, g] of m > a && m < b ? [...(sill === undefined ? [] : [[lo, () => sill]]), [top, H]] : [[lo, H]]) { const M = Math.max(1, Math.min(16, Math.ceil(Math.max(g(p) - f(p), g(q) - f(q)) / st))); if (g(p) <= f(p) && g(q) <= f(q)) continue; for (let j = 0; j < M; j++) { const y = (u, k) => f(u) + Math.max(0, g(u) - f(u)) * k / M, c = [vt(p, y(p, j)), vt(q, y(q, j)), vt(q, y(q, j + 1)), vt(p, y(p, j + 1))]; if (!rt) c.reverse(); this.quad(...c.map((v) => v[0]), c.map((v) => v[1]), c.map((v) => v[2])); } } }
    } else if (o.core !== false) {
      let m = 1; for (let i = 0; i <= n; i++) m = Math.max(m, Math.ceil((hi(L * i / n) - lo(L * i / n)) / st)); m = Math.min(m, 16);
      const V = []; for (let i = 0; i <= n; i++) { const u = L * i / n, [x, z, nx, nz] = at(u), a = lo(u), b = Math.max(a + 0.02, hi(u) - drop); V.push(Array.from({ length: m + 1 }, (_, j) => { const y = a + (b - a) * j / m, k = i === 0 || i === n ? Math.min(0, out(u, y)) : out(u, y) + bed, t = (this.plain || 0.72) * (0.85 + (fbm(u * 0.9 + sd, y, 2) - 0.5) * 0.7) * (y - a < 0.4 ? 0.78 + (y - a) * 0.55 : 1); return [[x + nx * k, y, z + nz * k], t, u, y]; })); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1]; if (hole && hole((a[2] + b[2]) / 2, (a[3] + c[3]) / 2, 0)) continue; const [x, z, nx, nz] = at(a[2]), [x2, z2] = at(b[2]), rt = (x2 - x) * nz - (z2 - z) * nx > 0; const U = (p) => [p[2] / 2.4, p[3] / 2.4]; rt ? this.quad(a[0], b[0], c[0], d[0], [a[1], b[1], c[1], d[1]], [a, b, c, d].map(U)) : this.quad(b[0], a[0], d[0], c[0], [b[1], a[1], d[1], c[1]], [b, a, d, c].map(U)); }
    }
    if (this.plain) return;
    // ---- the stones, course by course
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i <= n; i++) { y0 = Math.min(y0, lo(L * i / n)); y1 = Math.max(y1, hi(L * i / n)); }
    for (let y = y0 - 0.1, k = 0; y < y1; k++) {
      const ch = S.h[0] + r() * (S.h[1] - S.h[0]); let u = -r() * 0.25; const ins = o.inset ?? 0;
      while (u < L - 0.02) {
        let l = ch * (S.l[0] + r() * (S.l[1] - S.l[0])); if (u < 0) { if (u + l < 0.12) { u += l; continue; } l += u; u = 0; } if (L - u - l < 0.14) l = L - u;
        const c = u + l / 2, yc = y + ch / 2 + (fbm(c * 0.45 + sd, y * 0.6, 2) - 0.5) * S.wave * 2 + (r() - 0.5) * S.wave * 0.5, H = hi(c), F = lo(c), edge = c < 0.6 || c > L - 0.6 || (o.dressed && hole && hole(c, yc, 0.55)); u += l;
        if (c < ins + l * 0.3 || c > L - ins - l * 0.3) continue;
        if (yc + ch * 0.3 > H || yc + ch * 0.4 < F || (hole && hole(c, yc, 0.1 + l * 0.35))) continue;
        // where the old mortar still covers the stones, more of it low down; the corners keep theirs (f006)
        if (!edge && fbm(c * 0.55 + sd * 1.7, yc * 0.75 + 9, 3) + (yc - F < 1.4 ? 0.05 : 0) + (o.mud ?? 0) > S.bare) { if (r() < 0.75) continue; }
        if (r() < 0.02) continue;
        const [x, z, nx, nz] = at(c), sq = r() < (edge ? 0.35 + S.squared * 0.65 : S.squared), kind = sq ? ROUGH + Math.floor(r() * SQUARED) : Math.floor(r() * ROUGH), d = S.d[0] + r() * (S.d[1] - S.d[0]), dim = yc - F < 0.35 ? 0.82 : 1, w = out(c, yc) + 0.012;
        const g = S.open * (0.4 + r()); this.put(x + nx * w, yc, z + nz * w, [nx, nz], Math.max(0.07, (l - g) * (S.snug ?? (sq ? 1.16 : 1.36))), Math.max(0.07, (ch - g * 0.8) * (S.snug ?? (sq ? 1.16 : 1.26 + r() * 0.2))), d, (r() - 0.5) * S.turn * (sq ? 0.4 : 1) + (!sq && r() < 0.5 ? Math.PI : 0), kind, toneOf(r).map((v) => v * dim));
        // small stones wedged in the joints
        if (!sq && r() < 0.85) { const q = 0.06 + r() * 0.07, yy = yc - ch * 0.48, uu = c + l * 0.5; if (yy > F && uu < L - 0.1 && !(hole && hole(uu, yy, 0.12))) { const [a, b, na, nb] = at(uu); this.put(a + na * w, yy, b + nb * w, [na, nb], q * (1 + r() * 0.8), q, 0.045 + r() * 0.03, (r() - 0.5) * 0.9, Math.floor(r() * ROUGH), toneOf(r).map((v) => v * 0.9)); } }
      }
      y += ch;
    }
  }
  // a broken top over a patch p(s, t) -> [x, y, z], s and t 0 to 1, its sides ls and lt metres long; many: stones a square metre
  top(p, ls, lt, o = {}) {
    const r = this.r, a = Math.max(1, Math.ceil(ls / (o.step ?? 0.4))), b = Math.max(1, Math.ceil(lt / (o.step ?? 0.4))), V = []; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const q = p(i / a, j / b), e = i && j && i < a && j < b ? (fbm(q[0] * 1.3, q[2] * 1.3, 2) - 0.45) * 0.24 : 0; V.push([q[0], q[1] + (this.plain ? 0 : e), q[2]]); }
    const w = (i, j) => V[i * (b + 1) + j], [A, B, C] = [w(0, 0), w(1, 0), w(0, 1)], up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]) > 0;
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const t = (this.plain || 0.78) + (fbm(w(i, j)[0], w(i, j)[2], 2) - 0.5) * 0.4; up ? this.quad(w(i, j), w(i + 1, j), w(i + 1, j + 1), w(i, j + 1), t) : this.quad(w(i, j), w(i, j + 1), w(i + 1, j + 1), w(i + 1, j), t); }
    if (this.plain) return;
    for (let k = Math.round(ls * lt * (o.many ?? 13)); k > 0; k--) { const s = r(), t = r(), q = p(s, t); this.loose(q[0], q[1] - 0.03, q[2], 0.1 + Math.pow(r(), 1.7) * (o.big ?? 0.24)); }
    // the last course, stone by stone along the edges (f006, b087)
    for (const [e, L] of [[0, ls], [1, ls], [2, lt], [3, lt]]) for (let u = 0.1; u < L - 0.05;) { const l = 0.18 + r() * 0.2, q = (u + l / 2) / L, [s, t] = e === 0 ? [q, 0.12 / lt] : e === 1 ? [q, 1 - 0.12 / lt] : e === 2 ? [0.12 / ls, q] : [1 - 0.12 / ls, q]; if (q < 1 && r() < (o.rim ?? 0.5)) { const c = p(cl(s), cl(t)); this.loose(c[0], c[1] - 0.05, c[2], l * (0.45 + r() * 0.5), undefined, 0.8); } u += l * 1.05; }
  }
  // a straight piece of masonry on four corners (seen from above, clockwise), hi(s, t) its top's height at s along the first side, t along the second
  slab(q, lo, hi, o = {}) {
    const at = (s, t) => [0, 1].map((k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t), side = [[(f) => [f, 0], 0, 1], [(f) => [1, f], 1, 2], [(f) => [1 - f, 1], 2, 3], [(f) => [0, 1 - f], 3, 0]], rag = o.rag ?? 0.14;
    const H = (s, t) => { const [x, z] = at(s, t); return hi(s, t) + (fbm(x * 1.1 + this.sd, z * 1.1, 2) - 0.5) * rag * 2; };
    side.forEach(([f, a, b], i) => {
      if (o.skip && o.skip[i]) return; const [ax, az] = q[a], [bx, bz] = q[b], L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L;
      this.face(L, (u) => [ax + (bx - ax) * u / L, az + (bz - az) * u / L, nx, nz], (u) => { const k = typeof lo === 'function' ? lo(ax + (bx - ax) * u / L, az + (bz - az) * u / L, i) : lo; return k; }, (u) => H(...f(u / L)), { ...o, seed: (o.seed ?? 0) + i });
    });
    this.top((s, t) => { const [x, z] = at(s, t); return [x, H(s, t) - (o.drop ?? 0), z]; }, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), o);
  }
  // the meshes; userData.near(camera) each frame
  finish(name, core, stone, [close, mids] = [CLOSE, MID]) {
    const G = new Group(), g = new BufferGeometry(); G.name = name; g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.U, 2)); g.computeVertexNormals();
    const m = new Mesh(g, core); m.name = name + '-core'; m.castShadow = m.receiveShadow = true; G.add(m); const M = new Matrix4(), col = new Color(), L = []; let n = 0;
    for (const p of this.patches.values()) {
      const near = new Group(), mid = new Group(), far = new Group(); G.add(near, mid, far); L.push([p.at, near, mid, far]);
      nearShapes().forEach((geo, k) => {
        const S = p.S[k], T = p.T[k]; if (!S.length) return; n += S.length; const len = (e) => Math.hypot(e[0], e[1], e[2]), o = S.map((_, i) => i).sort((a, b) => len(S[b]) - len(S[a]));
        const a = new InstancedMesh(geo, stone, S.length); o.forEach((i, j) => { a.setMatrixAt(j, M.fromArray(S[i])); a.setColorAt(j, col.setRGB(...T[i])); }); a.receiveShadow = true; a.castShadow = k >= LOOSE; a.computeBoundingSphere(); near.add(a);
        for (const [grp, geos, part] of [[mid, midShapes(), 0.94], [far, farShapes(), 0.8]]) { const f = new InstancedMesh(geos[k], stone, S.length); f.instanceMatrix = a.instanceMatrix; f.instanceColor = a.instanceColor; f.boundingSphere = a.boundingSphere; f.count = Math.ceil(S.length * part); f.receiveShadow = true; grp.add(f); }
      });
    }
    G.userData.near = (cam) => { for (const [at, a, b, c] of L) { const d = at.distanceTo(cam.position); a.visible = d < close; b.visible = d >= close && d < mids; c.visible = d >= mids && d < 170; } }; G.userData.stones = n; return G;
  }
}
export function build(ctx = {}) { const S = new Stonework(5); S.slab([[-2, -0.5], [2, -0.5], [2, 0.5], [-2, 0.5]], 0, (s) => 2.2 - 0.5 * ss(0.6, 1, s)); const G = S.finish('sample', ctx.mat, ctx.mat); G.userData.near({ position: new Vector3(0, 1, 4) }); return G; }
