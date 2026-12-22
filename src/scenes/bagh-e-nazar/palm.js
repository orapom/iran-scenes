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
  size: { w: 7, d: 7, h: 13 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 32000 },
};
function tree(seed, h) {
  const r = rng(seed), bow = [(r() - 0.5) * 0.9, (r() - 0.5) * 0.9], at = (t) => [bow[0] * t * t, h * t, bow[1] * t * t], N = 58, fr = Array.from({ length: N }, (_, i) => ({ a: i * 2.39996, e: 1.35 - 2.1 * Math.pow(i / N, 1.15) + (r() - 0.5) * 0.2, l: 3.3 + r() * 0.8, dead: i > N - 7 }));
  const lods = [[46, 12], [22, 8], [9, 5], [4, 4]].map(([leaves, sides], L) => {
    const C = new Crown('blade'), W = new Mould(), q = rng(seed + 1), P = []; const rings = L ? 6 : Math.round(h / 0.17), R = (t) => 0.225 - 0.05 * t;
    for (let j = 0; j <= rings; j++) { const t = Math.min(1, Math.max(0, (j + (L || !j || j === rings ? 0 : (q() - 0.5) * 0.6)) / rings)), [x, y, z] = at(t); P.push([x, y - (j ? 0 : 0.2), z, R(t) * (L ? 1 : (j % 2 ? 1.05 : 0.97) + (q() - 0.5) * 0.08) * (j < 2 ? 1.2 : 1)]); } W.tube(P, sides, '#ffffff');
    // the cut stubs of old fronds, in a rough spiral, standing out of the trunk by a few centimetres, some broken off
    if (!L) for (let i = 0; i < h * 30; i++) { const t = (i + q()) / (h * 30) * 0.97, a = i * 2.39996 + (q() - 0.5) * 0.5, [x, y, z] = at(t), r0 = R(t) * 0.98, o = 0.02 + q() * 0.045, w = 0.07 + q() * 0.035, hh = 0.09 + q() * 0.07, tilt = (q() - 0.5) * 0.05, k = 0.86 + q() * 0.22, c = (g) => [k * g * 1.1, k * g * 1.02, k * g * 0.9], pt = (s, e, d) => [x + Math.cos(a) * (r0 + d) - Math.sin(a) * s, y + e + tilt * Math.sign(s), z + Math.sin(a) * (r0 + d) + Math.cos(a) * s]; if (q() < 0.12) continue;
      W.quad(pt(w * 0.7, 0, 0), pt(-w * 0.7, 0, 0), pt(-w, hh, o), pt(w, hh, o), c(0.95)).quad(pt(w, hh, o), pt(-w, hh, o), pt(-w * 0.8, hh + 0.02, -0.02), pt(w * 0.8, hh + 0.02, -0.02), c(1)); }
    const top = new Vector3(...at(1)), p = new Vector3(), d = new Vector3(), s = new Vector3(), up = new Vector3(), last = new Vector3();
    if (L < 2) W.lathe(top.x, top.z, [[0.2, -0.5], [0.34, -0.1], [0.28, 0.35], [0.05, 0.7]], '#a8845a', 9, { y: top.y });
    for (const f of fr) {
      if (L > 1 && f.a % 1 > (L === 2 ? 0.75 : 0.5)) continue; const n = leaves, ca = Math.cos(f.a), sa = Math.sin(f.a); let e = f.e; p.copy(top); last.copy(p); const rib = [[p.x, p.y, p.z, 0.035]];
      if (L > 1) { const n3 = L === 2 ? 4 : 3; for (let i = 0; i < n3; i++) { const t = (i + 0.5) / n3; e = f.e - 1.25 * t * t * (0.6 + 0.4 * Math.cos(f.e)); d.set(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)); s.set(-sa, 0, ca); up.crossVectors(s, d).normalize(); if (up.y < 0) up.negate(); const k = 0.75 + 0.4 * q(); C.leaf(p, d, up, f.l / n3 * 1.25, L === 2 ? 0.42 : 0.62, f.dead ? [0.3, 0.22, 0.12] : [0.14 * k, 0.2 * k, 0.09 * k], 0.5); p.addScaledVector(d, f.l / n3); } continue; }
      for (let i = 1; i <= n; i++) {
        const t = i / n; e = f.e - 1.25 * t * t * (0.6 + 0.4 * Math.cos(f.e)); d.set(ca * Math.cos(e), Math.sin(e), sa * Math.cos(e)); last.copy(p); p.addScaledVector(d, f.l / n); if (i % Math.ceil(n / 5) === 0) rib.push([p.x, p.y, p.z, 0.03 * (1 - t * 0.8)]); if (t < 0.12) continue;
        s.set(-sa, 0, ca); up.crossVectors(s, d).normalize(); if (up.y < 0) up.negate(); const ll = 0.52 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.78)) * (0.85 + 0.3 * q()), k = f.dead ? 0 : 0.7 + 0.5 * q(), c = f.dead ? [0.3, 0.22, 0.12] : [0.15 * k, 0.215 * k, 0.1 * k];
        for (const g of [-1, 1]) { const dir = new Vector3().copy(s).multiplyScalar(g).addScaledVector(d, 0.75).addScaledVector(up, 0.35 - 0.25 * q()); C.leaf(p, dir, up, ll, 0.042 * Math.sqrt(46 / n) * (L ? 1.35 : 1.1), c, 0.45); }
      }
      if (L < 3) W.tube(rib, L ? 3 : 4, f.dead ? '#b09468' : '#b8b27a');
    }
    return { leaf: C.geometry(), wood: W.geometry() };
  });
  return { lods, r: h * 0.6 + 1, y: h * 0.55, foot: 0.3 };
}
export const kinds = (era) => (era === 'complete' ? [tree(901, 12.4), tree(913, 13.8), tree(927, 11.2)] : [tree(941, 8.6)]);
export const looks = { leaf: { gloss: 0.06, through: 0.4, under: 0.1 }, bark: 'palm', sway: 0.06, flutter: 0.01, dist: [18, 40, 90] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(ctx.era), looks }); }
