// The upper galleries of the front (dh-front-low, dh-front-low2 at 5472 px; c2018, c2017-1, mh-04; mh-12 and mh-14 were taken from one): two bays each side, each a small
// domed vault on four arches with ribs of yellow brick. The side arches are nearly as wide as the bay is deep, with thick tiled jambs: from bay to bay, blind toward the great
// iwan, at the outer end with a wooden window; behind, a deep arch round the back wall. No two surfaces bear the same mosaic (gallery-girih.js). A low rail in front.
// In the inner bay's back wall a doorway leads to the stair (stairs.js; the stair is on no photo). Built for the right
// half of the front in its own frame (x from the middle, the face at z = 0); front.js mirrors it.
import { DOME_R } from './gallery-girih.js';
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry } from 'three';
import { Bag, arch as arch0, box, face, moulding, quads, reveal } from './kit.js';
import { rail } from './facade.js';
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
export const BACK_DOOR = { w: 1.1, h: 2.0, tip: 2.5 }, SIDE_ARCH = { z: 1.02, w: 1.74, h: 2.12, tip: 3.2 };
const V = 2.04, WIN = 0.5;   // the vault's depth, the rest is the back arch's; the outer window's niche
// the vault over w x V: along its four edges the arches' own lines, between them rounded into one another; uv: the way along the surface from the crown (galleryDome)
function dome(o, side) {
  const line = (P) => (u) => { for (let i = 1; i < P.length; i++) if (u <= P[i][0]) { const [a, b] = [P[i - 1], P[i]], d = b[0] - a[0]; return d < 1e-6 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (u - a[0]) / d; } return P[P.length - 1][1]; };
  const up = (a) => line(arch({ ...a, y0: a.spring - 1 }, 40).slice(1, -1)), f = up({ x: 0, w: o.w, spring: o.spring, apex: o.apex }), q = up({ x: 0, w: V, spring: o.spring, apex: side }), p = 3, at = (x, z) => o.spring + Math.pow(Math.pow(Math.max(0, f(x) - o.spring), p) + Math.pow(Math.max(0, q(z) - o.spring), p), 1 / p);
  const nx = 44, nz = 36, e = (i, n, l) => -l / 2 * Math.cos(i / n * Math.PI), way = (x, z) => { let s = 0, a = at(0, 0); const r = Math.hypot(x, z), n = 24; for (let i = 1; i <= n; i++) { const b = at(x * i / n, z * i / n); s += Math.hypot(r / n, b - a); a = b; } return r < 1e-6 ? [0, 0] : [x / r * s, z / r * s]; };
  const P = [], U = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = e(i, nx, o.w), z = e(j, nz, V), [a, b] = way(x, z); P.push(x, at(x, z), z); U.push(0.5 + a / DOME_R / 2, 0.5 + b / DOME_R / 2); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function galleries(B, M, ups, T, zStair) {
  // a rib of yellow brick round an opening; `check`: a line of black and white squares on its inner side
  const rib = (f, pts, w = 0.13, d = 0.07) => B.add(M.galBrick, f(moulding(pts, w, d).translate(0, 0, 0.002))), check = (f, pts, d = 0) => B.add(M.gal_check, f(moulding(offset(pts, d), 0.07, 0.012).translate(0, 0, 0.004)));
  ups.forEach((o, i) => {
    const y = o.y0, hw = o.w / 2, zv = -T - V, zb = -T - D, last = i === ups.length - 1, edge = o.apex - 0.3, q = { x: SIDE_ARCH.z, w: SIDE_ARCH.w, y0: y + 0.001, spring: y + SIDE_ARCH.h, apex: y + SIDE_ARCH.tip }, dr = { x: o.x, w: BACK_DOOR.w, y0: y + 0.001, spring: y + BACK_DOOR.h, apex: y + BACK_DOOR.tip }, tym = i ? M.gal_olive : M.gal_cluster;
    B.add(M.galDome, dome(o, edge).translate(o.x, 0, -T - V / 2));
    // the back: the deep arch, its rib, the wall with its checked edge, in the inner bay the stair's doorway
    { const a = { x: o.x, w: o.w - 0.42, y0: y + 0.001, spring: o.spring - 0.05, apex: o.apex - 0.3 }, b = { ...a, w: a.w - 0.24, apex: a.apex - 0.15 }; B.add(M.galDome, face(arch({ ...o }), [arch(a)], { su: 5, sv: 5 }).translate(0, 0, zv)); rib((g) => g.translate(0, 0, zv), arch(a)); B.add(M.galDeep, reveal(arch(a), zv, zb, false)); B.add(tym, face(arch(a), i ? [] : [arch(dr)]).translate(0, 0, zb)); rib((g) => g.translate(0, 0, zb), arch(b), 0.12, 0.06); check((g) => g.translate(0, 0, zb), arch({ ...b, w: b.w - 0.14, apex: b.apex - 0.09 }));
      if (!i) { rib((g) => g.translate(0, 0, zb), arch(dr), 0.11, 0.05); check((g) => g.translate(0, 0, zb), arch(dr), 0.11); B.add(M.brick, reveal(arch(dr), zb, zStair, false)); B.add(M.gal_cluster, face([[o.x - 1.2, y], [o.x + 1.2, y], [o.x + 1.2, y + 2.7], [o.x - 1.2, y + 2.7]]).translate(0, 0, zStair - (STAIR.z1 - STAIR.z0) + 0.012)); } }   // the stair's far wall opposite the doorway carries the same tile (D)
    // the side arches: from bay to bay; toward the great iwan blind; at the outer end the window's niche
    for (const s of [-1, 1]) { const x = o.x + s * hw, turn = (g) => (s < 0 ? g.rotateY(Math.PI / 2).translate(x, 0, -T) : g.rotateY(-Math.PI / 2).translate(x, 0, -T - V)), at = s < 0 ? q : { ...q, x: V - q.x }, blind = s < 0 && !i;
      B.add(M.galDome, turn(face(arch({ x: V / 2, w: V, y0: y, spring: o.spring, apex: edge }), [arch(at)], { su: 5, sv: 5 }))); rib(turn, arch(at));
      if (blind) { B.add(M.galBrick, turn(reveal(arch(at), 0, -0.12, false))); B.add(M.gal_cluster, turn(face(arch(at), [], { u0: 0.2 }).translate(0, 0, -0.12))); check((g) => turn(g.translate(0, 0, -0.12)), arch({ ...at, w: at.w - 0.14, apex: at.apex - 0.09 })); }
      else if (s > 0 && !last) { const d = ups[1].x - ups[0].x - o.w; for (const e of [0, 1]) B.add(M.gal_turq, turn(reveal(arch(at), -d * e / 2, -d * (e + 1) / 2, false))); }
      else if (last && s > 0) { B.add(M.gal_close, turn(reveal(arch(at), 0, -0.65, false))); B.add(M.dayPane, turn(face(arch(at)).translate(0, 0, -0.62))); } }
    B.add(M.globe, new SphereGeometry(0.13, 12, 8).translate(o.x, o.apex - 0.62, -T * 0.55)); B.add(M.dark, new CylinderGeometry(0.008, 0.008, 0.5, 4).translate(o.x, o.apex - 0.3, -T * 0.55));
    rail(B, M, o.x, o.w, y + 0.02, o.rail, -0.12);
    // the outer end's great wooden window: a solid foot, a transom, a pointed head in two arched lights (c2018, right); before it a loudspeaker on its stand and a flat case (c2018, left; mh-04)
    if (last) { const W = new Bag(), xw = o.x + hw - 0.0, at2 = (g) => g.rotateY(-Math.PI / 2).translate(xw + WIN + 0.05, 0, -T - V), c = V - SIDE_ARCH.z, w2 = SIDE_ARCH.w / 2; W.add(M.wood, box(c - w2, c + w2, y, y + 0.92, 0, 0.05)); for (const e of [-1, 1]) W.add(M.soffit, box(c + e * w2 / 2 - 0.24, c + e * w2 / 2 + 0.24, y + 0.14, y + 0.78, 0.05, 0.066)); W.add(M.wood, box(c - w2, c + w2, y + 0.92, y + 1.0, 0, 0.1)); W.add(M.wood, box(c - 0.04, c + 0.04, y + 1.0, y + SIDE_ARCH.tip - 0.03, 0, 0.07)); for (const e of [-1, 1]) W.add(M.wood, moulding(arch({ x: c + e * w2 / 2, w: w2 - 0.12, y0: y + 1.0, spring: y + 2.05, apex: y + 2.65 }), 0.045, 0.06)); W.add(M.glass, face(arch({ x: c, w: w2 * 2, y0: y + 1.0, spring: y + SIDE_ARCH.h, apex: y + SIDE_ARCH.tip })).translate(0, 0, 0.012)); for (const e of [-1, 1]) W.add(M.wood, box(c + e * w2 / 2 - 0.014, c + e * w2 / 2 + 0.014, y + 1.0, y + 2.6, 0.01, 0.045)); for (const q of [1.35, 1.7, 2.05]) W.add(M.wood, box(c - w2, c + w2, y + q - 0.014, y + q + 0.014, 0.01, 0.045)); for (const [m, L] of W.m) for (const g of L) B.add(m, at2(g));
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
  put(ups[0].x + ups[0].w / 2, ups[1].x - ups[1].w / 2, zf - T - SIDE_ARCH.z - SIDE_ARCH.w / 2, zf - T - SIDE_ARCH.z + SIDE_ARCH.w / 2); put(ups[1].x + ups[1].w / 2, ups[1].x + ups[1].w / 2 + 0.6, zf - T - SIDE_ARCH.z - SIDE_ARCH.w / 2, zf - T - SIDE_ARCH.z + SIDE_ARCH.w / 2); put(STAIR.door.x - BACK_DOOR.w / 2, STAIR.door.x + BACK_DOOR.w / 2, zStair, z0);
}
export function build(ctx) { const { M } = shared(ctx), F = FRONT, B = new Bag('galleries'), ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up, rail: F.rail })); galleries(B, M, ups, F.wall, STAIR.z1 - F.z); galleryFloor(B, M.plinth, ups, F.wall, 1, 0, STAIR.z1 - F.z); return B.group(); }
