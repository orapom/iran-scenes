// The excavated buildings as they stand in the city: the plans of plan/whole.js, but the walled compound of the Central Quarters 30 m further north than the
// squares map puts it. That map is 18-33 m out on four known digs (PLAN.md), and where it puts the compound its south end would hang over the edge of the second
// hollow, 10 m below its north end; 30 m north it stands on nearly level ground. The size, the turn and the rooms are the report's; the shift is ours.
import { WHOLE as PLAN } from '../plan/whole.js';
export const CQ = { dx: 0, dz: -30 };
// a plan moved as a whole
function move(B, dx, dz) { if (B.moved) return; B.moved = true; const mv = (p) => { p[0] += dx; p[1] += dz; }, ring = (r) => r.forEach(mv), line = (f) => { mv(f); f[2] += dx; f[3] += dz; }, group = (g) => g.forEach(ring); B.env.forEach(ring);
  for (const q of B.rooms) { ring(q.p); mv(q.box); q.holes?.forEach(ring); } for (const d of B.doors) { mv(d.c); d.p?.forEach(mv); d.f?.forEach(line); d.x?.forEach(line); } B.faces.forEach(line); for (const f of B.roofs) for (const k of ['whole', 'inner', 'rim']) f[k].forEach(group);
  for (const [g] of [...B.lowtops, ...(B.pads || [])]) group(g); for (const s of B.stairs) { mv(s.a); mv(s.b); } B.hearths.forEach(mv); }
move(PLAN.cq, CQ.dx, CQ.dz);
// Building 1's court, its south-east corner: the tracing left a sliver of the low wall, 20 cm wide and running out to nothing, along the foot of the high one; seen
// from the court its top hung there as a thin line. The sliver belongs to the high wall.
{ const B = PLAN.b1, P = [266.19, -464.91], Q = [266.4, -464.7], E = [266.2, -466.6], is = (a, b) => a[0] === b[0] && a[1] === b[1]; if (!B.mended) { B.mended = true;
  for (const f of B.faces) { const a = [f[0], f[1]], b = [f[2], f[3]]; if (is(a, P) && is(b, E)) f[7] = 0; else if (is(a, Q) && is(b, E) && f[4] === 3) { f[2] = P[0]; f[3] = P[1]; } }
  B.lowtops[0][0][0] = B.lowtops[0][0][0].filter((p) => !is(p, E));
  for (const f of B.roofs) for (const k of ['whole', 'rim']) for (const g of f[k]) for (const r of g) { const i = r.findIndex((p, j) => is(p, Q) && is(r[(j + 1) % r.length], E)); if (i >= 0) r.splice(i + 1, 0, [...P]); } } }
PLAN.b1.hearths = [[258.8, -476.1]];   // the horseshoe hearth in the middle of the central room, Space 5 (paper on Buildings 1 and 20, p. 36, fig. 3)
export const WHOLE = PLAN;
