// The shapes of figures, kept once each. A near figure takes some 30 ms to make on a computer, 150 to 500 on a phone: made at the moment one came near, it stopped the picture
// (Imam Ali's and Imam Reza's courts on a real phone, 27 Dec 2026). On phones a worker makes it beside the page (src/beside.js) and the figure stays at its far level until it is there: the same
// numbers. ?figures=0: on the page, as before.
import { BufferAttribute, BufferGeometry } from 'three';
import { personGeometry } from './figure.js';
import { news } from './draped/index.js';
import { beside } from '../../beside.js';
import { isPhone } from '../../fit.js';

const CACHE = new Map(), asked = new Set(), q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const shapes = CACHE;
export function geometryFor(body, outfit, pose, lod, variant = 0, feet = '') {   // feet: '' (shoes), 'socks' or 'bare'
  const key = `${body}|${outfit}|${pose}|${lod}|${variant}${feet && `|${feet}`}`;
  let g = CACHE.get(key);
  if (!g) { g = personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) }); CACHE.set(key, g); }
  return g;
}

let B = null; const hands = () => (B ??= beside({ soon: typeof document !== 'undefined' && isPhone() && q?.get('figures') !== '0' }, () => import('./shapes.job.js'), () => ({ none: true })));
// is it there? If not, it is on its way (true where there is nobody to make it but the page: then it is made when it is asked for). `news` counts up when one has come
export function shapeReady(body, outfit, pose, lod, variant = 0, feet = '') {
  const key = `${body}|${outfit}|${pose}|${lod}|${variant}${feet && `|${feet}`}`; if (CACHE.has(key)) return true; const h = hands(); if (!h.on) return true;
  if (asked.has(key)) return false; asked.add(key);
  h.get([body, outfit, pose, lod, variant, feet], (r) => {
    if (!CACHE.has(key)) {
      if (!r || r.none) CACHE.set(key, personGeometry({ body, outfit, pose, lod, seed: variant + 1, ...(feet && { feet }) }));
      else { const g = new BufferGeometry(); for (const [k, a] of Object.entries(r.at)) g.setAttribute(k, new BufferAttribute(a.array, a.size, a.norm)); g.setIndex(new BufferAttribute(r.index, 1)); g.userData = r.user; CACHE.set(key, g); }
    }
    news.count++;
  });
  return false;
}
