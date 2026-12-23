// The dressed blocks set out along the paths (f278, f249, b087) and the slots of their iron clamps (f027): squared by the chisel, their edges
// chipped and worn, a few holding two or three straight slots in the upper face.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { fbm } from '../site.js';
import { mulberry } from '../palace/plan.js';
import { LAID, CLAMPED, landY, cl } from './plan.js';

export const meta = {
  id: 'bishapur/laid-blocks', name: { fa: 'بلوک‌های تراشیدهٔ چیده بر زمین', en: 'Dressed blocks laid out by the paths' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 1.3, d: 0.6, h: 0.6 },
  sources: ['f278', 'f249', 'b087', 'f027', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 60000 },
};
// one block into the buffers: l long along the bearing b, w deep, h high, its foot at y
export function block(P, C, [x, z, l, w, h, b, tilt, seed], y, slots = 0) {
  const r = mulberry(seed * 91 + 7), lines = (L, at = []) => { const n = Math.max(3, Math.round(L / 0.13)), o = [0, 0.03, L - 0.03, L]; for (let i = 1; i < n; i++) o.push(L * i / n); for (const a of at) o.push(a); return [...new Set(o.map((v) => +v.toFixed(3)))].sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 0.012 || at.includes(v)); };
  const S = Array.from({ length: slots }, (_, i) => { const c = l * (i + 0.5) / slots + (r() - 0.5) * 0.06; return [c - 0.028, c + 0.028, w / 2 - 0.12, w / 2 + 0.12]; }).map((s) => s.map((v) => +v.toFixed(3)));
  const X = lines(l, S.flatMap((s) => [s[0], s[1]])), Y = lines(h), Z = lines(w, S.length ? [S[0][2], S[0][3]] : []), wear = 0.35 + r() * 0.65, tone = 0.84 + r() * 0.24, tint = [1, 0.95 - r() * 0.05, 0.8 + r() * 0.1], c = Math.sin(b), s = -Math.cos(b), lean = (r() - 0.5) * (Math.abs(tilt) > 0.02 ? 0.3 : 0.09);
  const pt = (px, py, pz, inner = 0) => {
    const e = [Math.min(px, l - px), Math.min(py, h - py), Math.min(pz, w - pz)], m = [px - l / 2, py - h / 2, pz - w / 2], [a, d] = [...e].sort((p, q) => p - q).slice(0, 2).concat(0), edge = cl(1 - (a + d) / 0.11), n = fbm(px * 3.1 + seed, pz * 3.1 + py * 4.3, 3), cut = edge * (0.014 + 0.15 * wear * Math.max(0, n - 0.38) * 2.4), bump = (fbm(px * 6 + seed * 2, pz * 6 + py * 7, 2) - 0.5) * 0.045;
    const q = m.map((v, i) => { const L = [l, h, w][i] / 2; return inner ? v : v - Math.sign(v) * (Math.abs(Math.abs(v) - L) < 0.031 ? cut - bump : 0); }), t = q[1] + h / 2 + q[0] * tilt + q[2] * lean;
    return [x + c * q[0] - s * q[2], y + t, z + s * q[0] + c * q[2]];
  };
  const put = (a, b2, c2, d, sh) => { for (const p of [a, b2, c2, a, c2, d]) { P.push(...p); const f = tone * sh * (0.62 + fbm(p[0] * 2.7, p[2] * 2.7 + p[1] * 3, 3) * 0.72) * (0.74 + 0.26 * cl((p[1] - y) / 0.25)); C.push(f * tint[0], f * tint[1], f * tint[2]); } };
  const each = (A, B, f) => { for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j + 1 < B.length; j++) f(A[i], A[i + 1], B[j], B[j + 1]); };
  each(X, Z, (a, b2, p, q) => { const k = S.find((v) => a >= v[0] - 1e-4 && b2 <= v[1] + 1e-4 && p >= v[2] - 1e-4 && q <= v[3] + 1e-4); if (k) { const d = h - 0.055; put(pt(a, d, p, 1), pt(a, d, q, 1), pt(b2, d, q, 1), pt(b2, d, p, 1), 0.3); for (const [u0, v0, u1, v1, on] of [[a, p, b2, p, p <= k[2] + 1e-4], [b2, q, a, q, q >= k[3] - 1e-4], [a, q, a, p, true], [b2, p, b2, q, true]]) if (on) put(pt(u0, h, v0), pt(u0, d, v0, 1), pt(u1, d, v1, 1), pt(u1, h, v1), 0.42); } else put(pt(a, h, p), pt(a, h, q), pt(b2, h, q), pt(b2, h, p), 1.04); });
  each(X, Y, (a, b2, p, q) => { put(pt(a, p, w), pt(b2, p, w), pt(b2, q, w), pt(a, q, w), 0.95); put(pt(b2, p, 0), pt(a, p, 0), pt(a, q, 0), pt(b2, q, 0), 0.95); });
  each(Z, Y, (a, b2, p, q) => { put(pt(0, p, a), pt(0, p, b2), pt(0, q, b2), pt(0, q, a), 0.95); put(pt(l, p, b2), pt(l, p, a), pt(l, q, a), pt(l, q, b2), 0.95); });
}
export function laidBlocks(mat, list = LAID, ground = landY) {
  const P = [], C = []; for (const s of list) block(P, C, s, Math.min(...[[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([p, q]) => { const a = Math.sin(s[5]), c = -Math.cos(s[5]), l = s[2] * 0.45 * p, w = s[3] * 0.45 * q; return ground(s[0] + a * l - c * w, s[1] + c * l + a * w) - s[6] * l; })) - 0.1, CLAMPED[s[7]] || 0);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.name = 'laid-blocks'; m.castShadow = m.receiveShadow = true; return m;
}
export function build(ctx = {}) { return laidBlocks(ctx.mat, [[0, 0, 1.3, 0.6, 0.6, 1.2, 0, 48], [1.6, 0.2, 0.8, 0.75, 0.7, 1.4, 0.03, 49]], () => 0); }
