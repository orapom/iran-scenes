// A builder in steps (`function* xSteps(...)`, a `yield` between its pieces) run in one go, for whoever wants the thing at once (the part viewer, a tool): `export const x = (...a) => through(xSteps(...a))`.
// A scene's own `*build` says `yield* xSteps(...)` instead, and the page stays alive meanwhile (docs/methods/speed.md).
export function through(it) { for (;;) { const r = it.next(); if (r.done) return r.value; } }
// A thing that is asked for deep inside other code (a cached sheet) made ahead in steps: `export const marble = readyAhead(marbleSteps)`; the scene's `*build` says `yield* marble.ahead(1024)` early on, and the
// first marble(1024) after that gets what is ready. With other arguments, or not made ahead, it is made on the spot as ever.
export function readyAhead(steps) {
  let got = null; const key = (a) => JSON.stringify(a), make = (...a) => { if (got?.k === key(a)) { const v = got.v; got = null; return v; } return through(steps(...a)); };
  make.ahead = function* (...a) { got = { k: key(a), v: yield* steps(...a) }; }; return make;
}
