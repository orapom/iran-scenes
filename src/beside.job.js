// The worker's side of beside.js: looks whether the device has the answer already (keep.js), else works it out.
import { look, put } from './keep.js';
export const url = import.meta.url;

const sheet = (v) => typeof OffscreenCanvas !== 'undefined' && v instanceof OffscreenCanvas;
const buffers = (r) => { const S = new Set(), go = (v) => { if (sheet(v) || v instanceof Blob) return; if (ArrayBuffer.isView(v)) S.add(v.buffer); else if (v instanceof ArrayBuffer) S.add(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) go(x); }; go(r); return [...S]; };
const each = async (r, is, f) => { const o = { ...r }; for (const [k, v] of Object.entries(r)) if (is(v)) o[k] = await f(v); return o; };
// Writing sheets waits until nothing is asked for any more (0.3 s of rest), so that the first visit does not pay for it; at most some 48 MB of them wait, the oldest is written then.
const waiting = []; let rest = 0, held = 0;
async function write() { const w = waiting.shift(); if (!w) return; held -= w.size; const p = await each(w.r, sheet, (v) => v.convertToBlob({ type: 'image/png' })); await put(w.from, w.args, p, w.ms, Object.values(p).reduce((s, b) => s + (b instanceof Blob ? b.size : 0), 0)); }
const writeAll = async () => { const mine = rest; while (waiting.length && rest === mine) { await write(); await new Promise((f) => setTimeout(f)); } };
// A drawn sheet (an OffscreenCanvas standing as a field of the answer) reaches the page as an ImageBitmap and is kept as a PNG, which loses nothing.
// Where shaders are made ahead on a card that takes one at a time (site/ahead.js, `blind`), the sheets are drawn by the worker's own core: handed to the browser's card process, as canvases usually are, each worker waits there behind every
// shader (31 Dec 2026: the mosque's opening 31.6 to 29.3 s on such a phone, emulated). Without shaders ahead it is the slower way (a second and more on a laptop). ?soft=1, ?soft=0: one or the other, to compare
let soft = false; function software() { soft = true; const P = globalThis.OffscreenCanvas?.prototype, was = P?.getContext; if (was) P.getContext = function (kind, o) { return was.call(this, kind, kind === '2d' ? { willReadFrequently: true, ...o } : o); }; }
export async function work([n, from, args, keep, own]) {
  if (own && !soft) software();
  clearTimeout(rest); rest = 0; const t0 = performance.now(); let r = keep ? await look(from, args) : null, drawn = null, ms = 0; const kept = !!r;
  if (r) r = await each(r, (v) => v instanceof Blob, (v) => createImageBitmap(v, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  else {
    const m = await import(from), t1 = performance.now(); r = m.run(...args); if (r?.then) r = await r; ms = performance.now() - t1;
    if (r && Object.values(r).some(sheet)) { drawn = r; r = await each(r, sheet, (v) => createImageBitmap(v)); }
    else if (keep) put(from, args, r, ms, buffers(r).reduce((s, b) => s + b.byteLength, 0));   // (put copies the numbers at once: they are handed over below)
  }
  postMessage([n, r, null, { ms: performance.now() - t0, kept }], [...buffers(r), ...Object.values(r || {}).filter((v) => typeof ImageBitmap !== 'undefined' && v instanceof ImageBitmap)]);
  if (drawn && keep && ms > 25) { const size = Object.values(drawn).reduce((s, v) => s + (sheet(v) ? v.width * v.height * 4 : 0), 0); waiting.push({ r: drawn, from, args, ms, size }); held += size; while (held > 48e6 && waiting.length) await write(); }
  if (waiting.length) rest = setTimeout(writeAll, 300);
}
