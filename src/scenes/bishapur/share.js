// The time the parts may take to build themselves while one walks: one of them in each picture. Each had a slice of its own (the palace's stones 7 ms, its grass 7, the triumphal arch 9, the river bank
// 9, ...), and where several came at once, as by the temple, a phone had 30 ms of script in every picture (27 Dec 2026). While something is waited for (a veil, a switch of state, the opening) all go as they did.
let left = Infinity, last = -1e9, hurried = 0, odd = false, guard = 0; const queue = [];
const free = () => hurried > 0 || left === Infinity || performance.now() - last > 150;   // (no pictures: nobody is held up)
const all = () => { for (const f of queue.splice(0)) setTimeout(f); };
// world/world.js, at the start of each picture: ms for all together, Infinity: no holding back. Those who wait outside the picture (turn) and those who build in it (slice) go by turns
export function fresh(ms) { left = ms; last = performance.now(); if (!queue.length) return; if (free()) { all(); return; } if ((odd = !odd)) { left = 0; setTimeout(queue.shift()); } }
// inside a picture: -> how long one may build now, 0: not in this one
export const slice = (ms) => (free() ? ms : left > 0 ? Math.min(ms, left) : 0);
export const spent = (t0) => { left -= performance.now() - t0; };
// how long one who has the turn may go on before asking again
export const long = () => (free() ? 9 : 4.5);
// between pictures: kept when it is one's turn
export const turn = () => new Promise((f) => { if (free()) { setTimeout(f); return; } queue.push(f); guard ||= setInterval(() => { if (free()) all(); if (!queue.length) { clearInterval(guard); guard = 0; } }, 200); });
export const hurry = (n) => { hurried += n; if (free()) all(); };
export const meta = { id: 'bishapur/share', name: { fa: 'نوبت ساختن', en: 'Taking turns at building' }, kind: 'material', place: 'bishapur', made: 'code', sources: ['docs/methods/speed.md'] };
