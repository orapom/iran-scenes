// The two northern minarets of the Ottoman mosque, Sulaymaniyya and Majidiyya (gone today): slim white shafts of the Turkish kind with three
// corbelled galleries and a tall lead cone. Heights from old-town-print-1926 (camera solved, +/-3 m); drawn once for both.
import { MOSQUE } from './plan.js';
import { KIND } from './materials.js';
import { turned, slab, prism, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-minaret-north', name: { fa: 'مناره‌های سلیمانیه و مجیدیه', en: 'The Sulaymaniyya and Majidiyya minarets' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 5, d: 5, h: 61 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'places/prophets-mosque/NOTES.md#about-1910'], budget: { tris: 30000 },
};
const HIGH = { sulaymaniyya: { g: [29.8, 37.6, 44.9], cone: 49.7, tip: 58 }, majidiyya: { g: [32, 40.4, 48.3], cone: 52.7, tip: 61 } };
export function pieces({ g, cone, tip }, wide = 1) {
  const L = [], n = 20, r = (y) => (2.05 - 0.62 * Math.min(1, Math.max(0, (y - 19) / (cone - 19)))) * wide;
  L.push(slab(5, 16.5, 5, KIND.wash, 0.25, 2.4).translate(0, 7.8, 0), slab(5.3, 0.35, 5.3, KIND.wash, 0.3).translate(0, 15.9, 0), turned([[3.3, 16], [2.9, 17], [2.2, 18.8], [2.12, 19.2], [2.12, 19.5], [r(19.6), 19.6]], 8, KIND.wash, 0.3));
  let y0 = 19.5; for (const y of g) {   // shaft, three rows of corbels, floor, pierced rail with posts, a door
    const R = r(y) + 0.95; L.push(turned([[r(y0), y0], [r((y0 + y) / 2), (y0 + y) / 2], [r(y), y - 1.7]], n, KIND.wash, 0.15), turned([[r(y), y - 1.7], [r(y) + 0.22, y - 1.35], [r(y) + 0.22, y - 1.2], [r(y) + 0.5, y - 0.8], [r(y) + 0.5, y - 0.65], [R, y - 0.2], [R + 0.06, y], [R - 0.02, y + 0.02], [r(y) - 0.02, y + 0.03]], n, KIND.wash, 0.6));
    for (let t = 0; t < 3; t++) for (let i = 0; i < n; i++) { const a = (i + 0.5 * (t % 2)) / n * Math.PI * 2, q = r(y) + 0.16 + t * 0.27; L.push(slab(0.2, 0.3, 0.2, KIND.wash, 0.7).translate(0, y - 1.35 + t * 0.42, q).rotateY(a)); }
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; L.push(slab(0.13, 1.1, 0.1, KIND.wash, 0.3).translate(0, y + 0.55, R - 0.06).rotateY(a), slab(R * 0.24, 0.75, 0.05, KIND.dark).translate(0, y + 0.5, R - 0.09).rotateY(a + Math.PI / n)); } L.push(turned([[R - 0.14, y + 1.02], [R + 0.02, y + 1.02], [R + 0.02, y + 1.16], [R - 0.14, y + 1.16]], n, KIND.wash, 0.3), slab(0.62, 1.7, 0.1, KIND.black).translate(0, y + 0.88, r(y) * 0.99).rotateY(g.indexOf(y) * 1.7)); y0 = y; }
  L.push(turned([[r(y0), y0], [r(cone), cone - 0.5], [r(cone) + 0.2, cone - 0.25], [r(cone) + 0.22, cone]], n, KIND.wash, 0.2)); for (let i = 0; i < 6; i++) L.push(slab(0.34, 0.9, 0.08, KIND.black).translate(0, cone - 2.1, r(cone) * 1.0).rotateY(i / 6 * Math.PI * 2 + 0.2));
  L.push(turned([[r(cone) + 0.3, cone - 0.05], [r(cone) + 0.32, cone + 0.05], [r(cone) * 0.86, cone + 1.3], [0.10, tip - 1.6], [0.05, tip - 1.4]], 16, KIND.lead, 12), turned([[0.05, tip - 1.45], [0.17, tip - 1.2], [0.05, tip - 0.95], [0.12, tip - 0.75], [0.03, tip - 0.5], [0.02, tip], [0, tip]], 8, KIND.brass)); return L;
}
export function build(ctx) { return finish(ctx, Object.entries(HIGH).flatMap(([k, h]) => pieces(h).map((g) => g.translate(MOSQUE.minarets[k][0], 0, MOSQUE.minarets[k][1]))), { amp: 0.02 }); }
