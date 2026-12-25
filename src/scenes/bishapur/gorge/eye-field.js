// Rock measured in photos round a relief, kept as one picture: how far it lies from an eye before the panel along each line of sight (../reliefs/measured/rock.py, rock3.py). Undercuts and side
// walls come out whole, as a visitor sees them, which a height over the wall could not give. Returned: (a, b) -> [u, v, d], a and b 0..1 across and up the picture, metres on the panel.
import { mix } from './plan.js';

export const meta = {
  id: 'bishapur/eye-field', name: { fa: 'صخرهٔ اندازه‌گیری‌شده از چشم بیننده', en: 'Rock measured from a visitor’s eye' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 18, d: 6, h: 14 }, sources: ['places/bishapur/NOTES.md#relief-iii'], budget: { tris: 0 },
};
const GOT = {};
export const eyeField = (id, get) => (GOT[id] ??= get().then((D) => {
  const [w, h] = D.size, s = atob(D.depth), T = new Float32Array(w * h), [lo, hi] = D.range; for (let i = 0; i < T.length; i++) T[i] = lo + (hi - lo) * (s.charCodeAt(i * 2) + 256 * s.charCodeAt(i * 2 + 1)) / 65535;
  const [x0, x1, y0, y1] = D.view, E = D.eye, K = D.scale;
  return (a, b) => { const x = Math.min(w - 1.001, a * (w - 1)), y = Math.min(h - 1.001, (1 - b) * (h - 1)), i = x | 0, j = y | 0, p = x - i, q = y - j, o = j * w + i, t = (T[o] * (1 - p) + T[o + 1] * p) * (1 - q) + (T[o + w] * (1 - p) + T[o + w + 1] * p) * q; return [(E[0] + mix(x0, x1, a) * t) * K, (E[1] + mix(y0, y1, b) * t) * K, (E[2] - t) * K]; };
}));
// the same, but for a relief laid on it (relief-3-rock.js): (a, b, d) -> [u, v, d'], d metres out towards the eye; smooth between the points of the picture, so that no facets show in the light
const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
// join: { cliff: geometry of the cliff round it, inv(x, y, z) -> [u, v, d] }: where the photos end (D.own, 1 inside, 0 outside) it runs into the cliff as that stands there, and at last just behind it
const RAW = {}, raw = (id, get) => (RAW[id] ??= get().then((D) => { const [w, h] = D.size, s = atob(D.depth), T = new Float32Array(w * h), [lo, hi] = D.range; for (let i = 0; i < T.length; i++) T[i] = lo + (hi - lo) * (s.charCodeAt(i * 2) + 256 * s.charCodeAt(i * 2 + 1)) / 65535; const o = D.own ? Uint8Array.from(atob(D.own), (c) => c.charCodeAt(0)) : null; return { D, T, own: o }; }));
// how far the cliff lies along the same lines of sight, on a grid of q points of the picture; where it is open, spread in from its rim
function behind({ D }, { cliff, inv }, q = 3) {
  const [w0, h0] = D.size, w = Math.ceil(w0 / q), h = Math.ceil(h0 / q), [x0, x1, y0, y1] = D.view, E = D.eye, P = cliff.attributes.position, I = cliff.index, n = P.count, S = new Float32Array(n * 3), Z = new Float32Array(w * h);
  for (let i = 0; i < n; i++) { const p = inv(P.getX(i), P.getY(i), P.getZ(i)), t = E[2] - p[2]; if (t < 1 || Math.abs(p[0]) > 40) { S[i * 3 + 2] = -1; continue; } S[i * 3] = ((p[0] - E[0]) / t - x0) / (x1 - x0) * w - 0.5; S[i * 3 + 1] = (1 - ((p[1] - E[1]) / t - y0) / (y1 - y0)) * h - 0.5; S[i * 3 + 2] = 1 / t; }
  for (let k = 0; k < I.count; k += 3) {
    const a = I.getX(k) * 3, b = I.getX(k + 1) * 3, c = I.getX(k + 2) * 3; if (S[a + 2] <= 0 || S[b + 2] <= 0 || S[c + 2] <= 0) continue;
    const ax = S[a], ay = S[a + 1], bx = S[b], by = S[b + 1], cx = S[c], cy = S[c + 1], X0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), X1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx))), Y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), Y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy))), A = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!A) continue;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const f = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / A, g = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / A; if (f < -1e-4 || g < -1e-4 || f + g > 1.0002) continue; const z = S[a + 2] * (1 - f - g) + S[b + 2] * f + S[c + 2] * g; if (z > Z[y * w + x]) Z[y * w + x] = z; }
  }
  const T = Z.map((z) => (z ? 1 / z : 0)); let left = true;
  for (let r = 0; r < 400 && left; r++) { left = false; const B = T.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (B[y * w + x]) continue; let s = 0, m = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = B[Y * w + X]; if (v) { s += v; m++; } } if (m) T[y * w + x] = s / m; else left = true; } }
  for (let r = 0; r < 3; r++) { const B = T.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; T[o] = B[o] * 0.4 + (B[o - 1] + B[o + 1] + B[o - w] + B[o + w]) * 0.15; } }
  return (i, j) => { const x = Math.min(w - 1.001, Math.max(0, (i + 0.5) / q - 0.5)), y = Math.min(h - 1.001, Math.max(0, (j + 0.5) / q - 0.5)), a = x | 0, b = y | 0, p = x - a, r = y - b, o = b * w + a; return (T[o] * (1 - p) + T[o + 1] * p) * (1 - r) + (T[o + w] * (1 - p) + T[o + w + 1] * p) * r; };
}
const joined = (R, join) => { const [w, h] = R.D.size, T = R.T.slice(), c = behind(R, join); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = R.own[j * w + i] / 255; if (k < 1) { const o = j * w + i, s = Math.min(1, k / 0.12); T[o] = T[o] * k + (c(i, j) - 0.10 - 0.25 * (1 - k) * s + 0.75 * (1 - s) * (1 - s)) * (1 - k); } } return T; };
export const eyeSheet = (id, get, join = null) => raw(id, get).then((R) => {
  const D = R.D, [w, h] = D.size, T = join && R.own ? joined(R, join) : R.T;
  const [x0, x1, y0, y1] = D.view, E = D.eye, X = (i) => Math.max(0, Math.min(w - 1, i)), Y = (j) => Math.max(0, Math.min(h - 1, j)) * w;
  const depth = (a, b) => { const x = Math.max(0, Math.min(w - 1.001, a * w - 0.5)), y = Math.max(0, Math.min(h - 1.001, (1 - b) * h - 0.5)), i = x | 0, j = y | 0, p = x - i, q = y - j, R = (k) => { const o = Y(k); return cub(T[o + X(i - 1)], T[o + i], T[o + X(i + 1)], T[o + X(i + 2)], p); }; return cub(R(j - 1), R(j), R(j + 1), R(j + 2), q); };
  return (a, b, d = 0, back = 0) => { const t = (depth(a, b) + back) * (1 - d / D.reach); return [E[0] + mix(x0, x1, a) * t, E[1] + mix(y0, y1, b) * t, E[2] - t]; };
});
export async function build() { return (await import('./relief-3-rock.js')).build(); }   // (by itself nothing to see: the rock it carries)
