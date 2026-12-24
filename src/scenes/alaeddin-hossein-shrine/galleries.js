// The upper galleries of the front (photos c2018, c2017-1, mh-04; mh-12 and mh-14 were taken from one): two bays each side, tiled
// walls and pointed vault, a second arch across each, an arch from bay to bay, a window at the outer end (c2018), a low rail.
// In the inner bay's back wall a doorway leads to the stair (stairs.js; the stair is on no photo). Built for the right
// half of the front in its own frame (x from the middle, the face at z = 0); front.js mirrors it.
import { CylinderGeometry, SphereGeometry } from 'three';
import { Bag, arch as arch0, box, face, moulding, quads, reveal } from './kit.js';
import { rail } from './facade.js';
import { vault } from './inner-kit.js';
import { STAIR } from './rooms-plan.js';
import { shared } from './context.js';
import { FRONT } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/galleries', name: { fa: 'غرفه‌های بالای نما', en: 'The upper galleries' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 20.1, d: 2.6, h: 3.7 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-other-rooms', 'reference photos c2018, c2017-1, mh-04, mh-12 (SOURCES.md)'],
  budget: { tris: 9000 },
};
const D = 2.6, arch = (o, n = 22) => arch0(o, n);   // drawn finely: one stands a step away from these arches
export const BACK_DOOR = { w: 1.1, h: 2.0, tip: 2.5 }, SIDE_ARCH = { z: 1.0, w: 1.3, h: 2.03, tip: 2.17 };
export function galleries(B, M, ups, T, zStair) {
  // a rib of yellow brick with a line of white dots on its inner side, round an opening
  const edge = (f, pts, w = 0.13, d = 0.07) => { B.add(M.galBrick, f(moulding(pts, w, d).translate(0, 0, 0.002))); B.add(M.galDots, f(moulding(offset(pts, w), 0.07, 0.012).translate(0, 0, 0.004))); };
  ups.forEach((o, i) => {
    const y = o.y0, hw = o.w / 2, zb = -T - D, last = i === ups.length - 1, q = { x: SIDE_ARCH.z, w: SIDE_ARCH.w, y0: y + 0.001, spring: y + SIDE_ARCH.h, apex: y + SIDE_ARCH.tip }, dr = { x: o.x, w: BACK_DOOR.w, y0: y + 0.001, spring: y + BACK_DOOR.h, apex: y + BACK_DOOR.tip };
    B.add(M.galV, vault({ w: o.w, spring: o.spring, apex: o.apex, d: D, n: 22 }).translate(o.x, 0, -T));
    // the back wall: the stair's doorway in the inner bay, a blind arch in the outer one
    B.add(i ? M.galO : M.galW, face(arch({ ...o, w: o.w + 0.08, apex: o.apex + 0.07 }), i ? [] : [arch(dr)]).translate(0, 0, zb)); edge((g) => g.translate(0, 0, zb), arch(dr));
    if (i) B.add(M.galV, face(arch(dr), [], { u0: 0.3 }).translate(0, 0, zb + 0.012)); else { B.add(M.brick, reveal(arch(dr), zb, zStair, false)); B.add(M.galW, face([[o.x - 1.2, y], [o.x + 1.2, y], [o.x + 1.2, y + 2.7], [o.x - 1.2, y + 2.7]]).translate(0, 0, zStair - (STAIR.z1 - STAIR.z0) + 0.012)); }   // the stair's far wall opposite the doorway carries the same tile (D)
    // the side walls with their arches: from bay to bay; toward the great iwan blind; at the outer end a window
    for (const s of [-1, 1]) { const x = o.x + s * hw, turn = (g) => (s < 0 ? g.rotateY(Math.PI / 2).translate(x, 0, -T) : g.rotateY(-Math.PI / 2).translate(x, 0, -T - D)), at = s < 0 ? q : { ...q, x: D - q.x }, open = (s > 0) === !last && !(s < 0 && !i);
      const w = open || (s > 0 && last) ? [arch(at)] : []; B.add(M.galW, turn(face([[0, y], [D, y], [D, o.spring], [0, o.spring]], w))); edge(turn, arch(at));
      if (open && s > 0) { B.add(M.galS, turn(reveal(arch(at), 0, -(ups[1].x - ups[0].x - o.w), false))); }
      if (!w.length) B.add(M.galO, turn(face(arch(at), [], { u0: 0.2 }).translate(0, 0, 0.008)));
      B.add(M.galDots, turn(quads([[[0, o.spring - 0.035, 0.012], [D, o.spring - 0.035, 0.012], [D, o.spring + 0.035, 0.012], [0, o.spring + 0.035, 0.012], [0, 0, 1], [[0, 0], [0, D], [0.07, D], [0.07, 0]]]])));
      if (s > 0 && last) { B.add(M.galBrick, turn(reveal(arch(at), 0, -0.22, false))); B.add(M.dayPane, turn(face(arch(at)).translate(0, 0, -0.2)));  } }
    // the second arch across the bay
    { const a = { x: o.x, w: o.w - 0.5, y0: y, spring: o.spring - 0.25, apex: o.apex - 0.55 }, z = -T - D * 0.62; B.add(M.galW, face(arch({ ...o }), [arch({ ...a, y0: y + 0.001 })]).translate(0, 0, z)); edge((g) => g.translate(0, 0, z), arch(a), 0.12, 0.05); B.add(M.galS, reveal(arch(a), z, z - 0.3, false)); }
    B.add(M.globe, new SphereGeometry(0.13, 12, 8).translate(o.x, o.apex - 0.62, -T * 0.55)); B.add(M.dark, new CylinderGeometry(0.008, 0.008, 0.5, 4).translate(o.x, o.apex - 0.3, -T * 0.55));
    rail(B, M, o.x, o.w, y + 0.02, o.rail, -0.12);
    // the outer end's great wooden window: a solid foot, a transom, a pointed head in two arched lights (c2018, right); before it a loudspeaker on its stand and a flat case (c2018, left; mh-04)
    if (last) { const W = new Bag(), xw = o.x + hw - 0.0, at2 = (g) => g.rotateY(-Math.PI / 2).translate(xw + 0.16, 0, -T - D), c = D - SIDE_ARCH.z, w2 = SIDE_ARCH.w / 2; W.add(M.wood, box(c - w2, c + w2, y, y + 0.92, 0, 0.05)); for (const e of [-1, 1]) W.add(M.soffit, box(c + e * w2 / 2 - 0.24, c + e * w2 / 2 + 0.24, y + 0.14, y + 0.78, 0.05, 0.066)); W.add(M.wood, box(c - w2, c + w2, y + 0.92, y + 1.0, 0, 0.1)); W.add(M.wood, box(c - 0.04, c + 0.04, y + 1.0, y + SIDE_ARCH.tip, 0, 0.07)); for (const e of [-1, 1]) W.add(M.wood, moulding(arch({ x: c + e * w2 / 2, w: w2 - 0.12, y0: y + 1.0, spring: y + 1.55, apex: y + 1.95 }), 0.045, 0.06)); W.add(M.glass, face(arch({ x: c, w: w2 * 2, y0: y + 1.0, spring: y + 1.5, apex: y + SIDE_ARCH.tip })).translate(0, 0, 0.012)); for (const e of [-1, 1]) W.add(M.wood, box(c + e * w2 / 2 - 0.014, c + e * w2 / 2 + 0.014, y + 1.0, y + 1.9, 0.01, 0.045)); for (const q of [1.28, 1.55]) W.add(M.wood, box(c - w2, c + w2, y + q - 0.014, y + q + 0.014, 0.01, 0.045)); for (const [m, L] of W.m) for (const g of L) B.add(m, at2(g));
      const X = o.x + hw - 0.5, Z = -T - 0.75; B.add(M.dark, box(X - 0.19, X + 0.19, y + 0.95, y + 1.55, Z - 0.17, Z + 0.17)); B.add(M.shade, new CylinderGeometry(0.13, 0.13, 0.02, 20).rotateX(Math.PI / 2).translate(X, y + 1.14, Z + 0.175)); B.add(M.shade, new CylinderGeometry(0.05, 0.05, 0.02, 14).rotateX(Math.PI / 2).translate(X, y + 1.4, Z + 0.175)); B.add(M.dark, new CylinderGeometry(0.018, 0.018, 0.95, 8).translate(X, y + 0.48, Z)); for (let i = 0; i < 3; i++) B.add(M.dark, box(-0.012, 0.012, 0, 0.02, 0, 0.42).rotateX(0.25).rotateY(i * 2.094).translate(X, y + 0.12, Z)); B.add(M.dark, box(X - 1.3, X - 0.75, y, y + 0.34, -T - D + 0.28, -T - D + 0.68)); for (const e of [0, 1]) B.add(M.cream2, box(X - 1.31 + e * 0.53, X - 1.28 + e * 0.53, y, y + 0.345, -T - D + 0.27, -T - D + 0.69)); }
    // a loudspeaker on the rail of the outer bay (mh-04), a horn over a pale box
    if (last) { const X = o.x + hw - 0.42, Yr = y + 0.02 + o.rail; B.add(M.cream2, box(X - 0.3, X + 0.3, Yr, Yr + 0.24, -0.34, -0.06)); B.add(M.dark, box(X - 0.26, X + 0.26, Yr + 0.03, Yr + 0.21, -0.062, -0.05)); B.add(M.cream2, box(X - 0.36, X + 0.36, Yr + 0.24, Yr + 0.27, -0.36, 0.02)); }
  });
}
// a line of points moved outward (away from its middle) by d
function offset(pts, d) { const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, N = (i, j) => { const l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) || 1; let q = [-(pts[j][1] - pts[i][1]) / l, (pts[j][0] - pts[i][0]) / l]; return q[0] * ((pts[i][0] + pts[j][0]) / 2 - cx) + q[1] * ((pts[i][1] + pts[j][1]) / 2 - cy) < 0 ? [-q[0], -q[1]] : q; }; return pts.map(([x, y], i) => { const a = N(Math.max(0, i - 1), Math.max(1, i)), b = N(Math.min(n - 2, i), Math.min(n - 1, i + 1)), m = [a[0] + b[0], a[1] + b[1]], k = 2 / Math.max(0.6, m[0] * m[0] + m[1] * m[1]); return [x + m[0] * k * d, y + m[1] * k * d]; }); }
// the floors one walks on, right half; x mirrored by the caller
export function galleryFloor(F, m, ups, T, s, zf, zStair) {
  const y = ups[0].y0, z0 = zf - T - D, put = (a, b, z, q) => F.add(m, box(Math.min(s * a, s * b), Math.max(s * a, s * b), y - 0.04, y, z, q)); for (const o of ups) put(o.x - o.w / 2, o.x + o.w / 2, z0, zf);
  put(ups[0].x + ups[0].w / 2, ups[1].x - ups[1].w / 2, zf - T - SIDE_ARCH.z - SIDE_ARCH.w / 2, zf - T - SIDE_ARCH.z + SIDE_ARCH.w / 2); put(STAIR.door.x - BACK_DOOR.w / 2, STAIR.door.x + BACK_DOOR.w / 2, zStair, z0);
}
export function build(ctx) { const { M } = shared(ctx), F = FRONT, B = new Bag('galleries'), ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up, rail: F.rail })); galleries(B, M, ups, F.wall, STAIR.z1 - F.z); galleryFloor(B, M.plinth, ups, F.wall, 1, 0, STAIR.z1 - F.z); return B.group(); }
