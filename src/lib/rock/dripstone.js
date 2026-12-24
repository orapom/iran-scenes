// Stalactites in uneven fringes, stalagmites and columns: free bodies, made at start-up from a line or a list of spots; each its own, none turned on a lathe.
// Read off the edge of the roof in Shapur Cave (SOURCES.md, "fringe"): dense, of every length, grown together at the root, brown with pale tips.
//   fringe(ctx, { line: [[x, y, z], ...], seed, longest: 0.55 })     hangs from the line      stalagmites(ctx, { at: [[x, y, z, height, radius], ...] })
//   column(ctx, { at: [x, y, z], height, radius })                   from floor to roof       hooks: g.userData.update(t, dt, camera)
import { Box3, BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from 'three';
import { arrived, detail, rockMaterial } from './material.js';
export const meta = {
  id: 'shared/dripstone', name: { fa: 'چکنده و چکیده و ستون غار', en: 'Stalactites, stalagmites and cave columns' }, kind: 'terrain', place: 'shared', made: 'code',
  size: { w: 3.2, d: 0.7, h: 1.4 }, sources: ['src/lib/rock/README.md', 'src/lib/rock/SOURCES.md'], budget: { tris: 90000 },
};
const hash = (i, j, k, s) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) + Math.imul(s, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const soft = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => soft(Math.min(1, Math.max(0, (x - a) / (b - a))));
function noise(x, y, z, s) {      // value noise, -1..1
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = soft(x - i), v = soft(y - j), w = soft(z - k), h = (a, b, c) => hash(i + a, j + b, k + c, s);
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
const fbm = (x, y, z, s) => (noise(x, y, z, s) + 0.5 * noise(x * 2.1, y * 2.1, z * 2.1, s + 1) + 0.25 * noise(x * 4.3, y * 4.3, z * 4.3, s + 2)) / 1.4;
const random = (s) => { let n = 0; return () => hash(n++, 17, 5, s); };
const DARK = [0.095, 0.055, 0.033], OCHRE = [0.30, 0.165, 0.075], BUFF = [0.36, 0.265, 0.175], PALE = [0.62, 0.56, 0.45];      // (linear) brown earth, iron, dripstone, fresh lime
const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** one body along an axis. axis(t) -> [x, y, z], radius(t, angle) -> metres, colour(t, x, y, z, bump) -> rgb, dark(t) -> 0..1 how open it stands */
function body(out, rings, sides, axis, radius, colour, dark, seed, rough) {
  const base = out.p.length / 3, e = 1e-3;      // open at both ends: they lie in the rock
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, c = axis(t), a = axis(Math.max(0, t - e)), b = axis(Math.min(1, t + e)), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; d[0] /= l; d[1] /= l; d[2] /= l;
    const up = Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], q = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]], m = Math.hypot(...q); q[0] /= m; q[1] /= m; q[2] /= m; const w = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]];
    for (let j = 0; j < sides; j++) {
      const g = j / sides * Math.PI * 2, C = Math.cos(g), S = Math.sin(g), r = radius(t, g), x0 = c[0] + (q[0] * C + w[0] * S) * r, y0 = c[1] + (q[1] * C + w[1] * S) * r, z0 = c[2] + (q[2] * C + w[2] * S) * r;
      // relief in space: lumps, ribs that run down with the water, fine crust
      const k = Math.min(1, r / 0.035), bump = rough * k * (0.022 * fbm(x0 * 9, y0 * 7, z0 * 9, seed) + 0.013 * noise(x0 * 34, y0 * 5, z0 * 34, seed + 9) + 0.006 * fbm(x0 * 40, y0 * 30, z0 * 40, seed + 19)), R = Math.max(0.0015, r + bump);
      out.p.push(c[0] + (q[0] * C + w[0] * S) * R, c[1] + (q[1] * C + w[1] * S) * R, c[2] + (q[2] * C + w[2] * S) * R); const col = colour(t, x0, y0, z0, bump / (0.02 * rough * k + 1e-6)); out.c.push(...col); out.a.push(dark(t, g));
      if (i < rings) { const A = base + i * sides + j, B = base + i * sides + (j + 1) % sides; out.i.push(A, B, A + sides, B, B + sides, A + sides); }
    }
  }
}
const stain = (seed, wet) => (t, x, y, z, bump) => {      // dark where it lies back, streaks down the water's way, pale where lime is fresh
  const s = noise(x * 26, y * 1.6, z * 26, seed + 31), b = fbm(x * 2.4, y * 1.8, z * 2.4, seed + 41), f = noise(x * 70, y * 60, z * 70, seed + 51); let c = lerp(BUFF, OCHRE, step(-0.25, 0.45, b + 0.4 * s));
  c = lerp(c, DARK, 0.85 * step(0.0, 0.55, -0.6 * b + 0.45 * s - 0.45 * bump + 0.15 * f + (1 - wet(t)) * 0.45)); c = lerp(c, PALE, 0.85 * step(0.25, 0.8, wet(t) * 0.75 + 0.4 * bump + 0.25 * s + 0.12 * f)); return c;
};
function mesh(out, material) {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(out.p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(out.c), 3)); g.setAttribute('aAo', new BufferAttribute(new Float32Array(out.a), 1)); g.setIndex(out.i); g.computeVertexNormals();
  const m = new Mesh(g, material); m.castShadow = m.receiveShadow = true; return m;
}
// two levels, the one dissolving into the other; the near one is made only when somebody comes
function levels(ctx, name, make, { near = 9, tint = 0xffffff, wet = 0, fine = 0.8, streaks = 1, still = false, solid = true } = {}) {
  const g = new Group(), box = new Box3(), eye = new Vector3(); g.name = 'rock-' + name; let close = null, mixed = 0;
  const one = (l) => { const o = { p: [], c: [], a: [], i: [] }; make(o, l); const m = rockMaterial({ free: true, tint, wet, fine, rough: 0.82 }), q = mesh(o, m); m.userData.U.uSize.value.w = streaks; q.name = `rock-${name}-${l}`; g.add(q); return q; }, tile = (q) => detail(typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 700).then((t) => { q.material.userData.U.tFine.value = t; q.material.userData.U.uRock.value.y = 1; arrived(ctx); });
  const far = one(1); far.geometry.computeBoundingBox(); if (!solid) far.userData.noCollide = true; let asked = false; const get = () => { asked = true; const m = one(0); tile(far); tile(m); m.userData.noCollide = true; if (still || ctx.standalone || !ctx.warm) close = m; else { m.visible = false; ctx.warm(m).then(() => { close = m; }); } }; if (still || ctx.standalone) get();
  g.userData.ready = Promise.resolve(g); g.userData.update = (t, dt, camera) => {
    g.updateWorldMatrix(true, false); eye.setFromMatrixPosition(camera.matrixWorld); g.worldToLocal(eye); const d = box.copy(far.geometry.boundingBox).distanceToPoint(eye); if (!asked && d < near) get(); const want = close && d < near ? 1 : 0;
    mixed = still || ctx.standalone || want === mixed ? want : want > mixed ? Math.min(1, mixed + (dt || 0.016) * 2.5) : Math.max(0, mixed - (dt || 0.016) * 2.5); if (close) { close.visible = mixed > 0; close.material.userData.U.uRock.value.z = mixed; far.material.visible = mixed < 1; far.material.userData.U.uRock.value.z = mixed > 0 ? -mixed : 1; }
  }; return g;
}
/** a fringe along a line (metres). longest: of the few long ones; thick: radius of a stout one at its root; density: per metre; lip: radius of the rounded edge they hang from (0: none) */
export function fringe(ctx = {}, { line, seed = 1, longest = 0.55, thick = 0.034, density = 64, lip = 0.09, ...o } = {}) {
  const L = [0]; for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(...line[i].map((v, a) => v - line[i - 1][a]))); const T = L[L.length - 1];
  const on = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = line[i - 1], b = line[i], w = 0.05 * noise(s * 2.3, 0, 0, seed + 61); return [mix(a[0], b[0], f), mix(a[1], b[1], f) + w, mix(a[2], b[2], f)]; };
  const along = (s) => { const a = on(Math.max(0, s - 0.05)), b = on(Math.min(T, s + 0.05)), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  const R = random(seed + 3), list = []; for (let n = 0; n < T * density; n++) {      // they stand in groups; between them the edge is nearly bare
    const s = R() * T, group = 0.5 + 0.5 * noise(s * 1.9, 3, 0, seed + 71), a = R(), b = R(), c = R(), d = R(); if (a > 0.40 + 0.9 * group) continue; const big = b ** 2.6 * (0.25 + 0.9 * group), len = longest * (0.10 + 0.95 * big), r = thick * (0.34 + 0.85 * Math.sqrt(big)) * (0.7 + 0.6 * c), [ux, uz] = along(s), p = on(s), off = (d - 0.5) * 2.4 * (lip || 0.022) + (lip ? 0 : 0.03);
    list.push({ p: [p[0] - uz * off, p[1] - lip * 0.30, p[2] + ux * off], len, r, ux, uz, lean: (R() - 0.5) * 0.05, bow: (R() - 0.5) * 0.02, seed: seed + n * 7, flat: 1 + 0.5 * R(), blunt: 0.45 + 0.4 * R() });
  }
  return levels(ctx, 'fringe', (out, l) => {
    if (lip) body(out, Math.ceil(T * (l ? 10 : 42)), l ? 8 : 26, (t) => { const p = on(t * T); return [p[0], p[1] + lip * 0.35, p[2]]; }, (t, g) => lip * (0.55 + 0.75 * Math.abs(Math.sin(g + 1.5708)) ** 2 + 0.35 * noise(t * T * 3.1, 0, 0, seed + 81) + 0.25 * noise(t * T * 9, Math.cos(g), Math.sin(g), seed + 82)) * step(0, 0.12, Math.min(t, 1 - t) * T + 0.01), stain(seed, () => 0.12), () => 0.72, seed, 1.5);
    for (const q of list) body(out, l ? 7 : Math.round(14 + q.len * 46), l ? 5 : 14, (t) => { const y = t * (q.len + 0.07) - 0.07; return [q.p[0] + q.lean * y * 3 * q.ux + q.bow * Math.sin(t * 3), q.p[1] - y, q.p[2] + q.lean * y * 3 * q.uz]; },
      (t, g) => { const y = Math.max(0, t * (q.len + 0.07) - 0.07), core = q.r * (1 - t) ** q.blunt * (1 + 0.10 * noise(y * 22, 0, 0, q.seed)), root = q.r * (lip ? 1.1 : 0.8) * Math.exp(-y / (0.026 + q.r * 1.1)) * step(0, 0.06, t * (q.len + 0.07)), side = Math.abs(Math.cos(g) * q.uz * -1 + Math.sin(g) * q.ux); return Math.max(0.0035 * (t < 1 ? 1 : 0.4), core) + root * (0.55 + 0.75 * side * (q.flat - 0.6)); },
      stain(q.seed, (t) => 0.42 + 0.48 * t ** 1.4), (t) => mix(0.42, 1, step(0, 0.35, t)), q.seed, 0.75);
  }, o);
}
/** at: [[x, y, z, height, radius], ...] standing on the floor: blunt, stepped, a splash dish at the top, feet that run out over the ground */
export function stalagmites(ctx = {}, { at, seed = 1, ...o } = {}) {
  return levels(ctx, 'stalagmites', (out, l) => at.forEach(([x, y, z, h, r], n) => { const s = seed + n * 13, w = random(s), a = (w() - 0.5) * 0.18, b = (w() - 0.5) * 0.18;
    // mud lies on the foot, the crown is washed pale; runnels start below the crown and widen; two or three uneven steps where the drip once stood still
    const steps = [0.30 + 0.2 * w(), 0.62 + 0.18 * w()], ring = (t, c, k) => k * step(c + 0.05, c - 0.02, t) * step(c - 0.34, c - 0.02, t);
    body(out, l ? 10 : Math.round(30 + h * 44), l ? 9 : 40, (t) => [x + a * t * h + 0.10 * r * noise(t * h * 3, 0, 0, s), y - 0.05 + t * (h + 0.05), z + b * t * h], (t, g) => { const v = t * h, C = Math.cos(g), S = Math.sin(g), u = t + 0.10 * noise(C, v * 2, S, s + 5), run = Math.abs(noise(C * 2.6 + 0.25 * v, v * 0.5, S * 2.6, s + 9));
      return (r * (1.0 - 0.40 * t + ring(u, steps[0], 0.13) + ring(u, steps[1], 0.10) + 0.20 * fbm(C * 1.1, v / r * 0.35, S * 1.1, s + 7) - 0.12 * (1 - run) ** 6 * step(0.98, 0.75, t)) + r * (0.9 + 0.8 * noise(C * 1.4, 0, S * 1.4, s + 3)) * Math.exp(-v / (0.10 + 0.30 * r)) + 0.16 * r * fbm(C * r * 14, v * 13, S * r * 14, s + 15)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.62) / 0.38) ** 2.6)); },
      stain(s, (t) => 0.18 + 0.62 * step(0.25, 0.95, t)), (t) => mix(0.45, 1, step(0, 0.12, t)), s, 1.5); }), { streaks: 0.8, fine: 1, ...o });
}
/** a column from floor to roof: narrow and collared above, wider and lumpy below, open out at both ends */
export function column(ctx = {}, { at: [x, y, z] = [0, 0, 0], height = 3, radius = 0.22, seed = 1, ...o } = {}) {
  return levels(ctx, 'column', (out, l) => { for (const k of [0, 1, 2]) { const a = hash(k, 1, 1, seed) * 6.3, d = k ? radius * (0.55 + 0.3 * hash(k, 2, 1, seed)) : 0, s = seed + k * 19, R = k ? radius * 0.55 : radius, top = k === 2 ? 0.62 : 1;      // a stem and two that grew beside it
    // it grew in pieces: each with its own length, thickness and slant, a drip collar under some; the swollen, muddy part stands low
    const S0 = random(s + 2), cut = [0]; while (cut[cut.length - 1] < height * top) cut.push(cut[cut.length - 1] + 0.16 + 0.62 * S0() ** 1.6); const part = cut.map(() => [0.80 + 0.36 * S0(), S0() < 0.45 ? 0.10 + 0.12 * S0() : 0, S0() * 6.3, 0.10 + 0.14 * S0()]), low = 0.16 + 0.14 * S0();
    const wide = (v) => { let n = 0; while (n < cut.length - 2 && cut[n + 1] < v) n++; const f = step(0, 0.10, v - cut[n]), p = part[n], q = part[Math.max(0, n - 1)]; return [mix(q[0], p[0], f) + p[1] * Math.exp(-(v - cut[n]) / 0.05) * f * 2, p[2], p[3] * f]; };
    body(out, l ? 16 : Math.round(height * 56), l ? 10 : 44, (t) => [x + Math.cos(a) * d + 0.30 * R * noise(t * height * 0.9, 0, 0, s), y - 0.05 + t * (height * top + 0.13), z + Math.sin(a) * d + 0.30 * R * noise(t * height * 0.9, 4, 0, s)], (t, g) => { const C = Math.cos(g), S = Math.sin(g), v = t * height * top, [w, way, k] = wide(Math.max(0, v + 0.05 * noise(C, v, S, s + 5))), run = Math.abs(noise(C * 2.4, v * 0.45, S * 2.4, s + 9));
      return R * (0.80 * w + k * Math.cos(g - way) + 0.42 * Math.exp(-(((t - low) / 0.10) ** 2)) + 0.24 * fbm(C * 1.1, v * 1.3, S * 1.1, s + 7) + 0.13 * fbm(C * R * 13, v * 11, S * R * 13, s + 15) - 0.14 * (1 - run) ** 6) * (top < 1 ? Math.sqrt(Math.max(0.0004, 1 - t ** 9)) : 1) + R * (0.7 + 0.7 * noise(C * 1.5, 0, S * 1.5, s + 3)) * Math.exp(-v / 0.16) + (top < 1 ? 0 : R * (0.28 + 0.5 * noise(C * 1.7, 3, S * 1.7, s + 4)) * Math.exp(-(height - v) / 0.22)); },
      stain(s, (t) => 0.14 + 0.50 * step(0.12, 0.62, t)), (t) => mix(0.5, 1, step(0, 0.06, Math.min(t, 1 - t))), s, 1.7); } }, { streaks: 0.8, fine: 1, ...o });
}
export const build = (ctx = {}) => { const g = new Group(), a = [fringe({ ...ctx, standalone: true }, { line: [[-1.5, 1.3, 0], [0, 1.36, 0.1], [1.5, 1.28, 0]], near: 1e6 }), stalagmites({ ...ctx, standalone: true }, { at: [[-0.7, 0, 0.1, 0.55, 0.15], [0.6, 0, 0.1, 0.3, 0.2]], near: 1e6 })]; g.add(...a); g.userData.update = (t, dt, c) => a.forEach((q) => q.userData.update(t, dt, c)); return g; };
