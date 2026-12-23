// The bitter orange, the tree the garden is known for (commons-02, -11, -17, -36): several leaning stems from the foot, bare to about
// 1.5 m, then a dense round crown 4-6 m high of glossy dark leaves, paler and matt beneath, the new growth on top yellow-green.
// In 1891 (kitlv-81839) older and taller: one thick trunk, often forked, 6-8 m high. Fruit and blossom hang by the season.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { around } from './leaf.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/orange', name: { fa: 'درخت نارنج', en: 'Bitter orange tree' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.4, d: 4.4, h: 5 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes', 'places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 230000 },
};
// a fruit: round, a little flat at its poles, a dimple at the stalk; from yellow-green through yellow to deep orange
const ball = (s, n) => Array.from({ length: n + 1 }, (_, j) => { const a = -Math.PI / 2 + j / n * Math.PI; return [Math.max(0.0008, Math.cos(a) * s), Math.sin(a) * s * (j === n ? 0.84 : 0.95)]; });
const tint_ = (q) => { const k = q(), v = 0.82 + q() * 0.3; return k < 0.08 ? [0.4 * v, 0.4 * v, 0.05] : k < 0.24 ? [0.8 * v, 0.4 * v, 0.03] : [0.84 * v, (0.2 + q() * 0.12) * v, 0.012]; };
// p: { h, w (crown radius), bare (height of the lowest leaves), stems, thick, boughs: how many masses, open: how far they stand apart, twigs, size (of a twig), tint, lean }
export function citrus(seed, p) {
  const { h, w, bare, stems, thick, boughs = 32, old = false, twigs = 2500, size = 1, fruit = 80, warm = 1, tint = [1, 1, 1], lean = 1, fork = 0.62 } = p, r = rng(seed), mid = new Vector3(0, (h + bare) / 2 + 0.1, 0), ry = (h - bare) / 2, list = [], feet = [];
  for (let i = 0; i < boughs; i++) { const t = around(i, boughs, r), pr = w * (old ? 0.27 + r() * 0.15 : 0.27 + r() * 0.12), s = old ? 0.72 + r() * 0.42 : 0.86 + r() * 0.24; if (t.y < -0.78) continue; list.push({ c: new Vector3(t.x * (w - pr * 0.8) * s, mid.y + t.y * (ry - pr * 0.65) * (0.92 + r() * 0.16), t.z * (w - pr * 0.8) * s), r: new Vector3(pr, pr * (0.72 + r() * 0.2), pr) }); }
  // the stems: from one foot, each on its own bent way outwards and up
  // (today: of uneven thickness, one or two nearly upright, others leaning out, dark; 1891: straight and upright)
  const many = stems > 3 ? 1.7 + 0.4 * (stems - 3) : 1.25; for (let k = 0; k < stems; k++) {
    const fat = old ? 1 : 0.66 + 0.62 * r(), splay = old ? 1 : 0.12 + 1.15 * r() * r() + 0.35 * (k % 2);
    const a = k / stems * 6.28 + r() * 1.1, out = new Vector3(Math.cos(a), 0, Math.sin(a)), f = out.clone().multiplyScalar(stems > 1 ? thick * many * (old ? 1 : 0.75 + 0.5 * r()) : 0), top = bare * (1.02 + r() * 0.25), far = (stems > 1 ? 0.24 + r() * 0.13 : 0.03 + r() * 0.05) * bare * lean * splay, side = new Vector3(-out.z, 0, out.x).multiplyScalar((r() - 0.5) * (old ? 0.05 : 0.28) * bare), n = 6, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push(f.clone().addScaledVector(out, far * (0.35 * t + 0.9 * t * t)).addScaledVector(side, (Math.sin(t * 3.1) * 0.6 + 0.3 * Math.sin(t * 7 + k)) * (old ? 0.6 : 0.8)).add(new Vector3((r() - 0.5) * thick * (old ? 0.16 : 0.4), -0.14 + (top + 0.14) * t, (r() - 0.5) * thick * (old ? 0.16 : 0.4)))); }
    feet.push({ pts, r: pts.map((_, i) => thick * fat * (old ? 0.96 + r() * 0.08 : 0.9 + r() * 0.2) * (old ? 1.02 - 0.12 * i / n + (i === n - 1 ? 0.1 : 0) : 1.08 - 0.26 * i / n)), from: Math.ceil(n * fork) });
  }
  const ends = []; for (const f of list) { ends.push(f.c); for (let i = 0; i < 3; i++) { const t = around(i, 3, r); ends.push(f.c.clone().addScaledVector(t, f.r.x * 0.62)); } } const G = grow(feet, ends, r, { gnarl: 0.16, tip: 0.0055 });
  const tone = (q, open, o) => { const l = 0.82 + 0.36 * q(), y = Math.max(0, o.y) * open * warm * (0.35 + 0.5 * q()); return [tint[0] * l * (1 + 0.75 * y), tint[1] * l * (1 + 0.42 * y), tint[2] * l * (1 - 0.1 * y)]; };
  const C = crown(r, list, mid, new Vector3(w * (old ? 0.5 : 0.7), ry * (old ? 0.55 : 0.72), w * (old ? 0.5 : 0.7)), bare * 0.9, { twig: INDEX.orange, bough: INDEX.orangeBough, twigs, size, hang: 0.55, inner: 0.2, tone, far: [[Math.round(twigs * 0.21), size * 1.25], [Math.round(twigs * 0.095), size * 1.7], [Math.round(twigs * 0.05), size * 2.15]] });
  const hang = C.levels[0].list.filter((t) => t.open > 0.5 && t.a.y < 0.5), lods = C.levels.map((L, n) => {
    const q = rng(seed + 9), F = new Mould(), B = new Mould(); if (n < 3) for (let i = 0; i < fruit; i++) {
      const w = hang[Math.floor(q() * hang.length)], s = 0.036 + q() * 0.008, c = w.p.clone().addScaledVector(w.a, w.s * (0.12 + 0.1 * q())); c.y -= 0.035; if (n) c.addScaledVector(w.o, -0.24);   // the farther levels show boughs, not these twigs: their fruit hangs a little further in
     
      F.lathe(c.x, c.z, n > 1 ? [[0.001, -s], [s, 0], [0.001, s]] : ball(s, n ? 4 : 7), tint_(q), [12, 7, 5][n], { y: c.y - 0.05 });
      for (let k = 0; k < 4; k++) { const x = c.x + (q() - 0.5) * 0.14, y = c.y + (q() - 0.5) * 0.14, z = c.z + (q() - 0.5) * 0.14, a = q() * 6.28, u = new Vector3(Math.cos(a), 0.3, Math.sin(a)).normalize(), v = new Vector3(0, 1, 0).addScaledVector(u, -u.y).normalize(), m = new Vector3().crossVectors(u, v), at = (g, d, k) => { const t = Math.cos(g) * d, h = Math.sin(g) * d; return [x + u.x * t + v.x * h + m.x * k, y + u.y * t + v.y * h + m.y * k, z + u.z * t + v.z * h + m.z * k]; };
        for (let p = 0; p < 5; p++) { const g = p * 1.257; B.quad(at(g, 0.002, 0), at(g - 0.36, 0.011, 0.004), at(g, 0.019, 0.007), at(g + 0.36, 0.011, 0.004), [0.8, 0.78, 0.7]); } }
    }
    return { card: L.geometry(n > 1), wood: wood(G, { sides: (old ? [14, 8, 5, 4] : [10, 6, 4, 3])[n], least: [0, 0.009, 0.03, 0.045][n], relief: n ? 0 : old ? 0.4 : 1, flare: old ? 0.3 : 0.5, skip: [1, 1, 2, 3][n], seed, tint: old ? null : (q, w) => { const v = 0.56 + 0.4 * Math.min(1, Math.max(0, (q.y - 1.2) / 1.6)) + 0.06 * Math.sin(q.x * 31 + q.y * 9); return [v, v * 0.97, v * 0.93]; } }), fruit: n < 3 ? F.geometry() : null, bloom: n < 3 ? B.geometry() : null };
  });
  return { lods, twigs: C.levels[0].list, dist: old ? [6.5, 19, 42] : null, w, r: Math.max(w, h * 0.55), y: h / 2, foot: thick * (stems > 1 ? 2.4 : 1.5) };
}
export const kinds = (era) => (era === 'complete'
  ? [citrus(31, { h: 7.4, w: 3.85, bare: 1.8, stems: 1, thick: 0.2, boughs: 21, old: true, twigs: 3100, size: 1.27 }), citrus(47, { h: 6.6, w: 3.5, bare: 1.7, stems: 2, thick: 0.155, lean: 0.2, boughs: 19, old: true, twigs: 2700, size: 1.27 }), citrus(83, { h: 7.9, w: 4.1, bare: 1.9, stems: 1, thick: 0.225, boughs: 23, old: true, twigs: 3400, size: 1.27 })]
  : [citrus(11, { h: 4.9, w: 2.05, bare: 1.35, stems: 5, thick: 0.049 }), citrus(23, { h: 5.3, w: 2.2, bare: 1.5, stems: 4, thick: 0.057, warm: 0.75, twigs: 2700 }), citrus(37, { h: 4.5, w: 1.95, bare: 1.25, stems: 7, thick: 0.04, warm: 1.25, twigs: 2300 })]);
export const looks = { card: { name: 'orange', gloss: 0.13, through: 0.8, bend: 0.3, sway: 0.05 }, leaf: {}, bark: 'orange', sway: 0.05, flutter: 0, dist: [7.6, 19, 40] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(ctx.era), looks }); }
