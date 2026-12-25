// What a measured bird does with its neck, its legs and its tail, from what the flock's small life (flock.js) says it is doing.
//   feed, sleep, extra 0..1; preen -1..1 (over which shoulder); walk 0..1; look: head turned (radians); fan: tail spread 0..1; oneLeg -1..1
export const moodOf = () => ({ feed: 0, sleep: 0, preen: 0, extra: 0, walk: 0, look: 0, lookT: 0, lookIn: 0, fan: 0, oneLeg: 0, side: 1, was: '' });
const to = (x, t, k) => x + (t - x) * Math.min(1, k);

export function posture(b, h, clock, rnd, speed, G) {   // on the ground, on a perch, on the water
  const D = b.mood, act = b.act, P = b.S.plan, wet = b.surface === 'water';
  if (act !== D.was) { D.was = act; if (act === 'preen') D.side = rnd() < 0.5 ? 1 : -1; }
  let feed = 0, sleep = 0, preen = 0, extra = 0;
  if (act === 'peck' || act === 'stab' || act === 'feed') feed = Math.max(0, Math.min(1, b.neckT / Math.max(0.1, G.peck || 1)));
  else if (act === 'dabble') feed = 1;
  else if (act === 'sleep') sleep = 1;
  else if (act === 'preen') preen = D.side * (0.9 + 0.1 * Math.sin(clock * 9 + b.seed) * Math.max(0, Math.sin(clock * 1.3 + b.seed)));
  if (P.extra === 'swim') extra = wet && !feed && !sleep && !preen ? 1 : 0; else if (act === P.extra) extra = 1;
  const k = act === 'stab' ? 16 : act === 'peck' ? 11 : 5;
  D.feed = to(D.feed, feed, h * k); D.sleep = to(D.sleep, sleep, h * 1.6); D.preen = to(D.preen, preen, h * 4); D.extra = to(D.extra, extra, h * 5);
  D.walk = to(D.walk, speed > 0 && !wet ? 1 : 0, h * 6); D.fan = to(D.fan, act === 'spread' ? 0.6 : 0, h * 4);
  if ((D.lookIn -= h) <= 0) { D.lookIn = 0.6 + rnd() * 3.5; D.lookT = act === 'idle' || act === 'freeze' ? (rnd() - 0.5) * 1.8 : 0; }
  D.look = to(D.look, D.lookT, h * 9); D.oneLeg = to(D.oneLeg, sleep && P.oneLeg && b.surface !== 'water' ? (b.seed % 2 < 1 ? 1 : -1) : 0, h * 2);
}
export function soften(b, h) {   // in the air
  const D = b.mood, k = h * 7; D.was = ''; for (const n of ['feed', 'sleep', 'preen', 'extra', 'walk', 'look', 'oneLeg']) D[n] = to(D[n], 0, k);
  D.fan = to(D.fan, b.state === 'land' ? 1 : b.state === 'takeoff' ? 0.7 : b.amp < 0.05 ? 0.12 : 0, h * 5);
}
