// Things lying and standing in the palace today: the big moulded blocks and rough slabs in the mosaic court (f190), the
// information boards on slanted stands (f183, f182), a few stones along the paths.
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, Vector3 } from 'three';
import { makeBuf, frame, mix, tone, GREY } from '../temple/geom.js';
import { mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-props', name: { fa: 'سنگ‌های افتاده و تابلوهای راهنما', en: 'Palace: fallen blocks and information boards' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 60, d: 40, h: 1.1 },
  sources: ['f190', 'f183', 'f182'],
  budget: { tris: 8000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-props'; if (ctx.era === 'complete') return G;
  const B = makeBuf(), r = mulberry(3391);
  const lie = (x, z, l, w, h, a, tilt = 0, y = 0) => { const F = frame([x, y - 0.04, z], [Math.cos(a), tilt, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], [0, 1, 0]); F.U.normalize(); F.N.crossVectors(F.U, F.V).normalize(); if (F.N.y < 0) F.N.negate(); B.block(F, -l / 2, l / 2, -w / 2, w / 2, h + 0.08, h, mix(mix(tone(r), [0.86, 0.74, 0.56], 0.45), GREY, 0.12), { rnd: r, chip: 0.7, rough: 0.85, ch: 0.05 }); };
  // the two courses of a moulded block by the court's entrance, the slabs opposite (f190)
  lie(-30.2, -25.4, 1.86, 0.84, 0.5, 0.1); lie(-30.17, -25.4, 1.68, 0.74, 0.1, 0.1, 0, 0.5); lie(-30.15, -25.42, 1.95, 0.9, 0.13, 0.11, 0, 0.58); lie(-30.12, -25.4, 2.16, 1.02, 0.27, 0.1, 0.012, 0.69);
  for (const q of [[-36.5, -24.2, 1.2, 0.8, 0.62, 0.3], [-37.7, -25.8, 1.3, 1.1, 0.8, 1.2, 0.2], [-36.2, -26.3, 1.0, 0.9, 0.7, 2.1, -0.15], [-35.4, -22.6, 0.65, 0.5, 0.42, 0.9], [-37.8, -22.2, 0.7, 0.5, 0.36, 2.6], [-38.9, -24.6, 0.9, 0.7, 0.5, 0.2, 0.1], [-33.4, 1.9, 0.8, 0.5, 0.4, 0.4], [38.2, -2.4, 0.9, 0.6, 0.4, 0.7], [42.9, 3.3, 0.7, 0.5, 0.35, 1.9], [27.8, 3.2, 0.8, 0.5, 0.4, 1.4]]) lie(...q);
  const m = B.mesh(ctx.ashlar); m.name = 'palace-blocks'; G.add(m);
  const steel = new MeshStandardMaterial({ color: 0x9a9c9c, roughness: 0.4, metalness: 0.6 }), face = new MeshStandardMaterial({ color: 0xd9dcd8, roughness: 0.5 });
  for (const [x, z, a] of [[-25.7, -25.6, 1.3], [2.4, -18.6, 0], [-28.2, -28.4, 0.6], [36, 9.6, 3.1]]) { const s = new Group(); const p = new Mesh(new BoxGeometry(0.07, 0.95, 0.07), steel); p.position.y = 0.47; const b = new Mesh(new BoxGeometry(0.85, 0.03, 0.55), face); b.position.y = 1.0; b.rotation.x = 0.45; const e = new Mesh(new BoxGeometry(0.89, 0.02, 0.59), steel); e.position.y = 0.985; e.rotation.x = 0.45; s.add(p, b, e); s.position.set(x, 0, z); s.rotation.y = a; for (const o of s.children) { o.castShadow = o.receiveShadow = true; } G.add(s); }
  void Vector3; return G;
}
