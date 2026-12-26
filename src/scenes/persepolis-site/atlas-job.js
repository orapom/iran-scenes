// The palaces' relief pictures (tachara-, hadish-, hundred-, tripylon-, treasury- and tomb-atlas.js) made in a worker instead of on the page: each is some 0.3 to 2.5 s of drawing, stamping and painting, in blocks of up to
// half a second, and it began when one came near, so it stopped a flight. This file is both sides:
//   - on the page: atlasJob(which, args, A) sends the order and puts what comes back into the atlas (its texture's data, its paint); false where there is no worker, then the atlas does it itself, as before;
//   - in the worker (the same file, loaded there by its own address): makes the same atlas with the same code and sends its numbers back. The figures' heights still come from the page's sculptors (apadana-sculpt.js), whose
//     queue knows which building the visitor is nearest to.
import { taAtlas } from './tachara-atlas.js';
import { hadishAtlas } from './hadish-atlas.js';
import { hallAtlas } from './hundred-atlas.js';
import { tripylonAtlas } from './tripylon-atlas.js';
import { treasuryAtlas } from './treasury-atlas.js';
import { tombAtlas } from './tomb-atlas.js';
import { relay } from './apadana-sculpt.js';
import { paper, pack3 } from './relief-paint.js';

const MAKE = { tachara: taAtlas, hadish: hadishAtlas, hundred: hallAtlas, tripylon: tripylonAtlas, treasury: treasuryAtlas, tomb: tombAtlas };
export const here = import.meta.url;
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const waits = new Map(); let id = 0;
  relay.run = (job, pri, set) => new Promise((ok) => { const n = ++id; waits.set(n, ok); self.postMessage({ sculpt: n, job, pri, set }); });
  self.onmessage = async ({ data: m }) => {
    if (m.sculpted) { waits.get(m.sculpted)(m.d); waits.delete(m.sculpted); return; }
    try {
      paper.small = m.small; const A = MAKE[m.which](...m.args); await A.start();
      const D = A.tex.image.data, paint = A.paint?.parts || null, zip = paint && await pack3(paint).catch(() => null), move = [D.buffer]; if (paint) move.push(paint.C.buffer, paint.D.buffer, paint.G.buffer); if (zip) move.push(zip.C, zip.D, zip.G);
      self.postMessage({ made: m.n, D, paint, zip, blob: m.phone ? new Blob([D]) : null }, move);   // (a phone keeps the numbers outside the page's memory: sheet-size.js)
    } catch (e) { self.postMessage({ made: m.n, error: String(e?.stack || e) }); }
  };
}
export const meta = {
  id: 'persepolis-site/atlas-job', name: { fa: 'ساخت نقش‌برجسته‌ها در پس‌زمینه', en: 'The relief pictures made in the background' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
