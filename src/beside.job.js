// The worker's side of beside.js: looks whether the device has the answer already (keep.js), else works it out.
import { look, put } from './keep.js';
export const url = import.meta.url;

const buffers = (r) => { const S = new Set(), go = (v) => { if (ArrayBuffer.isView(v)) S.add(v.buffer); else if (v instanceof ArrayBuffer) S.add(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) go(x); }; go(r); return [...S]; };
export async function work([n, from, args, keep]) {
  const t0 = performance.now(); let r = keep ? await look(from, args) : null; const kept = !!r;
  if (!r) { const m = await import(from), t1 = performance.now(); r = m.run(...args); if (r?.then) r = await r; if (keep) put(from, args, r, performance.now() - t1, buffers(r).reduce((s, b) => s + b.byteLength, 0)); }   // (put copies the numbers at once: they are handed over below)
  postMessage([n, r, null, { ms: performance.now() - t0, kept }], buffers(r));
}
