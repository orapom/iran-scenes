// The storm ditch along the mountain's foot: an open channel, 1.7 m wide in the north and 3 m in the narrow strip, between two low walls with pale
// copings. From above one sees the pale line of its far wall in the sun and the shaded bed before it; depth (about 1 m), walls and bed are inference.
import { Group } from 'three';
import { Kit, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { DITCH } from './north-plan.js';
import { northG, DITCH_DEEP } from './north-field.js';
import { h01 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/storm-ditch', name: { fa: 'آبراههٔ سیلاب پای کوه', en: 'Storm ditch at the mountain’s foot' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 205, d: 366, h: 22 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 24000 },
};
export function build(ctx) {
  const k = new Kit(), g = new Group(), L = lengthOf(DITCH), n = Math.round(L / 2.2), up = 0.16; let A = null;
  for (let i = 0; i <= n; i++) {
    const s = L * i / n, q = along(DITCH, s), a = along(DITCH, Math.max(0, s - 2)), b = along(DITCH, Math.min(L, s + 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = q[2] / 2, y = northG(q[0], q[1]);
    const P = (d, h) => { const x = q[0] + nx * d, z = q[1] + nz * d; return [x, (h < 0 ? y : northG(x, z)) + h, z]; }, r = 0.1 * h01(i, 3, 1);
    // from the lawn's side (d > 0) to the mountain's: way side, coping, wall, bed, wall, coping, path
    const R = { s, a0: P(w + 0.35, -0.5), a1: P(w + 0.35, up), a2: P(w, up), a3: P(w - 0.06, -DITCH_DEEP - 0.1), m1: P(w * 0.35, -DITCH_DEEP - 0.03 + r), m2: P(-w * 0.35, -DITCH_DEEP + 0.02 + r), b3: P(-w + 0.06, -DITCH_DEEP - 0.1), b2: P(-w, up), b1: P(-w - 0.35, up), b0: P(-w - 0.35, -0.5), c1: P(-w - 0.35, 0.06), c2: P(-w - 1.9, 0.06), c3: P(-w - 3.7, 0.0), c4: P(-w - 4.4, -0.5) };
    if (A) {
      const B = R, u = A.s, v = B.s, up2 = (p, o, d, e, c, kind, f = 0) => { k.of(kind).color(c); k.quad(p, o, d, e, [u, f], [v, f + Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2])]); };
      up2(A.a0, B.a0, B.a1, A.a1, '#ded3bd', 5); up2(A.a1, B.a1, B.a2, A.a2, '#fff6e2', 5); up2(B.a3, A.a3, A.a2, B.a2, '#cfc6b4', 5); up2(A.b3, B.b3, B.b2, A.b2, '#d6ccb8', 5); up2(A.b2, B.b2, B.b1, A.b1, '#fff6e2', 5); up2(B.b0, A.b0, A.b1, B.b1, '#ded3bd', 5);
      const bed = ['#a3967c', '#988a70', '#ab9c80'][i % 3]; up2(A.a3, B.a3, B.m1, A.m1, bed, 5); up2(A.m1, B.m1, B.m2, A.m2, bed, 7); up2(A.m2, B.m2, B.b3, A.b3, bed, 5);
      up2(A.c1, B.c1, B.c2, A.c2, '#f0dfc0', 5); up2(A.c2, B.c2, B.c3, A.c3, '#ecd2ae', 5); up2(A.c3, B.c3, B.c4, A.c4, '#e6c8a0', 5);
    } else { k.of(0).color('#ffffff'); k.quad(R.b3, R.a3, R.a2, R.b2); }
    if (i === n) { k.of(0).color('#ffffff'); k.quad(R.a3, R.b3, R.b2, R.a2); }
    A = R;
  }
  g.add(k.mesh(stone(ctx), 'storm-ditch')); return g;
}
