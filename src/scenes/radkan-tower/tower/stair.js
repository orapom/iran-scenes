// The stair in the thickness of the wall: from its doorway just above the plinth (no steps up to it are left, or shown in any
// photo) it turns clockwise, under one window and over the next, up to the ledge at the cone's foot. The doorway is seen in photo
// c04; the course inside is worked out from the slits and windows it has to pass (NOTES.md).
import { MeshBasicMaterial } from 'three';
import { Geo, pol, pt, lines, dirOf } from './geo.js';
import { STAIR as S, STEPS, STAIR_END, stairY, TRAP, SLITS, STRIP, COL } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { inside as loose } from './mat/loose-brick.js';
import { inStair } from './ambient.js';
import { mesh, group } from './parts.js';

export const meta = {
  id: 'radkan-tower/stair', name: { fa: 'پلکان درون دیوار', en: 'Stair in the wall' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 8, d: 11.4, h: 9.5 }, sources: ['places/radkan-tower/NOTES.md#the-stair', 'photo c04; plan, fig 7 of the 2025 paper'], budget: { tris: 3500 },
};
const D = Math.PI / 180;
export function build(ctx) {
  const G = new Geo(6000), F = new Geo(3000), W = new Geo(1500), am = inStair, u1 = (a, y) => [a / 90, y / 7], a0 = STEPS[0].a, top = (a) => Math.min(S.ledge, stairY(a) + S.head), low = (a) => stairY(a) - 0.2;
  const dw = Math.asin(S.door.half / S.r1) / D, slits = SLITS.filter((s) => s.to === 'stair').map((s) => { const w = STRIP.half / S.r1 / D; return { a: s.az - w, b: s.az + w, y0: s.y0, y1: s.y1 }; });
  const cuts = [S.az0 - dw, S.az0 + dw, TRAP, ...slits.flatMap((s) => [s.a, s.b])], as = lines(a0, STAIR_END, 2.6, cuts);
  for (let i = 0; i < as.length - 1; i++) {
    const a = as[i], b = as[i + 1], m = (a + b) / 2, d = dirOf(m), wall = (r, face, lo, hi, lob = lo, hib = hi) => { const q = (g, y) => [g * D * r / TILE.w, y / TILE.h], n = Math.max(1, Math.round((hi - lo) / 0.7)); for (let k = 0; k < n; k++) { const f = k / n, g = (k + 1) / n, y0 = lo + (hi - lo) * f, y1 = lo + (hi - lo) * g, z0 = lob + (hib - lob) * f, z1 = lob + (hib - lob) * g; G.quad(pol(a, r, y0), pol(b, r, z0), pol(b, r, z1), pol(a, r, y1), face, { uv: [q(a, y0), q(b, z0), q(b, z1), q(a, y1)], uv1: u1(m, y0), amb: am }); } };
    wall(S.r0, [d[0], 0, d[1]], low(a), top(a), low(b), top(b));
    const hole = m > S.az0 - dw && m < S.az0 + dw ? { y0: S.door.y0, y1: S.door.y1 } : slits.find((s) => m > s.a && m < s.b), inn = [-d[0], 0, -d[1]];
    if (hole) { wall(S.r1, inn, Math.min(low(a), hole.y0 - 0.01), hole.y0); wall(S.r1, inn, hole.y1, top(a), hole.y1, top(b)); } else wall(S.r1, inn, low(a), top(a), low(b), top(b));
    if (m < TRAP) G.quad(pol(a, S.r0, top(a)), pol(b, S.r0, top(b)), pol(b, S.r1, top(b)), pol(a, S.r1, top(a)), [0, -1, 0], { uv: [[a * 0.05, 0], [b * 0.05, 0], [b * 0.05, 0.5], [a * 0.05, 0.5]], uv1: u1(m, 3), amb: am });
  }
  // the closed ends
  for (const [a, y0, y1, s] of [[a0, S.door.y0 - 0.3, top(a0), 1], [STAIR_END, low(STAIR_END), S.ledge, -1]]) G.quad(pol(a, S.r0, y0), pol(a, S.r1, y0), pol(a, S.r1, y1), pol(a, S.r0, y1), [Math.cos(a * D) * s, 0, Math.sin(a * D) * s], { uv: [[0, 0], [0.3, 0], [0.3, 2], [0, 2]], uv1: [0.1, 0.1], amb: am });
  // the steps: worn treads of brick on edge; and a wider unseen strip that explore mode walks on (the passage is narrower than its body)
  const walkQ = (a, b, r0, r1, y) => W.quad(pol(a, r0, y), pol(b, r0, y), pol(b, r1, y), pol(a, r1, y), [0, 1, 0]);
  STEPS.forEach((s, k) => {
    const n = 3, uv = (a, r) => [r * 1.1, a * D * 5 * 1.1]; for (let q = 0; q < n; q++) { const r0 = S.r0 + (S.r1 - S.r0) * q / n, r1 = S.r0 + (S.r1 - S.r0) * (q + 1) / n, dip = (r) => s.y - 0.012 * Math.sin((r - S.r0) / (S.r1 - S.r0) * Math.PI);
      F.quad(pol(s.a, r0, dip(r0)), pol(s.b, r0, dip(r0)), pol(s.b, r1, dip(r1)), pol(s.a, r1, dip(r1)), [0, 1, 0], { uv: [uv(s.a, r0), uv(s.b, r0), uv(s.b, r1), uv(s.a, r1)], uv1: u1(s.a, s.y), amb: am, tint: [0.92, 0.88, 0.84] }); }
    if (k) { const p = STEPS[k - 1].y - 0.02; F.quad(pol(s.a, S.r0, p), pol(s.a, S.r1, p), pol(s.a, S.r1, s.y), pol(s.a, S.r0, s.y), [-Math.cos(s.a * D), 0, -Math.sin(s.a * D)], { uv: [[0, 0], [0.6, 0], [0.6, 0.25], [0, 0.25]], uv1: u1(s.a, s.y), amb: am, tint: [0.86, 0.8, 0.76] }); }
    const lean = Math.min(0.26, Math.max(0, (s.y - 9.4) * 0.14)); walkQ(s.a, s.b, S.r0 - 0.16 - lean, S.r1 + 0.16 - lean, s.y);   // (higher up the eye comes out beside the cone, which leans in)
  });
  // the doorway: sill, jambs and lintel, from the columns' flanks in to the passage
  const h = S.door.half, z = S.az0, rO = 6.0, rI = S.r1 - 0.01, L = (r) => [pt(z, -h, S.door.y0, r), pt(z, -h, S.door.y1, r), pt(z, h, S.door.y1, r), pt(z, h, S.door.y0, r)];
  G.sleeve(L(rO), L(rI), { segs: 3, w: TILE.w, h: TILE.h, uv1: [0.5, 0.2], amb: (p) => 0.5 - 0.42 * Math.min(1, (rO - Math.hypot(p[0], p[2])) / 0.85) });
  W.quad(pt(z, -0.5, S.door.y0, S.r1 - 0.1), pt(z, 0.5, S.door.y0, S.r1 - 0.1), pt(z, 0.5, S.door.y0, 6.2), pt(z, -0.5, S.door.y0, 6.2), [0, 1, 0]);
  const walk = mesh(W, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 'stair walk', { cast: false, noCollide: true }); walk.receiveShadow = false; walk.renderOrder = -1; walk.userData.walk = true;
  const g = group('stair', mesh(G, brick(ctx), 'stair walls', { noCollide: true }), mesh(F, loose(ctx), 'steps', { noCollide: true }), walk); g.userData.walk = walk; return g;
}
// the ledge at the cone's foot, for explore mode: the same unseen strip, open where the stair comes up
export function ledgeWalk() {
  const W = new Geo(400), as = lines(STAIR_END - 360, TRAP - 4, 6); for (let i = 0; i < as.length - 1; i++) { const r = as[i] < 20 ? 5.06 : 4.92; W.quad(pol(as[i], 3.95, S.ledge), pol(as[i + 1], 3.95, S.ledge), pol(as[i + 1], r, S.ledge), pol(as[i], r, S.ledge), [0, 1, 0]); }
  const m = mesh(W, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 'ledge walk', { cast: false, noCollide: true }); m.receiveShadow = false; m.renderOrder = -1; return m;
}
