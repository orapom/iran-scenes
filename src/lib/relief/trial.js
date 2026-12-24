// The method's trial piece: 2.2 x 2.4 m of the second relief of Tang-e Chogan (the kneeling man before the king's horse, two courtiers), drawn after eight photos in drawn/trial.relief.
// It stands here for the part viewer and as an example; no scene uses it.
import { loadRelief } from './relief.js';

export const meta = {
  id: 'shared/relief-trial', name: { fa: 'نمونهٔ نقش‌برجستهٔ کشیده‌شده از روی اصل', en: 'Relief drawn after the original (trial)' }, kind: 'relief', place: 'shared', made: 'code', generator: 'src/lib/relief/bake/relief.py',
  size: { w: 2.2, d: 0.34, h: 2.4 }, sources: ['src/lib/relief/README.md#sources'], budget: { tris: 75000 },
};
export async function build() {
  const G = loadRelief({ far: () => import('./drawn/trial-far.js'), near: () => import('./drawn/trial-near.js') }, { place: (x, y, z) => [x - 1.1, y, z] }); const R = await G.userData.load('near'); R.userData.show(0); return G;
}
