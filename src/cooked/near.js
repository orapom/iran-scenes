// The code's own sheets drawn beside the page, in a worker (src/pages/cooked-worker.js), one at a time; it is started when the first is asked for and let go when none was for a while.
import { site } from './pack.js';
const REST = 20000, MOST = 60000;   // ms
export function drawer(id) {
  let w = null, wait = null, t = 0; const stop = () => { w?.terminate(); w = null; wait?.no(new Error('stopped')); wait = null; clearTimeout(t); };
  return { stop, draw(name) {
    clearTimeout(t); if (!w) { w = new Worker(site('assets/cooked-worker.js'), { type: 'module' }); w.onmessage = (e) => { const q = wait; wait = null; clearTimeout(t); t = setTimeout(stop, REST); e.data.error ? q?.no(new Error(e.data.error)) : q?.ok(e.data.out); }; w.onerror = (e) => { e.preventDefault(); const q = wait; wait = null; stop(); q?.no(new Error(e.message || 'no worker')); }; }
    return new Promise((ok, no) => { wait = { ok, no }; t = setTimeout(stop, MOST); w.postMessage({ id, name, size: [innerWidth, innerHeight] }); });
  } };
}
