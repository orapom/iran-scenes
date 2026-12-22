// What the Green Palace's parts share: the wall frames of its fronts, flat-arched openings, walls cut by many-cusped arches, small carved pieces.
import { Shape, Path, ShapeGeometry } from 'three';
import { Soup, wallAt } from '../white-palace/geo.js';
import { HX, HL, ZE, ZB, ZG, ZGB } from './plan.js';

// at(u, v, d): u to the right seen from outside, v up, d outward
export const FACE = { wing: wallAt([0, ZE], [0, 1]), bay: wallAt([0, ZB], [0, 1]), garden: wallAt([0, ZG], [0, -1]), gbay: wallAt([0, ZGB], [0, -1]), sideR: wallAt([HX, 0], [1, 0]), sideL: wallAt([-HX, 0], [-1, 0]), logR: wallAt([HL, 0], [1, 0]), logL: wallAt([-HL, 0], [-1, 0]) };
export const shift = (at, c, d0 = 0) => (u, v, d) => at(c + u, v, d + d0);
export const soups = () => new Proxy({ all: {} }, { get: (t, k) => (k === 'all' ? t.all : t.all[k] ||= new Soup()) });
export const meshes = (B, M, name) => Object.entries(B.all).filter(([, s]) => s.p.length).map(([k, s]) => { const m = s.mesh(M[k], `${name}-${k}`); m.castShadow = !['bars', 'glass'].includes(k); return m; });
export function* meshSteps(B, M, name) { const out = []; for (const [k, s] of Object.entries(B.all)) if (s.p.length) { yield; const mat = M[k]; yield; const m = s.mesh(mat, `${name}-${k}`); m.castShadow = !['bars', 'glass'].includes(k); out.push(m); } return out; }   // the same, a mesh at a time (slices.js)
export const arc = (w, edge, top) => (u) => top - (top - edge) * (2 * u / w) ** 2;       // the flat arch's line over an opening w wide
export function flatHead(S, at, w, edge, top, deep, n = 10) { const f = arc(w, edge, top); for (let i = 0; i < n; i++) { const a = -w / 2 + (w * i) / n, b = a + w / n, A = f(a), Bb = f(b); S.quad(at(a, A, 0), at(b, Bb, 0), at(b, top, 0), at(a, top, 0), [[a, A], [b, Bb], [b, top], [a, top]]); const o = S.ao; S.ao = o * 0.65; S.quad(at(a, A, -deep), at(b, Bb, -deep), at(b, Bb, 0), at(a, A, 0)); S.ao = o; } }
// a band following a line of points, w wide and proud by d1 (its two long edges closed)
export function band(S, at, P, w, d0, d1) { const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }); let run = 0;
  for (let i = 0; i < P.length - 1; i++) { const [p, q, m, n] = [P[i], P[i + 1], N[i], N[i + 1]], h = w / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]), e = (c, k, s, d) => at(c[0] + k[0] * h * s, c[1] + k[1] * h * s, d), uv = [[run, 0], [run + L, 0], [run + L, w], [run, w]]; run += L;
    S.quad(e(p, m, -1, d1), e(q, n, -1, d1), e(q, n, 1, d1), e(p, m, 1, d1), uv); if (d1 - d0 > 0.012) { const o = S.ao; S.ao = o * 0.8; S.quad(e(p, m, -1, d0), e(q, n, -1, d0), e(q, n, -1, d1), e(p, m, -1, d1)); S.quad(e(p, m, 1, d1), e(q, n, 1, d1), e(q, n, 1, d0), e(p, m, 1, d0)); S.ao = o; } } return S; }
export const spiral = (u, v, r, a0, turns, dir = 1, n = 14, r1 = 0.18) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + dir * turns * 6.2832 * t, k = r * (1 - (1 - r1) * t); return [u + Math.cos(a) * k, v + Math.sin(a) * k]; });
export const ball = (S, at, u, v, d, r, n = 14) => { const P = (i, j) => { const t = (i / n) * 6.2832, f = -1.5708 + (j / 8) * 3.1416; return [Math.cos(t) * Math.cos(f), Math.sin(f), Math.sin(t) * Math.cos(f)]; }; const g = (q) => at(u + q[0] * r, v + q[1] * r, d + q[2] * r), o = at(0, 0, 0), dir = (q) => { const p = at(q[0], q[1], q[2]); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; }; for (let j = 0; j < 8; j++) for (let i = 0; i < n; i++) { const q = [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)]; S.quad(...q.map(g), undefined, q.map(dir)); } };
// the many-cusped arch of portal and loggias: `n` lobes bulging outward along a raised half ellipse, a small point at the crown
export function cusped(w, y0, crown, n = 7, k = 0.13, m = 8) { const out = [], a = w / 2, h = crown - y0; for (let i = 0; i <= n * m; i++) { const t = Math.PI * (1 - i / (n * m)), lobe = Math.abs(Math.sin((n * t) / 2)) ** 0.75, r = 1 - k * (1 - lobe), tip = 0.12 * Math.exp(-(((t - 1.5708) / 0.09) ** 2)); out.push([Math.cos(t) * a * (0.94 + 0.06 * Math.abs(Math.cos(t))) * r / 1.0, y0 + Math.sin(t) ** 0.86 * h * r + tip * h - (i === 0 || i === n * m ? 0 : 0)]); } out[0] = [-a, y0]; out[n * m] = [a, y0]; return out; }
// a flat wall u0..u1, v0..v1 with openings cut out of its lower edge (each a line of points from left to right), the soffits `deep`, the back face too
export function arched(S, at, u0, u1, v0, v1, lines, deep, { back = true, trim = null } = {}) {
  const sh = new Shape(); sh.moveTo(u0, v0); for (const L of [...lines].sort((p, q) => p[0][0] - q[0][0])) for (const p of L) sh.lineTo(p[0], p[1]); sh.lineTo(u1, v0); sh.lineTo(u1, v1); sh.lineTo(u0, v1); sh.closePath();
  const g = new ShapeGeometry(sh), P = g.attributes.position, I = g.index.array, uv = (i) => [P.getX(i), P.getY(i)]; for (let i = 0; i < I.length; i += 3) { const q = [I[i], I[i + 1], I[i + 2]], V = (d) => q.map((j) => at(P.getX(j), P.getY(j), d)), t = q.map(uv), a = V(0); S.tri(...a, ...t); if (back) { const b = V(-deep), o = S.ao; S.ao = o * 0.6; S.tri(b[0], b[2], b[1], t[0], t[2], t[1]); S.ao = o; } }
  const T = trim || S, o = T.ao; for (const L of lines) for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; T.ao = o * 0.72; T.quad(at(a[0], a[1], -deep), at(b[0], b[1], -deep), at(b[0], b[1], 0), at(a[0], a[1], 0), [[a[0], 0], [b[0], 0], [b[0], deep], [a[0], deep]]); } T.ao = o; return S;
}
export { Soup, Path };
