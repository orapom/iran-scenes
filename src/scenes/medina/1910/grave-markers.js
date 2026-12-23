// The particular markers round the close photograph's view (old-commons-khalili), at places read from it (C): little vaulted tombs with a
// pointed front, a plain block with two slots, a kerbed platform with three stones before the door, an open iron canopy. No writing.
import { Shape, Path, panel, arch, slab, turned, finish } from './masonry.js';
import { height } from './plan.js';
import { KIND } from './materials.js';
export const meta = {
  id: 'baqi/old-grave-markers', name: { fa: 'نشانه‌های قبور کنار بقعهٔ امامان', en: "Grave markers by the Imams' tomb" }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 76, d: 66, h: 7.5 },
  sources: ['places/baqi/NOTES.md#about-1910'], budget: { tris: 16000 },
};
export function build(ctx) {
  const L = [], y0 = (x, z) => height(x, z), put = (g, x, z, rot, y = y0(x, z)) => L.push(g.rotateY(rot).translate(x, y, z));
  const vault = (x, z, rot, s = 1) => { const f = new Shape(), h = new Path(); arch(f, 1.5 * s, -0.4, 0.75 * s, 1.35); arch(h, 0.42 * s, 0.25 * s, 0.95 * s, 1.3); f.holes.push(h); put(panel(f, 0.22, { bevel: 0.03, seg: 1, len: 0, a: 0.2 }), x, z, rot); const b = new Shape(); arch(b, 1.36 * s, -0.4, 0.62 * s, 1.15); put(panel(b, 2.2 * s, { bevel: 0.04, seg: 1, len: 0.8, a: 0.8 }).translate(0, 0, -0.2), x, z, rot); put(slab(0.4 * s, 0.7 * s, 0.05, KIND.black).translate(0, 0.75 * s, -0.17), x, z, rot); put(turned([[0.16, 0], [0.16, 0.08], [0.09, 0.12], [0.15, 0.2], [0.08, 0.3], [0.1, 0.36], [0.03, 0.5], [0, 0.52]].map(([r, y]) => [r * s, y * s]), 8, KIND.wash, 0.2).translate(0, 1.72 * s, -0.12), x, z, rot); };
  vault(265.6, 0.6, -0.9); vault(262, -26, 0.4, 0.8); vault(312, -12, 2.2, 0.8); vault(330, 40, 1.2, 0.85); vault(338, 2, 1.9, 0.75);
  // a plain block with two slots, a pillar stone, the kerbed platform before the door with its three small stones
  put(slab(1.9, 1.3, 0.9, KIND.wash, 0.7, 0.8).translate(0, 0.35, 0), 271.6, 6.9, 0.8); for (const s of [-0.45, 0.35]) put(slab(0.26, 0.8, 0.06, KIND.black).translate(s, 0.5, 0.46), 271.6, 6.9, 0.8);
  put(slab(3.4, 0.62, 2.0, KIND.rubble, 0.9, 0.7).translate(0, 0.16, 0), 266.2, 7.8, 0.62); for (const [x, z, h] of [[-0.9, 0.1, 0.7], [0.5, -0.1, 0.95], [1.05, 0.2, 0.75]]) put(slab(0.24, h, 0.12, KIND.wash, 0.1, 0.4).translate(x, 0.45 + h / 2, z), 266.2, 7.8, 0.62);
  put(slab(0.34, 1.3, 0.34, KIND.wash, 0.6, 0.5).translate(0, 0.5, 0), 263.4, -0.9, 0.4); put(slab(0.46, 0.12, 0.46, KIND.wash, 0.3).translate(0, 1.18, 0), 263.4, -0.9, 0.4);
  // the open iron canopy east of the great tomb: on its line in the close photograph, at a distance read from its height (D): a low railing on a base, eight hoops to a crescent
  const cx = 325, cz = 30, cy = y0(cx, cz), iron = []; for (let i = 0; i < 44; i++) { const t = i / 44, e = Math.floor(t * 4), u = (t * 4 - e) * 5 - 2.5, [x, z] = [[u, -2.5], [2.5, u], [-u, 2.5], [-2.5, -u]][e]; iron.push(slab(0.03, 1.25, 0.03, KIND.lead).translate(x, 2.2, z)); } for (const y of [1.7, 2.7]) for (const s of [-1, 1]) iron.push(slab(5.1, 0.05, 0.04, KIND.lead).translate(0, y, s * 2.5), slab(0.04, 0.05, 5.1, KIND.lead).translate(s * 2.5, y, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 0; k < 9; k++) { const P = (t) => [2.45 * Math.pow(Math.cos(t * Math.PI / 2), 0.55) * (1 + 0.12 * Math.sin(t * Math.PI)), 2.8 + 2.7 * Math.pow(t, 1.25)], [r0, h0] = P(k / 9), [r1, h1] = P((k + 1) / 9), l = Math.hypot(r1 - r0, h1 - h0); iron.push(slab(0.028, l, 0.028, KIND.lead).rotateZ(-Math.atan2(r1 - r0, h1 - h0)).translate((r0 + r1) / 2, (h0 + h1) / 2, 0).rotateY(a)); } }
  iron.push(turned([[0.12, 5.45], [0.14, 5.6], [0.04, 5.7], [0.03, 6.1], [0, 6.12]], 8, KIND.lead), slab(5.4, 1.6, 5.4, KIND.rubble, 0.8, 1).translate(0, 0.7, 0)); iron.forEach((g) => L.push(g.translate(cx, cy, cz)));
  return finish(ctx, L.map((g) => { const p = g.attributes.position, K = g.attributes.aK; if (K.getX(0) === 0 || K.getX(0) === 8) for (let i = 0; i < K.count; i++) K.setZ(i, height(p.getX(i), p.getZ(i))); return g; }), { amp: 0.02 });
}
