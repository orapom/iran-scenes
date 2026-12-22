// The bitter orange, the tree the garden is known for (commons-02, -11, -17, -36): several leaning stems from the foot, bare to about
// 1.5 m, then a dense round crown 4-6 m high of glossy dark leaves, paler and matt beneath, the new growth on top yellow-green.
// In 1891 (kitlv-81839) older and taller: one thick trunk, often forked, 6-8 m high. Fruit and blossom hang by the season.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown, envelope, shell, around } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/orange', name: { fa: 'درخت نارنج', en: 'Bitter orange tree' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.4, d: 4.4, h: 5 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes', 'places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 230000 },
};
const col = (warm, dark, yellow = 0.009) => (r, k, o) => { const l = (0.28 + 0.72 * k) * (0.8 + 0.4 * r()) * dark, y = Math.max(0, o.y) * k * warm * (0.4 + r()), old = r() < yellow ? 1 : 0; return old ? [0.36 * l + 0.05, 0.31 * l + 0.04, 0.04] : [(0.084 + 0.1 * y) * l, (0.153 + 0.1 * y) * l, (0.054 + 0.012 * y) * l]; };

// a fruit: round, a little flat at its poles, a dimple at the stalk; from yellow-green through yellow to deep orange
const ball = (s, n) => Array.from({ length: n + 1 }, (_, j) => { const a = -Math.PI / 2 + j / n * Math.PI; return [Math.max(0.0008, Math.cos(a) * s), Math.sin(a) * s * (j === n ? 0.84 : 0.95)]; });
const tint = (q) => { const k = q(), v = 0.82 + q() * 0.3; return k < 0.08 ? [0.4 * v, 0.4 * v, 0.05] : k < 0.24 ? [0.8 * v, 0.4 * v, 0.03] : [0.84 * v, (0.2 + q() * 0.12) * v, 0.012]; };
// p: { h, w (crown radius), bare (height of the lowest leaves), stems, thick, forks, warm, dark, size (leaf) }
export function citrus(seed, p) {
  const { h, w, bare, stems, thick, warm = 1, dark = 1, leaf = 0.098, fruit = 80, boughs = 0 } = p, r = rng(seed), mid = new Vector3(0, (h + bare) / 2 + 0.15, 0), ry = (h - bare) / 2, list = [], limbs = [];
  // boughs: an old tree's crown, of fewer and larger masses that stand apart, with deep folds between them
  const N = boughs || 27; for (let i = 0; i < N; i++) { const t = around(i, N, r), s = boughs ? 0.7 + r() * 0.5 : 0.8 + r() * 0.34, pr = w * (boughs ? 0.25 + r() * 0.16 : 0.3 + r() * 0.13); if (t.y < -0.72) continue; const c = new Vector3(t.x * (w - pr * 0.75) * s, mid.y + t.y * (ry - pr * 0.7) * (0.9 + r() * 0.2), t.z * (w - pr * 0.75) * s); list.push({ c, r: new Vector3(pr, pr * (0.78 + r() * 0.2), pr) }); }
  const env = envelope(list, mid, boughs ? new Vector3(w * 0.52, ry * 0.6, w * 0.52) : new Vector3(w * 0.8, ry * 0.84, w * 0.8), bare * 0.92), more = Math.pow(w / 2.1, 1.7);
  // stems from the foot, each to a few of the puffs
  for (let k = 0; k < stems; k++) {
    const a = k / stems * 6.28 + r() * 1.2, lean = (stems > 1 ? 0.22 : 0.05) + r() * 0.16, foot = new Vector3(Math.cos(a) * thick * (stems > 1 ? 1.1 : 0), -0.12, Math.sin(a) * thick * (stems > 1 ? 1.1 : 0)), top = new Vector3(foot.x + Math.cos(a) * lean * bare * 1.5, bare * (1.05 + r() * 0.2), foot.z + Math.sin(a) * lean * bare * 1.5), kink = foot.clone().lerp(top, 0.5).add(new Vector3((r() - 0.5) * 0.18, 0, (r() - 0.5) * 0.18));
    limbs.push({ l: 0, pts: [[foot.x, foot.y, foot.z, thick * 1.35], [foot.x * 0.98 + kink.x * 0.02, 0.14, foot.z, thick], [kink.x, kink.y, kink.z, thick * 0.86], [top.x, top.y, top.z, thick * 0.72]] });
    const mine = list.filter((f) => { const b = Math.atan2(f.c.z, f.c.x) - a; return Math.cos(b) > (stems > 1 ? 0.35 : -2); }).slice(0, stems > 1 ? 5 : 11);
    for (const f of mine) { const m = top.clone().lerp(f.c, 0.5); m.y += 0.18; limbs.push({ l: 1, pts: [[top.x, top.y - 0.05, top.z, thick * (boughs ? 0.42 : 0.55)], [m.x, m.y, m.z, thick * (boughs ? 0.22 : 0.34)], [f.c.x, f.c.y, f.c.z, thick * (boughs ? 0.03 : 0.1)]] }); }
  }
  const lods = [[10400, 1.2, 'oval', 8], [3900, 1.5, 'plain', 6], [900, 2.7, 'diamond', 4], [225, 4.5, 'diamond', 3], [260, 3.8, 'diamond', 3]].map(([count, k, shape, sides], step) => {
    const L = Math.min(step, 3), last = step === 4, q = rng(seed + 9), C = new Crown(shape), g = [0.9, 0.95, 1.1, last ? 0.78 : 1.2][L] * dark;
    shell(C, env, { count: count * Math.min(more, [1.25, 2.3, 9, 9][L]), per: [7, 6, 4, 3][L], len: leaf * k, wid: leaf * 0.52 * k * (L > 1 ? 1.25 : 1), hang: 0.45, col: col(warm, dark * (last ? 0.84 : 1), L > 1 ? 0 : 0.009), bend: [0.42, 0.5, 0.65, 0.75][L], under: [900, 700, 0, 0][L] * more, loose: boughs ? 0.16 : 0.11, fill: [boughs ? 0.74 : 0.82, 0.78, 0.86, last ? 1 : 0.93][L], dark: [0.062 * g, 0.112 * g, 0.036 * g], seg: [30, 22, 12, 8][L], spread: leaf * k * 1.3, shoots: [0.035, 0.03, 0, 0][L] }, q);
    const W = new Mould(); for (const b of limbs) if (b.l === 0 || L < 2) W.tube(L > 1 ? [b.pts[0], b.pts[3]] : b.pts, sides, '#ffffff');
    const F = new Mould(), B = new Mould(); if (L < 3) for (let i = 0; i < fruit; i++) {
      const t = around(Math.floor(q() * fruit), fruit, q); if (t.y > 0.6) t.y *= 0.3; t.normalize(); const c = t.clone().multiplyScalar(env.at(t) * (0.99 + q() * 0.05)).add(mid), s = 0.036 + q() * 0.008; if (c.y < bare * 0.8) continue;
      F.lathe(c.x, c.z, L > 1 ? [[0.001, -s], [s, 0], [0.001, s]] : ball(s, L ? 4 : 7), tint(q), [12, 7, 5][L], { y: c.y - 0.05 });
      for (let k = 0; k < 4; k++) { const x = c.x + (q() - 0.5) * 0.14, y = c.y + (q() - 0.5) * 0.14, z = c.z + (q() - 0.5) * 0.14, a = q() * 6.28, u = new Vector3(Math.cos(a), 0.3, Math.sin(a)).normalize(), v = new Vector3(0, 1, 0).addScaledVector(u, -u.y).normalize(), n = new Vector3().crossVectors(u, v), at = (g, d, k) => { const t = Math.cos(g) * d, h = Math.sin(g) * d; return [x + u.x * t + v.x * h + n.x * k, y + u.y * t + v.y * h + n.y * k, z + u.z * t + v.z * h + n.z * k]; };
        for (let p = 0; p < 5; p++) { const g = p * 1.257; B.quad(at(g, 0.002, 0), at(g - 0.36, 0.011, 0.004), at(g, 0.019, 0.007), at(g + 0.36, 0.011, 0.004), [0.8, 0.78, 0.7]); } }
    }
    return { leaf: C.geometry(), fill: C.inner?.geometry(), wood: W.geometry(), fruit: L < 3 ? F.geometry() : null, bloom: L < 3 ? B.geometry() : null };
  });
  return { lods, w, r: Math.max(w, h * 0.55), y: h / 2, foot: thick * (stems > 1 ? 2.4 : 1.5) };
}
export const kinds = (era) => (era === 'complete'
  ? [citrus(31, { h: 7.4, w: 3.85, bare: 1.8, stems: 1, thick: 0.24, warm: 1.1, dark: 1, boughs: 17 }), citrus(47, { h: 6.6, w: 3.5, bare: 1.7, stems: 2, thick: 0.19, warm: 1.2, dark: 1.05, boughs: 15 }), citrus(83, { h: 7.9, w: 4.1, bare: 1.9, stems: 1, thick: 0.27, warm: 1, dark: 0.96, boughs: 19 })]
  : [citrus(11, { h: 4.9, w: 2.05, bare: 1.35, stems: 4, thick: 0.075, warm: 1 }), citrus(23, { h: 5.3, w: 2.2, bare: 1.5, stems: 3, thick: 0.095, warm: 0.75, dark: 0.95 }), citrus(37, { h: 4.5, w: 1.95, bare: 1.25, stems: 5, thick: 0.065, warm: 1.25, dark: 1.08 })]);
export const looks = { leaf: { gloss: 0.13, through: 0.4, under: 0.45, cut: 0.3 }, bark: 'orange', sway: 0.05, flutter: 0.008, dist: [8, 16, 38, 60] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(ctx.era), looks }); }
