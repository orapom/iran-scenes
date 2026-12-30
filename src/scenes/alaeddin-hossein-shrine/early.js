// Work of the opening that is done beside the page, on the device's other cores, while the page builds the front: begun first, waited for just before the square's planting (30 Dec 2026: palms 255 ms and the
// tomb's mirror sheet 370 ms of the page's 4.1 s, five times as long on the owner's phone). The plants ask as ever by SHRUBS[...].grow, the mirror panel by its pattern's name; both find the answer lying there.
import { maker } from '../../beside.js';
import { SHRUBS } from '../../lib/plants.js';
import { given, made } from '../../lib/shrine/mirror-draw.js';
import { scrollPattern } from '../../lib/shrine/mirror-scroll.js';
import { make } from './early-list.js';

const JOBS = maker(() => import('./early.job.js'), make), GROWN = new Map(), FORMS = { 'young-palm': 4, 'tub-thuja': 4, 'bed-palm': 3, 'date-palm': 3 };
export function begin(ctx, px) {
  if (!ctx.soon) return; JOBS.begin(ctx);
  // (the seed as src/lib/plants/low/shrubs.js gives it; another seed or form there only means that the page grows it itself)
  for (const [name, n] of Object.entries(FORMS)) { const q = SHRUBS[name], grow = q.grow; if (!q.early) SHRUBS[name] = { ...q, early: true, grow: (seed, form, stage) => GROWN.get(`${name} ${seed} ${form} ${stage}`) ?? grow(seed, form, stage) };
    for (let form = 0; form < n; form++) { const a = [name, 100 + form * 37 + name.length * 7, form, '']; if (!GROWN.has(a.join(' '))) JOBS.get(['plant', ...a], (r) => { GROWN.set(a.join(' '), r); }); } }
  const P = scrollPattern(); if (!made(P, px)) JOBS.get(['mirror', px], (r) => { given(P, px, r); });
}
export function* ready() { yield* JOBS.all(); JOBS.end(); }
