// The court's paving: large, irregular, worn flags in front of the wings, on the walks beside the channel and on the two cross paths.
// Every flag is its own stone (0.6-1.6 m): courses of uneven depth, slanted joints, chipped corners, a worn arris, a slight tilt and tone,
// and an earth joint of 1-4 cm with some grass (r0103, r0132, r0149; the long flags of the walks, r0140).
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';
import { bedCenter, bedWidth, channel, plots } from '../courtyard-layout.js';
import { wornFlag, jointEarth } from '../materials/worn-flag.js';

export const meta = {
  id: 'arg-karim-khan/court-flags', name: { fa: 'سنگ‌فرش حیاط', en: 'Flagstones of the court' },
  kind: 'terrain', place: 'arg-karim-khan', made: 'code', size: { w: 72.8, d: 93.6, h: .03 },
  sources: ['inventory #21: r0103, r0132, r0149 (flags in front of the wings)', 'r0140 (the walks beside the channel)'], budget: { tris: 200000 },
};
const JOINT = -.02;
const outer = bedCenter + bedWidth / 2, inner = channel.width / 2, west = plots.at(-1).west, east = plots[0].east;
// [x0, x1, z0, z1, courses along ('x' or 'z'), course depths, flag lengths]
export const FIELDS = [
  [outer, 36.42, -46.82, 46.82, 'z', [.62, 1.15], [.75, 1.6]], [-36.42, -outer, -46.82, 46.82, 'z', [.62, 1.15], [.75, 1.6]],
  [-outer, outer, -46.82, -west, 'x', [.62, 1.15], [.75, 1.6]], [-outer, outer, -east, 46.82, 'x', [.62, 1.15], [.75, 1.6]],
  ...[1, -1].map((s) => [Math.min(s * inner, s * (inner + 1.42)), Math.max(s * inner, s * (inner + 1.42)), -west, -east, 'z', [.62, .8], [1.1, 2.1]]),
  ...plots.slice(0, -1).flatMap((p, i) => [1, -1].map((s) => [Math.min(s * (inner + 1.42), s * outer), Math.max(s * (inner + 1.42), s * outer), -plots[i + 1].east, -p.west, 'x', [.68, .82], [.8, 1.7]])),
];

export function build(ctx, all = false, M = null) {
  const r = rng(2107), pos = [], nor = [], col = [], root = new Group(); root.name = 'Court paving';
  const tri = (a, b, c, k) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
    for (const [p, dark] of [[a, k[3]], [b, k[4]], [c, k[5]]]) { pos.push(...p); nor.push(...n); col.push(k[0] * dark, k[1] * dark, k[2] * dark); }
  };
  // one flag from its four corners (counter-clockwise from above)
  function flag(q) {
    const cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2, gap = .007 + .016 * r() * r(), tone = 1 + (r() - .5) * .3, warm = (r() - .5) * .07;
    const y0 = -.007 + .011 * r(), tx = (r() - .5) * .009, tz = (r() - .5) * .009, top = (x, z) => y0 + tx * (x - cx) + tz * (z - cz);
    const ring = [], wear = .006 + .012 * r();
    q.forEach((p, i) => {      // each corner chipped by its own amount, each side a little bowed
      const a = q[(i + 3) % 4], b = q[(i + 1) % 4], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), c = .025 + (r() < .16 ? .13 * r() : .035 * r());
      ring.push([p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la], [p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb]);
      for (const t of [.3, .52, .76]) { const bow = (r() - .62) * .036; ring.push([p[0] + (b[0] - p[0]) * t + bow * (b[1] - p[1]) / lb, p[1] + (b[1] - p[1]) * t - bow * (b[0] - p[0]) / lb]); }
    });
    const shrink = (d) => ring.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [x + (cx - x) * d * 1.3 / l, z + (cz - z) * d * 1.3 / l]; });
    const low = shrink(gap), high = shrink(gap + wear), k = [tone * (1 + warm), tone, tone * (1 - warm)], n = ring.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, A = [low[i][0], JOINT, low[i][1]], B = [low[j][0], JOINT, low[j][1]], C = [high[j][0], top(...high[j]), high[j][1]], D = [high[i][0], top(...high[i]), high[i][1]];
      tri(A, B, C, [...k, .68, .68, .96]); tri(A, C, D, [...k, .68, .96, .96]);
      tri([cx, y0, cz], D, C, [...k, 1.03, .95, .95]);
    }
  }
  const wet = (x, z) => (Math.abs(x) < inner - .1 && z > -west - 7 && z < -east) || (Math.abs(x) < channel.basinWidth / 2 - .2 && z < -west - .2 && z > -west - channel.basinDepth + .2);
  for (const [x0, x1, z0, z1, along, deep, long] of all ? FIELDS : [[-3, 3, -3, 3, 'x', [.62, 1.15], [.75, 1.6]]]) {
    const U = along === 'x' ? [x0, x1] : [z0, z1], V = along === 'x' ? [z0, z1] : [x0, x1], P = (u, v) => (along === 'x' ? [u, v] : [v, u]);
    const cuts = [V[0]]; while (cuts.at(-1) < V[1] - deep[0] * .5) cuts.push(cuts.at(-1) + deep[0] + (deep[1] - deep[0]) * r());
    const f = (V[1] - V[0]) / (cuts.at(-1) - V[0]); cuts.forEach((c, i) => { cuts[i] = V[0] + (c - V[0]) * f; });
    // the joint between two courses wanders a little, the same for the flags on both sides
    const waves = cuts.map((c, i) => (i && i < cuts.length - 1 ? [r() * 6, r() * 6, .035] : [0, 0, 0])), line = (i, u) => cuts[i] + waves[i][2] * (Math.sin(u * .9 + waves[i][0]) + .6 * Math.sin(u * 2.3 + waves[i][1]));
    for (let i = 1; i < cuts.length; i++) {
      let u = U[0] - r() * .5, s0 = 0;
      while (u < U[1]) {
        const w = long[0] + (long[1] - long[0]) * r(), s1 = (r() - .5) * .14; let e = u + w; if (e > U[1] - .4) e = U[1] + .02;
        const a = Math.max(U[0], u), q = [P(a - s0, line(i - 1, a)), P(e - s1, line(i - 1, e)), P(e + s1, line(i, e)), P(a + s0, line(i, a))];
        const mid = P((a + e) / 2, (cuts[i - 1] + cuts[i]) / 2);
        if (!all || !wet(...mid)) {
          // now and then a broad flag has cracked across
          const parts = r() < .09 && e - a > 1 ? [[0, .5 + .2 * (r() - .5)], [null, 1]] : [[0, 1]];
          let from = 0; for (const [, to] of parts) { const mix = (p, o, t) => [p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t]; const piece = [mix(q[0], q[1], from), mix(q[0], q[1], to), mix(q[3], q[2], to), mix(q[3], q[2], from)]; flag(along === 'x' ? piece.reverse() : piece); from = to; }
        }
        u = e; s0 = s1;
      }
    }
  }
  const g = new BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new Float32BufferAttribute(a, 3));
  g.setAttribute('uv', new Float32BufferAttribute(Array.from({ length: pos.length / 3 }, (_, i) => [pos[i * 3] / 3.1, pos[i * 3 + 2] / 3.1]).flat(), 2));
  const finish = (k, m) => (M ? M.finish(k, m) : m), flags = new Mesh(g, finish('flag', wornFlag())); flags.name = 'Court flags';
  const e = new PlaneGeometry(all ? 72.84 : 6, all ? 93.64 : 6).rotateX(-Math.PI / 2).translate(0, JOINT, 0), uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, e.attributes.position.getX(i) / 2.3, e.attributes.position.getZ(i) / 2.3);
  const earth = new Mesh(e, finish('joint', jointEarth())); earth.name = 'Court joints';
  for (const m of [earth, flags]) { m.receiveShadow = true; root.add(m); }
  root.userData.ground = [earth, flags];
  return root;
}
