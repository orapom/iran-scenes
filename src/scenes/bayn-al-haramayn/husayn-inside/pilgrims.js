// Visitors in the rooms: men in the south and west riwaqs and on those sides of the chamber, women in the hall, the east and north riwaqs and on theirs.
// They stand before the zarih reading or in prayer an arm's length and more away from it (the people library has no hand on a grille), sit along the
// walls, walk slowly in the riwaqs. The way in from the main door and a ring round the zarih stay free.
import { Group } from 'three';
import { makePeople, PALETTES } from '../../../lib/people.js';
import { rng } from '../../../tex.js';
import { FLOOR, toWorld, TURN } from './plan.js';
import { PIERS } from './rooms.js';

export const meta = { id: 'bayn-al-haramayn/inside-pilgrims', name: { fa: 'زائران رواق‌ها و گنبدخانه', en: 'Visitors in the rooms' }, kind: 'person', place: 'bayn-al-haramayn', made: 'code', size: { w: 34, d: 39, h: 1.8 }, sources: ['src/lib/people/README.md', 'refs hi01, hi02, hi15, hi20'], budget: { tris: 140000 } };

const MEN = { shirt: 0.34, jacket: 0.3, thobe: 0.24, robe: 0.08, boy: 0.04 }, WOMEN = { chador: 0.78, chadorWhite: 0.12, girlChador: 0.05, girlScarf: 0.05 };
export function* steps(ctx) {
  const small = Math.min(innerWidth, innerHeight) < 600, common = { palette: PALETTES.shrine, still: ctx.STILL, ground: () => FLOOR + 0.01, lod: small ? { near: 4, far: 18 } : { near: 6, far: 24 } }, G = new Group(), sets = [], R = rng(123), k = small ? 0.6 : 1; G.name = 'sanct-pilgrims';
  const add = (o) => { const s = makePeople({ ...common, ...o }); sets.push(s); G.add(s.group); }, area = (u0, u1, v0, v1) => ({ poly: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toWorld(u, v)) }), man = () => ['shirt', 'jacket', 'thobe', 'shirt', 'jacket', 'robe'][Math.floor(R() * 6)], woman = () => (R() < 0.85 ? 'chador' : 'chadorWhite'), at = (u, v, rot, pose, outfit) => { const [x, z] = toWorld(u, v); return { x, z, rot: rot - TURN, pose, outfit }; };
  const walk = { poses: { walk: 0.7, stand: 0.3 }, groups: { pair: 0.2 } }; add({ ...walk, mix: MEN, seed: 81, count: Math.round(11 * k), area: area(-15.6, -12, -19, 6) }); yield; add({ ...walk, mix: MEN, seed: 82, count: Math.round(9 * k), area: area(1.5, 12.5, 8.4, 11) }); yield; add({ ...walk, mix: WOMEN, seed: 83, count: Math.round(10 * k), area: area(14.1, 17.5, -22, 5.5) }); yield; add({ ...walk, mix: WOMEN, seed: 84, count: Math.round(12 * k), area: area(-8, 10.5, -20.5, -10) }); yield;
  // before the zarih: its plinth ends 0.2 m out; nobody nearer than 0.85 m to it
  const P = [], free = (u, v) => P.every((p) => Math.hypot(p.u - u, p.v - v) > 0.72) && PIERS.every((q) => q.every(([a, b]) => Math.hypot(a - u, b - v) > 0.7) && Math.hypot(q.reduce((s, c) => s + c[0], 0) / q.length - u, q.reduce((s, c) => s + c[1], 0) / q.length - v) > 1.7), stand = (u, v, rot, w) => { if (free(u, v)) P.push({ u, v, p: at(u, v, rot + (R() - 0.5) * 0.35, 'stand', w ? woman() : man()) }); };
  for (let i = 0; i < 26 * k; i++) { const d = 3.6 + R() * R() * 1.1, u = -2.2 + R() * 5.2; stand(u, d, Math.PI, false); stand(-2.2 + R() * 5.2, -d, 0, true); if (i % 2) stand(-3.55 - R() * 1.2, -2.2 + R() * 4.4, Math.PI / 2, false); if (i % 3 === 0) stand(6.0 + R() * 0.8, -1.3 + R() * 2.6, -Math.PI / 2, true); if (i % 3 === 0) stand(7.2 + R() * 4, 12.0 - 3.4 + R() * 0.5, Math.PI, false); }
  add({ seed: 85, points: P.map((q) => q.p) }); yield;
  // sitting along the walls and at the piers' feet
  const S = []; for (const [u, v, r, w] of [[-4.6, 11.2, 3.14], [-5.6, 11.2, 3.0], [5.6, 11.2, 3.14], [6.5, 11.15, 3.3], [10.5, 11.2, 3.14], [12, 11.2, 3.0], [-15.9, 2.9, 1.57], [-15.9, -3.4, 1.57], [-15.9, -6.8, 1.6], [-15.9, -10.8, 1.5], [-11.7, 4, -1.57], [-11.7, -4.2, -1.57], [-11.7, -8.8, -1.5], [-8.7, 3.7, 1.57], [-8.7, 5.4, 1.9], [-7.6, 6.2, 2.6], [-8.6, -4.0, 1.57], [-7.4, -3.7, 1.4], [8.6, 5.0, -2.8, 1], [10.9, 3.6, -1.57, 1], [10.9, -3.7, -1.57, 1], [9.6, -5, -0.6, 1], [17.6, -4, -1.57, 1], [17.6, -10, -1.6, 1], [17.6, -15.4, -1.5, 1], [-8.7, -11.8, 1.57, 1], [-8.6, -20.4, 1.0, 1], [11, -12, -1.57, 1], [3.5, -9.6, 3.1, 1], [5.5, -9.8, 3.3, 1], [-4, -9.4, 3.0, 1], [2, -27.6, 0, 1], [7, -27.6, 0.2, 1], [-7, -27.6, -0.1, 1]]) S.push(at(u, v, r, 'sitCross', w ? woman() : man())); add({ seed: 86, points: S }); yield;
  // two short rows at prayer in the hall
  const Q = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) Q.push(at(-2.2 + i * 0.78, -12.4 - j * 1.4, 0, 'prayStand', woman())); add({ seed: 87, points: Q, qibla: -TURN });
  G.traverse((o) => { o.userData.noCollide = true; o.castShadow = false; }); G.userData.update = (t, dt, cam) => { for (const s of sets) s.update(t, dt, cam); }; G.userData.applyColors = (col, n) => { for (const s of sets) { s.applyColors(col, n); const a = 0.3 + 0.85 * n; s.setFill(a, a * 0.98, a * 0.94); } }; return G;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
