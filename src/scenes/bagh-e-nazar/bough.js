// The low branch of an old orange tree that hangs before the camera in the print of the mansion (kitlv-81838): dark leaves against the sky over
// the upper quarter of the picture, in hanging sprays, a gap in the middle left. It belongs to the tree at the photographer's right; the origin is where the camera stood, +z the way it looked.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/bough', name: { fa: 'شاخهٔ نارنج بالای دوربین', en: 'Orange branch over the camera' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 2.4, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 16000 },
};
function make() {
  const r = rng(838), C = new Crown('oval'), W = new Mould(), p = new Vector3(), d = new Vector3(), out = new Vector3();
  // the limbs, from the tree on the right (x < 0: the camera looks along +z) across the picture
  const limbs = [[[-5.2, 3.5, 1.4], [-3.4, 3.3, 1.7], [-2.2, 3.38, 2.0], [-0.9, 3.2, 2.1], [0.3, 3.24, 2.3], [1.5, 3.02, 2.1], [2.5, 3.0, 2.2], [3.3, 2.75, 2.0]], [[-4.6, 3.4, 1.2], [-3.1, 3.1, 2.1], [-1.9, 3.12, 2.6], [-0.7, 2.94, 2.8], [0.5, 2.98, 3.0], [1.1, 2.85, 2.9]], [[4.6, 3.4, 1.2], [3.4, 3.1, 1.8], [2.5, 3.08, 2.3], [1.7, 2.92, 2.5]]];
  const on = (L, t) => { const k = Math.min(L.length - 2, Math.floor(t * (L.length - 1))), f = t * (L.length - 1) - k; return L[k].map((a, i) => a + (L[k + 1][i] - a) * f); };
  for (const L of limbs) W.tube(L.map(([x, y, z], i) => [x, y, z, 0.035 - 0.026 * i / (L.length - 1)]), 5, '#ffffff');
  for (const [n, L] of limbs.entries()) for (let i = 0; i < [84, 50, 30][n]; i++) {
    const t = 0.12 + 0.88 * (i + r()) / [84, 50, 30][n], [x, y, z] = on(L, t), a = r() * 6.28, l = 0.25 + r() * 0.5, e = [x + Math.cos(a) * 0.28, y - l, z + Math.sin(a) * 0.28]; W.tube([[x, y, z, 0.006], [(x + e[0]) / 2 + 0.04, y - l * 0.4, (z + e[2]) / 2, 0.004], [...e, 0.002]], 3, '#8f9a70');
    for (let j = 0; j < 15; j++) { const f = 0.15 + 0.85 * j / 14, b = j * 2.4 + r(), k = 0.6 + r() * 0.5; p.set(x + (e[0] - x) * f, y + (e[1] - y) * (f * 0.6 + f * f * 0.4), z + (e[2] - z) * f); d.set(Math.cos(b), -0.75 - r() * 0.6, Math.sin(b)); out.set(Math.cos(b) * 0.6, 0.7, Math.sin(b) * 0.6); C.leaf(p, d, out, 0.09 + r() * 0.05, 0.056 + r() * 0.018, [0.026 * k, 0.05 * k, 0.018 * k], 0.35, (r() - 0.5) * 0.9); }
  }
  return { leaf: C.geometry(), wood: W.geometry() };
}
export const kinds = () => { const near = make(); return [{ lods: [near], r: 4, y: 2.7, foot: 0 }]; };
export const looks = { leaf: { gloss: 0.08, through: 0.12, under: 0.3 }, bark: 'orange', sway: 0.05, flutter: 0.008, dist: [] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
