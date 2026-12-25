// The hollow of relief III as measured (../reliefs/measured/build3.py): the calm curve across it, how it hangs back, and its broad unevenness; everything carved stands on it. at(u, v, d): u metres along the
// hollow from its left edge, v over its foot, d out of the stone -> [metres to the right along the chord, v, metres out of the chord's plane].
import { curve, x0, x1, lean, mid, rough, size, u0, u1, v0, v1 } from '../reliefs/measured/relief-3-form.js';

export const meta = {
  id: 'bishapur/relief-3-hollow', name: { fa: 'گودی نقش‌برجستهٔ سوم', en: 'The hollow of relief III' }, kind: 'building-part', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/build3.py', size: { w: 9.2, d: 2.2, h: 7.05 }, sources: ['places/bishapur/NOTES.md#relief-iii'], budget: { tris: 0 },
};
const N = 1200, dx = (x1 - x0) / N, zAt = (x) => { const n = curve.length - 1, q = Math.min(n - 1e-6, Math.max(0, (x - x0) / (x1 - x0) * n)), i = q | 0, t = q - i, C = (k) => curve[Math.min(n, Math.max(0, k))], a = C(i - 1), b = C(i), c = C(i + 1), d = C(i + 2); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
const S = new Float32Array(N + 1); for (let i = 1; i <= N; i++) S[i] = S[i - 1] + Math.hypot(dx, zAt(x0 + i * dx) - zAt(x0 + (i - 1) * dx));
const S0 = (() => { const q = -x0 / dx, i = q | 0; return S[i] + (S[i + 1] - S[i]) * (q - i); })();   // u = 0 where the chord begins
export const across = (u) => { const s = u + S0; let lo = 0, hi = N; if (s <= 0) return { x: x0 + s, z: curve[0], t: [1, 0] }; if (s >= S[N]) return { x: x1 + (s - S[N]) * 0.8, z: zAt(x1) + (s - S[N]) * 0.6, t: [0.8, 0.6] }; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; } const x = x0 + (lo + (s - S[lo]) / (S[hi] - S[lo])) * dx, e = 0.05, z = zAt(x), p = zAt(x + e) - zAt(x - e), l = Math.hypot(2 * e, p); return { x, z, t: [2 * e / l, p / l] }; };
const uneven = (u, v) => { const [w, h] = size, x = Math.min(w - 1.001, Math.max(0, (u - u0) / (u1 - u0) * (w - 1))), y = Math.min(h - 1.001, Math.max(0, (v - v0) / (v1 - v0) * (h - 1))), i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * w + i; return ((rough[o] * (1 - a) + rough[o + 1] * a) * (1 - b) + (rough[o + w] * (1 - a) + rough[o + w + 1] * a) * b) / 1000; };
const memo = new Map(), way = (u) => { let c = memo.get(u); if (!c) { if (memo.size > 9000) memo.clear(); memo.set(u, c = across(u)); } return c; };
export const at = (u, v, d, own = 1) => { const c = way(u), h = d + own * uneven(u, v); return [c.x - c.t[1] * h, v, c.z + lean * (v - mid) + c.t[0] * h]; };
export const extent = { u0, u1, v0, v1 };
export async function build() {   // the bare hollow, for the part viewer
  const { PlaneGeometry, Mesh, MeshStandardMaterial } = await import('three'), g = new PlaneGeometry(1, 1, 120, 80), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(u0 + (p.getX(i) + 0.5) * (u1 - u0), (p.getY(i) + 0.5) * 7.05, 0).map((x, k) => (k ? x : x - 4.6))); g.computeVertexNormals(); return new Mesh(g, new MeshStandardMaterial({ color: 0xb8ab95, roughness: 1 }));
}
