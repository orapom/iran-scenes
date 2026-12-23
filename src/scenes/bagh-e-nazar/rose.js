// The garden roses that stand taller than the lantana in the beds by the pool (commons-14, -30): a handful of thin arching canes from the
// foot, leaves of five leaflets along them, and at their ends cupped flowers of whorled petals in pink, red, salmon and pale yellow, with
// a few buds. Which roses they are cannot be told from the photos.
import { Color, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/rose', name: { fa: 'بوتهٔ گل سرخ', en: 'Rose bush' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.2, d: 1.2, h: 1.7 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 6000 },
};
const HUES = ['#d8587c', '#c4203a', '#e98a7a', '#e7a3b4', '#e9c66a', '#d8587c'];
function bush(seed, far) {
  const r = rng(seed), C = new Crown(far ? 'diamond' : 'oval'), W = new Mould(), p = new Vector3(), d = new Vector3(), u = new Vector3(), v = new Vector3(), e = new Vector3();
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4 + r() * 0.5, lean = 0.12 + r() * 0.42, h = 1.05 + r() * 0.6, at = (t) => [Math.cos(a) * (0.05 + lean * t * (0.6 + 0.6 * t)), h * t - 0.06 * t * t, Math.sin(a) * (0.05 + lean * t * (0.6 + 0.6 * t))];
    W.tube([[...at(0), 0.008], [...at(0.5), 0.0055], [...at(1), 0.0035]], far ? 3 : 5, k % 3 ? '#8fae5a' : '#a2714c');
    // leaves: two or three pairs of leaflets and one at the end
    for (let i = 0; i < (far ? 9 : 13); i++) {
      const t = 0.22 + 0.72 * (i + r() * 0.6) / (far ? 9 : 13), b = r() * 6.28, l = (0.75 + 0.45 * r()) * (0.6 + 0.4 * t), col = r() < 0.12 ? [0.2 * l, 0.12 * l, 0.05 * l] : [0.085 * l, 0.17 * l, 0.045 * l]; p.set(...at(t)); d.set(Math.cos(b), 0.35 - r() * 0.5, Math.sin(b)).normalize(); u.set(-Math.sin(b), 0, Math.cos(b)); v.crossVectors(u, d).normalize(); if (v.y < 0) v.negate();
      if (far) { C.leaf(p, d, v, 0.15, 0.12, col, 0.6); continue; }
      for (let j = 0; j < 5; j++) { const s = j === 4 ? 0 : j % 2 ? 1 : -1, g = j === 4 ? 0.115 : 0.04 + 0.04 * (j >> 1); e.copy(p).addScaledVector(d, g); C.leaf(e, new Vector3().copy(d).multiplyScalar(s ? 0.45 : 1).addScaledVector(u, s), v, 0.052, 0.034, col, 0.5, (r() - 0.5) * 0.5); }
    }
    // the flower: petals in four whorls, the inner ones upright and darker, the outer laid back; every fourth a bud
    p.set(...at(1)); const bud = k % 4 === 3, R = bud ? 0.024 : 0.04 + r() * 0.012, c = new Color(HUES[Math.floor(r() * HUES.length)]), n = new Vector3(Math.cos(a) * lean, 0.9, Math.sin(a) * lean).normalize(); u.set(-n.z, 0, n.x).normalize(); v.crossVectors(n, u);
    for (const [m, open, len, tone, base] of far ? [[5, 1.0, 0.95, 0.9, 0.3]] : bud ? [[4, 0.1, 1.7, 0.75, 0.2]] : [[4, -0.1, 0.95, 0.58, 0.16], [5, 0.24, 1.05, 0.78, 0.32], [6, 0.75, 1.08, 0.94, 0.46], [6, 1.35, 1.0, 1.06, 0.5]]) for (let j = 0; j < m; j++) { const q = j / m * 6.28 + open * 2; d.copy(n).addScaledVector(u, Math.cos(q) * open).addScaledVector(v, Math.sin(q) * open).normalize(); e.copy(p).addScaledVector(u, Math.cos(q) * R * base).addScaledVector(v, Math.sin(q) * R * base); const s = tone * (0.9 + r() * 0.2); C.leaf(e, d, n, R * len, R * (far ? 1.0 : bud ? 0.9 : 1.4), [Math.min(1, c.r * s), Math.min(1, c.g * s), Math.min(1, c.b * s)], 0.3, 0, far ? 'diamond' : 'petal'); }
  }
  return { leaf: C.geometry(), wood: W.geometry() };
}
export const kind = () => { const near = bush(71, false); return { lods: [near, near, bush(71, true)], r: 1.1, y: 0.8, foot: 0.3 }; };
export function build(ctx) { return treePart(shared(ctx), { kinds: [kind()], looks: { leaf: { gloss: 0.06, through: 0.45, under: 0.15 }, bark: 'orange', sway: 0.9, flutter: 0.004, dist: [5, 9] } }); }
