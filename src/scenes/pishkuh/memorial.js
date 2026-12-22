// The memorial's hill top: the paved terrace on its true, irregular outline, the rubble-stone wall and iron railing at
// its edge, clipped hedges inside and out, the planted bank and the two low walls that step it down to the road, the
// plain green oval board, three flagpoles, and the steps down to the car park. The kiosk stands on it (kiosk.js).
import { Group } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { TERRACE, Y, offset, polyDist } from './site.js';
import { groundY } from './relief.js';
import { lampTall, bench } from './props.js';

export const meta = {
  id: 'pishkuh/memorial-terrace', name: { fa: 'صفهٔ یادمان', en: 'Memorial terrace and its walls' }, kind: 'building-part', place: 'pishkuh', made: 'code',
  size: { w: 77, d: 69, h: 19 }, sources: ['places/pishkuh/NOTES.md#memorial-terrace'], budget: { tris: 30000 },
};
// the longest unbroken run of a ring's points that pass a test
export function run(P, ok) { const n = P.length; let best = [], cur = []; for (let i = 0; i < n * 2; i++) { const p = P[i % n]; if (ok(p)) { cur.push(p); if (cur.length > best.length) best = cur.slice(); if (cur.length >= n) break; } else cur = []; } return best; }
// an offset ring without the loops it makes in the outline's hollows
const ringAt = (d, step) => offset(TERRACE, d, step).filter(([x, z]) => polyDist(x, z, TERRACE) > d * 0.94);
const front = ([x, z]) => z > -150 && x < 352 && !(x > 335 && z < -150);
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(), S = new Kit(), T = Y.terrace, g = new Group(), lamps = [];
  K.flat('terrace', offset(TERRACE, 0.1), T + 0.05);
  const edge = offset(TERRACE, 0.15), open = ([x, z]) => !(x > 352 && z < -148) && !(x > 340 && x < 347 && z < -156);       // the way in from the car park, and the path from the promenade
  const E = run(edge, open);
  S.wall('rubble', E, 0.5, T + 0.3, T - 2.6); S.wall('coping', E, 0.6, T + 0.38, T + 0.28);
  S.wall('hedge', run(offset(TERRACE, -0.75), open), 0.9, (x, z) => T + 1.0 + 0.12 * Math.sin(x * 2.1 + z * 1.7), T);
  // the railing on the wall
  for (let i = 0; i < E.length; i++) { const [x, z] = E[i]; K.box('black', x, T + 0.38, z, 0.06, 1.0, 0.06); K.cyl('teal', x, T + 1.36, z, 0.05, 0.09, 0.12, 6); if (i) { const [a, b] = E[i - 1]; for (const h of [0.5, 1.25]) K.bar('black', [a, T + h, b], [x, T + h, z], 0.018, 4); for (let k = 1; k < 8; k++) { const t = k / 8; K.bar('black', [a + (x - a) * t, T + 0.5, b + (z - b) * t], [a + (x - a) * t, T + 1.25, b + (z - b) * t], 0.01, 3); } } }
  // the lower walls with their hedge beds
  const L1 = run(ringAt(9.1, 2.5), front), L2 = run(ringAt(11.6, 2.5), front), gy = (d) => (x, z) => groundY(x, z) + d;
  S.wall('rubble', L1, 0.45, T - 5.0, T - 6.9); S.wall('coping', L1, 0.52, T - 4.93, T - 5.02); S.wall('rubble', L2, 0.45, T - 6.15, T - 8.6); S.wall('coping', L2, 0.52, T - 6.08, T - 6.17);
  S.wall('hedge', run(ringAt(10.1, 2.2), front), 0.8, (x, z) => T - 5.55 + 0.1 * Math.sin(x * 1.9 + z), T - 6.4);
  // the lawn steps on the north-west side, toward the promenade: two kerbed strips with hedges
  for (const [d, h] of [[3.5, 0.9], [7, 0.8]]) { const P = run(ringAt(d, 2.2), ([x, z]) => z < -140 && x < 330); if (P.length > 2) S.wall('hedge', P, 0.8, gy(h), gy(-0.2)); }
  // the board (its text is not confirmed: left plain), benches, flagpoles, lamps
  for (const s of [-1, 1]) K.cyl('teal', 319 + s * 0.95, T, -140.5 + s * 0.5, 0.06, 0.06, 3.3, 6);
  { const P = [], n = 24, a = Math.atan2(0.5, 0.95); for (let i = 0; i < n; i++) { const t = i / n * 6.2832, u = Math.cos(t) * 0.92; P.push([319 + u * Math.cos(a) , T + 2.6 + Math.sin(t) * 1.15, -140.5 + u * Math.sin(a)]); } K.face('boardGreen', P); K.face('boardGreen', P.slice().reverse()); P.forEach((p, i) => K.bar('teal', p, P[(i + 1) % n], 0.05, 5)); }
  bench(S, 347, T + 0.05, -156.5, 0.15); bench(S, 339, T + 0.05, -156.3, 0.1);
  for (const [x, z] of [[311.5, -127], [351, -141], [354.5, -157]]) { K.cyl('metal', x, T, z, 0.06, 0.03, 9, 6); const w = 1.9, y = T + 7.0; ['flagR', 'flagW', 'flagG'].forEach((m, k) => { const q = (u, h) => [x + u * 0.86, y + h - u * 0.25, z + u * 0.5 + Math.sin(u * 3) * 0.12]; for (let i = 0; i < 4; i++) { const a = i / 4 * w, b = (i + 1) / 4 * w; K.face(m, [q(a, k * 0.5), q(b, k * 0.5), q(b, k * 0.5 + 0.5), q(a, k * 0.5 + 0.5)]); } }); }
  for (const [x, z, r] of [[310.5, -132, 1.2], [322, -118, 0.4], [341, -129.5, 0.6], [357, -144, 0.9], [350, -158.6, 0.2], [327, -149, 0.8]]) lamps.push(...lampTall(S, x, T, z, r, { h: 9, arms: 2 }));
  const a = K.group(M), b = S.group(M); a.name = 'paving'; g.add(a, b);
  g.userData = { ground: a.children.filter((m) => m.name === 'terrace'), solids: [b], lamps }; return g;
}
