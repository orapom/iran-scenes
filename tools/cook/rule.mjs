// Ready made or drawn on the device? One rule for every drawn sheet of every scene (owner, 27 Dec 2026: a criterion, no trial for each scene). docs/PERFORMANCE.md, "Ready made or drawn".
//   1. drawn by a worker (and so kept on the device): stays drawn.  2. cheap, under CHEAP ms on the phone: stays drawn.
//   3. else ready made, the most ms saved for each KB first, until the scene's budget is full.  4. the rest stays drawn.
export const CHEAP = 50, ROOM = 30720, PHONE = 3.5;   // ms on the phone; KB for a whole visit; how many times longer the phone takes for a drawing than this computer, not slowed (28 Dec 2026, the scripts of three openings: 3.2, 3.5 and 4.3 times)
export const kb = (w, h, one = false) => w * h * (one ? 0.6 : 0.8) / 1024;   // not cooked yet: blocks of 4 x 4 with all levels, packed (one byte a point and a third, packed to some 60 %)
// L: [{ name, ms (this computer), w, h, kb?, worker?, unknown? }] -> the same with { phone, say: 'unknown' | 'worker' | 'cheap' | 'ready' | 'full' }
export function rule(L, { cheap = CHEAP, room = ROOM, phone = PHONE } = {}) {
  const R = L.map((q) => ({ ...q, kb: q.kb ?? kb(q.w, q.h), phone: q.ms * phone })); let left = room;
  for (const q of R) q.say = q.unknown ? 'unknown' : q.worker ? 'worker' : q.phone < cheap ? 'cheap' : '';
  for (const q of R.filter((q) => !q.say).sort((a, b) => b.phone / b.kb - a.phone / a.kb)) { if (q.kb <= left) { q.say = 'ready'; left -= q.kb; } else q.say = 'full'; } return R;
}
