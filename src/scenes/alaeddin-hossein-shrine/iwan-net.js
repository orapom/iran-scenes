// The vault of each side iwan: a net vault of ribs (karbandi) round a great round flower. Solved on photo hel-52450721102 (28 mm, NOTES.md "The side iwans' vaults"): in plan every rib is a straight line that
// touches one circle; west 20 such lines, 1.49 m from the middle (45 crossings read on the photo fall on it within about half a pixel), east 16, 1.96 m (c2017-4, by the same rule). All crossings of one ring stand at one
// height. Two ribs meet over the back wall's window and over each side wall in a field that comes down to an arch; in the two back corners they frame a niche of muqarnas (iwan-niche.js).
// Local frame of the vault: x across, z back from the flower's middle, y up; the real vault is 4.2 m deep, ours has 3.15 m (the wall of the tomb stands in the way): z is drawn together by that much.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { arch } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-net', name: { fa: 'کاربندی ایوان‌های کناری', en: "The side iwans' net vault" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.82, d: 3.15, h: 5.1 },
  sources: ['reference photos hel-52450721102, hel-52451514619, hel-52451513314, hel-52451512089, c2017-4 (SOURCES.md)', "places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-vaults-pass-29"], budget: { tris: 9000, textures: 3 },
};
export const W = 2.91, BACK = 2.89, FRONT = 1.32, LEDGE = 5.64, SPRING = 7.14, PEAK = 8.49, FACE = 1.75, REAL = 4.21;   // half breadth, middle to back wall, middle to the broad arch; heights over the floor; the broad arch's depth
export const KINDS = { west: { n: 20, d: 1.49, m: 2, first: 2 }, east: { n: 16, d: 1.96, m: 1, first: 1 } };   // n lines at the distance d; m: steps from the middle axis to the ribs that meet over a wall; first: ring of the innermost cells
// the height of a crossing by its distance from the middle, read off the photo
const PROFILE = [[0, 10.72], [0.4, 10.66], [0.8, 10.44], [1.2, 10.08], [1.51, 9.7], [1.71, 9.44], [1.86, 9.25], [2.11, 8.98], [2.56, 8.5], [2.9, 8.02], [3.15, 7.52], [3.27, 7.14], [3.6, 6.4]];
export function high(r) { let i = 1; while (i < PROFILE.length - 1 && r > PROFILE[i][0]) i++; const s = (j) => { const a = PROFILE[Math.max(0, j - 1)], b = PROFILE[Math.min(PROFILE.length - 1, j + 1)]; return j === 0 ? 0 : (b[1] - a[1]) / (b[0] - a[0]); }, [x0, y0] = PROFILE[i - 1], [x1, y1] = PROFILE[i], h = x1 - x0, t = Math.min(1.2, (r - x0) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * s(i - 1) + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * s(i); }
// the way over the vault from its middle: the sheet is this map unrolled, r becoming the way
const WAY = (() => { const L = [0]; for (let i = 1; i <= 400; i++) { const a = (i - 1) / 100, b = i / 100; L.push(L[i - 1] + Math.hypot(0.01, high(b) - high(a))); } return L; })();
export const way = (r) => { const q = Math.min(399.99, r * 100), i = Math.floor(q); return WAY[i] + (WAY[i + 1] - WAY[i]) * (q - i); };
export const flat = ([x, z]) => { const r = Math.hypot(x, z) || 1e-9, s = way(r) / r; return [x * s, z * s]; };   // plan -> sheet, metres
export const SHEET = { x1: 4.3, z0: -1.75, z1: 4.4 };
// crossing of ring j at the step k (k: whole or half steps from the middle axis)
export const node = (K, j, k) => { const a = 2 * Math.PI / K.n * k, r = K.d / Math.cos(Math.PI / K.n * j); return [r * Math.sin(a), r * Math.cos(a)]; };
const LINE = (K, m) => { const a = 2 * Math.PI / K.n * m; return ([x, z]) => x * Math.sin(a) + z * Math.cos(a) - K.d; };
// which field a point of the plan lies in: 'back', 'side' (the fields over the walls), 'niche', or the net itself (null)
export function where(K, p) { const [x, z] = [Math.abs(p[0]), Math.abs(p[1])], up = LINE(K, K.m), un = LINE(K, -K.m), q = [z, x]; if (z > K.d + 1e-6 && x > K.d + 1e-6 && p[1] > 0) return 'niche'; if (up([x, z]) > 1e-6 && un([x, z]) > 1e-6) return 'back'; if (up(q) > 1e-6 && un(q) > 1e-6) return 'side'; return null; }
// the cells between the ribs: [ring, step, its four corners]; `kind` 0 for the innermost
export function cells(K) {
  const L = [], top = K.first === 1 ? (k) => { const a = 2 * Math.PI / K.n * k, r = K.d * 0.86; return [r * Math.sin(a), r * Math.cos(a)]; } : null;
  for (let j = K.first; j <= 7; j++) for (let k = j % 2 === K.first % 2 && K.first === 2 ? 0.5 : j % 2 ? (K.first === 1 ? 0 : 0) : 0.5; k <= K.n / 2; k++) { const c = node(K, j, k), at = where(K, [c[0], c[1]]); if (at || c[1] < -FRONT - 0.5) continue; const b = node(K, j + 1, k); if (Math.abs(b[0]) > W + 0.45 || Math.abs(b[1]) > BACK + 0.45) continue; const P = [j === K.first && top ? top(k) : node(K, j - 1, k), node(K, j, k - 0.5), b, node(K, j, k + 0.5)]; if (P.some((q) => ['niche', 'back', 'side'].includes(where(K, [q[0] * 0.995, q[1] * 0.995])))) continue; L.push({ j, k, kind: j - K.first, P }); }
  return L;
}
// the flower's edge toward the net, one point after the other from the back axis round one side
export function rim(K) { const L = []; for (let k = 0; k <= K.n / 2 + 1e-9; k += 0.5) L.push(K.first === 2 ? node(K, k % 1 ? 1 : 2, k) : k % 1 ? node(K, 1, k) : [0, 1].map((i) => (i ? Math.cos : Math.sin)(2 * Math.PI / K.n * k) * K.d * 0.86)); return L; }
const wallArch = (K) => arch({ x: 0, w: K.d * 2, y0: LEDGE, spring: SPRING, apex: PEAK }, 24).filter((p) => p[1] >= SPRING - 1e-6);
export const wallHigh = (K) => { const A = wallArch(K); return (x) => { x = Math.min(K.d - 1e-6, Math.abs(x)); for (let i = 1; i < A.length; i++) if (x <= -A[i - 1][0] && x >= -A[i][0]) { const t = (-A[i - 1][0] - x) / (A[i][0] - A[i - 1][0] || 1); return A[i - 1][1] + (A[i][1] - A[i - 1][1]) * t; } return SPRING; }; };
// a field that comes down from its two ribs to the arch on a wall: s 0..1 across half of it, t 0 at the rib, 1 at the wall; far: how far the wall stands
function shield(K, x, t, far, arc) { const a = 2 * Math.PI / K.n * K.m, z0 = (K.d - x * Math.sin(a)) / Math.cos(a), h = high(Math.hypot(x, z0)), z = z0 + (far - z0) * t; return [x, z, h + (arc(x) - h) * Math.pow(t, 1.25)]; }

const SZ = (4.9 - FACE) / REAL;
export const place = ([x, z, y]) => [x, y, -FACE - (FRONT + z) * SZ];   // into the iwan's own frame
export function mesh(Q, inward = [0, 7.2, -FACE - FRONT * SZ]) {   // Q: [[p, q, r, s] with p = [x, y, z, u, v]]; every face turned to the room, normals smooth within one patch when they are given
  const P = [], N = [], U = []; for (const q of Q) for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { let T = [q[a], q[b], q[c]]; const u = [0, 1, 2].map((i) => T[1][i] - T[0][i]), v = [0, 1, 2].map((i) => T[2][i] - T[0][i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) continue; n = n.map((k) => k / l); if (n.reduce((s, k, i) => s + k * (inward[i] - T[0][i]), 0) < 0) { n = n.map((k) => -k); T = [T[0], T[2], T[1]]; } for (const p of T) { P.push(p[0], p[1], p[2]); U.push(p[3], p[4]); N.push(...(p[5] || n)); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
const uvOf = ([x, z]) => { const [u, v] = flat([Math.abs(x), z]); return [u / SHEET.x1, (v - SHEET.z0) / (SHEET.z1 - SHEET.z0)]; };
// the vault as one surface; `under(x)`: the broad arch's height, so that no gap stays behind it
export function vault(kind, under) {
  const K = KINDS[kind], Q = [], arc = wallHigh(K), clip = ([x, z, y]) => { z = Math.max(-FRONT, z); const f = Math.max(0, Math.min(1, (z + FRONT) / 0.5)), e = under(x) + 0.012; return [x, z, Math.max(y, e - f * 1.5)]; };
  const net = ([x, z]) => { const c = clip([x, z, high(Math.hypot(x, z))]), [u, v] = uvOf([c[0], c[1]]); return [...place(c), u, v]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], both = (f) => { for (const s of [-1, 1]) Q.push(...f(s)); };
  const patch = (P, n) => both((s) => { const L = [], at = (i, j) => { const a = mix(P[0], P[1], i / n), b = mix(P[3], P[2], i / n), q = mix(a, b, j / n); return net([s * q[0], q[1]]); }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L.push([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); return L; });
  for (const c of cells(K)) patch(c.P, 4);
  const R = rim(K); both((s) => { const L = [], M = 9; for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < M; j++) for (let e = 0; e < 2; e++) { const a = mix(R[i], R[i + 1], e / 2), b = mix(R[i], R[i + 1], (e + 1) / 2), f = (p, t) => net([s * p[0] * t, p[1] * t]); L.push([f(a, j / M), f(b, j / M), f(b, (j + 1) / M), f(a, (j + 1) / M)]); } return L; });
  // the fields over the window and over both side walls (their front part ends at the broad arch)
  const put = (f) => { const n = 12, m = 10; both((s) => { const L = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) L.push([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => f(s, a / n, b / m))); return L; }); };
  put((s, a, t) => { const p = shield(K, a * K.d, t, BACK, arc), [u, v] = uvOf([p[0], p[1]]); return [...place([s * p[0], p[1], p[2]]), u, v]; });
  for (const e of [-1, 1]) put((s, a, t) => { const p = shield(K, a * K.d, t, W, arc), c = clip([p[1], e * p[0], p[2]]), [u, v] = uvOf([c[0], c[1]]); return [...place([s * c[0], c[1], c[2]]), u, v]; });
  return mesh(Q);
}
export function build(ctx) { const o = { x: 0, w: 5.82, y0: 0.02, spring: 7.5, apex: 10.0 }; return new Mesh(vault('west', underOf(o)), shared(ctx).M.iwanNetW); }
export function underOf(o) { const A = arch({ ...o, x: 0 }, 24).filter((p) => p[1] >= o.spring - 1e-6); return (x) => { x = Math.max(-o.w / 2 + 1e-6, Math.min(o.w / 2 - 1e-6, x)); for (let i = 1; i < A.length; i++) if (x <= A[i][0] + 1e-9) { const [p, q] = [A[i - 1], A[i]]; return q[0] - p[0] < 1e-9 ? q[1] : p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); } return o.spring; }; }
