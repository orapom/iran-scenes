// The Friday Gate (Bab al-Jum'a, also Gate of al-Baqi): two massive towers close together with an arched way between them, as a visitor of 1853
// writes and as the Syrian gate looks in old-town-print-1926. Its painted bands of 1853 are not shown: their state about 1910 is unknown.
// The text over the arch is known only in its sense: a plain band.
import { TOWN_GATE as T, rad } from './plan.js';
import { KIND } from './materials.js';
import { Shape, Path, panel, arch, rect, slab, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-friday-gate', name: { fa: 'دروازهٔ جمعه', en: 'The Friday Gate' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 17, d: 7.5, h: 16 },
  sources: ['src/scenes/medina/PLAN-1910.md#2-the-town-between-the-mosque-and-al-baqi'], budget: { tris: 9000 },
};
export function build(ctx) {
  const L = [], H = 13.4;
  for (const s of [-1, 1]) { const x = s * 5.4; L.push(slab(6.2, H + 2, 7, KIND.earthen, 0.5, 1.6).translate(x, H / 2 - 1, 0)); L.push(slab(7, 1.9, 7.8, KIND.earthen, 0.3, 1.8).translate(x, H + 0.75, 0));
    for (let e = 0; e < 4; e++) for (let k = 0; k < 5; k++) { const v = (k - 2) * 1.45, [a, b, r] = [[v, 3.65, 0], [3.25, v, 1.571], [v, -3.65, 0], [-3.25, v, 1.571]][e], q = new Shape(); if (Math.abs(a) > 3.4) continue; [[-0.42, -0.1], [0.42, -0.1], [0.42, 0.55], [0, 1.1], [-0.42, 0.55]].forEach(([u, w], i) => q[i ? 'lineTo' : 'moveTo'](u, w)); L.push(panel(q, 0.42, { bevel: 0, len: 0, kind: KIND.earthen, a: 0.3 }).translate(0, 0, 0.2).rotateY(r).translate(x + a, H + 1.7, b)); if (e !== 2) L.push(slab(e % 2 ? 0.5 : 0.42, 0.9, e % 2 ? 0.42 : 0.5, KIND.earthen, 0.8).translate(x + a * (e % 2 ? 0.97 : 1), H - 0.6, b * (e % 2 ? 1 : 0.97))); }
    for (const y of [5.2, 9.4]) L.push(slab(0.26, 1.1, 0.1, KIND.black).translate(x, y, 3.5)); L.push(slab(0.12, 0.12, 7.1, KIND.wash, 0.4).translate(x, 11.2, 0)); }
  const s = new Shape(), o = new Path(); rect(s, -2.6, -1.4, 2.6, 10.6); arch(o, 3.9, -0.6, 6, 1.15); s.holes.push(o); L.push(panel(s, 0.8, { kind: KIND.earthen, a: 0.2, len: 1.2 }).translate(0, 0, 2.4));
  const d = new Shape(), p = new Path(); rect(d, -2.3, -1.4, 2.3, 8.6); arch(p, 3, -0.6, 3.3, 1); d.holes.push(p); L.push(panel(d, 0.5, { kind: KIND.basalt, a: 0.1, len: 1.2 }).translate(0, 0, 1.4), slab(3, 0.7, 0.12, KIND.pale, 0.2).translate(0, 5.9, 1.42), slab(4.8, 11.6, 4, KIND.earthen, 0.4, 2).translate(0, 4.8, -1.4), slab(5.4, 0.35, 5.6, KIND.wash, 0.6).translate(0, 10.6, 0.2));
  for (const q of [-1, 1]) L.push(slab(1.46, 4.9, 0.14, KIND.wood).translate(q * 0.75, 1.9, 0.84)); for (let i = 0; i < 6; i++) L.push(slab(2.9, 0.09, 0.05, KIND.dark).translate(0, 0.3 + i * 0.75, 0.93));
  const g = finish(ctx, L, { amp: 0.07 }); g.rotation.y = Math.PI - rad(T.bearing) + 0; g.position.set(T.x, 0, T.z); g.name = 'friday-gate'; return g;
}
