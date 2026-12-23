// A flat-woven striped rug of the house: 7 mm thick, its long edges drawn in and out by the weaver's hand, the bands never quite straight, knotted fringes of the warp at both ends, the ribs of the
// weft to be seen from near. Undyed wool, madder, indigo: no copy of a piece (D).
import { Group } from 'three';
import { shared, matt } from '../context.js';
import { LIT, lit } from './plaster.js';
import { at } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-strip-rug', name: { fa: 'گلیم راه‌راه', en: 'Striped flat-woven rug' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.1, d: 2.5, h: 0.02 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 5000 },
};
export const rugStuff = (S) => (S.kushkRug ||= lit(matt(S, 'kushk-kilim', { ...LIT, grain: 0.14, size: 0.35, lamp: 0, map: `{ vec2 q = vUv2; float f = fwidth(q.x) + fwidth(q.y), near = smoothstep(0.0045, 0.0012, f), mid = smoothstep(0.03, 0.008, f); vec4 n = texture2D(uNoise, q * vec2(1.3, 6.0)), m = texture2D(uNoise, q * vec2(0.6, 23.0) + 0.3);
      float rib = 0.5 + 0.5 * cos(q.x * 1571.0), weft = 0.5 + 0.5 * cos(q.y * 2094.0 + 3.1416 * step(0.5, fract(q.x * 125.0))); diffuseColor.rgb *= 1.0 + near * (0.34 * (rib * weft - 0.4)); diffuseColor.rgb *= 1.0 + mid * 0.30 * (m.r - 0.5) + 0.22 * (n.g - 0.5);   // ribs of 4 mm, throws of weft, dye that took unevenly
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.245, 0.175), 0.09 * smoothstep(0.45, 0.75, texture2D(uNoise, q * 0.7 + 0.5).r)); }` }), true));
// cols: [[share of the width, colour], ...]; s, d the middle, rot its turn; seed another hand
export function stripRug(F, s, d, w, l, rot, y, cols, light, seed = 1) {
  const c = Math.cos(rot), k = Math.sin(rot), P = (a, b, h) => at(s + a * c - b * k, y + h, d + a * k + b * c), H = 0.007, J = 44, sum = cols.reduce((m, q) => m + q[0], 0), E = cols.reduce((L, q) => [...L, L[L.length - 1] + q[0] / sum], [0]);
  const side = (t, v) => { const e = 0.010 * Math.sin(v * 3.1 + seed * 2 + t * 4) + 0.006 * Math.sin(v * 8.3 + seed * 5 + t * 9), in1 = 1 - 0.018 * Math.cos(v / l * 6.283); return (t - 0.5) * w * in1 + e; }, end = (a) => 0.010 * Math.sin(a * 5 + seed * 3) + 0.005 * Math.sin(a * 17 + seed);
  const wave = (a, v) => 0.0022 * Math.sin(a * 9 + v * 4 + seed) + 0.0016 * Math.sin(v * 11 + a * 3), lift = (a, v) => 0.012 * Math.exp(-((v - l * 0.44) ** 2 + (a - w * 0.42) ** 2) / 0.012);   // one corner stands up a little
  cols.forEach(([, col], i) => { const n = Math.max(1, Math.round((E[i + 1] - E[i]) * w / 0.09)), G = Array.from({ length: n + 1 }, (_, q) => Array.from({ length: J + 1 }, (_, j) => { const t = E[i] + (E[i + 1] - E[i]) * q / n, v0 = (j / J - 0.5) * l, a = side(t, v0), v = v0 + (2 * j / J - 1) * end(a); return { p: P(a, v, H + 0.002 + wave(a, v) + lift(a, v)), u: [a, v], c: col }; })); F.grid(G, () => true, light); });
  const skirt = (L) => F.grid(L.map(([a, v, col]) => [{ p: P(a, v, 0), u: [a, v], c: col.map((q) => q * 0.5) }, { p: P(a, v, H + 0.002 + wave(a, v) + lift(a, v)), u: [a, v], c: col.map((q) => q * 0.85) }]), () => true, light); const first = cols[0][1], last = cols[cols.length - 1][1];
  const V = (j) => (j / J - 0.5) * l; skirt(Array.from({ length: J + 1 }, (_, j) => { const v = V(j), a = side(0, v); return [a, v + (2 * j / J - 1) * end(a), first]; })); skirt(Array.from({ length: J + 1 }, (_, j) => { const v = V(J - j), a = side(1, v); return [a, v + (1 - 2 * j / J) * end(a), last]; }));
  // the fringe: warps knotted in bunches, 6 to 9 cm long, lying as they fell
  const N = Math.round(w / 0.024); for (const e of [-1, 1]) for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, a = side(t, e * l / 2), v = e * (l / 2 + end(a) - 0.004), h = Math.sin(i * 12.9 + seed * 7 + e) * 43758.5, r = h - Math.floor(h), L = 0.06 + 0.035 * r, x = (r - 0.5) * 0.035, z = 0.0042, W = [[0, 0.0065], [0.2, 0.0035], [0.28, 0.006], [0.6, 0.0075], [1, 0.0035]], col = [0.40, 0.345, 0.255].map((q) => q * (0.8 + 0.35 * r));
    const strip = W.map(([q, b]) => { const m = a + x * q * q, o = v + e * L * q; return [{ p: P(m - b, o, 0.002), u: [m - b, o], c: col }, { p: P(m, o, z + (q === 0.28 ? 0.003 : 0)), u: [m, o], c: col }, { p: P(m + b, o, 0.002), u: [m + b, o], c: col }]; }); F.grid(e > 0 ? strip.map((q) => [...q].reverse()) : strip, () => true, light); }
}
export function build(ctx) { const S = shared(ctx), F = new Sheet(), R = [0.155, 0.045, 0.032], W = [0.35, 0.295, 0.225], B = [0.042, 0.054, 0.085]; stripRug(F, 0, 0, 1.1, 2.4, 0, 0, [[1, R], [0.4, W], [0.8, B], [3, W], [0.8, B], [0.4, W], [1, R]], () => [0.7, 0.2]); const g = new Group(); g.add(F.mesh(rugStuff(S))); return g; }
