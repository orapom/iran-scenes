// The way in without a long stop. What the opening needs and is only arithmetic (./jobs.js) is worked out by two or three workers side by side; the rest is made
// on the page in slices of some ms, before the page mounts the scene (bishapur.js), so that its loading picture and its buttons go on meanwhile.
//   const A = ahead(whole); const v = yield* A.get('mid')   // in a generator; null: not to be had, work it out here
//   await inSlices(generator)
import { give } from './made.js';
import { wallNames } from '../palace/wall-list.js';

const CODE = `let m; onmessage = async ({ data: [k, url, name, whole] }) => { try { m = m || await import(url); const r = m.run(name, whole), t = []; for (const v of Object.values(r)) if (ArrayBuffer.isView(v)) t.push(v.buffer);
  postMessage([k, r], [...new Set(t)]); } catch (e) { postMessage([k, null, String(e)]); } };`;
export function ahead(whole, lands) {
  const jobs = new Map(), hands = [], era = whole ? 'complete' : 'today', walls = wallNames(era).map((k) => `wall/${era}/${k}`); let off = false, left = 0;
  const end = () => { off = true; for (const w of hands) w.terminate(); hands.length = 0; for (const j of jobs.values()) j.done(null); };
  const want = (name) => { let done; const p = new Promise((f) => { done = f; }); jobs.set(name, { p, done, value: undefined }); left++; p.then((v) => { const j = jobs.get(name); if (j) j.value = v; if (!--left && !off) end(); }); };
  const start = import('./jobs.js').then((m) => {
    if (off) return; const Q = [...m.PICTURES, ...lands, ...walls], src = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' })), n = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));
    const next = (w) => { const name = Q.shift(); if (name && !off) w.postMessage([name, m.url, name, whole]); };
    for (let i = 0; i < n; i++) { const w = new Worker(src); hands.push(w); w.onmessage = ({ data: [k, r, e] }) => { if (e) console.warn('ahead:', k, e); if (r && (m.PICTURES.includes(k) || k.startsWith('wall/'))) give(k, r); jobs.get(k)?.done(r); next(w); }; w.onerror = end; next(w); }
  }).catch(end);
  // (the pictures' names are asked for before the list has come)
  const PIC = ['stone', 'ground', 'noise', 'leaf', 'laid', 'core', 'walls']; for (const k of [...PIC, ...lands, ...walls]) want(k);
  return {
    start, end,
    // waits by giving the promise to whoever drives the generator; run through in one go (no rest between its steps) it gives up at once
    * get(name) { yield* this.wait(name); const v = jobs.get(name)?.value; jobs.delete(name); return v || null; },
    * wait(name) {
      const j = jobs.get(name); if (!j || j.value !== undefined || off) return;
      let rest = false; setTimeout(() => { rest = true; }, 0); const t = performance.now();
      while (j.value === undefined) { yield j.p; if (!rest && performance.now() - t > 30) { end(); return; } }
    },
  };
}
export async function inSlices(g, ms = 12) {
  const rest = () => new Promise((f) => setTimeout(f, 0)); let t = performance.now();
  for (;;) {
    const r = g.next(); if (r.done) return r.value;
    if (r.value?.then) { await r.value; t = performance.now(); } else if (performance.now() - t > ms) { await rest(); t = performance.now(); }
  }
}
