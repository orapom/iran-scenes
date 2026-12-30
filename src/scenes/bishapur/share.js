// The time the parts may take to build themselves while one walks: one of them in each picture. Each had a slice of its own (the palace's stones 7 ms, its grass 7, the triumphal arch 9, the river bank
// 9, ...), and where several came at once, as by the temple, a phone had 30 ms of script in every picture (27 Dec 2026). While something is waited for (a switch of state, the opening) all go as they did.
let left = Infinity, last = -1e9, hurried = 0, odd = false, guard = 0, wanted = false, sole = false, pace = 16, waited = 0; const queue = [];
const free = () => hurried > 0 || left === Infinity || performance.now() - last > 150;   // (no pictures: nobody is held up)
const all = () => { for (const f of queue.splice(0)) setTimeout(f); };
// world/world.js, at the start of each picture: ms for all together, Infinity: no holding back; want: somebody waits for a part. Those who wait outside the picture (turn) and those who build in it (slice) go by turns,
// and both in each picture where one waits or where the pictures come as fast as the screen shows them (at every second picture and 4.5 ms the gorge took more than a minute on a slowed processor, with time to spare, 28 Dec 2026)
// one: somebody waits for a part that builds itself outside the picture (the gorge): the others get every fourth picture until it is there
export function fresh(ms, want = false, one = false) {
  const now = performance.now(); pace += (Math.min(60, now - last) - pace) * 0.1; left = ms; last = now; wanted = want; sole = one; if (!queue.length) return; if (free()) { all(); return; }
  if (one && !queue[0].ahead && ++waited % 4) return; const both = wanted || pace < 18; if (both || (odd = !odd)) { if (!both) left = 0; setTimeout(queue.shift()); }
}
// inside a picture: -> how long one may build now, 0: not in this one
export const slice = (ms) => (free() ? ms : left > 0 ? Math.min(ms, left) : 0);
export const spent = (t0) => { left -= performance.now() - t0; };
// how long one who has the turn may go on before asking again
// (sole: somebody hovers before the gorge and can do nothing else until it stands: at 10 ms a picture they hovered there for 45 to 60 s on a slowed phone, 30 Dec 2026)
export const long = () => (free() ? 9 : sole ? 24 : wanted ? 10 : 4.5);
// between pictures: kept when it is one's turn
// (ahead: before all others, for what somebody waits for: the gorge stood in one line with the bank, the bridges and the plain)
export const turn = (ahead = false) => new Promise((f) => { if (free()) { setTimeout(f); return; } f.ahead = ahead; ahead ? queue.unshift(f) : queue.push(f); guard ||= setInterval(() => { if (free()) all(); if (!queue.length) { clearInterval(guard); guard = 0; } }, 200); });
// a part that was built is shown when its shaders are there, or after LONGEST ms (what lacks one then is left out by src/fit.js until it has come). three.js's own compileAsync() was asked until 28 Dec 2026: on a card that cannot
// say when a shader is ready the gorge was built after 21 s and not shown within a minute. soon: somebody waits for it (src/warm.js)
const WARM = new WeakMap(), LONGEST = 12000; export const warmBy = (renderer, warm) => { WARM.set(renderer, warm); };
export async function shaders(renderer, o, soon = false) { const w = WARM.get(renderer)?.(o, soon); if (!w) return; await Promise.race([w, new Promise((f) => setTimeout(f, LONGEST))]).catch(() => {}); w.drop?.(); }
export const hurry = (n) => { hurried += n; if (free()) all(); };
export const meta = { id: 'bishapur/share', name: { fa: 'نوبت ساختن', en: 'Taking turns at building' }, kind: 'material', place: 'bishapur', made: 'code', sources: ['docs/methods/speed.md'] };
