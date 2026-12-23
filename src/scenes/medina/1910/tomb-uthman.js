// Uthman's tomb at the east end, after old-madain-uthman (one site's caption; NOTES.md): a square block with slim round corner turrets under
// small caps, a middle part standing forward with a tall, deep, pointed recess and a low door, pointed merlons, two tiers of windows,
// high rounded quarter-arches, a dome. Size and crown from old-commons-before (13 m across, crown 14 m over its ground).
import { UTHMAN as T, rad, height } from './plan.js';
import { KIND } from './materials.js';
import { Shape, Path, panel, arch, rect, slab, turned, prism, dome, finial, flyer, face, radial, finish } from './masonry.js';
import { door } from './doors.js';
export const meta = {
  id: 'baqi/old-tomb-uthman', name: { fa: 'بقعهٔ عثمان', en: "Uthman's tomb" }, kind: 'building', place: 'baqi', made: 'code', size: { w: 13, d: 14, h: 15.6 },
  sources: ['src/scenes/baqi/PLAN.md#32-the-buildings', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 50000 },
};
const H = T.w / 2, TOP = 5.9, A = 4.4, T1 = 8.5, T2 = 10.15;
const merlons = (s, x0, x1, n) => { const p = (x1 - x0) / n; for (let k = n - 1; k >= 0; k--) { const c = x0 + (k + 0.5) * p; for (const [u, v] of [[0.44, 0.05], [0.40, 0.24], [0.22, 0.34], [0, 0.56], [-0.22, 0.34], [-0.40, 0.24], [-0.44, 0.05]]) s.lineTo(c + u * p, TOP + v); } };
export function build(ctx) {
  const L = [], s8 = A * 2 * Math.tan(Math.PI / 8);
  for (let i = 0; i < 4; i++) {
    const b = T.door + i * 90, s = new Shape(); s.moveTo(-H, -1.6); s.lineTo(H, -1.6); s.lineTo(H, TOP); merlons(s, -H, H, 17); s.lineTo(-H, TOP);
    if (i === 0) { const h = new Path(); rect(h, -1.35, -1, 1.35, 5.35); s.holes.push(h); } L.push(face(panel(s, 0.8, { bevel: 0.05, seg: 1, len: 1, a: 0.2 + 0.1 * i }), b, H));
    if (i === 0) {   // the middle part, 0.85 m forward, its recess 1.4 m deep
      const m = new Shape(), h = new Path(), W = 2.15; m.moveTo(-W, -1.6); m.lineTo(W, -1.6); m.lineTo(W, TOP); merlons(m, -W, W, 6); m.lineTo(-W, TOP); arch(h, 2.05, -1, 3.95, 1.3); m.holes.push(h); L.push(face(panel(m, 0.9, { bevel: 0.05, len: 0.8, a: 0.2 }), b, H + 0.85));
      for (const q of [-1, 1]) L.push(face(slab(0.14, 6.4, 0.95, KIND.wash, 0.5), b, H + 0.4, 2.6, q * (W - 0.07)), face(slab(0.2, 6.6, 0.8, KIND.wash, 0.25), b, H - 0.3, 2.2, q * 1.18));
      const q = new Shape(), o = new Path(), e = new Path(); rect(q, -1.35, -1.6, 1.35, 5.6); arch(o, 1.3, -1, 1.85, 0.9); q.holes.push(o); rect(e, -0.2, 2.95, 0.2, 3.7); q.holes.push(e); L.push(face(panel(q, 0.3, { len: 0.9, a: 0.25 }), b, H - 0.55), face(slab(0.6, 0.9, 0.05, KIND.black), b, H - 0.9, 3.3), ...door(1.32, 1.9, { head: 0.65 }).map((g) => face(g, b, H - 0.72, 0.02)));
    }
    for (const [d, w] of [[0, s8], [45, s8]]) { const lo = new Shape(), up = new Shape(), h = new Path(); rect(lo, -w / 2 - 0.05, TOP - 0.7, w / 2 + 0.05, T1); arch(h, 0.8, 6.75, 7.6, 1, 0); lo.holes.push(h); rect(up, -w / 2 - 0.02, T1 - 0.1, w / 2 + 0.02, T2); for (const x of d ? [0] : [-1.2, 0, 1.2]) { const q = new Path(); arch(q, 0.46, 8.85, 9.4, 1.15, x); up.holes.push(q); } L.push(face(panel(lo, 0.6, { len: 1, a: 0.45 }), b + d, A + 0.3), face(panel(up, 0.5, { len: 1, a: 0.3 }), b + d, A)); }
    const c = b + 45, r = Math.SQRT2 * H - 0.1, x = Math.sin(rad(c)) * r, z = -Math.cos(rad(c)) * r;
    L.push(turned([[0.74, -1.5], [0.73, 1.5], [0.72, 4], [0.71, 6.5], [0.70, 8.6]], 20, KIND.wash, 0.3).translate(x, 0, z), turned([[0.70, 8.55], [0.79, 8.68], [0.79, 8.84], [0.71, 8.9], [0.70, 9.05], [0.61, 9.4], [0.36, 9.72], [0.06, 9.88], [0, 9.89]], 20, KIND.wash, 0.5).translate(x, 0, z), turned([[0.05, 9.85], [0.08, 10.0], [0.03, 10.12], [0.012, 10.5], [0, 10.51]], 6, KIND.lead).translate(x, 0, z), radial(flyer(A + 0.05, r - 0.4, T2 - 0.05, 8.7, 6.1, 8.7, 0.7), c));
  }
  L.push(slab(2 * H - 0.6, 0.3, 2 * H - 0.6, KIND.wash, 0.9, 1.4).translate(0, TOP - 0.6, 0), prism(8, A - 0.25, TOP - 0.4, T2 - 0.1, T.door + 22.5, KIND.black), prism(8, A / Math.cos(Math.PI / 8) - 0.03, T2 - 0.15, T2 + 0.08, T.door + 22.5, KIND.wash, 0.4));
  L.push(dome([[4.12, T2], [4.2, 10.6], [4.08, 11.5], [3.66, 12.35], [2.9, 13.1], [1.85, 13.75], [0.88, 14.1], [0.1, 14.25]], 56, 0.2), ...finial(14.15, 1.45, 1.25, false)); const m = finish(ctx, L, { amp: 0.045, seed: 3 }); m.name = 'uthman'; m.position.set(T.x, height(T.x, T.z) - 0.1, T.z); return m;
}
