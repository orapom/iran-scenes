// A great broken block of the site's hard limestone (cm-09, cm-21): some faces still dressed flat, the others split along planes that
// meet in sharp edges, their surface stepped and pitted, one or two with the flutes or mouldings they once carried. A solid cut out
// of a box by planes; each face meshed fine and pushed a little by one field in space, so neighbouring faces share their edge.
// About 2 x 2 x 2 (half size 1), its y the height; vertex attribute aK: 0 on a dressed or long weathered face, up to 1 on a fresh break.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { rnd } from './apadana-plan.js';

export function brokenStone(seed) {
  const r = rnd(seed * 7.13 + 2.7), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const wob = (v, k) => unit(v.map((c) => c + (r() - 0.5) * k)), planes = [];
  // the block's own six faces, the lower ones true, the others leaning; then what split off its corners and ends
  for (const [n, k, d] of [[[0, -1, 0], 0, 0.95], [[0, 1, 0], 0.22, 0.78], [[1, 0, 0], 0.4, 0.95], [[-1, 0, 0], 0.4, 0.95], [[0, 0, 1], 0.25, 0.85], [[0, 0, -1], 0.35, 0.85]]) planes.push({ n: wob(n, k), d: d * (0.88 + r() * 0.16), k: r() < 0.5 ? 0 : 0.25 + r() * 0.3 });
  const cuts = 5 + Math.floor(r() * 4);
  for (let i = 0; i < cuts; i++) { const a = r() * Math.PI * 2, y = -0.25 + r() * 1.1, n = unit([Math.cos(a), y, Math.sin(a)]); planes.push({ n, d: 0.9 + r() * 0.28, k: 0.2 + r() * 0.65 }); }
  if (r() < 0.55) planes[2 + Math.floor(r() * 4)].flute = 0.17 + r() * 0.05;
  // one field in space: stepped splinters and dents
  const P = Array.from({ length: 5 }, () => [r() * 9, r() * 9, r() * 9]), tri = (t) => Math.abs(((t % 2) + 2) % 2 - 1);
  const field = (p, k) => { const [x, y, z] = p; let v = 0, f = 1.6, a = 0.055; for (const [i, j, l] of P) { v += a * (tri(x * f + i + tri(z * f * 0.7 + l)) - 0.5) * (tri(y * f * 1.3 + j + 0.6 * tri(x * f + i)) + tri(z * f + l + 0.5 * tri(y * f))); f *= 1.9; a *= 0.52; } return v * (0.3 + 0.8 * k); };
  const pos = [], aK = [], nor = [];
  planes.forEach((Q, qi) => {
    const u = unit(cross(Math.abs(Q.n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], Q.n)), v = cross(Q.n, u), o = Q.n.map((c) => c * Q.d);
    let poly = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([a, b]) => o.map((c, i) => c + u[i] * a + v[i] * b));
    planes.forEach((R, ri) => { if (ri === qi || !poly.length) return; const out = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], da = dot(a, R.n) - R.d, db = dot(b, R.n) - R.d; if (da <= 0) out.push(a); if (da * db < 0) out.push(a.map((c, j) => c + (b[j] - c) * da / (da - db))); }); poly = out; });
    if (poly.length < 3) return;
    const c = [0, 1, 2].map((i) => poly.reduce((s, p) => s + p[i], 0) / poly.length);
    const push = (p) => { const f = field(p, Q.k); let e = f; if (Q.flute) { const s = dot(p, u) / Q.flute, q = s - Math.floor(s) - 0.5; e = f * 0.4 - 0.05 * Math.sqrt(Math.max(0, 1 - q * q * 4)); let m = 9; planes.forEach((R, ri) => { if (ri !== qi) m = Math.min(m, R.d - dot(p, R.n)); }); if (m < 0.04) e = f; } const l = Math.hypot(...p) || 1; return p.map((x, i) => x + (Q.flute && e !== f ? Q.n[i] * e : x / l * f)); };
    const S = Q.flute ? 0.05 : 0.16;
    const split = (a, b, d) => {
      const L = [[a, b], [b, d], [d, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])), m = Math.max(...L);
      if (m > S * 1.6 && m > 0.06) { const i = L.indexOf(m), [p, q, t] = i === 0 ? [a, b, d] : i === 1 ? [b, d, a] : [d, a, b], h = p.map((x, j) => (x + q[j]) / 2); split(p, h, t); split(h, q, t); return; }
      const A = push(a), B = push(b), D = push(d), n = unit(cross(B.map((x, i) => x - A[i]), D.map((x, i) => x - A[i]))), nn = unit(n.map((x, i) => x * 0.42 + Q.n[i] * 0.58)), k = Q.k * 0.55;
      pos.push(...A, ...B, ...D); for (let i = 0; i < 3; i++) { nor.push(...nn); aK.push(k); }
    };
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], w = dot(cross(p.map((x, j) => x - c[j]), q.map((x, j) => x - c[j])), Q.n); if (w > 0) split(c, p, q); else split(c, q, p); });
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('aK', new Float32BufferAttribute(aK, 1));
  return g;
}
export const meta = {
  id: 'persepolis-site/broken-stone', name: { fa: 'تکه‌سنگ‌های شکسته', en: 'Broken blocks of limestone' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 2, d: 2, h: 1.8 }, sources: ['places/persepolis-site/NOTES.md#reliefs'], budget: { tris: 2500 },
};
export async function build() { const [{ Mesh }, { apaMaterial }] = await Promise.all([import('three'), import('./apadana-stone.js')]); const m = new Mesh(brokenStone(1.1), apaMaterial('carved', { footY: -9 })); m.position.y = 1; return m; }
