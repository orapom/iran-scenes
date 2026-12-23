// People in the mosque's courts who never pass through anything: every walk is tried out beforehand, step by step and with whoever goes along, and
// taken only if it keeps clear of the lamps, the umbrellas' masts, the stair pavilions and the barriers. Those who stand have a clear place, alone
// or two together. The figures, their gait and level of detail are the shared library's (src/lib/people.js).
import { makePeople } from '../../lib/people.js';
import { rng } from '../../tex.js';
import { LAMPS, UMBRELLAS, FOLDED, OTT } from '../prophets-mosque/plan.js';
import { COURT_HOUSES } from '../prophets-mosque/osm.js';
export const meta = {
  id: 'medina/strollers', name: { fa: 'زائران صحن و راهشان', en: 'Visitors of the courts and their ways' }, kind: 'person', place: 'prophets-mosque', made: 'code', size: { w: 40, d: 40, h: 2 },
  sources: ['src/lib/people/README.md', 'places/prophets-mosque/NOTES.md#visitors'], budget: { tris: 60000 },
};
// round things [x, z, radius] and boxes [x0, x1, z0, z1] (a pavilion with its side blocks and the lanes between them is one box)
const ROUND = [...LAMPS.map(([x, z]) => [x, z, 1.3]), ...[...UMBRELLAS, ...FOLDED].map(([x, z]) => [x, z, 1.25])];
const BOX = [...COURT_HOUSES.filter((h) => h.n).map(({ x, z }) => [x - 12.7, x + 12.7, z - 7.7, z + 7.7]), ...COURT_HOUSES.filter((h) => h.use === 'shop').map(({ x, z, w, d }) => [x - w / 2 - 0.4, x + w / 2 + 0.4, z - d / 2 - 0.4, z + d / 2 + 0.4]),
  [-9.7, 0.5, OTT.zS - 1, OTT.zS + 3.9]];   // the service block before the portico
const RATE = 2.4, angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));   // how fast a walker turns, rad/s

// round, box: what stands in the way, if not the courts' own things
export function strollers({ count, area, seed, walk = 0.55, pairs = 0.3, round = ROUND, box = BOX, ...opts }) {
  const r = rng(seed * 7 + 1), [x0, x1] = area.x, [z0, z1] = area.z, near = (a, b, m) => a > x0 - m && a < x1 + m && b > z0 - m && b < z1 + m, C = round.filter(([x, z]) => near(x, z, 4)), B = box.filter(([a, b, c, d]) => b > x0 - 3 && a < x1 + 3 && d > z0 - 3 && c < z1 + 3);
  // is a body's middle at x, z at least m from everything, and within the area?
  const clear = (x, z, m = 0.42) => x > x0 && x < x1 && z > z0 && z < z1 && !C.some(([a, b, q]) => (a - x) ** 2 + (b - z) ** 2 < (q + m) ** 2) && !B.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m);
  const taken = [], place = (m) => { for (let i = 0; i < 400; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (clear(x, z, m) && !taken.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 1.6)) { taken.push([x, z]); return [x, z]; } } return null; };
  const P = [], W = [], POSE = [['stand', 0.8], ['phone', 0.12], ['prayStand', 0.04], ['sitCross', 0.04]], pose = () => { let t = r(); for (const [k, v] of POSE) if ((t -= v) < 0) return k; return 'stand'; };
  for (let left = count, going = Math.round(count * walk); left > 0;) { const two = left > 1 && r() < pairs, at = place(two ? 1.6 : 0.6); if (!at) { left--; continue; } const [x, z] = at, rot = r() * 6.2832;
    if (going > 0) { W.push({ i: P.length, two, to: null }); P.push({ x, z, rot, pose: 'walk' }); if (two) P.push({ x, z, rot, pose: 'walk' }); going -= two ? 2 : 1; }
    else if (two) { P.push({ x, z, rot: rot + 0.45, pose: 'stand' }, { x: x + Math.sin(rot) * 0.9, z: z + Math.cos(rot) * 0.9, rot: rot + Math.PI - 0.45, pose: r() < 0.2 ? 'phone' : 'stand' }); } else P.push({ x, z, rot, pose: pose() });
    left -= two ? 2 : 1; }
  const crowd = makePeople({ ...opts, seed, palette: { ...opts.palette, mix: { ...opts.palette.mix, boy: 0, girlScarf: 0 } }, points: P }), go = crowd.update, who = crowd.people;
  for (const w of W) if (w.two) { const a = who[w.i], b = who[w.i + 1]; b.speed = a.speed; b.phase = a.phase + 2.2; b.rate = a.rate; b.follow = { rec: a, dx: -0.64, dz: -0.06 }; }
  const step = (s, to, speed, dt) => { const d = angle(Math.atan2(to[0] - s.x, to[1] - s.z) - s.rot), m = RATE * dt; s.rot += Math.max(-m, Math.min(m, d)); s.x += Math.sin(s.rot) * speed * dt; s.z += Math.cos(s.rot) * speed * dt; };
  // would the walk from where someone is to this point stay clear? (0.1 s at a time, the companion on the left)
  // someone who has strayed a step outside may take up to 4 s to be clear again, then must stay so
  const good = (p, to, two) => { const s = { x: p.x, z: p.z, rot: p.rot }; let well = false; for (let i = 0; i < 700; i++) { if (Math.hypot(to[0] - s.x, to[1] - s.z) < 1) return true; step(s, to, p.speed, 0.1); const ok = clear(s.x, s.z, 0.46) && (!two || clear(s.x - 0.64 * Math.cos(s.rot), s.z + 0.64 * Math.sin(s.rot), 0.42)); if (ok) well = true; else if (well || i > 40) return false; } return false; };
  // the farther points first, now and then a short way; from any place there is one
  const next = (w, p) => { for (let i = 0; i < 160; i++) { const far = i < 60 ? 14 : i < 110 ? 7 : 2.5, a = r() * 6.2832, d = far * (0.7 + r()), to = i < 60 ? [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)] : [p.x + Math.sin(a) * d, p.z + Math.cos(a) * d]; if (clear(to[0], to[1], w.two ? 1.7 : 1.05) && Math.hypot(to[0] - p.x, to[1] - p.z) > 1.6 && good(p, to, w.two)) return to; } return null; };
  for (const w of W) { const p = who[w.i]; for (let k = 0; k < 8 && !(w.to = next(w, p)); k++) p.rot = r() * 6.2832; }
  crowd.clear = clear; crowd.update = (t, dt, cam) => { if (!opts.still) for (const w of W) { const p = who[w.i]; if (!w.to || Math.hypot(w.to[0] - p.x, w.to[1] - p.z) < 1) w.to = next(w, p) || w.to; if (w.to) { const d = angle(Math.atan2(w.to[0] - p.x, w.to[1] - p.z) - p.rot), m = RATE * Math.min(dt, 0.1); p.rot += Math.max(-m, Math.min(m, d)); } } go(t, dt, cam); };
  return crowd;
}
// alone: two dozen in an open piece of the south court
import { Group } from 'three';
import { MEDINA } from '../prophets-mosque/life.js';
export function build(ctx) { const c = strollers({ count: 24, seed: 5, palette: MEDINA, area: { x: [-30, 30], z: [5, 35] }, camera: { x: 0, y: 2, z: 60 }, still: ctx?.STILL }), g = new Group(); g.add(c.group); g.position.z = -20; g.userData.update = (t, dt, cam) => c.update(t, dt, cam); return g; }
