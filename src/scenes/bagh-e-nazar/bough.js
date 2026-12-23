// The low branch of an old orange tree that hangs before the camera in the print of the mansion (kitlv-81838): dark leaves against the sky, nearly
// closed over the upper third of the picture, their rim hanging lower at both sides, a gap at the left. It belongs to the tree at the photographer's right; the origin is where the camera stood, +z the way it looked.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Cards } from './foliage/card.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/bough', name: { fa: 'شاخهٔ نارنج بالای دوربین', en: 'Orange branch over the camera' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 2.4, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 90000 },
};
function make() {
  const r = rng(838), C = new Cards(), W = new Mould(), p = new Vector3(), a = new Vector3(), o = new Vector3(0, 0.6, -0.5);
  // how far down the leaves hang across the picture, x from -2.6 (its right) to 2.6 (its left), at 2.2 m from the camera, metres above the ground
  const RIM = [[-2.8, 1.62], [-1.7, 1.7], [-1.35, 1.74], [-0.95, 1.62], [-0.6, 1.62], [-0.2, 1.67], [0.2, 1.72], [0.55, 1.72], [0.85, 1.66], [1.1, 1.72], [1.22, 2.1], [1.4, 1.74], [1.7, 1.62], [2.8, 1.56]], rim = (x) => { const k = Math.max(1, RIM.findIndex(([q]) => q >= x)), [x0, y0] = RIM[k - 1], [x1, y1] = RIM[k]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); };
  // the limbs stay above the picture; bent side shoots come down from them, all in leaf
  const limbs = [[[-5.2, 3.6, 1.4], [-3.4, 3.35, 1.7], [-1.9, 3.42, 2.0], [-0.4, 3.24, 2.2], [1.0, 3.3, 2.3], [2.2, 3.1, 2.1], [3.3, 2.95, 2.0]], [[4.6, 3.6, 1.2], [3.2, 3.3, 1.9], [1.8, 3.36, 2.5], [0.2, 3.2, 2.8]]];
  for (const L of limbs) W.tube(L.map(([x, y, z], i) => [x, y, z, 0.036 - 0.026 * i / (L.length - 1)]), 6, '#ffffff');
  for (let i = 0; i < 520; i++) {
    const x = -2.9 + 5.8 * (i * 0.618034 % 1), f = r(), z = 1.2 + 0.85 * f, s = 0.95 + 0.3 * r(), low = 1.6 + (rim(x * 2.2 / z) - 1.6) * z / 2.2, top = 3.15, y = low + 0.3 * s + (top - low - 0.3 * s) * Math.pow(r(), 1.25); a.set((r() - 0.5) * 0.9, -1, (r() - 0.5) * 0.9 - 0.15); p.set(x, y, z);
    const k = 0.32 + 0.3 * r(); C.add(INDEX.orange[i % 3], p, a, s, o, 0.34 + 0.2 * r(), [k, k, k], r()); if (i % 3 === 0) W.tube([[x, y, z, 0.004], [x + 0.06, (y + 3.2) / 2, z + 0.03, 0.006], [x + 0.02, 3.25, z - 0.05, 0.008]], 3, '#8f9a70');
  }
  return { lod: { card: C.geometry(), wood: W.geometry() }, twigs: C.list };
}
export const kinds = () => { const { lod, twigs } = make(); return [{ lods: [lod], twigs, r: 4, y: 2.7, foot: 0 }]; };
export const looks = { card: { name: 'curtain', gloss: 0.02, through: 0.12, bend: 0.3, sway: 0.05, hide: 0 }, leaf: {}, bark: 'orange', sway: 0.05, flutter: 0, dist: [] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
