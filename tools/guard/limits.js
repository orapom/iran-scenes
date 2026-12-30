// The limits of the guard (tools/guard.mjs) and what counts as noise. Limits: docs/PERFORMANCE.md, "Limits"; the noise was measured on 28 Dec 2026 (docs/PERFORMANCE.md, "The guard").
// key: [what it is, unit, limit, noise as a share, noise at least]
export const COUNTS = {
  early: ['shaders before the first picture', '', 60, 0, 2], shaders: ['shaders in all', '', 120, 0, 6], draws: ['draws', '', 300, 0.05, 10],
  sheets: ['sheets on the card', ' MB', 256, 0.03, 4], shapes: ['shapes on the card', ' MB', 160, 0.03, 4], reads: ['readings from the card while walking', '', 0, 0, 1],
};
export const TRIS = { opening: 1100, walk: 900, high: 900 };   // thousands: the opening view no more than the points of a phone's picture, elsewhere the largest of four directions
export const TRIS_NOISE = [0.04, 25];
// seconds only speak, they never stop a publish: they grow by half when the computer is busy (name, unit, spoken of from so many times the last, and from this value on)
export const SECONDS = { first: ['first picture', ' s', 1.6, 6], stop: ['longest stop', ' ms', 2, 700] };
export const room = (share, least, was) => Math.max(was * share, least);
// the first minute (tools/guard/first.mjs), on a phone four times slower than this computer: [name, unit, good enough, worse only from so many times what is live, and from so much more]. Seconds too, but never one run against an old one: only against what is live, measured in turn.
export const FIRST = { fps: ['pictures a second', '', 30, 1.15, 3], stop: ['longest stop', ' ms', 250, 1.4, 150], late: ['late work', ' ms', 2000, 1.4, 1000] };
export const slower = (a, b) => Object.entries(FIRST).filter(([k, [, , good, times, more]]) => (k === 'fps' ? a[k] < good && b[k] > a[k] * times && b[k] - a[k] > more : a[k] > good && a[k] > b[k] * times && a[k] - b[k] > more)).map(([k]) => k);   // in what a is worse than b
