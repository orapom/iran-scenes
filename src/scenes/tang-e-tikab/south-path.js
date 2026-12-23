// The path along the foot of the south wall, from the square up to the paving below the bridge, with the paved platforms beside it that
// families use for a picnic. Its course and the platforms' outlines are the satellite picture's; steps and kerbs are inference.
import { Group } from 'three';
import { Kit, plain, offset } from './kit.js';
import { stone } from './stone-material.js';
import { drape, kerb, closed } from './drape.js';
import { pathY } from './field.js';
import { SOUTH_PATH, PLATFORMS } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/south-path', name: { fa: 'راه و سکوهای پای دیوار جنوبی', en: 'Path and platforms under the south wall' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 110, d: 122, h: 14.6 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 12000 },
};
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), L = [], R = [], N = SOUTH_PATH.length;
  for (let i = 0; i < N; i++) { const p = SOUTH_PATH[i], w = p[3] / 2; L.push(offset(SOUTH_PATH, w)[i]); R.push(offset(SOUTH_PATH, -w)[i]); }
  s.of(5).color('#eadfc8'); for (let i = 0; i < N - 1; i++) { const a = SOUTH_PATH[i], b = SOUTH_PATH[i + 1], M = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, 0, p[1] + (q[1] - p[1]) * t]; s.of(a[3] > 3.9 ? 5 : 4); for (let j = 0; j < M; j++) { const t = j / M, u = (j + 1) / M, y = a[2] + (b[2] - a[2]) * t, v = a[2] + (b[2] - a[2]) * u, P = [mix(L[i], L[i + 1], t), mix(R[i], R[i + 1], t), mix(R[i], R[i + 1], u), mix(L[i], L[i + 1], u)]; P[0][1] = P[1][1] = y; P[2][1] = P[3][1] = v; const q = P.map((p) => [p[0], p[2]]); s.tri(P[0], P[1], P[2], [0, 1, 0], q[0], q[1], q[2]); s.tri(P[0], P[2], P[3], [0, 1, 0], q[0], q[2], q[3]); for (const [c, d] of [[P[0], P[3]], [P[1], P[2]]]) { const lo = (p) => [p[0], p[1] - 0.5, p[2]]; s.quad(lo(c), lo(d), d, c); s.quad(lo(d), lo(c), c, d); } } }
  PLATFORMS.forEach((P, i) => { s.of(i === 4 ? 1 : 5).color('#f0e6d0'); drape(s, P, (x, z) => pathY(x, z) + 0.012, 2, 0.6); });
  for (const P of PLATFORMS.slice(0, 4)) kerb(k, closed(P).slice(1), pathY, { plain: true, h: 0.09, w: 0.18 });
  g.add(s.mesh(stone(ctx), 'south-path'), k.mesh(plain(ctx), 'south-path-kerbs')); return g;
}
