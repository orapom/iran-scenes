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
  const { h, w, bare, stems, thick, boughs = 32, old = false, twigs = 2500, size = 1, fruit = 80, warm = 1, tint = [1, 1, 1], lean = 1, fork = 0.62, shoots = 0, split = 0, slim = 0.7 } = p, r = rng(seed), mid = new Vector3(0, (h + bare) / 2 + 0.1, 0), ry = (h - bare) / 2, list = [], feet = [];
  for (let i = 0; i < boughs; i++) { const t = around(i, boughs, r), pr = w * (old ? 0.27 + r() * 0.15 : 0.27 + r() * 0.12), s = old ? 0.72 + r() * 0.42 : 0.86 + r() * 0.24; if (t.y < -0.78) continue; list.push({ c: new Vector3(t.x * (w - pr * 0.8) * s, mid.y + t.y * (ry - pr * 0.65) * (0.92 + r() * 0.16), t.z * (w - pr * 0.8) * s), r: new Vector3(pr, pr * (0.72 + r() * 0.2), pr) }); }
  // the stems: from one foot, each on its own bent way outwards and up
  // (today: grown together in one foot 0.2 to 0.4 m high (commons-02), above it apart, of uneven thickness, one or two nearly upright, others leaning out, dark; 1891: straight and upright)
  const many = stems > 3 ? 1.7 + 0.4 * (stems - 3) : 1.25; for (let k = 0; k < stems; k++) {
    const fat = old ? 1 : 0.66 + 0.62 * r(), splay = old ? 1 : 0.3 + 1.05 * r() * r() + 0.3 * (k % 2);
    const a = k / stems * 6.28 + r() * 1.1, out = new Vector3(Math.cos(a), 0, Math.sin(a)), f = out.clone().multiplyScalar(stems > 1 ? thick * many * (old ? 1 : 1.25 + 0.75 * r()) : 0), top = bare * (1.02 + r() * 0.25), far = (stems > 1 ? 0.24 + r() * 0.13 : 0.03 + r() * 0.05) * bare * lean * splay, side = new Vector3(-out.z, 0, out.x).multiplyScalar((r() - 0.5) * (old ? 0.05 : 0.28) * bare), n = 6, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, one = old || stems < 2 ? 1 : [0.3, 0.34, 0.62][i] ?? 1; pts.push(f.clone().multiplyScalar(one).addScaledVector(out, far * (i < 2 && !old ? 0.4 : 1) * (0.35 * t + 0.9 * t * t)).addScaledVector(side, (old ? 1 : one) * (Math.sin(t * 3.1) * 0.6 + 0.3 * Math.sin(t * 7 + k)) * (old ? 0.6 : 0.8)).add(new Vector3((r() - 0.5) * thick * (old ? 0.16 : 0.4), -0.14 + (top + 0.14) * t, (r() - 0.5) * thick * (old ? 0.16 : 0.4)))); }
    feet.push({ pts, r: pts.map((_, i) => thick * fat * (old ? 0.96 + r() * 0.08 : 0.9 + r() * 0.2) * (old ? 1.02 - 0.3 * i / n : (1.08 - 0.26 * i / n) * (i < 2 && stems > 1 ? 1.22 : 1))), from: Math.ceil(n * fork) });
  }
  // 1891: a trunk that parts low down into two or three nearly upright stems, as the near left one in the print
  if (split) { const T = feet[0], m = 2 + (seed % 2), a0 = r() * 6.28; for (let k = 0; k < m; k++) { const a = a0 + k / m * 6.28, o = new Vector3(Math.cos(a), 0, Math.sin(a)), top = bare * (1.15 + 0.2 * r()), far = 0.3 + 0.22 * r(), n = 8, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, h = split - 0.3 + (top - split + 0.3) * t, u = Math.max(0, (h - split + 0.14) / (top - split + 0.14)); pts.push(new Vector3((r() - 0.5) * 0.03, h, (r() - 0.5) * 0.03).addScaledVector(o, 0.04 + thick * 0.95 * Math.min(1, u * 2.6) + far * u)); } if (k) feet.push({ pts, r: pts.map((_, i) => thick * (0.68 - 0.12 * k) * (1 - 0.18 * i / n)), from: 6 }); else { const low = [-0.14, split * 0.35, split * 0.7].map((h) => new Vector3((r() - 0.5) * 0.04, h, (r() - 0.5) * 0.04)); T.pts = [...low, ...pts]; T.r = [1.02, 0.97, 0.95, ...pts.map((_, i) => (i < 1 ? 0.9 : 0.74 - 0.14 * i / n))].map((q) => q * thick); T.from = 9; } } }
  const ends = []; for (const f of list) { ends.push(f.c); for (let i = 0; i < 3; i++) { const t = around(i, 3, r); ends.push(f.c.clone().addScaledVector(t, f.r.x * 0.62)); } } const G = grow(feet, ends, r, { gnarl: 0.16, tip: 0.0055 });
  const tone = (q, open, o) => { const l = 0.82 + 0.36 * q(), y = Math.max(0, o.y) * open * warm * (0.3 + 0.5 * q()); return [tint[0] * l * (1 + 0.42 * y), tint[1] * l * (1 + 0.28 * y), tint[2] * l * (1 + 0.02 * y)]; };
  const C = crown(r, list, mid, new Vector3(w * (old ? 0.5 : slim), ry * (old ? 0.55 : slim * 1.03), w * (old ? 0.5 : slim)), bare * 0.9, { twig: INDEX.orange, bough: INDEX.orangeBough, twigs, size, hang: 0.55, inner: 0.2, tone, far: [[Math.round(twigs * 0.21), size * 1.25], [Math.round(twigs * 0.095), size * 1.7], [Math.round(twigs * 0.05), size * 2.15]] });
  // long single shoots that stand out of the crown (commons-02, -20): small leaves along an upright stalk of 0.4 to 0.9 m; each springs from
  // inside a bough, so that none hangs in the air
  for (let i = 0; i < shoots; i++) {
    const a = i / shoots * 6.28 + r() * 1.4, e = 0.55 + 0.9 * r(), d = new Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), up = new Vector3(d.x * 0.35 + (r() - 0.5) * 0.3, 1, d.z * 0.35 + (r() - 0.5) * 0.3).normalize(), f = list.reduce((b, q) => { const v = new Vector3().subVectors(q.c, mid), k = v.dot(d) + 0.35 * v.y; return !b || k > b.k ? { q, k } : b; }, null).q, p0 = f.c.clone().addScaledVector(up, f.r.y * 0.45), l = f.r.y * 0.5 + 0.3 + 0.4 * r(), s = 0.78 * size, whole = 0.04 + 0.5 * r();   // `whole`: all of a shoot changes its level at once
    // it bends over to one side, more towards its tip; its leaves sit at uneven distances, now on this side, now on that, and grow smaller
    const p = p0.clone(), ax = up.clone(), over = new Vector3(d.x + (r() - 0.5) * 1.6, 0, d.z + (r() - 0.5) * 1.6).normalize().multiplyScalar(0.1 + 0.3 * r()), end = (l + 0.1) * (0.55 + 0.6 * r());
    for (let j = 0, at = 0; at < end; j++) { const step = 0.13 + 0.17 * r(), t = tone(r, 1, d), k = s * (1.02 - 0.5 * at / end) * (0.8 + 0.35 * r()), lie = ax.clone().addScaledVector(new Vector3(r() - 0.5, -0.1, r() - 0.5).normalize(), 0.75); if (j < 2 || r() < 0.72) { C.levels[0].add(INDEX.orange[j % 3], p.clone(), lie, k, up, 0.95, t, whole); C.levels[1].add(INDEX.orange[j % 3], p.clone(), lie, k * 1.1, up, 0.95, t, whole); if (j % 2) C.levels[2].add(INDEX.orange[j % 3], p.clone().addScaledVector(ax, -step), ax.clone(), k * 1.6, up, 0.95, t, whole); } ax.add(over).normalize(); p.addScaledVector(ax, step); at += step; }
  }
  const hang = C.levels[0].list.filter((t) => t.open > 0.5 && t.a.y < 0.5), lods = C.levels.map((L, n) => {
    const q = rng(seed + 9), F = new Mould(), B = new Mould(); if (n < 3) for (let i = 0; i < fruit; i++) {
      const w = hang[Math.floor(q() * hang.length)], s = 0.036 + q() * 0.008, c = w.p.clone().addScaledVector(w.a, w.s * (0.12 + 0.1 * q())); c.y -= 0.035; if (n) c.addScaledVector(w.o, -0.24);   // the farther levels show boughs, not these twigs: their fruit hangs a little further in
     
      F.lathe(c.x, c.z, n > 1 ? [[0.001, -s], [s, 0], [0.001, s]] : ball(s, n ? 4 : 7), tint_(q), [12, 7, 5][n], { y: c.y - 0.05 });
      for (let k = 0; k < 4; k++) { const x = c.x + (q() - 0.5) * 0.14, y = c.y + (q() - 0.5) * 0.14, z = c.z + (q() - 0.5) * 0.14, a = q() * 6.28, u = new Vector3(Math.cos(a), 0.3, Math.sin(a)).normalize(), v = new Vector3(0, 1, 0).addScaledVector(u, -u.y).normalize(), m = new Vector3().crossVectors(u, v), at = (g, d, k) => { const t = Math.cos(g) * d, h = Math.sin(g) * d; return [x + u.x * t + v.x * h + m.x * k, y + u.y * t + v.y * h + m.y * k, z + u.z * t + v.z * h + m.z * k]; };
        for (let p = 0; p < 5; p++) { const g = p * 1.257; B.quad(at(g, 0.002, 0), at(g - 0.36, 0.011, 0.004), at(g, 0.019, 0.007), at(g + 0.36, 0.011, 0.004), [0.8, 0.78, 0.7]); } }
    }
    return { card: L.geometry(n > 1), wood: wood(G, { sides: (old ? [14, 8, 5, 4] : [10, 6, 4, 3])[n], least: [0, 0.009, 0.03, 0.045][n], relief: n ? 0 : old ? 0.4 : 1, flare: old ? 0.3 : 0.5, knobs: old && !n ? 2.6 : 0, skip: [1, 1, 2, 3][n], seed, tint: old ? null : (q, w) => { const a = Math.atan2(q.z, q.x), g = 0.5 + 0.5 * Math.sin(a * 2 + seed), v = 0.88 + 0.36 * Math.min(1, Math.max(0, (q.y - 1.2) / 1.6)) + 0.16 * Math.sin(a * 3 + seed * 2) + 0.12 * Math.sin(q.x * 31 + q.y * 9) + 0.1 * Math.sin(q.y * 23 + a * 5); return [v * (0.86 + 0.1 * g), v * (0.95 + 0.03 * g), v * (0.98 - 0.08 * g)]; } }), fruit: n < 3 ? F.geometry() : null, bloom: n < 3 ? B.geometry() : null };
  });
  return { lods, twigs: C.levels[0].list, dist: old ? [6.5, 19, 42] : null, w, r: Math.max(w, h * 0.55), y: h / 2, foot: thick * (stems > 1 ? 2.4 : 1.5) };
}
// today's forms: the usual one, a taller one, a lower one, each on four or five stems; and a thin one, half bare, for the lawns
export const kinds = (era) => (era === 'complete'
  ? [citrus(31, { h: 7.4, w: 3.85, bare: 1.8, stems: 1, thick: 0.2, split: 0.95, boughs: 21, old: true, twigs: 3100, size: 1.27 }), citrus(47, { h: 6.6, w: 3.5, bare: 1.7, stems: 2, thick: 0.155, lean: 0.2, boughs: 19, old: true, twigs: 2700, size: 1.27 }), citrus(83, { h: 7.9, w: 4.1, bare: 1.9, stems: 1, thick: 0.225, boughs: 23, old: true, twigs: 3400, size: 1.27 })]
  : [citrus(11, { h: 4.9, w: 2.05, bare: 1.35, stems: 5, thick: 0.049, shoots: 6 }), citrus(23, { h: 5.3, w: 2.2, bare: 1.5, stems: 4, thick: 0.057, warm: 0.75, twigs: 2600, shoots: 8 }), citrus(37, { h: 4.5, w: 2.05, bare: 1.25, stems: 5, thick: 0.047, warm: 1.25, twigs: 2300, shoots: 5 }), citrus(59, { h: 4.8, w: 1.85, bare: 1.4, stems: 4, thick: 0.043, boughs: 15, twigs: 950, fruit: 26, slim: 0.36, shoots: 9 }),
    // the first form again, its boughs in the same places but closed with leaves and dark: the one left of the opening view (commons-28)
    citrus(11, { h: 4.9, w: 2.05, bare: 1.35, stems: 5, thick: 0.049, shoots: 6, twigs: 4600, tint: [0.58, 0.63, 0.78] })]);
export const TALL = [4.9, 5.3, 4.5];   // the heights of the first three, for planting.js
export const looks = { card: { name: 'orange', gloss: 0.26, through: 1.05, thru: [1.25, 1.45, 1.3], bend: 0.3, sway: 0.05, close: 1 }, leaf: {}, bark: 'orange', sway: 0.05, flutter: 0, dist: [7.6, 19, 40] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(ctx.era), looks }); }
