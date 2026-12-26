// Long pieces of work cut into slices, so that no picture waits for a whole room or a whole drawn sheet. `sliced(gen)` makes of a generator an
// ordinary function (called as ever it runs through at once) with a way to do the work beforehand, slice by slice: `for (const _ of f.ahead(...a)) ...`;
// the next call then hands over what was made. warm.js does so for the late parts (`build`) and for the sheets that stand in AHEAD.
export const run = (it) => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
export function sliced(gen) {
  let kept = null; const f = (...a) => { if (kept) { const [v] = kept; kept = null; return v; } return run(gen(...a)); };
  f.ahead = function* (...a) { kept = [yield* gen(...a)]; }; f.drop = () => { kept = null; }; return f;
}
// the same with other arguments: by(f, (q) => [q, true]) is a function of q alone
export const by = (f, args) => Object.assign((q) => f(...args(q)), { ahead: (q) => f.ahead(...args(q)), drop: f.drop });
export const AHEAD = {};   // 'I name' -> { ahead: () => generator, drop }, filled where the sheets are named (inside.js)
