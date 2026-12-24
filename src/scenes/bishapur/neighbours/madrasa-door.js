// The great door in the madrasa's SE wall (u-nom-75-madrasa-se, u-map-62 elevation 1): two tall jamb stones and a lintel of pale dressed limestone in the old rubble, a sill of
// two long blocks, a smaller one before it as a step; behind the frame the passage goes through the wall. On the wall's inner face what is left of its lime coat (u-nom-75-madrasa-air).
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { block } from './laid-block.js';
import { fbm } from '../site.js';
import { MAD, FLOOR, DOOR, TOP } from './madrasa-plan.js';
import { along, ss } from './plan.js';

export const meta = {
  id: 'bishapur/madrasa-door', name: { fa: 'درگاه سنگی مدرسه', en: 'The madrasa\'s great stone door' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 2.1, d: 1.5, h: 2.6 },
  sources: ['u-map-62', 'u-nom-75-madrasa-se', 'u-nom-275-madrasa', 'places/bishapur/NOTES.md#the-madrasa'],
  budget: { tris: 60000 },
};
const TURN = Math.atan2(MAD.c, -MAD.s);
// blocks along the wall: middle u, middle v, length, depth, height, foot (over the floor), seed
export function doorBlocks() {
  const D = DOOR, o = D.out - 0.27, h = D.head - D.sill, c = (D.u0 + D.u1) / 2;
  return [
    [(D.a + D.u0) / 2 + 0.01, o, D.u0 - D.a, 0.62, h, D.sill, 301], [(D.u1 + D.b) / 2 - 0.01, o, D.b - D.u1, 0.62, h, D.sill, 302], [c - 0.04, o, 1.62, 0.64, D.top - D.head, D.head - 0.01, 303], [c + 0.02, 25.62, 1.5, 0.66, D.top - D.head, D.head - 0.01, 304], [c, 25.16, 1.44, 0.36, D.top - D.head, D.head - 0.01, 305],
    [c - 0.52, o + 0.03, 1.16, 0.66, 0.43, D.sill - 0.43, 306], [c + 0.6, o + 0.03, 1.05, 0.66, 0.43, D.sill - 0.43, 307], [c + 0.08, D.out + 0.32, 0.74, 0.5, 0.42, 0.02 - 0.42, 308],
    [c, 25.55, 0.94, 0.92, 0.3, D.sill - 0.31, 309],
  ];
}
export function door(cut, lime) {
  const G = new Group(), P = [], C = []; G.name = 'madrasa-door'; for (const [u, v, l, w, h, y, s] of doorBlocks()) { const [x, z] = MAD.at(u, v); block(P, C, [x, z, l, w, h, TURN, 0, s], FLOOR + y); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C.map((c) => c * 1.5), 3)); g.computeVertexNormals(); const m = new Mesh(g, cut); m.castShadow = m.receiveShadow = true; m.name = 'madrasa-door-frame'; G.add(m, coat(lime)); return G;
}
// the lime coat inside, u 10.4 to 18.7: whole in the middle, broken off low down and along the top. Its rim follows the line where `hold` turns zero, so it breaks like plaster
function coat(mat) {
  const d = 0.09, a = 10.3, b = 18.72, n = Math.round((b - a) / d), m = 37, P = [], C = [], D = DOOR, hold = (u, y) => {
    const top = along(TOP.se, u) - 0.22, e = Math.min((u - a) / 1.2, (b - u) / 0.5, (top - y) / 0.35, 1), slit = Math.abs(u - 13.5 - (y - 1) * 0.05) - 0.17 - (fbm(y * 2, 3, 2) - 0.5) * 0.2, dr = Math.max(D.u0 - 0.02 - u, u - D.u1 - 0.02, D.sill - 0.15 - y, y - D.top - 0.03);
    return Math.min(fbm(u * 0.75 + 4, y * 0.95 + 2, 4) + (fbm(u * 5, y * 5, 2) - 0.5) * 0.1 + Math.min(e, 1) * 0.2 + ss(0.2, 1.2, y) * 0.17 - 0.62, slit, dr * 2, e * 0.4); };
  const vt = (u, y) => { const [x, z] = MAD.at(u, 25.02 - 0.12 - (fbm(u * 1.3, y * 1.3 + 7, 3) - 0.5) * 0.07), t = (0.46 + fbm(u * 0.8, y * 0.5 + 3, 4) * 0.66) * (0.74 + 0.26 * ss(0, 0.8, y)) * (1 - 0.2 * ss(0.5, 0.78, fbm(u * 2.1 + 8, y * 0.3, 3))) * (1 - 0.14 * ss(0.03, 0.008, Math.abs(fbm(u * 0.9 + 20, y * 0.9, 4) - 0.5))) * (0.72 + 0.28 * ss(0, 0.07, hold(u, y))); return [[x, FLOOR + y, z], t]; };
  const tri = (L) => { for (let i = 1; i + 1 < L.length; i++) for (const q of [L[0], L[i], L[i + 1]]) { const [p, t] = vt(q[0], q[1]); P.push(...p); C.push(t, t * 0.96, t * 0.88); } };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = a + i * d, y = 0.06 + j * d, Q = [[u, y], [u, y + d], [u + d, y + d], [u + d, y]].map((q) => [...q, hold(...q)]), o = []; for (let k = 0; k < 4; k++) { const p = Q[k], q = Q[(k + 1) % 4]; if (p[2] > 0) o.push(p); if (p[2] > 0 !== q[2] > 0) { const t = p[2] / (p[2] - q[2]); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } if (o.length > 2) tri(o); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); const q = mergeVertices(g, 1e-3); q.computeVertexNormals(); const o = new Mesh(q, mat); o.receiveShadow = true; o.name = 'madrasa-lime-coat'; return o;
}
export function build(ctx = {}) { const G = door(ctx.mat, ctx.mat), [x, z] = MAD.at((DOOR.u0 + DOOR.u1) / 2, 26), R = new Group(); G.position.set(-x, -FLOOR, -z); R.add(G); return R; }
