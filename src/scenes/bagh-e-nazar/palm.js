// The date palms: one stands behind the painted wall today (shapur-1, -3); before the mansion in 1891 a grove of them, 12-15 m, their
// trunks ringed with the stubs of old fronds (kitlv-81838).
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/palm', name: { fa: 'نخل خرما', en: 'Date palm' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 7, h: 13 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 45000 },
};
// the trunk (kitlv-81838, enlarged): broad stubs of cut fronds in rows that climb round it, each tilted, no two alike: they stand out by 3 to 11 cm to a pale cut
// lip, some worn away or broken short, under each lies the dark hollow of the next
function trunk(W, at, h, R, sides, rows, seed) {
  const r = rng(seed + 5), pitch = 0.125, N = Math.round(h / pitch), b = W.p.length / 3, one = Array.from({ length: (N + 3) * 9 }, () => r()), two = Array.from({ length: (N + 3) * 9 }, () => r()), V = []; const prof = rows > 2 ? [[0, 0.1, 0.42], [0.45, 0.55, 0.8], [0.8, 1, 1.05], [0.93, 0.8, 0.62]] : [[0, 0.15, 0.55], [0.8, 0.95, 1]];
  for (let j = 0; j < N; j++) for (const [f, out, tone] of prof) V.push([j, f, out, tone]); V.push([N, 0, 0.1, 0.5]);
  for (const [j, f, out, tone] of V) for (let i = 0; i <= sides; i++) {
    const a = i / sides * 6.5 + j / 2, q = Math.floor(a) + j * 6, g = a - Math.floor(a), climb = i / sides * pitch, wide = Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, g))), 0.3), m = one[q % one.length], v = two[q % two.length], broken = v > 0.88 ? 0.35 : 1, y = (j + f * (0.75 + 0.5 * v) + (j ? (g - 0.5) * (0.42 + 0.5 * (v - 0.5)) + 0.6 * (m - 0.5) * f : 0)) * pitch + (j ? climb : 0), t = Math.min(1, Math.max(0, y / h)), [x, , z] = at(t), foot = 1 + 0.35 * Math.exp(-y / 0.25), rr = R(t) * foot + out * wide * (0.034 + 0.075 * m) * broken - 0.012, e = i / sides * 6.28319, c = Math.cos(e), s = Math.sin(e), l = tone * (0.45 + 0.55 * wide) * (0.85 + 0.3 * m), up = f > 0.85 ? 0.8 : f > 0.1 ? -0.35 : 0, n = Math.hypot(1, up);
    W.vert([x + c * rr, y - 0.15, z + s * rr], [c / n, up / n, s / n], [a, y], [l, l * 0.985, l * 0.95]);
  }
  for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < sides; i++) { const q = b + j * (sides + 1) + i; W.i.push(q, q + sides + 1, q + sides + 2, q, q + sides + 2, q + 1); }
}
function tree(seed, h, old = false) {
  const r = rng(seed), bow = [(r() - 0.5) * 0.9, (r() - 0.5) * 0.9], at = (t) => [bow[0] * t * t, h * t, bow[1] * t * t], N = 58, fr = Array.from({ length: N }, (_, i) => ({ a: i * 2.39996, e: 1.35 - 2.1 * Math.pow(i / N, 1.15) + (r() - 0.5) * 0.2, l: 3.3 + r() * 0.8, dead: i > N - 7 }));
  const lods = [[46, 12], [22, 8], [9, 5], [4, 4]].map(([leaves, sides], L) => {
    const C = new Crown('blade'), W = new Mould(), q = rng(seed + 1), P = [], R = (t) => 0.225 - 0.045 * t;
    if (L < 2) trunk(W, at, h, R, L ? 13 : 27, L ? 2 : 4, seed); else { for (let j = 0; j <= 6; j++) { const t = j / 6, [x, y, z] = at(t); P.push([x, y - (j ? 0 : 0.2), z, R(t) * 1.12]); } const u0 = W.u.length; W.tube(P, sides, '#ffffff'); if (old) for (let i = u0; i < W.u.length; i += 2) W.u[i] += 100; }   // + 100: its scars are drawn (forest.js, SCARS)
    const top = new Vector3(...at(1)), p = new Vector3(), d = new Vector3(), s = new Vector3(), up = new Vector3(), last = new Vector3();
    if (L < 2) W.lathe(top.x, top.z, [[0.2, -0.5], [0.34, -0.1], [0.28, 0.35], [0.05, 0.7]], '#a8845a', 9, { y: top.y });
    for (const f of fr) {
      if (L > 1 && !old && f.a % 1 > (L === 2 ? 0.75 : 0.5)) continue; const n = leaves, ca = Math.cos(f.a), sa = Math.sin(f.a); let e = f.e; p.copy(top); last.copy(p); const rib = [[p.x, p.y, p.z, 0.035]];
      // the palms of 1891 from afar: full round heads of narrow fronds, 3 to 4 m long, dark (kitlv-81838, the photograph of 1917)
      if (L > 1 && old) { const n3 = L === 2 ? 15 : 10; for (let i = 0; i < n3; i++) { const t = (i + 0.5) / n3; e = f.e - 1.25 * t * t * (0.6 + 0.4 * Math.cos(f.e)); d.set(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)); s.set(-sa, 0, ca); up.crossVectors(s, d).normalize(); if (up.y < 0) up.negate(); const k = 0.7 + 0.35 * q(), col = f.dead ? [0.27, 0.2, 0.12] : [0.105 * k, 0.145 * k, 0.07 * k], ll = 0.5 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.74)) + 0.08; for (const g of [-1, 1]) C.leaf(p, new Vector3().copy(s).multiplyScalar(g).addScaledVector(d, 1.0).addScaledVector(up, 0.25), up, ll, L === 2 ? 0.075 : 0.12, col, 0.5); p.addScaledVector(d, f.l / n3); } continue; }
      if (L > 1) { const n3 = L === 2 ? 7 : 5; for (let i = 0; i < n3; i++) { const t = (i + 0.5) / n3; e = f.e - 1.25 * t * t * (0.6 + 0.4 * Math.cos(f.e)); d.set(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)); s.set(-sa, 0, ca); up.crossVectors(s, d).normalize(); if (up.y < 0) up.negate(); const k = 0.75 + 0.4 * q(); const col = f.dead ? [0.3, 0.22, 0.12] : [0.14 * k, 0.2 * k, 0.09 * k], ll = 0.62 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.72)) + 0.12; for (const g of [-1, 1]) C.leaf(p, new Vector3().copy(s).multiplyScalar(g).addScaledVector(d, 0.85).addScaledVector(up, 0.2), up, ll, L === 2 ? 0.13 : 0.2, col, 0.5); if (L === 2 || i % 2) C.leaf(p, d, up, f.l / n3 * 1.1, L === 2 ? 0.07 : 0.12, col, 0.5); p.addScaledVector(d, f.l / n3); } continue; }
      for (let i = 1; i <= n; i++) {
        const t = i / n; e = f.e - 1.25 * t * t * (0.6 + 0.4 * Math.cos(f.e)); d.set(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)); last.copy(p); p.addScaledVector(d, f.l / n); if (i % Math.ceil(n / 5) === 0) rib.push([p.x, p.y, p.z, 0.03 * (1 - t * 0.8)]); if (t < 0.12) continue;
        s.set(-sa, 0, ca); up.crossVectors(s, d).normalize(); if (up.y < 0) up.negate(); const ll = 0.52 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.78)) * (0.85 + 0.3 * q()), k = f.dead ? 0 : 0.7 + 0.5 * q(), c = f.dead ? [0.3, 0.22, 0.12] : [0.15 * k, 0.215 * k, 0.1 * k];
        for (const g of [-1, 1]) { const dir = new Vector3().copy(s).multiplyScalar(g).addScaledVector(d, 0.75).addScaledVector(up, 0.35 - 0.25 * q()); C.leaf(p, dir, up, ll, 0.042 * Math.sqrt(46 / n) * (L ? 1.35 : 1.1), c, 0.45); }
      }
      if (L < 3) W.tube(rib, L ? 3 : 4, f.dead ? '#b09468' : '#b8b27a');
    }
    return { leaf: C.geometry(), wood: W.geometry() };
  });
  return { lods, full: old, r: h * 0.6 + 1, y: h * 0.55, foot: 0.3 };
}
export const kinds = (era) => (era === 'complete' ? [tree(901, 12.4, true), tree(913, 13.8, true), tree(927, 11.2, true)] : [tree(941, 8.6)]);
export const looks = { leaf: { gloss: 0.06, through: 0.4, under: 0.1 }, bark: 'palm', sway: 0.06, flutter: 0.01, dist: [18, 40, 90] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(ctx.era), looks }); }
