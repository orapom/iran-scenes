// Ribbons (Nasir al-Mulk): strips laid along a line or an arch, with uvs that run true along them: the rope of cut bricks set on edge that
// frames every opening and pier, one buff, one with a turquoise joint (r14, r30, r35, r37), the brick courses on an arch's soffit, the
// mosaic band round the vestibule's arch (r32). Pieces for Parts (arch.js), in a front's frame (u along, y up, v into the wall).
import { BufferGeometry, Float32BufferAttribute, Group } from 'three';
import { archPts, segPts, box, Parts } from './arch.js';
import * as panelMat from './mat/panel.js';
import { ropeTex, ROPE, courseTex, COURSE } from './tex/rope.js';

export const meta = {
  id: 'nasir-al-mulk/ribbon', name: { fa: 'نوار آجر پیش‌بر', en: 'Rope of cut bricks' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.1, d: 0.07, h: 2 }, sources: ['SOURCES.md r14 r30 r32 r35 r37', 'NOTES.md#fronts'], budget: { tris: 60 },
};
// quads between two lines of points A and B (the same number); u runs 0..1 from A to B, v along them in metres over `per`; seen from the
// side that A -> B, along turns to by the right hand; flip: the other side
export function stripGeo(A, B, per = 1, flip = false, w = 1) {
  const P = [], U = []; let d = 0;
  for (let i = 0; i + 1 < A.length; i++) {
    const m = (k) => [0, 1, 2].map((c) => (A[k][c] + B[k][c]) / 2), p = m(i), q = m(i + 1), e = d + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), v0 = d / per, v1 = e / per; d = e;
    const t = flip ? [[A[i], 0, v0], [B[i + 1], w, v1], [B[i], w, v0], [A[i], 0, v0], [A[i + 1], 0, v1], [B[i + 1], w, v1]] : [[A[i], 0, v0], [B[i], w, v0], [B[i + 1], w, v1], [A[i], 0, v0], [B[i + 1], w, v1], [A[i + 1], 0, v1]];
    for (const [x, u, v] of t) { P.push(...x); U.push(u, v); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
const head = (a, grow, y0, n) => (a.seg ? segPts : archPts)(a.w + 2 * grow, a.spring, a.crown + grow * 1.1, y0, n).map(([u, y]) => [a.u + u, y]);
// the face of a band b wide round the arch a, at v (toward -v); from y0 up; `off`: how far outside the arch it begins
export function bandFace(a, off, b, v, y0, per, n = 16) { const i = head(a, off, y0, n), o = head(a, off + b, y0, n); return stripGeo(i.map(([u, y]) => [u, y, v]), o.map(([u, y]) => [u, y, v]), per); }
// the underside of the arch a from v0 to v1, a hair inside it
export function soffit(a, v0, v1, y0, per, w = 1, n = 16, eps = 0.006) { const i = head(a, -eps, y0, n); return stripGeo(i.map(([u, y]) => [u, y, v0]), i.map(([u, y]) => [u, y, v1]), per, true, w); }
const rope = () => panelMat.build({}, 'rope', ropeTex), course = () => panelMat.build({}, 'course', courseTex, { sky: 0.7 });
// the rope round an arch: its face and its two edges, standing t proud of the wall at v
export function ropeArch(P, a, { b = 0.1, t = 0.06, y0 = 0, v = 0, n = 16 } = {}) {
  const i = head(a, 0, y0, n), o = head(a, b, y0, n), at = (l, d) => l.map(([u, y]) => [u, y, d]);
  P.add(rope(), stripGeo(at(i, v - t), at(o, v - t), ROPE), stripGeo(at(i, v), at(i, v - t), ROPE), stripGeo(at(o, v - t), at(o, v), ROPE));
}
// an upright or level run of it, its middle line from (u0, y0) to (u1, y1)
export function ropeRun(P, u0, y0, u1, y1, { b = 0.1, t = 0.06, v = 0 } = {}) {
  const L = Math.hypot(u1 - u0, y1 - y0), x = -(y1 - y0) / L * b / 2, y = (u1 - u0) / L * b / 2, l = (s, d) => [[u0 + s * x, y0 + s * y, d], [u1 + s * x, y1 + s * y, d]], f = v - t;
  P.add(rope(), stripGeo(l(1, f), l(-1, f), ROPE, true), stripGeo(l(1, v), l(1, f), ROPE, true), stripGeo(l(-1, f), l(-1, v), ROPE, true));
}
// brick courses on the soffit of the arch a, from v0 to v1
export function courses(P, a, v0, v1, y0) { P.add(course(), soffit(a, v0, v1, y0, COURSE, (v1 - v0) / COURSE)); }

// standalone: a small arch with its rope and two uprights
export function build() {
  const P = new Parts(), a = { u: 0, w: 1.6, spring: 1.4, crown: 2.2 }; ropeArch(P, a); ropeRun(P, 1.1, 0, 1.1, 2.4); ropeRun(P, -1.1, 0, -1.1, 2.4); courses(P, a, 0, 0.5, 0); P.add(rope(), box(0.01, 0.01, 0.01, 0, 0, 0));
  const g = new Group(); g.add(P.build('ribbon')); return g;
}
