// Work beside the page: what is only arithmetic (the points of a drawn sheet, the numbers of a shape, a walking floor) is made by two or three workers on the
// device's other cores while the page goes on building, and kept on the device for the next visit where that pays (keep.js). The same numbers to the last bit.
//
//   // stone.js       the arithmetic: no three.js, no document. draw(...args) -> an object of typed arrays (and plain values)
//   // stone.job.js   two lines, only ever imported by name:   import { draw } from './stone.js'; export const url = import.meta.url, run = draw;
//   const B = beside(ctx, () => import('./stone.job.js'), draw);
//   const p = B.get(['floor', 512], (r) => { ...put r.map into a texture that stands there already, empty... });     // args, what to do with the answer
//   yield* B.all();      // before build() ends: the opening view needs them (or: ctx.later(p, 'stone') for what is seen later)
//
// Nothing can break: where there are no workers, in a view that is made in one go (ctx.soon false: the part viewer, a still), or when one fails, the page calls draw() itself, at once.
// ?beside=0 does all on the page, to compare; ?beside=2 takes so many workers; ?keep=0 keeps nothing.
const ask = (k) => (typeof location !== 'undefined' ? new URLSearchParams(location.search).get(k) : null), REST = 12000;   // ms without work until the workers are let go
const HANDS = Math.min(+(ask('beside') || 3), Math.max(1, (globalThis.navigator?.hardwareConcurrency || 4) - 2));   // (the page and the browser's drawing keep two cores)
export const stat = { jobs: 0, kept: 0, busy: 0, page: 0 };   // how many, how many of them came from the device, ms of the workers, ms of the page in taking them over
if (typeof window !== 'undefined') window.__beside = stat;
const AHEAD = 3, hands = [], queue = []; let off = typeof Worker === 'undefined' || ask('beside') === '0', code = null, idle = 0, n = 0;   // AHEAD: jobs a worker has lying before it, so that it goes on while the page is busy

function hire(url) {
  const w = new Worker(code ??= URL.createObjectURL(new Blob([`const m = import(${JSON.stringify(url)}); let last = m; onmessage = (e) => { last = last.then(async () => { try { await (await m).work(e.data); } catch (x) { postMessage([e.data[0], null, String(x)]); } }); };`], { type: 'text/javascript' }))), me = { w, jobs: new Map() };
  w.onmessage = ({ data: [k, r, err, how] }) => { const j = me.jobs.get(k); me.jobs.delete(k); stat.jobs++; if (how) { stat.busy += how.ms; if (how.kept) stat.kept++; } if (err) console.warn('beside:', err); j?.done(r); give(); };
  w.onerror = (e) => { e.preventDefault?.(); console.warn('beside:', e.message); off = true; stop(); };
  hands.push(me); return me;
}
// (whatever was still to do falls back to the page)
function stop() { clearTimeout(idle); const open = [...hands.flatMap((h) => [...h.jobs.values()]), ...(off ? queue.splice(0) : [])]; for (const h of hands.splice(0)) h.w.terminate(); for (const j of open) j.done(null); }
function give() {
  clearTimeout(idle);
  while (queue.length) {
    if (queue[0].off?.()) { queue.shift().done(null); continue; }   // (the page has made it meanwhile)
    let h = hands.length < HANDS && hands.every((x) => x.jobs.size) ? null : hands.reduce((a, b) => (b.jobs.size < a.jobs.size ? b : a)); if (!h) { try { h = hire(queue[0].hand); } catch { off = true; stop(); return; } } if (h.jobs.size >= AHEAD) return;
    const j = queue.shift(), k = ++n; h.jobs.set(k, j); h.w.postMessage([k, j.url, j.args, ask('keep') !== '0', ask('soft') ? ask('soft') === '1' : !!globalThis.__ahead?.blind]);
  }
  if (hands.length && hands.every((h) => !h.jobs.size)) idle = setTimeout(stop, REST);
}

export function beside(ctx, load, run) {
  const on = !off && !!ctx?.soon, open = new Set(), ways = on ? Promise.all([load(), import('./beside.job.js')]).catch(() => null) : null;
  const took = (f) => { const t = performance.now(); f(); stat.page += performance.now() - t; };
  return {
    on,   // false: get() has done the work before it comes back
    // low: it waits behind all that is not low (what a scene will want later, src/shapes-ahead.js); off(): true when it is not wanted any more
    get(args, done, { low = false, off: gone = null } = {}) {
      args = [].concat(args); if (!on || off) { const r = run(...args); done?.(r); return Promise.resolve(r); }
      const p = (async () => {
        const w = await ways; let r = null; if (w && !off) r = await new Promise((f) => { const j = { hand: w[1].url, url: w[0].url, args, done: f, low, off: gone }, at = low ? -1 : queue.findIndex((x) => x.low); if (at < 0) queue.push(j); else queue.splice(at, 0, j); give(); });
        r ??= run(...args); took(() => done?.(r)); if (!low) globalThis.__ld?.step?.(); return r;
      })();
      open.add(p); p.then(() => open.delete(p), () => open.delete(p)); return p;
    },
    // a build() waits here for all it has asked for; the page goes on meanwhile
    *all() { while (open.size) yield Promise.all([...open]); },
  };
}

// The same for a scene whose files ask for their numbers here and there (a scene's made.js):
//   export const M = maker(() => import('./made.job.js'), make);
//   build(): M.begin(ctx); ... M.get(['crack', 512], (r) => ...) in any file ...; yield* M.all(); M.end();
// Outside begin() .. end(), and in a view made in one go, get() does the work on the page before it comes back.
export function maker(load, run) {
  let B = null; return {
    begin(ctx) { B = ctx.soon ? beside(ctx, load, run) : null; }, end() { B = null; }, *all() { if (B) yield* B.all(); },
    get(args, done) { if (B) return B.get(args, done); const r = run(...args); done?.(r); return Promise.resolve(r); },
  };
}
