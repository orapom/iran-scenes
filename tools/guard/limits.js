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
