// The shapes of figures, kept once each. A near figure takes some 30 ms to make on a computer, 150 to 500 on a phone: made at the moment one came near, it stopped the picture
// (Imam Ali's and Imam Reza's courts on a real phone, 27 Dec 2026). On phones a worker makes it beside the page (src/beside.js) and the figure stays at its far level until it is there: the same
// numbers. ?figures=0: on the page, as before.
import { BufferAttribute, BufferGeometry } from 'three';
import { sumOf } from './thin.js';
import { personGeometry } from './figure.js';
import { news } from './draped/index.js';
import { beside } from '../../beside.js';
import { isPhone } from '../../fit.js';
import { coming, take, timed } from '../../shapes-ahead.js';

const CACHE = new Map(), asked = new Set(), q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const shapes = CACHE;
export function geometryFor(body, outfit, pose, lod, variant = 0, feet = '') {   // feet: '' (shoes), 'socks' or 'bare'
  const key = `${body}|${outfit}|${pose}|${lod}|${variant}${feet && `|${feet}`}`;
  let g = CACHE.get(key);
  if (!g) { const a = [body, outfit, pose, lod, variant, feet], r = take('figure', a); g = r ? laid(r) : timed('figure', a, () => personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) })); CACHE.set(key, g); }
  return g;
}
const laid = (r) => { const g = new BufferGeometry(); for (const [k, a] of Object.entries(r.at)) g.setAttribute(k, new BufferAttribute(a.array, a.size, a.norm)); g.setIndex(new BufferAttribute(r.index, 1)); g.userData = r.user; return g; };
// for a crowd made in steps: these (each as geometryFor takes them) are made beside the page (src/shapes-ahead.js), and waited for
export function* shapesComing(list) { yield* coming('figure', list.map(([body, outfit, pose, lod, variant = 0, feet = '']) => [body, outfit, pose, lod, variant, feet]).filter((a) => !CACHE.has(`${a.slice(0, 5).join('|')}${a[5] && `|${a[5]}`}`))); }

// The near figure with fewer triangles (thin.js): the level `middle`, and what a near figure throws as a shadow. Some 0.1 s of arithmetic, always beside the page, on computers too: null until it is there (then `news` counts
// up), and for good where there are no workers, for a dress or pose a scene added itself, and for a figure a scene has altered (its sum is another one than the library's): then the near figure is drawn on, as before.
const THIN = new Map(); let A = null; const others = () => (A ??= beside({ soon: typeof document !== 'undefined' && q?.get('middle') !== '0' }, () => import('./thin.job.js'), () => null));
export function thinIndex(body, outfit, pose, lod, variant = 0, feet = '') {
  const key = `${body}|${outfit}|${pose}|${lod}|${variant}${feet && `|${feet}`}`; let t = THIN.get(key); if (t !== undefined) return t; t = null;
  const h = others(); THIN.set(key, null); if (!h.on) return null;
  h.get([body, outfit, pose, lod, variant, feet], (r) => { const g = CACHE.get(key); if (r && !r.none && g && r.sum === sumOf(g)) { THIN.set(key, r); news.count++; } }); return null;
}
// the level `middle` as a shape of its own: only the points it uses
export function middleFor(body, outfit, pose, variant = 0, feet = '') {
  const key = `${body}|${outfit}|${pose}|middle|${variant}${feet && `|${feet}`}`, had = CACHE.get(key); if (had) return had;
  const r = thinIndex(body, outfit, pose, 'near', variant, feet), g = CACHE.get(key.replace('|middle|', '|near|')); if (!r || !g) return null;
  const m = new BufferGeometry(); for (const [k, a] of Object.entries(r.own.at)) m.setAttribute(k, new BufferAttribute(a.array, a.size, a.norm)); m.setIndex(new BufferAttribute(r.own.index, 1));
  m.boundingSphere = g.boundingSphere?.clone() ?? null; m.boundingBox = g.boundingBox?.clone() ?? null; m.userData = { ...g.userData, open: r.own.open, openOf: r.own.index.length }; delete m.userData.layers; r.own = null; CACHE.set(key, m); return m;
}

let B = null; const hands = () => (B ??= beside({ soon: typeof document !== 'undefined' && isPhone() && q?.get('figures') !== '0' }, () => import('./shapes.job.js'), () => ({ none: true })));
// is it there? If not, it is on its way (true where there is nobody to make it but the page: then it is made when it is asked for). `news` counts up when one has come
export function shapeReady(body, outfit, pose, lod, variant = 0, feet = '') {
  const key = `${body}|${outfit}|${pose}|${lod}|${variant}${feet && `|${feet}`}`; if (CACHE.has(key)) return true; const h = hands(); if (!h.on) return true;
  if (asked.has(key)) return false; asked.add(key);
  h.get([body, outfit, pose, lod, variant, feet], (r) => {
    if (!CACHE.has(key)) {
      if (!r || r.none) CACHE.set(key, personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) }));
      else CACHE.set(key, laid(r));
    }
    news.count++;
  });
  return false;
}
