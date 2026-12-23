// The houses of old Medina by the texts and pictures (old-town-print-1926, old-roof-1908): two and three storeys, dark lava stone below, brick or
// lime above, flat roofs behind uneven parapets, roof rooms, plank shutters, wooden lattice bays on beams. Thirteen makes, each near and far.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KIND } from './materials.js';
import { PlaneGeometry } from 'three';
import { slab, tag, finish } from './masonry.js';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-house-kinds', name: { fa: 'خانه‌های کهن مدینه', en: 'Old houses of Medina' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 176, d: 13, h: 14 },
  sources: ['src/scenes/medina/PLAN-1910.md#2-the-town-between-the-mosque-and-al-baqi', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 16000 },
};
export const HOUSES = [[9, 11, 2, 'basalt', 'basalt'], [8, 10, 3, 'basalt', 'earthen'], [11, 9, 2, 'earthen', 'earthen'], [10, 12, 3, 'basalt', 'earthen'], [7.5, 9, 3, 'basalt', 'basalt'], [12, 11, 2, 'basalt', 'wash'], [9, 9, 2, 'basalt', 'earthen'], [10, 10, 3, 'basalt', 'basalt'], [8, 12, 2, 'basalt', 'earthen'], [11, 12, 3, 'basalt', 'basalt'], [9.5, 10, 4, 'basalt', 'earthen'], [13, 7, 1, 'earthen', 'earthen'], [8, 6.5, 1, 'basalt', 'earthen']];
// w across the front (+z), d deep, n storeys, the stuff of the ground floor and of what is above
export function house([w, d, n, lower, upper], seed, near) {
  const r = rng(seed * 97 + 5), L = [], S = 3.5, h0 = 3.9, H = h0 + (n - 1) * S, a = r(), A = KIND[lower], B = KIND[upper], box = (x, y, z, sx, sy, sz, k, t = a, len = 0) => L.push(slab(sx, sy, sz, k, t, len).translate(x, y, z)), len = 0;
  box(0, h0 / 2 - 0.5, 0, w, h0 + 1, d, A, a, len); const jut = lower !== upper ? 0.08 : 0; box(0, (h0 + H) / 2, 0, w + jut * 2, H - h0, d + jut * 2, B, a, len);
  // the parapet: four walls of their own heights, one stepped, the roof's beam ends under it, a room or two on the roof
  const hp = [0, 1, 2, 3].map(() => 0.75 + r() * 0.9), t = 0.32; for (const [i, s] of [[0, 1], [1, -1]]) { box(0, H + hp[i] / 2 - 0.05, s * (d / 2 - t / 2 + jut), w + jut * 2, hp[i], t, B, a, len); box(s * (w / 2 - t / 2 + jut), H + hp[i + 2] / 2 - 0.05, 0, t, hp[i + 2], d, B, a, len); }
  box((r() - 0.5) * w * 0.5, H + hp[0] + 0.2, d / 2 - t / 2 + jut, w * 0.35, 0.5, t, B); box(0, H + 0.02, 0, w - 0.4, 0.1, d - 0.4, KIND.wash, 0.8);
  const dusty = r(); if (dusty < 0.6) L.at(-1).attributes.aK.array.forEach((v, i, A) => { if (i % 3 === 0) A[i] = KIND.earthen; }); if (n > 1 || r() < 0.3) { const rx = (r() < 0.5 ? -1 : 1) * w * 0.22, rw = w * (0.38 + r() * 0.15), rd = d * (0.3 + r() * 0.25), rz = -d / 2 + rd / 2 + 0.1; box(rx, H + 1.35, rz, rw, 2.7, rd, B, a, len); box(rx, H + 2.75, rz, rw + 0.25, 0.16, rd + 0.25, KIND.wash, 0.7); box(rx, H + 1.1, rz + rd / 2, 0.9, 1.9, 0.08, KIND.black); if (r() < 0.6) box(-rx, H + 1, -d / 2 + 1.4, 2.4, 2, 2.4, B, a);
    // screens of palm rib round where people slept in summer, a mat awning on poles, a stair's hood
    const q = r(); if (q < 0.45) { const sw = w * 0.4, sd = d * 0.32; box(-rx * 0.9, H + 0.95, d * 0.2 + sd / 2, sw, 1.8, 0.05, KIND.lattice); box(-rx * 0.9 + sw / 2, H + 0.95, d * 0.2, 0.05, 1.8, sd, KIND.lattice); } else if (q < 0.75) { L.push(slab(w * 0.42, 0.05, d * 0.3, KIND.lattice).rotateX(0.09).translate(-rx * 0.9, H + 2.1, d * 0.18)); for (const u of [-1, 1]) for (const v of [-1, 1]) box(-rx * 0.9 + u * w * 0.19, H + 1.05, d * 0.18 + v * d * 0.13, 0.08, 2.1, 0.08, KIND.wood); } }
  // openings: on the front and the back rows of shuttered windows and one or two lattice bays; the sides nearly blind
  if (!near) { for (const f of [1, -1]) for (let s = 0; s < n; s++) for (let c = 0; c < 3; c++) if (r() < 0.75) { const bay = s && r() < 0.3, x = (c - 1) * w / 3 + (r() - 0.5) * 0.6, y = s ? h0 + (s - 1) * S + 1.75 : 1.6, k = r() < 0.5 ? KIND.black : KIND.wood; if (bay) box(x, y, f * (d / 2 + jut + 0.4), 1.8, 2.3, 0.9, KIND.lattice); else L.push(tag(new PlaneGeometry(0.95, s ? 1.6 : 2.2).rotateY(f > 0 ? 0 : Math.PI).translate(x, y, f * (d / 2 + jut + 0.04)), k, 9)); } return mergeGeometries(L); }
  for (const f of [1, -1]) { const z = f * (d / 2 + jut), m = Math.max(2, Math.floor(w / 2.7)); for (let s = 0; s < n; s++) { const y = s ? h0 + (s - 1) * S + 1.75 : 2.4; for (let c = 0; c < m; c++) { const x = (c + 0.5 - m / 2) * w / m + (r() - 0.5) * 0.3, q = r(); if (!s && q < 0.45) continue;
        if (s && q < 0.34) {   // a wooden bay on beam ends: lattice, a sill, a sloping hood
          const bw = 1.7 + r() * 0.6, bh = 2.5; box(x, y, z + f * 0.45, bw, bh, 0.9, KIND.lattice); box(x, y - bh / 2, z + f * 0.5, bw + 0.2, 0.14, 1.05, KIND.wood); box(x, y + bh / 2 + 0.06, z + f * 0.55, bw + 0.35, 0.12, 1.25, KIND.wood); if (near) { box(x, y - 0.25, z + f * 0.92, bw, 0.1, 0.06, KIND.wood); for (const v of [-0.5, 0, 0.5]) box(x + v * bw, y, z + f * 0.92, 0.09, bh, 0.06, KIND.wood); for (const v of [-0.38, 0.38]) box(x + v * bw, y - bh / 2 - 0.22, z + f * 0.35, 0.16, 0.3, 0.8, KIND.wood); }
        } else if (q < 0.9) { const ww = s ? 0.95 : 0.6, wh = s ? 1.6 : 0.6; box(x, y, z, ww, wh, 0.08, r() < 0.55 ? KIND.black : KIND.wood, 9); if (near) { box(x, y - wh / 2 - 0.06, z + f * 0.05, ww + 0.25, 0.1, 0.2, KIND.wash, 0.4); box(x, y + wh / 2 + 0.08, z + f * 0.03, ww + 0.3, 0.14, 0.12, KIND.wood); if (r() < 0.5) box(x + ww * 0.75, y, z + f * 0.06, ww / 2, wh, 0.05, KIND.wood); } } } }
    const dx = (r() - 0.5) * w * 0.5; box(dx, 1.2, z, 1.35, 2.5, 0.1, KIND.wood); if (near) { box(dx, 2.6, z + f * 0.05, 1.9, 0.3, 0.2, KIND.pale); if (r() < 0.6) for (let k = 0; k < Math.floor(w / 0.9); k++) box(-w / 2 + 0.5 + k * 0.9, H - 0.25, z + f * 0.15, 0.13, 0.13, 0.35, KIND.wood); } }
  for (const f of [1, -1]) for (let s = 1; s < n; s++) for (let c = 0; c < 2; c++) if (r() < 0.6) box(f * (w / 2 + jut), h0 + (s - 1) * S + 1.9, (c - 0.5) * d * 0.45 + (r() - 0.5), 0.08, 1.2, 0.75, r() < 0.6 ? KIND.black : KIND.wood);
  return mergeGeometries(L);
}
export function build(ctx) { return finish(ctx, HOUSES.map((h, i) => house(h, i, true).translate((i - 6) * 13.5, 0, 0)), { amp: 0.05 }); }
