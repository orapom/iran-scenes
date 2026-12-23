// The minaret by Bab ar-Rahma, on the west side and joined to the wall (gone today): short and slim, one gallery seen in
// old-town-print-1926, a cone; 39 m (+/-2).
import { MOSQUE } from './plan.js';
import { KIND } from './materials.js';
import { turned, slab, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-minaret-rahma', name: { fa: 'منارهٔ باب‌الرحمه', en: 'Minaret of Bab ar-Rahma' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 4.4, d: 4.4, h: 39 },
  sources: ['src/scenes/medina/PLAN-1910.md'], budget: { tris: 5000 },
};
export function build(ctx) {
  const L = [slab(4.4, 18, 4.4, KIND.wash, 0.3, 2.4).translate(0, 8, 0), turned([[3, 17], [2.4, 18], [1.75, 19.4], [1.7, 19.6], [1.6, 23], [1.5, 26.8]], 8, KIND.wash, 0.2), turned([[1.5, 26.8], [1.7, 27.2], [1.72, 27.4], [2.05, 27.9], [2.3, 28.3], [2.35, 28.45], [1.2, 28.5]], 16, KIND.wash, 0.6), turned([[2.2, 28.4], [2.3, 28.4], [2.3, 29.5], [2.18, 29.5]], 16, KIND.wash, 0.3), turned([[1.2, 28.4], [1.16, 31.3], [1.32, 31.6], [1.34, 31.8]], 16, KIND.wash, 0.2), turned([[1.42, 31.75], [1.4, 31.9], [1.05, 33], [0.08, 37.7], [0.05, 37.9], [0.14, 38.1], [0.04, 38.4], [0.01, 39], [0, 39]], 14, KIND.lead, 12), slab(0.6, 1.6, 0.1, KIND.black).translate(0, 29.4, 1.2)];
  for (let i = 0; i < 16; i++) L.push(slab(0.5, 0.66, 0.05, KIND.dark).translate(0, 28.95, 2.27).rotateY((i + 0.5) / 16 * Math.PI * 2)); const [x, z] = MOSQUE.minarets.rahma; return finish(ctx, L.map((g) => g.translate(x, 0, z)), { amp: 0.02 });
}
