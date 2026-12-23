// Parts that arrive late (a relief carved in a worker, a model that is fetched): who still waits for something says so here,
// so that pictures, checks and reviews can wait for the whole scene (tools/work/shot.mjs does).
//   ctx.later(promise, 'reliefs')        in a scene's build(ctx); or, in a shared loader without ctx:
//   import { later } from '../lib/ready.js'; later(promise, 'statue');     both give the promise back
//   view.pending()  → the names still awaited; await view.ready  → the moment nothing is awaited any more
// The other way, with nothing imported: performance.mark('<name>-start') and, when it is there, performance.mark('<name>-ready').
// A name started later than it was last ready counts as awaited. A scene that says nothing is ready at once, as before.
const waiting = new Map(); let n = 0;

export function later(promise, name = 'part') {
  const k = ++n, done = () => { waiting.delete(k); }; waiting.set(k, name);
  Promise.resolve(promise).then(done, done); return promise;
}
export function pending() {
  const on = new Map();
  for (const m of performance.getEntriesByType?.('mark') || []) { const q = /^(.+)-(start|ready)$/.exec(m.name); if (q) on.set(q[1], q[2] === 'start'); }   // (in the order of time)
  return [...waiting.values(), ...[...on].filter(([, w]) => w).map(([k]) => k)];
}
// What the opening view itself needs (a written band in it): the page's loading screen stays for these, `most` milliseconds at the longest (src/pages/loading.js)
const FIRST = new Set();
export function first(promise) { const p = Promise.resolve(promise).then(() => {}, () => {}).then(() => { FIRST.delete(p); }); FIRST.add(p); return promise; }
export const firstView = (most = 3000) => (FIRST.size ? Promise.race([Promise.all(FIRST), new Promise((r) => setTimeout(r, most))]) : null);
// nothing awaited, and still so a little later (one part may ask for the next)
export function ready() {
  return new Promise((done) => { let calm = 0; const look = () => { calm = pending().length ? 0 : calm + 1; if (calm > 3) done(true); else setTimeout(look, 100); }; look(); });
}
