// The trodden paths round the palace today, read off the drone picture b105 with its camera fitted to the plan: two
// coming in from the E to the iwan's SE corner, joined there and going on SW past the mounds; one along the N rooms' heaps;
// one by the Temple of Anahita. turf.js draws them as bare pale earth, plants.js keeps the grass off them.
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { toWorld, toPalace } from './plan.js';

export const meta = {
  id: 'bishapur/palace-paths', name: { fa: 'پاکوب‌های پیرامون کاخ', en: 'Palace: the trodden paths' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 130, d: 100, h: 0 },
  sources: ['b105', 'c034', 'b111', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 200 },
};

// half width, then x, z (palace frame)
const PATHS = [
  [0.85, 78, 33.5, 61.2, 30.5, 53, 29.4, 40.6, 28.7, 30.3, 28, 20.6, 28.6, 14.8, 29.4],
  [1.05, 74, 21, 61.4, 17.6, 54.8, 18, 48.5, 15.8, 41.1, 12.1, 33.4, 11.3, 26.6, 14.4, 25.9, 21.5, 14.8, 29.4],
  [0.75, 14.8, 29.4, 9.1, 34.4, -0.8, 37, -6.5, 45, -10, 58],
  [0.8, 36.5, -17.6, 38, -23.5, 37.2, -30.5, 30, -36.5, 16, -38, 2.1, -39.3, -7, -34.6],
];
// farther out, in the scene's own x, z: off the satellite picture (the paths by the madrasa, the temple and the iwan, out through the postern),
// the bare pale ground before the madrasa's SE front (u-nom-75-madrasa-se; grass reaches its other walls: u-map-62-air) and on the gravel between the museum and the block building (b061, b087)
const OUTER = [
  [0.7, 421, -262, 425, -238, 431, -222, 433, -216], [0.7, 433, -216, 428, -208, 420, -207], [0.7, 433, -216, 443, -215.5, 452, -206, 457, -199],
  [0.75, 446, -250, 457, -242, 469, -231, 481, -227, 488, -226, 491, -216, 494, -200],
  [0.8, 593, -287, 587, -278, 582, -262, 577, -248, 580, -236, 589, -215, 587.6, -207.5, 580, -199, 575, -197, 562, -194], [0.9, 595.5, -291, 600, -300, 594, -308, 580, -311],
  [1.2, 432.2, -212.5, 423, -205.6, 414, -199.8, 406, -196.3], [2.0, 484.5, -221.5, 482, -219.5], [2.3, 473, -226, 480, -223.5], [2.4, 587, -213, 582, -214.5],
  [10, 422, -334, 445, -329], [5, 462, -326, 478, -318], [3.4, 473, -330, 492, -345], [3, 470, -338, 488, -322, 497, -330],
];
// 270: one way in from the postern to the palace's NE iwan, along today's path (its course is assumed)
const THEN = [[1.5, 602, -304, 597.5, -296, 593, -287, 587, -278, 582, -262, 577, -248, 572, -226, 562, -203]];
const local = (L) => L.map(([w, ...p]) => [w, ...p.flatMap((v, i) => (i % 2 ? [] : toPalace(v, p[i + 1])))]), segs = (L) => L.flatMap(([w, ...p]) => { const o = []; for (let i = 0; i + 3 < p.length; i += 2) o.push([p[i], p[i + 1], p[i + 2], p[i + 3], w]); return o; });
export const SEGS = segs([...PATHS, ...local(OUTER)]), WHOLE = segs(local(THEN));
// metres outside the nearest path's edge (negative on it)
export function pathDist(x, z) {
  let m = 99; for (const [a, b, c, d, w] of SEGS) { const t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) - w); } return m;
}
// the same for turf.js's shader, in the world's x, z
export const pathGLSL = (trodden = true) => `float pSeg(vec2 p, vec2 a, vec2 b, float w) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0)) - w; }
      float pathD(vec2 p) { float d = 99.0; ${(trodden ? SEGS : WHOLE).map(([a, b, c, d, w]) => `d = min(d, pSeg(p, vec2(${toWorld(a, b).map((v) => v.toFixed(2)).join()}), vec2(${toWorld(c, d).map((v) => v.toFixed(2)).join()}), ${w.toFixed(2)}));`).join(' ')} return d; }`;
export function build(ctx = {}) {   // alone: the paths as flat strips
  const P = []; for (const [a, b, c, d, w] of SEGS) { const l = Math.hypot(c - a, d - b), nx = -(d - b) / l * w, nz = (c - a) / l * w; P.push(a - nx, 0, b - nz, a + nx, 0, b + nz, c + nx, 0, d + nz, a - nx, 0, b - nz, c + nx, 0, d + nz, c - nx, 0, d - nz); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return new Mesh(g, ctx.mat);
}
