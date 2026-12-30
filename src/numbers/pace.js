// Pictures counted one by one, the same way for a measured run (meter.js) and for an ordinary visit (../visits.js).
// A picture: [when it began, ms it stood, ms of script, draws, triangles, ms laid to it]. Only a DRAWN picture counts: a turn of the clock in which nothing was drawn (one left out on purpose,
// src/engine.js) goes to the one that still stands on the screen. Till 28 Dec 2026 each counted as a picture of its own, and a trial that left some out looked 69 % faster than it was.
// Nothing for a second: no picture is due (a place asleep, a loading page), then they stand for themselves
export function lay(frames, x) {
  const last = frames[frames.length - 1];
  if (!x[3] && last && last[3] > 0 && last[5] < 1000 && Math.abs(last[0] + last[1] - x[0]) < 2) { last[1] += x[1]; last[2] += x[2]; last[5] += x[1]; } else frames.push(x);
}
export const at = (a, q) => (a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : 0), up = (a) => a.sort((x, y) => x - y);
// of the ms each picture stood: pictures a second, the slowest twentieth, the longest, the share of the time in pictures over 50 ms
export function pace(ms) {
  up(ms); const sum = ms.reduce((s, x) => s + x, 0);
  return { fps: sum ? ms.length / sum * 1000 : 0, ms: at(ms, 0.5), p95: at(ms, 0.95), worst: at(ms, 1), over50: sum ? ms.filter((x) => x > 50).reduce((s, x) => s + x, 0) / sum : 0 };
}
