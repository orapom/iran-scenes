// Salman Park's ground: bare earth, the lawns between low kerbs of yellow stone with a concrete coping, and the paving of pale broken slabs with its rings
// and fields drawn in brick (salman-park-of-kazerun-4.jpg, -6.jpg, -12.jpg, -13.jpg). Outlines from the satellite picture; how far the brick pattern goes
// beyond the photographs is inference.
import { Group, BufferAttribute } from 'three';
import { Kit, offset } from './kit.js';
import { stone } from './stone-material.js';
import { groundMaterial } from './land.js';
import { drapeSteps, closed } from './drape.js';
import { wallLine } from './walls.js';
import { groundY, polyDist, near2 } from './field.js';
import { strip } from './plaza.js';
import { ZONE, PAVED, LAWNS, LUSH, RED_BEDS, PLACE_RINGS, INFIELD, PSTAIR, COURTS, PLAYRING, PROM_STONE, PITCH } from './salman-plan.js';
import { LIFT, STAIR_DIR } from './salman-field.js';
export const meta = {
  id: 'tang-e-tikab/salman-ground', name: { fa: 'چمن‌ها و سنگ‌فرش پارک سلمان', en: 'Lawns and paving of Salman Park' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 306, d: 347, h: 15 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 110000 },
};
const round2 = (P) => { for (let n = 0; n < 2; n++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; }); return closed(P); };   // the corners worn round
export const BRICK = [0.43, 0.335, 0.55], circle = (x, z, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.28318) * r, z + Math.sin(i / n * 6.28318) * r]);
// a sheet of ground: lush 2 closed green, 0.16 grass with bare spots, 1 bare earth
export function soil(...a) { const it = soilSteps(...a); for (;;) { const r = it.next(); if (r.done) return r.value; } }
function* soilSteps(ctx, polys, Y, name, cell = 2.5) { const k = new Kit(), R = []; for (const [P, r] of polys) { yield* drapeSteps(k, P, Y, cell); while (R.length < k.p.length / 3) { const i = R.length * 3; R.push(-(typeof r === 'function' ? r(k.p[i], k.p[i + 2]) : r)); } } const m = k.mesh(groundMaterial(ctx), name); m.geometry.setAttribute('aRock', new BufferAttribute(new Float32Array(R), 1)); m.castShadow = false; m.renderOrder = 0.6; return m; }
// a kerb of yellow stone under a coping
export const kerbWall = (k, pts, h = 0.42, base = groundY) => wallLine(k, { pts, top: (x, z) => base(x, z) + h, t: 0.26, base, kind: 0, color: '#e3d8c2' });
// deep under paving, lawn and pitch the earth's own sheet is drawn lower, so that from the air the two do not fight
const hidden = (x, z) => near2(PAVED, x, z, -3) || near2(PROM_STONE[0], x, z, -3) || polyDist(PITCH, x, z) < 0.2;
export function build(ctx) { const it = steps(ctx); for (;;) { const r = it.next(); if (r.done) return r.value; } }
// the same in slices of some milliseconds: 10 s in one piece on a phone before (25 Dec 2026)
export function* steps(ctx) {
  const g = new Group(), s = new Kit(), Y = (h) => (x, z) => groundY(x, z) + h, line = (L, w, y) => strip(s, L, w, (q) => groundY(q[0], q[1]) + y, 0.8);
  g.add(yield* soilSteps(ctx, [[ZONE, 1]], (x, z) => groundY(x, z) + 0.02 - (hidden(x, z) ? 0.3 : 0), 'salman-earth'), yield* soilSteps(ctx, Object.entries(LAWNS).map(([n, P]) => [P, LUSH.includes(n) ? 2 : 0.16]), Y(LIFT), 'salman-lawns', 1.25), yield* soilSteps(ctx, RED_BEDS.map((P) => [P, 0.9]), Y(0.1), 'salman-beds'));
  s.of(12); s.col = [0.8, 0.775, 0.725]; yield* drapeSteps(s, PAVED, (x, z) => groundY(x, z) + 0.07 - (Math.hypot(x - PLAYRING.x, z - PLAYRING.z) < PLAYRING.r - 1.4 ? 0.3 : 0), 1.25); for (const P of COURTS) { s.of(5).color('#e6e2d8'); yield* drapeSteps(s, P, Y(0.11), 2.5); }
  // the field with white joints and its brick frame, crossed by double bands
  const out = offset(closed(INFIELD), -3.6).slice(0, -1); s.of(4); s.col = [1.0, 0.93, 0.78]; yield* drapeSteps(s, polyDist(out, -91, 306) < 0 && polyDist(out, INFIELD[0][0], INFIELD[0][1]) < 0 ? out : offset(closed(INFIELD), 3.6).slice(0, -1), Y(0.085), 2.5);
  yield; s.of(6); s.col = BRICK; const F = round2(INFIELD); for (const d of [0, 0.42]) line(offset(F, d), 0.3, 0.1);
  yield; const [fx, fz] = [-91, 306]; for (const [a, n] of [[0.62, [-14, -7, 0, 7, 14]], [2.19, [-14, -7, 0, 7, 14]]]) for (const e of n) for (const d of [-0.26, 0.26]) { const ux = Math.cos(a), uz = Math.sin(a), P = (t) => [fx - uz * (e + d) + ux * t, fz + ux * (e + d) + uz * t]; let run = null; for (let t = -30; t <= 30; t += 0.6) { const q = P(t), ins = polyDist(INFIELD, q[0], q[1]) < 0; if (ins && !run) run = q; if (!ins && run) { if (Math.hypot(q[0] - run[0], q[1] - run[1]) > 1) line([run, P(t - 0.6)], 0.24, 0.1); run = null; } } }
  // round rings of three rows
  for (const [x, z, r] of PLACE_RINGS) for (let i = 0; i < 3; i++) line(circle(x, z, r - i * 0.36), 0.28, 0.1);
  yield;
  // frames of brick along the way down from the stair (salman-park-of-kazerun-6.jpg)
  { const [ux, uz] = STAIR_DIR, P = (a, d) => [PSTAIR.b[0] + ux * a + uz * d, PSTAIR.b[1] + uz * a - ux * d]; for (const d of [-1.9, 1.9]) line([P(9, d), P(22, d)], 0.62, 0.095); for (const a of [9, 15.4, 22]) line([P(a, -2.2), P(a, 2.2)], 0.62, 0.1); }
  for (const P of Object.values(LAWNS)) { kerbWall(s, closed(P)); yield; } for (const P of RED_BEDS) { kerbWall(s, closed(P), 0.3); yield; }
  g.add(s.mesh(stone(ctx), 'salman-paving')); return g;
}
