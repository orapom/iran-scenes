// The flat-roofed hall beside the cemetery's west gate: 16 by 10 m, walls about 4 m high under a row of broad pointed merlons, rain runs below each,
// two small round windows and a low door to the west. From old-madain-377, whose camera (on the town wall by the Friday Gate) is solved
// from four tombs (NOTES.md); place and size C. What it was for is not known.
import { HALL as T, height } from './plan.js';
import { KIND } from './materials.js';
import { Shape, Path, panel, arch, slab, stand, face, finish } from './masonry.js';
import { door } from './doors.js';
export const meta = {
  id: 'baqi/old-gate-hall', name: { fa: 'ساختمان کنگره‌دار کنار در بقیع', en: 'Hall with merlons by the cemetery gate' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 16, d: 9.6, h: 5.2 },
  sources: ['places/baqi/NOTES.md#about-1910'], budget: { tris: 12000 },
};
export function build(ctx) {
  const L = [], y0 = height(T.x, T.z);
  for (const [b, w, r] of [[0, T.w, T.d / 2], [90, T.d, T.w / 2], [180, T.w, T.d / 2], [270, T.d, T.w / 2]]) {
    const s = new Shape(), n = Math.round(w / 0.86), p = w / n; s.moveTo(-w / 2, -1.6); s.lineTo(w / 2, -1.6); s.lineTo(w / 2, T.h);
    for (let k = n - 1; k >= 0; k--) { const c = -w / 2 + (k + 0.5) * p; for (const [u, v] of [[0.49, 0.02], [0.44, 0.34], [0.25, 0.62], [0, 0.86], [-0.25, 0.62], [-0.44, 0.34], [-0.49, 0.02]]) s.lineTo(c + u * p, T.h + v); } s.lineTo(-w / 2, T.h);
    if (b === 270) { const h = new Path(); arch(h, 1.25, -1, 1.75, 0.3, -2.9); s.holes.push(h); for (const x of [2.1, -0.4]) { const o = new Path(); for (let i = 0; i < 12; i++) { const t = -i / 12 * Math.PI * 2; o[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * 0.24, 3.05 + Math.sin(t) * 0.27); } o.closePath(); s.holes.push(o); L.push(face(slab(0.7, 0.7, 0.05, KIND.black), b, r - 0.4, 3.05, x)); } L.push(...door(1.27, 1.7, { head: 0.35, double: false }).map((g) => face(g, b, r - 0.3, 0.02, -2.9))); }
    L.push(face(panel(s, 0.5, { bevel: 0.04, seg: 1, len: 1, a: 0.5 }), b, r)); for (let k = 0; k < n; k++) L.push(face(slab(0.05, 0.5 + 0.35 * Math.sin(k * 5.3), 0.012, KIND.shade), b, r + 0.004, T.h - 0.35, -w / 2 + k * p + 0.02));
  }
  L.push(slab(T.w - 0.7, 0.25, T.d - 0.7, KIND.wash, 0.8, 1.4).translate(0, T.h - 0.35, 0)); L.forEach((g) => stand(g, 0)); const m = finish(ctx, L, { amp: 0.06, seed: 5 }); m.position.set(T.x, y0, T.z); m.name = 'gate-hall'; return m;
}
