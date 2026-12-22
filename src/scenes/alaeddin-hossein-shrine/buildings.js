// The buildings round the court: the mosque in its south-east corner (brick walls with tiled arches closed by pierced
// wooden screens, photos c2015-masjed, court2007), the clock tower and its base in the south-west (bl07, c2017-3, nd20),
// the old seminary round its garden in the west (bl18, bl20), and east of the mosque a building known only from above
// (grade D: a plain envelope). Sizes in PLAN.md#round-the-court.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { CLOCK, EAST, MOSQUE, WEST } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, quads, reveal } from './kit.js';
import { edge, eave, hline } from './facade.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/buildings', name: { fa: 'مسجد، برج ساعت و مدرسه', en: 'The mosque, the clock tower and the seminary' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 118, d: 57, h: 23 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#round-the-court', 'places/alaeddin-hossein-shrine/NOTES.md#round-the-court'],
  budget: { tris: 60000 },
};
// a wall of arched bays in local x (0..W), and a way to set it: turn (0 looks to +z), corner x, z
const place = (B, S, ry, x, z) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z)); };
function bays(M, W, h, n, o) {
  const S = new Bag(), bw = W / n, A = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * bw, w: Math.min(o.w, bw - 0.7), y0: o.y0 ?? 0.02, spring: o.spring, apex: o.apex }));
  S.add(M.brick, face([[0, 0], [W, 0], [W, h], [0, h]], A.map((a) => arch(a))));
  for (const a of A) { const p = o.apex + 0.35; S.add(o.tile, face([[a.x - a.w / 2 - 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, p], [a.x - a.w / 2 - 0.12, p]], [arch({ ...a, y0: o.spring - 0.25 })]).translate(0, 0, 0.012)); edge(S, M, a); S.add(M.brick, reveal(arch(a), 0, -0.3, o.y0 > 0.1)); S.add(o.fill, face(arch(a), [], { su: 1.4, sv: 1.4 }).translate(0, 0, -0.28)); if (o.mull) { S.add(M.wood, box(a.x - a.w / 2, a.x + a.w / 2, o.spring - 0.06, o.spring + 0.06, -0.28, -0.2)); S.add(M.wood, box(a.x - 0.05, a.x + 0.05, a.y0, o.spring, -0.28, -0.2)); } }
  hline(S, M, 0, W, h - 0.5, h - 0.38, 0.08); S.add(M.plinth, box(0, W, 0, o.dado ?? 0.9, 0, 0.06)); return S;
}
function mosque(B, M) {
  const Q = MOSQUE, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, o = { w: 2.7, spring: 2.9, apex: 4.6, tile: M.side2, fill: M.screen, mull: true, dado: 0.0 };
  const L = (w, n, k = {}) => { const S = bays(M, w, Q.h, n, { ...o, ...k }); eave(S, M, 0, w, Q.h - 0.12, 0.35, 0.6, 0.25, true, true); return S; };
  place(B, L(D, 4), -Math.PI / 2, Q.x0, Q.z0); place(B, L(W, 5, { w: 2.3, y0: 1.5, spring: 3.0, apex: 4.5, fill: M.glass, dado: 1.0 }), 0, Q.x0, Q.z1); place(B, L(W, 5), Math.PI, Q.x1, Q.z0); place(B, L(D, 4, { w: 1.5, y0: 1.6, spring: 2.9, apex: 3.9, fill: M.glass, dado: 1.0 }), Math.PI / 2, Q.x1, Q.z1);
  B.add(M.roof, box(Q.x0, Q.x1, Q.h, Q.h + 0.12, Q.z0, Q.z1)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { B.add(M.concrete, box(Q.x0 + 3 + i * 4.2, Q.x0 + 4.5 + i * 4.2, Q.h, Q.h + 0.4, Q.z0 + 2.4 + j * 4.2, Q.z0 + 3.9 + j * 4.2)); B.add(M.cabin, new SphereGeometry(0.78, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(Q.x0 + 3.75 + i * 4.2, Q.h + 0.4, Q.z0 + 3.15 + j * 4.2)); }
}
function clock(B, M) {
  const Q = CLOCK, w = (Q.x1 - Q.x0) / 2, cx = (Q.x0 + Q.x1) / 2, cz = (Q.z0 + Q.z1) / 2, b = Q.base, h = Q.h;
  // the base: rendered in white, a red and white dentil band, black stone below, small arched windows
  B.add(M.render, box(b.x0, b.x1, 0, b.h, b.z0, b.z1)); B.add(M.basalt, box(b.x0 - 0.05, b.x1 + 0.05, 0, 1.75, b.z0 - 0.05, b.z1 + 0.05)); B.add(M.render, box(b.x0 - 0.09, b.x1 + 0.09, 1.75, 1.85, b.z0 - 0.09, b.z1 + 0.09)); B.add(M.render, box(b.x0 - 0.06, b.x1 + 0.06, b.h - 0.12, b.h + 0.05, b.z0 - 0.06, b.z1 + 0.06));
  for (let x = b.x0 + 0.2; x < b.x1; x += 0.52) B.add(M.rose, box(x, x + 0.26, b.h - 0.85, b.h - 0.45, b.z1, b.z1 + 0.03)); for (let z = b.z0 + 0.2; z < b.z1; z += 0.52) B.add(M.rose, box(b.x1, b.x1 + 0.03, b.h - 0.85, b.h - 0.45, z, z + 0.26));
  for (const [x, ry, z] of [[-22.2, 0, b.z1], [b.x1, Math.PI / 2, 29]]) { const S = new Bag(), o = { x: 0, w: 1.15, y0: 2.1, spring: 2.95, apex: 3.6 }; S.add(M.glass, face(arch(o)).translate(0, 0, 0.02)); S.add(M.concrete, box(-0.7, 0.7, 1.95, 2.08, 0, 0.12)); for (const k of [-0.29, 0, 0.29]) S.add(M.cabin, box(k - 0.015, k + 0.015, 2.1, 3.4, 0.02, 0.05)); S.add(M.cabin, box(-0.57, 0.57, 2.7, 2.74, 0.02, 0.05)); place(B, S, ry, x, z); }
  // the shaft: four storeys of paired green-screened arches in tiled frames, a tile strip, the clock, a flared roof
  B.add(M.cream, box(Q.x0, Q.x1, b.h, h, Q.z0, Q.z1)); B.add(M.cream, box(Q.x0 - 0.3, Q.x1 + 0.3, h, h + 0.12, Q.z0 - 0.3, Q.z1 + 0.3));
  for (let s = 0; s < 4; s++) { const S = new Bag(); for (let i = 0; i < 4; i++) { const y = 5.75 + i * 2.85, ws = s % 2 ? 0.42 : 0.62, gap = s % 2 ? 0.34 : 0.48; const fw = s % 2 ? 1.2 : 1.62; S.add(M.clockTile, box(-fw, fw, y - 0.05, y + 2.35, 0, 0.03)); for (const g of [box(-fw - 0.07, fw + 0.07, y - 0.13, y - 0.05, 0, 0.07), box(-fw - 0.07, fw + 0.07, y + 2.35, y + 2.43, 0, 0.07), box(-fw - 0.07, -fw, y - 0.05, y + 2.35, 0, 0.07), box(fw, fw + 0.07, y - 0.05, y + 2.35, 0, 0.07)]) S.add(M.cream, g); for (const k of [-1, 1]) { const o = { x: k * gap * 1.42, w: ws * 1.35, y0: y + 0.28, spring: y + 1.25, apex: y + 1.85 }; S.add(M.green2, face(arch(o)).translate(0, 0, 0.05)); for (let q = -2; q <= 2; q++) S.add(M.dark, box(o.x + q * o.w / 5.4 - 0.008, o.x + q * o.w / 5.4 + 0.008, y + 0.28, y + 1.3, 0.05, 0.062)); edge(S, { mold: M.white }, o); } }
    S.add(M.clockTile, box(-1.62, 1.62, 17.05, 17.72, 0, 0.03)); S.add(M.dark, box(-0.68, 0.68, 17.95, 19.3, 0, 0.05)); S.add(M.clockFace, face([[-0.6, 18.03], [0.6, 18.03], [0.6, 19.23], [-0.6, 19.23]], [], { u0: -0.6, v0: 18.03, su: 1.2, sv: 1.2 }).translate(0, 0, 0.06)); place(B, S, s * Math.PI / 2, cx + Math.sin(s * Math.PI / 2) * w, cz + Math.cos(s * Math.PI / 2) * w); }
  // the big blue sign box on the base (bl07, nd22); its text is not modelled
  { const x0 = -25.2, x1 = -19.9, y0 = 3.55, y1 = 5.95, z = b.z1 + 0.35; B.add(M.signBox, box(x0, x1, y0, y1, b.z1 - 0.2, z)); for (const [p, q, r, t] of [[x0, x1, y0, y0 + 0.1], [x0, x1, y1 - 0.1, y1], [x0, x0 + 0.1, y0, y1], [x1 - 0.1, x1, y0, y1]]) B.add(M.iron, box(p, q, r, t, z, z + 0.04)); }
  const T = Q.top, a = w * 0.72, c = w * 1.32, F = (r0, y0, r1, y1) => { for (let s = 0; s < 4; s++) B.add(M.soffit, quads([[[-r0, y0, r0], [r0, y0, r0], [r1, y1, r1], [-r1, y1, r1], [0, -0.3, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]]).rotateY(s * Math.PI / 2).translate(cx, 0, cz)); }; F(a, h + 0.12, a * 1.12, T - 0.5); F(a * 1.12, T - 0.5, c, T); B.add(M.tin, box(cx - c, cx + c, T, T + 0.1, cz - c, cz + c)); for (let s = 0; s < 4; s++) B.add(M.tin, quads([[[-c, T + 0.1, c], [c, T + 0.1, c], [0.01, T + 0.6, 0], [-0.01, T + 0.6, 0], [0, 1, 0.4], [[0, 0], [1, 0], [1, 1], [0, 1]]]]).rotateY(s * Math.PI / 2).translate(cx, 0, cz));
}
function seminary(B, M) {
  const Q = WEST, [a, b, c, d] = Q.court, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, o = { w: 2.6, y0: 1.5, spring: 2.9, apex: 4.0, tile: M.brick, fill: M.glass, mull: true };
  const L = (w, n, k = {}) => { const S = bays(M, w, Q.h, n, { ...o, ...k }); hline(S, M, 0, w, Q.h - 0.1, Q.h, 0.16); return S; };
  place(B, L(D, 9), Math.PI / 2, Q.x1, Q.z1); place(B, L(W, 6), 0, Q.x0, Q.z1); place(B, L(W, 6), Math.PI, Q.x1, Q.z0); place(B, L(D, 9), -Math.PI / 2, Q.x0, Q.z0);
  place(B, L(d - c, 5, { y0: 0.02 }), -Math.PI / 2, b, c); place(B, L(d - c, 5, { y0: 0.02 }), Math.PI / 2, a, d); place(B, L(b - a, 4, { y0: 0.02 }), 0, a, c); place(B, L(b - a, 4, { y0: 0.02 }), Math.PI, b, d);
  for (const [x0, x1, z0, z1] of [[Q.x0, Q.x1, Q.z0, c], [Q.x0, Q.x1, d, Q.z1], [Q.x0, a, c, d], [b, Q.x1, c, d]]) B.add(M.roof, box(x0, x1, Q.h - 0.1, Q.h, z0, z1));
  B.add(M.concrete, new CylinderGeometry(2.7, 2.8, 0.7, 24).translate(-48.5, Q.h + 0.35, -17.2)); B.add(M.concrete, new SphereGeometry(2.7, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1).translate(-48.5, Q.h + 0.7, -17.2)); B.add(M.paving, box(a, b, -0.05, 0.01, c, d));
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('buildings'); mosque(B, M); clock(B, M); seminary(B, M);
  { const Q = EAST, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, k = { w: 1.2, y0: 1.2, spring: 2.2, apex: 2.7, tile: M.render, fill: M.glass }; for (const [w, ry, x, z, n] of [[W, 0, Q.x0, Q.z1, 5], [W, Math.PI, Q.x1, Q.z0, 5], [D, Math.PI / 2, Q.x1, Q.z1, 4], [D, -Math.PI / 2, Q.x0, Q.z0, 4]]) place(B, bays(M, w, Q.h, n, k), ry, x, z); B.add(M.roof, box(Q.x0, Q.x1, Q.h - 0.1, Q.h, Q.z0, Q.z1)); }
  const G = new Group(); G.name = 'buildings'; G.add(B.group()); return G;
}
