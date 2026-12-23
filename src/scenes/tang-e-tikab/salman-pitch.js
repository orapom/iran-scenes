// The small football pitch of Salman Park, turned as in the satellite picture, 42 by 22 m: green artificial turf with white lines inside a high net on steel
// posts, two goals. The net and the goals are inference: from above one sees the turf, its lines and a dark frame round it.
import { Group, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial } from 'three';
import { Kit, plain } from './kit.js';
import { drape, closed } from './drape.js';
import { groundY } from './field.js';
import { PITCH } from './salman-plan.js';
export const meta = {
  id: 'tang-e-tikab/salman-pitch', name: { fa: 'زمین فوتبال پارک سلمان', en: 'Football pitch of Salman Park' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 48, d: 52, h: 4.2 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 9000 },
};
// the pitch's four corners moved out by d
const out = (d) => { return PITCH.map((q, i) => { const p = PITCH[(i + 3) % 4], n = PITCH[(i + 1) % 4], u = (a) => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]); return [(q[0] - a[0]) / l, (q[1] - a[1]) / l]; }, A = u(p), B = u(n); return [q[0] + (A[0] + B[0]) * d, q[1] + (A[1] + B[1]) * d]; }); };
export const NET = closed(out(2.2));
export function build(ctx) {
  const g = new Group(), k = new Kit(), y = groundY(-49, 422) + 0.13, Y = () => y; k.of(2).color('#33623a'); drape(k, out(1.9), Y, 2);
  const P = (u, v) => { const [a, b, , d] = PITCH; return [a[0] + (d[0] - a[0]) * u + (b[0] - a[0]) * v, y + 0.012, a[1] + (d[1] - a[1]) * u + (b[1] - a[1]) * v]; }, L = Math.hypot(PITCH[3][0] - PITCH[0][0], PITCH[3][1] - PITCH[0][1]), W = Math.hypot(PITCH[1][0] - PITCH[0][0], PITCH[1][1] - PITCH[0][1]);
  k.of(0).color('#eef0e8'); const ln = (a, b, w = 0.09) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [-(b[2] - a[2]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; k.tri([a[0] - n[0], a[1], a[2] - n[1]], [a[0] + n[0], a[1], a[2] + n[1]], [b[0] + n[0], b[1], b[2] + n[1]], [0, 1, 0]); k.tri([a[0] - n[0], a[1], a[2] - n[1]], [b[0] + n[0], b[1], b[2] + n[1]], [b[0] - n[0], b[1], b[2] - n[1]], [0, 1, 0]); };
  for (const [a, b] of [[[0, 0], [1, 0]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[0, 1], [0, 0]], [[0.5, 0], [0.5, 1]]]) ln(P(...a), P(...b)); const arc = (u, v, r, a0, a1, n = 24) => { for (let i = 0; i < n; i++) { const f = (j) => { const a = a0 + (a1 - a0) * j / n; return P(u + Math.cos(a) * r / L, v + Math.sin(a) * r / W); }; ln(f(i), f(i + 1)); } }; arc(0.5, 0.5, 3, 0, 6.283); arc(0, 0.5, 5.4, -1.571, 1.571); arc(1, 0.5, 5.4, 1.571, 4.713);
  // goals
  for (const u of [0, 1]) { const a = P(u, 0.5 - 1.5 / W), b = P(u, 0.5 + 1.5 / W); k.color('#e9e9e4'); k.tube([[a[0], y, a[2], 0.045], [a[0], y + 2, a[2], 0.045]], 7); k.tube([[b[0], y, b[2], 0.045], [b[0], y + 2, b[2], 0.045]], 7); k.tube([[a[0], y + 2, a[2], 0.045], [b[0], y + 2, b[2], 0.045]], 7); }
  // net on posts
  const N = [], seg = (a, b) => N.push(...a, ...b); for (let i = 0; i < 4; i++) { const a = NET[i], b = NET[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 3.6), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < n; j++) { const c = q(j / n); k.color('#4e6a55').tube([[c[0], y - 0.4, c[1], 0.04], [c[0], y + 4, c[1], 0.035]], 6); } for (const h of [0.08, 2, 4]) { k.tube([[a[0], y + h, a[1], 0.022], [b[0], y + h, b[1], 0.022]], 5, false); } const m = Math.round(l / 0.3); for (let j = 0; j < m; j++) { const c = q(j / m), d = q(Math.min(1, (j + 13.3) / m)), h = (Math.min(m, j + 13.3) - j) * 0.3; seg([c[0], y + 0.05, c[1]], [d[0], y + h * 0.99, d[1]]); const e = q(Math.max(0, (j - 13.3) / m)), h2 = (j - Math.max(0, j - 13.3)) * 0.3; seg([c[0], y + 0.05, c[1]], [e[0], y + h2 * 0.99, e[1]]); } }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(N, 3)); const net = new LineSegments(G, new LineBasicMaterial({ color: 0x5d7466, transparent: true, opacity: 0.3, depthWrite: false })); net.renderOrder = 2; g.add(k.mesh(plain(ctx), 'salman-pitch'), net); return g;
}
