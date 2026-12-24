// A car's body from its measures (one file per body gives them): the lower shell as rings round the plan, the glass house on it, then everything
// cut into the skin, the inside, wheels. `q` is the grade: 2 near (glass to see through, seats, walls round every part), 1 middle, 0 far.
import { Model, MAT, clamp, curve, disc, grow, mix, rect, round } from './model.js';

const TAU = Math.PI * 2, sp = (v, e) => (Math.abs(v) < 1e-9 ? 0 : Math.sign(v) * Math.pow(Math.abs(v), e));
// stations on half a plan, from the nose (0) to the tail (pi), closer at the corners
const stations = (n, k = 0.13) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return i === 0 ? 0 : i === n ? Math.PI : t - k * Math.sin(4 * t); });

// S: { z: [tail, nose], w: half width, bot, top: [[z, y]...] the shoulder line, r: rounding of the shoulder, sq: [front, rear] squareness of the plan,
//      side: [[y, inset]...], front / rear: [[y, setback]...], taper: [front, rear] narrowing of the ends, crown: how much bonnet and boot rise to the middle,
//      bow: [front, rear] how far the middle stands out before the corners, low: [[z, y]...] the lower edge along the car, instead of bot }
export function shell(m, S, mat = MAT.paint) {
  const [zr, zf] = S.z, zm = S.mid ?? (zr + zf) / 2, T = stations(m.q > 1 ? 36 : m.q ? 20 : 12), top = curve(S.top), side = curve(S.side), fr = curve(S.front), re = curve(S.rear), lo = S.low ? curve(S.low) : () => S.bot, R = S.r ?? 0.05, ta = S.taper || [0.05, 0.05];
  const D = m.q > 1 ? [1, 0.72, 0.45, 0.24, 0.09, 0] : m.q ? [1, 0.4, 0.06, 0] : [1, 0], Y = m.q > 1 ? [0, 0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.92, 1] : m.q ? [0, 0.2, 0.4, 0.65, 1] : [0, 0.45, 1];
  const G = T.map((t) => { const c = Math.cos(t), s = Math.sin(t), q = c > 0 ? S.sq[0] : S.sq[1], C = sp(c, 2 / q), X = sp(s, 2 / q), bw = S.bow || [0, 0], zAt = (y, ins) => (C > 0 ? zm + C * (zf - zm - fr(y) - ins - bw[0] * X * X) : zm + C * (zm - zr - re(y) - ins - bw[1] * X * X)), end = Math.pow(Math.abs(C), 3), tp = 1 - (C > 0 ? ta[0] : ta[1]) * end, z0 = zAt(0.6, 0), yt = top(z0), yb = lo(z0), P = (y, ins) => [X * Math.max(0, S.w - side(y) - ins) * tp, y, zAt(y, ins)];
    const L = Y.map((v) => { const y = yb + (yt - R - yb) * v; return P(y, 0); }); for (const d of D.slice(1)) L.push(P(yt - R * d, R * (1 - Math.sqrt(Math.max(0, 1 - (1 - d) ** 2))))); return L; });
  m.grid(G, mat, [0, 0.45, zm]);
  const k = m.q > 1 ? 7 : m.q ? 4 : 2, cr = S.crown ?? 0.02, e = G[0].length - 1;
  m.grid(G.map((g) => { const p = g[e]; return Array.from({ length: k + 1 }, (_, j) => { const u = 1 - j / k; return [p[0] * u, p[1] + cr * (1 - u * u) * clamp(p[0] / S.w * 1.4), p[2]]; }); }), mat, [0, -9, zm]);
  m.grid(G.map((g) => [g[0], [0, g[0][1], g[0][2]]]), MAT.dark, [0, 9, zm]); return m;
}
// H: { y: [base, roof edge], f: [z at base, z at roof], r: [...], x: [half width at base, at roof], sq: [front, rear], r: rounding of the roof's edge, crown, bow: how the screens bulge,
//      arc: [front, rear] how far the roof's edge comes down at its ends }
export function house(m, H, mat = MAT.paint) {
  const T = stations(m.q > 1 ? 44 : m.q ? 20 : 12, 0.15), R = H.r ?? 0.05, K = m.q > 1 ? [0, 0.17, 0.33, 0.5, 0.67, 0.84, 1] : m.q ? [0, 0.35, 0.7, 1] : [0, 1], D = m.q > 1 ? [0.7, 0.42, 0.2, 0.05, 0] : m.q ? [0.4, 0] : [0], y1 = H.y[1], b = H.bow || [0.03, 0.03];
  const at = (t, v, ins, y) => { const c = Math.cos(t), s = Math.sin(t), q = c > 0 ? H.sq[0] : H.sq[1], C = sp(c, 2 / q), X = sp(s, 2 / q), f = mix(H.f[0], H.f[1], v) + b[0] * Math.sin(Math.PI * v) * 0.5, r = mix(H.b[0], H.b[1], Math.pow(v, H.bp || 1)) - b[1] * Math.sin(Math.PI * v) * 0.5, zm = (f + r) / 2, x = mix(H.x[0], H.x[1], Math.pow(v, 1.15)); const ar = (H.arc || [0, 0])[c > 0 ? 0 : 1] * Math.pow(Math.abs(C), 2.2) * v; return [X * (x - ins), y - ar, C > 0 ? zm + C * (f - zm - ins) + b[0] * (1 - X * X) * C : zm + C * (zm - r - ins) + b[1] * (1 - X * X) * C]; };
  const G = T.map((t) => { const L = K.map((v) => at(t, v, 0, mix(H.y[0], y1 - R, v))); for (const d of D) L.push(at(t, 1, R * (1 - Math.sqrt(Math.max(0, 1 - (1 - d) ** 2))) * 1.0, y1 - R * d)); return L; });
  m.grid(G, mat, [0, H.y[0], (H.f[0] + H.b[0]) / 2]); const k = m.q > 1 ? 6 : m.q ? 3 : 1, cr = H.crown ?? 0.03, e = G[0].length - 1, z0 = G[0][e][2], z1 = G[G.length - 1][e][2];
  m.grid(G.map((g) => { const p = g[e], u = (p[2] - z1) / (z0 - z1), h = cr * Math.pow(clamp(4 * u * (1 - u)), 0.6); return Array.from({ length: k + 1 }, (_, j) => { const x = 1 - j / k; return [p[0] * x, p[1] + h * (1 - x * x), p[2]]; }); }), mat, [0, -9, 0]); return m;
}
// a wheel turning in the shader: r outer radius, w tyre width, rim: its share of r, x the outer face, style 'cap' (pressed cover), 'alloy', 'steel'
export function wheel(m, x, z, { r = 0.29, w = 0.17, rim = 0.67, style = 'cap' } = {}, s = 1) {
  const W = [z, r, x - s * w / 2], n = m.q > 1 ? 30 : m.q ? 16 : 10, o = new Model(m.q), R = r * rim, F = style === 'cap' ? MAT.cap : style === 'steel' ? MAT.steel : MAT.rim, k = (S) => S.map(([a, b]) => [a, -b]);
  if (m.q > 1) { o.lathe(0, r, z, k([[0.0001, 0.012], [R * 0.2, 0.013], [R * 0.24, 0.019], [R * 0.6, 0.021], [R * 0.9, 0.014], [R * 0.98, 0.006], [R, 0.004]]), F, n, W); o.lathe(0, r, z, k([[R, 0.012], [R * 1.05, -0.004], [r * 0.88, -0.006], [r * 0.95, 0.002], [r * 0.985, 0.014], [r, 0.03], [r, w - 0.03], [r * 0.95, w], [R, w]]), MAT.tyre, n, W); }
  else if (m.q) { o.lathe(0, r, z, k([[0.0001, 0.014], [R, 0.008]]), F, n, W); o.lathe(0, r, z, k([[R, 0.008], [r * 0.95, 0], [r, 0.03], [r, w]]), MAT.tyre, n, W); }
  else { o.lathe(0, r, z, k([[0.0001, 0.01], [R, 0.01]]), F, n, W); o.lathe(0, r, z, k([[R, 0.01], [r, 0.02], [r, w]]), MAT.tyre, n, W); }
  o.move((q) => (s > 0 ? [x + q[0], q[1], q[2], q[3], q[4], q[5]] : [x - q[0], q[1], q[2], -q[3], q[4], q[5]])); if (s < 0) for (const t of o.T) t.v.reverse(); return m.add(o);
}
// a hole for the wheel, its dark inside and the pressed edge round it
export function arch(m, z, r, { y = null, lip = 0.018, out = 0.008, w = 0.3, mat = MAT.paint, flat = 0, foot = 0 } = {}) {
  const c = y ?? r * 0.92, n = m.q > 1 ? 26 : m.q ? 14 : 8, a0 = foot > c ? Math.asin((foot - c) / r) : 0, P = disc(z, c, r, n, 0, Math.PI).concat([[z - r, 0], [z + r, 0]]), E = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (Math.PI - 2 * a0) * i / n; return [z + Math.cos(a) * r, c + Math.sin(a) * r]; });
  const X = E.map(([a, b]) => m.depth('side', a, b, null)), ok = X.filter((v) => v !== null), mx = ok.reduce((a, b) => Math.max(a, b), 0) || 0.7, xs = X.map((v) => v ?? mx);
  if (lip && m.q) { const q = m.q > 1 ? 4 : 2, G = E.map(([a, b], i) => Array.from({ length: q + 1 }, (_, j) => { const u = j / q, k = 1 + lip / r * u; return [xs[i] + out * Math.sin(Math.PI * (0.35 + 0.65 * u)), c + (b - c) * k, z + (a - z) * k]; })); m.cut('side', disc(z, c, r + lip * 0.9, n, 0, Math.PI).concat([[z - r, 0], [z + r, 0]]), null, { face: 0.12 }); m.grid(G, mat, [0, c, z], { tag: 0 }); }
  else m.cut('side', P, null, { face: 0.12 });
  m.planes([[0, 0, 1, r - z], [0, 0, -1, z + r], [1, 0, 0, w - mx]], null, { on: [MAT.dark] });   // no floor across the wheel's opening
  if (flat < 1) m.grid(E.map(([a, b], i) => [[xs[i] + 0.004, b, a], [mx - w, b, a]]), MAT.dark, [mx, c, z], { tag: 0 });
  if (flat < 1) m.grid([E.map(([a, b]) => [mx - w, b, a]), E.map(([a]) => [mx - w, 0.2, a])], MAT.dark, [0, c, z], { tag: 0 }); return m;   // the well's inner wall: no looking through under the car's skin
}
// a window: black rubber, then the pane, sunk a little
export function pane(m, view, P, o = {}) { const r = o.rubber ?? 0.014; if (r && m.q) m.cut(view, grow(P, r), MAT.rubber, { face: 0.25, ...o }); return m.cut(view, P, MAT.glass, { face: 0.25, inset: m.q > 1 ? 0.005 : 0, wall: MAT.rubber, ...o }); }
// the number plate, its middle at height y; its size is the country's (m.plate, half width and half height). z: where it hangs, else on the skin
export function plate(m, view, y, { x = 0, z = null } = {}) { const [w, h] = m.plate || [0.26, 0.055], s = view === 'front' ? 1 : -1, D = [-0.9, -0.45, 0, 0.45, 0.9].flatMap((v) => [0.01, w * 0.6].map((u) => m.depth(view, x + u, y + h * v, 0) * s)), d = z ?? s * (Math.max(...D) + 0.012); m.quad([[-w + x, y - h, d], [w + x, y - h, d], [w + x, y + h, d], [-w + x, y + h, d]], MAT.plate, [0, 0, s]); if (m.q > 1) m.box([x, y, d - s * 0.008], [w * 2 + 0.008, h * 2 + 0.008, 0.012], MAT.black); return m; }
// a door mirror on an arm: at (z, y) on the body's side
export function doorMirror(m, x, y, z, mat = MAT.black, { w = 0.17, h = 0.115, d = 0.07 } = {}) { if (!m.q) return m; const o = new Model(m.q), n = m.q > 1 ? 14 : 8, L = m.q > 1 ? [[-0.5, 0.96], [-0.3, 1], [0.1, 0.94], [0.35, 0.7], [0.5, 0.3]] : [[-0.5, 1], [0.5, 0.6]]; const sq = (a) => [sp(Math.cos(a), 0.55), sp(Math.sin(a), 0.55)];
  o.grid(L.map(([u, k]) => Array.from({ length: n + 1 }, (_, i) => { const [a, b] = sq(i / n * TAU); return [x + 0.015 + w / 2 + a * w / 2 * k, y + b * h / 2 * k, z + u * d]; })), mat, [x + 0.015 + w / 2, y, z], { tag: 0 }); const F = Array.from({ length: n }, (_, i) => { const [a, b] = sq(i / n * TAU); return [x + 0.015 + w / 2 + a * w * 0.46, y + b * h * 0.46, z - d * 0.5 + 0.001, 0, 0, -1]; }); for (let i = 1; i < n - 1; i++) o.tri(F[0], F[i + 1], F[i], MAT.chrome); o.box([x - 0.005, y - h * 0.34, z + 0.01], [0.12, 0.045, 0.07], MAT.black, { topd: 0.7 }); return m.add(o); }
export function handle(m, z, y, mat = MAT.black, { l = 0.15, h = 0.032, cup = true } = {}) { if (!m.q) return m; if (cup && m.q > 1) m.cut('side', rect(z - l / 2 - 0.008, y - h * 0.9, z + l / 2 + 0.008, y + h * 0.7, 0.012, 2), MAT.gap, { inset: 0.012, on: [MAT.paint] }); const x = m.depth('side', z - l * 0.6, y - h * 1.5, 0.75); m.box([x + 0.002, y + h * 0.1, z], [0.03, h * 0.75, l], mat); return m; }
export const mudflap = (m, x, z, r) => (m.q > 1 ? m.box([x - 0.08, r * 0.62, z], [0.17, 0.2, 0.008], MAT.rubber) : m);
// seats, dash, steering wheel, floor; seen through the panes from near. rows: z of each seat row's hip point
export function inside(m, { w = 0.62, floor = 0.3, seat = 0.52, back = 0.95, rows = [-0.02, -0.82], dash = [0.62, 0.86], wheel: sw = null, mat = MAT.inside, bench = [1] } = {}) {
  if (m.q < 2) return m; const [r0] = rows; m.box([0, floor, (dash[0] + rows[rows.length - 1]) / 2 - 0.1], [w * 2.1, 0.02, dash[0] - rows[rows.length - 1] + 0.7], MAT.insideDark);
  const chair = (x, z, ww) => { m.box([x, seat - 0.06, z + 0.02], [ww, 0.16, 0.5], mat, { tilt: -0.1, top: 0.94 }); m.box([x, (seat + back) / 2 + 0.02, z - 0.26], [ww, back - seat + 0.08, 0.13], mat, { tilt: -0.3, top: 0.86 }); };
  rows.forEach((z, i) => { if (bench.includes(i)) { chair(0, z, w * 1.85); for (const s of [-1, 1]) m.box([s * w * 0.52, back + 0.1, z - 0.4], [0.24, 0.12, 0.08], mat, { tilt: -0.25, top: 0.85 }); } else for (const s of [-1, 1]) { chair(s * w * 0.54, z, 0.48); m.box([s * w * 0.54, back + 0.13, z - 0.39], [0.26, 0.17, 0.09], mat, { tilt: -0.25, top: 0.8 }); } });
  m.box([0, dash[1] - 0.13, dash[0] + 0.12], [w * 2, 0.24, 0.34], MAT.insideDark, { topd: 0.8 }); m.box([w * 0.54, dash[1] - 0.01, dash[0] + 0.08], [0.34, 0.07, 0.16], MAT.insideDark, { top: 0.8 });
  const c = sw || [w * 0.54, dash[1] - 0.03, dash[0] - 0.13], t = 0.45, P = Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [c[0] + Math.cos(a) * 0.185, c[1] + Math.sin(a) * 0.185 * Math.cos(t), c[2] + Math.sin(a) * 0.185 * Math.sin(t)]; }); m.tube(P, 0.013, MAT.rubber, 6, false); m.box(c, [0.34, 0.05, 0.03], MAT.rubber, { tilt: t }); m.box([0, 1.0 + (back - 0.95), rows[0] + 0.62], [0.2, 0.055, 0.02], MAT.rubber); void r0; return m;
}
export function wipers(m, L) { if (m.q > 1) for (const [x0, y0, x1, y1] of L) { const p = [x0, y0, m.depth('front', Math.abs(x0), y0, 0) + 0.012], q = [x1, y1, m.depth('front', Math.abs(x1), y1, 0) + 0.014]; const g = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, m.depth('front', Math.abs((x0 + x1) / 2), (y0 + y1) / 2, 0) + 0.016]; m.tube([p, g, q], 0.007, MAT.rubber, 4); } return m; }
// a band round the front ('front') or the back as far as depth z0, between two heights: bumpers and their strips; raised by `up`
export function band(m, view, y0, y1, z0, mat = MAT.black, up = 0.012, o = {}) { const s = view === 'front' ? 1 : -1; return m.planes([[0, 1, 0, -y0], [0, -1, 0, y1], [0, 0, s, -z0 * s]], mat, { inset: m.q ? -up : 0, on: [MAT.paint], tag: 2, ...o }); }
// a bar along plan points [x, z] from the middle outwards: height h, depth d, its face out by half a depth; chrome and plastic bumpers
export function bar(m, P, y, h, d, mat, e = 0.35) {
  const n = m.q > 1 ? 12 : m.q ? 8 : 4, G = P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = Math.abs(b[1] - a[1]) / l, nz = Math.sign(P[0][1]) * Math.abs(b[0] - a[0]) / l; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n * TAU, c = sp(Math.cos(t), e), s = sp(Math.sin(t), e); return [x + nx * c * d / 2, y + s * h / 2, z + nz * c * d / 2]; }); });
  for (let i = 0; i < G.length - 1; i++) { const c = [0, 1, 2].map((k) => (P[i][k ? 1 : 0] + P[i + 1][k ? 1 : 0]) / 2); m.grid([G[i], G[i + 1]], mat, [c[0], y, c[2]], { tag: 0 }); } const E = G[G.length - 1], c = P[P.length - 1]; for (let j = 0; j < n; j++) { m.quad([[c[0], y, c[1]], E[j], E[j + 1], [c[0], y, c[1]]], mat); } return m;
}
// What every car with doors has, from outlines on the side view: windows and panes, the pillar between the doors, seams, handles, mirrors, wheels.
// D: { front, back: outlines of the screens on their views, side: outlines of the side windows, bar: z of the upright in the last one, post: [z0, z1, y0, y1] dark between the doors, doors: [front seam, middle z, rear seam],
//   sill, bonnet: seam along the wing, handles: [[z, y]...], cap: [z, y] of the filler, mirror: [x, y, z, size], wheels: { x, r, w, style, at: [z, z] }, black: what is dark plastic }
export function cabin(m, D) {
  const { q } = m, w = q > 1 ? 0.004 : 0.006, b = D.black || {};
  pane(m, 'front', round(D.front, D.fr ?? 0.05), { lo: 0.05, min: D.fmin }); if (D.back) pane(m, 'rear', round(D.back, D.br ?? 0.06), { hi: D.bhi ?? -0.5, min: D.bmin }); for (const [i, P] of D.side.entries()) pane(m, 'side', round(P, D.sr?.[i] ?? 0.03), { rubber: D.rubber ?? 0.014 });
  if (q > 1) for (const z of [].concat(D.bar ?? [])) m.cut('side', [[z, 0.8], [z + 0.03, 0.8], [z + 0.03, 1.6], [z, 1.6]], MAT.rubber, { on: [MAT.glass] }); if (q && D.post) m.cut('side', rect(D.post[0], D.post[2], D.post[1], D.post[3]), b.post || MAT.black, { on: [MAT.paint, MAT.rubber] });
  if (q) { const [f, c, r] = D.doors, s = D.sill; m.seam('side', f, w); if (c) m.seam('side', c, w); if (r) m.seam('side', r, w); m.seam('side', [[f[f.length - 1][0], s], [(r || c)[(r || c).length - 1][0], s]], w); if (D.bonnet) m.seam('side', D.bonnet, w); if (D.nose) m.seam('front', D.nose, w, MAT.seam, { min: 1.5 }); if (D.lid) m.seam('rear', D.lid, w, MAT.seam, { hi: -1.3 }); if (D.lidTop) m.seam('top', D.lidTop, w, MAT.seam, { face: 0.12 }); }
  if (q) { const S = D.side[0], a = S[0], e = S[S.length - 1], l = Math.hypot(e[0] - a[0], e[1] - a[1]), k = 0.15 / l; m.cut('side', [[a[0] + 0.02, a[1] - 0.01], [a[0] - 0.13, a[1] - 0.01], [a[0] + (e[0] - a[0]) * k, a[1] + (e[1] - a[1]) * k + 0.01]], b.sail || MAT.black, { on: [MAT.glass], face: 0.2 }); }
  for (const h of D.handles) handle(m, h[0], h[1], b.handle || MAT.black, h[2] || {}); if (q > 1 && D.cap) { const [z, y] = D.cap, k = 0.075; m.seam('side', [[z + k, y - k], [z + k, y + k], [z - k, y + k], [z - k, y - k], [z + k, y - k]], 0.004); } if (q > 1 && D.wink) m.cut('side', rect(D.wink[0] - 0.035, D.wink[1] - 0.018, D.wink[0] + 0.035, D.wink[1] + 0.018, 0.015), MAT.amber, { inset: -0.005, on: [MAT.paint] });
  const W = D.wheels; for (const [i, z] of W.at.entries()) wheel(m, W.x - i * 0.006, z, { r: W.r, w: W.w ?? 0.175, style: W.style }); doorMirror(m, D.mirror[0], D.mirror[1], D.mirror[2], b.mirror || MAT.black, D.mirror[3]); return m;
}
// a bar that follows the skin of the front across the middle, out to x: at height y, `out` before what is there
export function slat(m, y, x, h, d, mat, out = 0.012) { const N = m.q > 1 ? 5 : m.q ? 3 : 1; return bar(m, Array.from({ length: N + 1 }, (_, i) => [x * i / N, m.depth('front', x * i / N * 0.98 + 0.002, y, 2) + out]), y, h, d, mat); }
export const parts = { Model, MAT, rect, round, disc, grow };
