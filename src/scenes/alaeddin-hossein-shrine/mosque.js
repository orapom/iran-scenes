// The mosque in the court's south-east corner (photos mh-05, ap-mosque-1, ap-mosque-2, mh-12, mh-14, bl07): brick under a low
// tin roof, its floor 0.85 m over the court. To the court three great arches in tiled corners, each closed by three latticed
// leaves under a fan of wooden stars, five steps before the middle and the southern one, whose leaf stands open; the north wall plain render with
// small windows; to the square blind arches with a window in each; the east wall is on no photo (grade D). Inside: rooms.js.
import { CylinderGeometry, Group, LatheGeometry, Path, Shape, ShapeGeometry, Vector2 } from 'three';
import { MOSQUE } from './plan.js';
import { MASJED } from './rooms-plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, quads, reveal, metreUV } from './kit.js';
import { edge, eave, hline } from './facade.js';
import { bays, place } from './buildings.js';
import { FAN, PANEL } from './mosque-sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mosque', name: { fa: 'مسجد گوشهٔ صحن', en: 'The corner mosque' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 19.2, d: 15.6, h: 7.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-mosque', 'reference photos mh-05, ap-mosque-1, ap-mosque-2, mh-12, bl07 (SOURCES.md)'],
  budget: { tris: 16000 },
};
const Q = MOSQUE, J = MASJED, D = Q.z1 - Q.z0, W = Q.x1 - Q.x0;
// one leaf of the doors, 1.15 m wide, its foot at y = 0, hinged at x = 0: frame, a tall and a low lattice panel
export function leaf(S, M, w, h, x0, z) {
  const f = (a, b, c, d) => S.add(M.mosqueWood, box(x0 + a, x0 + b, c, d, z - 0.035, z + 0.035)); f(0, 0.13, 0, h); f(w - 0.13, w, 0, h); for (const [a, b] of [[0, 0.16], [h / 2 - 0.06, h / 2 + 0.08], [h - 0.12, h]]) f(0.13, w - 0.13, a, b);
  for (const [a, b] of [[0.16, h / 2 - 0.06], [h / 2 + 0.08, h - 0.12]]) for (const s of [1, -1]) { const g = face([[0.13, a], [w - 0.13, a], [w - 0.13, b], [0.13, b]], [], { u0: 0.13, su: w - 0.26, v0: a, sv: b - a }); if (s < 0) g.rotateY(Math.PI).translate(w, 0, 0); S.add(M.mosqueLeaf, g.translate(x0, 0, z + s * 0.012)); }
}
function court(M) {
  const S = new Bag(), A = J.arches.map((x) => ({ x, w: J.w, y0: J.f, spring: J.spring, apex: J.apex })), h = 2.62, y1 = J.f + h;
  S.add(M.paleBrick, face([[0, 0], [D, 0], [D, Q.h], [0, Q.h]], A.map((a) => arch({ ...a, y0: J.f + 0.001 }))));
  A.forEach((a, i) => { S.add(i === 1 ? M.mosqueNet : M.mosqueNavy, face([[a.x - a.w / 2 - 0.12, a.spring - 0.3], [a.x + a.w / 2 + 0.12, a.spring - 0.3], [a.x + a.w / 2 + 0.12, a.apex + 0.32], [a.x - a.w / 2 - 0.12, a.apex + 0.32]], [arch({ ...a, y0: a.spring - 0.3 })], { u0: a.x - PANEL.w / 2, su: PANEL.w, v0: PANEL.y0, sv: PANEL.h }).translate(0, 0, 0.012)); edge(S, M, a); S.add(M.paleBrick, reveal(arch(a), 0, -0.34));
    const z = -0.24, w = J.w / 3; S.add(M.mosqueWood, box(a.x - a.w / 2, a.x + a.w / 2, y1, y1 + 0.2, z - 0.06, z + 0.06)); for (const s of [1, -1]) { const g = face(arch({ ...a, y0: y1 + 0.2 }), [], { u0: a.x - FAN.w / 2, su: FAN.w, v0: FAN.y0, sv: FAN.h }); if (s < 0) g.rotateY(Math.PI).translate(2 * a.x, 0, 0); S.add(M.mosqueFan, g.translate(0, 0, z + s * 0.012)); }
    { const q = arch({ ...a, y0: y1 }), n = q.length; void n; for (let k = 1; k < 3; k++) S.add(M.mosqueWood, box(a.x - a.w / 2 + k * w - 0.03, a.x - a.w / 2 + k * w + 0.03, J.f, y1, z - 0.05, z + 0.05)); }
    for (let k = 0; k < 3; k++) { const L = new Bag(), open = i === 1 && k === 1; leaf(L, M, w - 0.04, h - 0.03, 0, 0); for (const [m, G] of L.m) for (const g of G) S.add(m, open ? g.rotateY(Math.PI / 2).translate(a.x - w / 2 + 0.05, J.f + 0.02, z - 0.03) : g.translate(a.x - a.w / 2 + k * w + 0.02, J.f + 0.02, z)); }
  });
  hline(S, M, 0, D, Q.h - 0.5, Q.h - 0.38, 0.08); S.add(M.plinth, box(0, D, 0, J.f - 0.06, 0, 0.05)); S.add(M.plinth, box(0, D, J.f - 0.06, J.f, 0, 0.1)); return S;
}
function north(M) {   // local x from the east end: the same pale brick as the court side, tall windows in brown frames, a cooler on its stand, a downpipe (ap-mosque-2)
  const S = new Bag(), A = J.north.map((x) => ({ x: W - x, w: 0.72, y0: J.y0, spring: 3.75, apex: 4.25 })); S.add(M.paleBrick, face([[0, 0], [W, 0], [W, Q.h], [0, Q.h]], A.map((a) => arch(a)))); S.add(M.plinth, box(0, W, 0, 0.6, 0, 0.04)); hline(S, M, 0, W, Q.h - 0.5, Q.h - 0.38, 0.05);
  for (const a of A) { S.add(M.paleBrick, reveal(arch(a), 0, -0.25)); edge(S, M, a); S.add(M.glass, face(arch(a)).translate(0, 0, -0.22)); for (const e of [-1, 0, 1]) S.add(M.soffit, box(a.x + e * 0.33 - 0.028, a.x + e * 0.33 + 0.028, a.y0, a.apex - 0.05 - Math.abs(e) * 0.42, -0.22, -0.15)); for (const y of [a.y0, 3.0, a.spring]) S.add(M.soffit, box(a.x - a.w / 2, a.x + a.w / 2, y, y + 0.06, -0.22, -0.15)); }
  { const x = A[0].x - 1.5; S.add(M.cabin, box(x - 0.45, x + 0.45, 1.2, 2.2, 0.2, 1.05)); for (let i = 0; i < 7; i++) S.add(M.louvreGrey, box(x - 0.4, x + 0.4, 1.3 + i * 0.12, 1.36 + i * 0.12, 1.05, 1.062)); for (const e of [-0.4, 0.4]) for (const z of [0.25, 1.0]) S.add(M.iron, box(x + e - 0.018, x + e + 0.018, 0, 1.2, z - 0.018, z + 0.018)); S.add(M.iron, box(x - 0.2, x + 0.2, 1.9, 2.1, 0, 0.2)); }
  S.add(M.iron, new CylinderGeometry(0.05, 0.05, Q.h - 0.6, 8).translate(W - 0.7, Q.h / 2 + 0.1, 0.07)); S.add(M.iron, new CylinderGeometry(0.05, 0.05, 0.4, 8).rotateX(1.1).translate(W - 0.7, 0.32, 0.2)); return S;
}
function south(M) {   // to the square: four blind arches over the bays inside, a smaller arched window high in each (bl07: a bay is about 5 m there, the sill 2 m over the ground); none behind the prayer niche
  const S = new Bag(), n = 4, bw = (J.x1 - J.x0) / n, A = Array.from({ length: n }, (_, i) => ({ x: J.x0 - Q.x0 + (i + 0.5) * bw, w: 2.6, y0: 0.9, spring: 3.7, apex: 5.1 })), V = A.map((a) => ({ ...a, w: 1.1, y0: 2.6, spring: 3.75, apex: 4.4 })); S.add(M.paleBrick, face([[0, 0], [W, 0], [W, Q.h], [0, Q.h]], A.map((a) => arch(a)))); S.add(M.plinth, box(0, W, 0, 0.9, 0, 0.06));
  A.forEach((a, i) => { const v = V[i]; S.add(M.side2, face([[a.x - 1.42, 3.4], [a.x + 1.42, 3.4], [a.x + 1.42, 5.4], [a.x - 1.42, 5.4]], [arch({ ...a, y0: 3.4 })]).translate(0, 0, 0.012)); edge(S, M, a); S.add(M.paleBrick, reveal(arch(a), 0, -0.24)); S.add(M.paleBrick, face(arch(a), i === 1 ? [] : [arch(v)]).translate(0, 0, -0.24)); if (i === 1) return; S.add(M.paleBrick, reveal(arch(v), -0.24, -0.5)); S.add(M.glass, face(arch(v)).translate(0, 0, -0.48)); for (const k of [-0.54, -0.18, 0.18, 0.54]) S.add(M.oak, box(v.x + k * 0.98 - 0.02, v.x + k * 0.98 + 0.02, v.y0, 3.8, -0.48, -0.42)); for (const y of [2.6, 3.15, 3.75]) S.add(M.oak, box(v.x - 0.54, v.x + 0.54, y, y + 0.05, -0.48, -0.42)); });
  hline(S, M, 0, W, Q.h - 0.5, Q.h - 0.38, 0.08); return S;
}
export function mosque(B, M, F) {
  const roof = (S, w) => { eave(S, M, 0, w, Q.h - 0.12, 0.35, 0.6, 0.25, true, true); return S; };
  place(B, roof(court(M), D), -Math.PI / 2, Q.x0, Q.z0); place(B, roof(south(M), W), 0, Q.x0, Q.z1); place(B, roof(north(M), W), Math.PI, Q.x1, Q.z0);
  place(B, roof(bays(M, D, Q.h, 3, { only: [0, 1], w: 1.35, y0: 3.3, spring: 4.4, apex: 4.95, tile: M.paleBrick, fill: M.glass, dado: 0.9 }), D), Math.PI / 2, Q.x1, Q.z1);
  // the roof and its twelve shallow domes under sheet metal, each over its bay (satellite; v-v7203t2-155)
  { const o = new Shape([[Q.x0, -Q.z0], [Q.x1, -Q.z0], [Q.x1, -Q.z1], [Q.x0, -Q.z1]].map(([a, b]) => new Vector2(a, b))); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = J.x0 + (i + 0.5) * (J.x1 - J.x0) / 4, z = J.z0 + (j + 0.5) * (J.z1 - J.z0) / 3, h = new Path(); h.absarc(x, -z, 1.66, 0, Math.PI * 2, true); o.holes.push(h); B.add(M.steel, new LatheGeometry([[1.78, -0.02], [1.76, 0.14], [1.6, 0.36], [1.24, 0.6], [0.78, 0.76], [0.3, 0.84], [0.001, 0.85]].map(([a, b]) => new Vector2(a, b)), 28).translate(x, Q.h + 0.12, z)); } B.add(M.roof, metreUV(new ShapeGeometry(o, 20).rotateX(-Math.PI / 2).translate(0, Q.h + 0.12, 0).toNonIndexed())); }
  // the five steps along the middle and the southern door, turning the corner at their north end, and the rail (ap-mosque-2)
  const r = J.f / J.steps, za = Q.z0 + J.sx[0], zb = Q.z0 + J.sx[1]; for (let i = 0; i < J.steps - 1; i++) { const x = Q.x0 - 0.1 - (J.steps - 1 - i) * 0.31, y = (i + 1) * r; F.add(M.plinth, box(x, Q.x0 + 0.02, y - r, y, za - (J.steps - 1 - i) * 0.31, zb)); }
  F.add(M.plinth, box(Q.x0 - 0.1, J.x0 + 0.05, J.f - 0.1, J.f + 0.004, Q.z0 + J.arches[1] - J.w / 2, Q.z0 + J.arches[1] + J.w / 2)); const zr = Q.z0 + (J.arches[1] + J.arches[2]) / 2 - 0.2, tube = (x0, y0, x1, y1) => B.add(M.iron, quads([[[x0, y0, zr], [x1, y1, zr], [x1, y1 + 0.045, zr], [x0, y0 + 0.045, zr], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); tube(Q.x0 - 1.4, 1.0, Q.x0 - 0.15, 1.78); tube(Q.x0 - 1.4, 0.6, Q.x0 - 0.15, 1.38); for (const [x, y] of [[-1.4, 0], [-0.75, 0.4], [-0.15, 0.8]]) B.add(M.iron, box(Q.x0 + x - 0.02, Q.x0 + x + 0.02, y, y + 1.0, zr - 0.02, zr + 0.02));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('mosque'), F = new Bag('mosque-steps'), G = new Group(); mosque(B, M, F); G.add(B.group(), F.group()); return G; }
