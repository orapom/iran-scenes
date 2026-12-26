// The page's side of atlas-job.js: one worker for all six relief pictures, ended when it has had nothing to do for a while (its memory goes with it).
import { sculptRun } from './apadana-sculpt.js';
import { paper } from './relief-paint.js';
import { feed } from './ahead.js';
import { phone } from './sheet-size.js';

const REST = 15000, inside = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;
let worker = null, off = inside || typeof Worker === 'undefined', n = 0, timer = 0; const jobs = new Map();
const over = () => { worker?.terminate(); worker = null; };
const fail = (e) => { off = true; console.warn('persepolis-site: no worker for the reliefs, made on the page', e); over(); for (const f of jobs.values()) f(null); jobs.clear(); };
async function hire() {
  const { here } = await import('./atlas-job.js'); if (worker || off) return;
  const url = URL.createObjectURL(new Blob([`import ${JSON.stringify(here)};`], { type: 'text/javascript' })), w = worker = new Worker(url, { type: 'module' });   // (by way of a blob: the scene may be shown on another site's page)
  w.onerror = (e) => fail(e.message);
  w.onmessage = async ({ data: m }) => {
    if (m.sculpt) { const d = await sculptRun(m.job, m.pri, m.set); if (worker === w) w.postMessage({ sculpted: m.sculpt, d }, d?.h ? [d.h.buffer] : []); return; }
    const f = jobs.get(m.made); jobs.delete(m.made); if (m.error) console.warn('persepolis-site reliefs:', m.error); f?.(m.error ? null : m); if (!jobs.size) { clearTimeout(timer); timer = setTimeout(() => { if (!jobs.size) over(); }, REST); }
  };
}
let hiring = null;
// makes the atlas A = which(...args) there; true when it is done and on its way to the card, false: do it here
export async function atlasJob(which, args, A) {
  if (off) return false;
  try { if (!worker) { await (hiring ??= hire()); hiring = null; } } catch (e) { hiring = null; fail(e); } if (off || !worker) return false;
  clearTimeout(timer); const k = ++n, m = await new Promise((ok) => { jobs.set(k, ok); worker.postMessage({ n: k, which, args, small: paper.small, phone }); }); if (!m) return false;
  if (m.paint) A.paint.take(m.paint, (t) => feed(t, A.era, true), m.zip ?? undefined); if (phone) { A.tex.image.data = m.D; A.tex.blob = m.blob; } else A.tex.image.data.set(m.D); feed(A.tex, A.era, !A.both);   // (both: one picture for the two states, the unfinished tomb's: whichever view is awake takes it. Kept for "today" alone it never reached the state as built)
  return true;
}
export const meta = {
  id: 'persepolis-site/atlas-worker', name: { fa: 'کارگر نقش‌برجسته‌ها', en: 'The reliefs\' worker' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
