// A rubble wall with openings or niches through it, round or pointed at the head (the bath's alcoves, the vault's front): the face is a sheet
// of small squares pulled onto the edge of each opening, the opening's inside goes back to a given depth.
import { Mesh } from 'three';
import { fbm } from '../site.js';
import { TILE, rubbleMat } from './rubble-tex.js';
import { Mass } from './walls.js';

export const meta = { id: 'bishapur/rooms-arched-wall', name: { fa: 'دیوار با طاقچه و دهانهٔ قوسی', en: 'Wall with arched niches' }, kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 3, d: 0.8, h: 2.4 }, sources: ['p2-sketch1', 'f280', 'b041'], budget: { tris: 4000 } };
// half width of an opening at height y over its sill: h: { x, sill, w, spring (height of the straight jambs), rise, pointed }
export function halfAt(h, y) { if (y < 0) return 0; if (y <= h.spring) return h.w / 2; const k = (y - h.spring) / h.rise; if (k >= 1) return 0; if (!h.pointed) return h.w / 2 * Math.sqrt(1 - k * k); const a = h.w / 2, q = (a * a + h.rise * h.rise) / (2 * a); return Math.max(0, Math.sqrt(Math.max(0, q * q - k * k * h.rise * h.rise)) - q + a); }   // (pointed: two arcs of a circle)
// how high over the sill the opening reaches at dx from its middle
const headAt = (h, dx) => { let a = h.spring, b = h.spring + h.rise; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (halfAt(h, m) > dx) a = m; else b = m; } return a; };
// B: the Mass; o: { a: [x, z], b: [x, z] (the face's two ends, seen from the front a is on the left), y0, top(u), holes, depth, tone, earth }; the face looks to the left of a -> b turned a quarter: normal = (dz, -dx)
export function archWall(B, o) {
  const L = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), dx = (o.b[0] - o.a[0]) / L, dz = (o.b[1] - o.a[1]) / L, nx = -dz, nz = dx, st = o.step ?? 0.09, sd = o.seed ?? 3, tone = o.tone ?? 1, y0 = o.y0;
  const at = (u, y, w) => [o.a[0] + dx * u + nx * w, y, o.a[1] + dz * u + nz * w], dent = (u, y) => (B.T.relief((u + sd) / TILE, y / TILE) - 0.45) * 0.07 + (fbm(u * 0.7 + sd, y * 0.7, 2) - 0.5) * 0.09, top = o.top;
  const n = Math.max(3, Math.ceil(L / st)), T = Math.max(...Array.from({ length: n + 1 }, (_, i) => top(L * i / n))), m = Math.ceil((T - y0) / st);
  const inside = (u, y) => o.holes.find((h) => { const w = halfAt(h, y - h.sill); return w > 0 && Math.abs(u - h.x) < w; });
  // each point inside an opening by less than a step is drawn to its edge; the squares wholly inside are left out
  const pt = (i, j) => { let u = L * i / n, y = Math.min(top(u), y0 + (T - y0) * j / m); const h = inside(u, y); let cut = 0; if (h) { const w = halfAt(h, y - h.sill), e = w - Math.abs(u - h.x); const up = h.sill + headAt(h, Math.abs(u - h.x)) - y; if (up < st * 1.05 && up < e) y += up; else if (e < st * 1.05) u = h.x + Math.sign(u - h.x || 1) * w; else if (y - h.sill < st * 1.05) y = h.sill; else cut = 1; } return [u, y, cut]; };
  const Q = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) Q.push(pt(i, j)); const q = (i, j) => Q[j * (n + 1) + i];
  B.sheet(n, m, (i, j) => { const [u, y] = q(i, j), e = Math.max(0, 1 - (y - y0) / 0.4) * 0.4 + (o.earth ?? 0) * Math.max(0, (fbm(u * 0.9 + sd, y, 2) - 0.4) * 2); return [...at(u, y, dent(u, y)), u + sd, y, tone, Math.min(0.8, e)]; }, false, (i, j) => inside((q(i, j)[0] + q(i + 1, j)[0] + q(i, j + 1)[0] + q(i + 1, j + 1)[0]) / 4, (q(i, j)[1] + q(i + 1, j)[1] + q(i, j + 1)[1] + q(i + 1, j + 1)[1]) / 4) || q(i, j)[2] || q(i + 1, j)[2] || q(i, j + 1)[2] || q(i + 1, j + 1)[2] || (q(i, j)[1] >= top(q(i, j)[0]) - 1e-3 && q(i + 1, j)[1] >= top(q(i + 1, j)[0]) - 1e-3));
  // the broken top behind the face
  if (o.lid) B.sheet(n, Math.max(2, Math.round(o.lid / 0.16)), (i, j) => { const u = L * i / n, w = -o.lid * j / Math.max(2, Math.round(o.lid / 0.16)), y = top(u); return [...at(u, y + (j ? (fbm(u * 2 + sd, w * 2.4, 2) - 0.45) * 0.3 : 0), j ? w : dent(u, y)), u + sd, w, 0.95, Math.min(0.75, Math.max(0, (fbm(u + sd, w + 7, 2) - 0.42) * 2.4))]; }, false);
  // where a vault sprang from it, the broken start of that vault (loose stones set on these faces looked as if they hung before them: left out)
  const r = B.rnd;
  if (o.vault) { const Y = o.vault, Rv = 1.35, th = 0.26, end = (u) => 0.12 + 0.62 * Math.max(0, fbm(u * 0.9 + sd * 2, 4, 3) - 0.22) * 1.5 + (fbm(u * 5 + sd, 1, 2) - 0.5) * 0.12, arc = (u, k, R) => { const a = end(u) * k; return [Rv - R * Math.cos(a), Y + R * Math.sin(a)]; };
    B.sheet(n, 5, (i, j) => { const u = L * i / n, [w, y] = arc(u, j / 5, Rv); return [...at(u, y, w + dent(u, y) * 0.5), u + sd, y, tone * 0.85]; }, false); B.sheet(n, 5, (i, j) => { const u = L * i / n, [w, y] = arc(u, j / 5, Rv + th); return [...at(u, y + dent(u, y), w), u + sd, y + 3, 0.95, 0.4]; }, true);
    B.sheet(n, 2, (i, j) => { const u = L * i / n, [w, y] = arc(u, 1, Rv + th * j / 2); return [...at(u, y, w + (j === 1 ? 0.05 * (fbm(u * 6, 2, 2)) : 0)), u + sd, j * 0.13, tone]; }, false); for (let k = Math.round(L * 7); k > 0; k--) { const u = r() * L, [w, y] = arc(u, 1, Rv + th * r()); B.stone(...at(u, y, w), 0.1 + r() * 0.15); } }
  // the insides of the openings: jambs, head and sill, then their back
  for (const h of o.holes) {
    const D = h.depth ?? o.depth, N = 18, R = []; for (let k = 0; k <= 6; k++) R.push([-h.w / 2, h.spring * k / 6]); for (let k = 1; k <= N; k++) { const y = h.spring + h.rise * Math.sin(k / N * Math.PI / 2); R.push([-halfAt(h, Math.min(y, h.spring + h.rise * 0.999)), y]); } const M2 = R.length; for (let k = M2 - 2; k >= 0; k--) R.push([-R[k][0], R[k][1]]);
    for (const q of R) q[1] = Math.min(q[1], top(Math.min(L, Math.max(0, h.x + q[0]))) - h.sill - 0.02);   // (never over the broken top)
    let s = 0; const S = R.map((p, k) => (s += k ? Math.hypot(p[0] - R[k - 1][0], p[1] - R[k - 1][1]) : 0)), nd = Math.max(2, Math.ceil(D / 0.13)), in2 = (k, d) => { const [x, y] = R[k], f = 1 - 0.08 * d / D - 0.07 * (1 - Math.exp(-d / 0.09)); return at(h.x + x * f + (d ? (fbm(d * 2 + sd, y * 2.2, 2) - 0.5) * 0.09 : 0), h.sill + y * (1 - 0.05 * d / D - 0.03 * (1 - Math.exp(-d / 0.09))), d ? -d + dent(x + d, y) * 0.4 : dent(h.x + x, h.sill + y)); };
    B.sheet(R.length - 1, nd, (k, j) => [...in2(k, D * j / nd), D * j / nd + sd, S[k] + h.x, tone * (0.95 - 0.5 * j / nd), 0.12, 0.42], true);
    if (!h.open) { const c = [0, 0]; B.sheet(R.length - 1, 4, (k, j) => { const f = 1 - j / 4, [x, y] = R[k], X = c[0] + (x - c[0]) * f, Y = c[1] + (y - c[1]) * f, g = in2(k, D), a = at(h.x + X * 0.85, h.sill + Y * 0.92, -D + dent(X, Y) * f * 0.5 * (j ? 1 : 0)); return [...(j ? a : g), h.x + X, h.sill + Y, tone * (0.5 + 0.12 * (y < h.spring * 0.5 ? 1 : 0)), 0.12, 1.25]; }, true); }
    B.sheet(4, nd, (i, j) => { const x = (i / 4 - 0.5) * h.w, d = D * j / nd; return [...at(h.x + x * (1 - 0.15 * d / D), h.sill + (j ? dent(x, d) * 0.5 : 0), -d), x + h.x, d, tone * (0.95 - 0.35 * j / nd), 0.45]; }, false);
  }
}
// one niche alone
export function build(ctx = {}) { const B = new Mass(ctx.rng ? ctx.rng(5) : Math.random, () => 0); archWall(B, { a: [-1.4, 0], b: [1.4, 0], y0: 0, top: () => 2.3, holes: [{ x: 1.4, sill: 0.5, w: 1.2, spring: 0.6, rise: 0.8, pointed: true }], depth: 0.8 }); return new Mesh(B.geometry(), rubbleMat()); }
