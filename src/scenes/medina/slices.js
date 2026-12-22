// Work done after the first frame, a little in each: a part gives its build as a generator that yields between small pieces.
export const whole = (gen) => { let r; do r = gen.next(); while (!r.done); return r.value; };   // all at once
// a queue of [generator maker, what to do with the result]; run(ms) works for about that long, finish() to the end
export function slices(list) {
  let cur = null; const times = [];
  const one = () => { if (!cur) { const [make, use] = list.shift(); cur = [make(), use]; } const r = cur[0].next(); if (r.done) { const use = cur[1]; cur = null; if (use) use(r.value); } };
  return {
    times, get left() { return list.length + (cur ? 1 : 0); }, push: (...l) => list.push(...l),
    run(ms) { const t0 = performance.now(); while ((cur || list.length) && performance.now() - t0 < ms) one(); times.push(Math.round(performance.now() - t0)); },
    finish() { while (cur || list.length) one(); },
  };
}
