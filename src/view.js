// Public entry: everything an app needs to show a scene.
//   import { show, PLACES } from 'https://<site>/assets/iran-scenes.js';
//   const view = await show(document.querySelector('#bg'), 'damavand', { theme: 'night' });
export { mount, webglOK, PALETTES } from './engine.js';
export { PLACES, byId } from './places.js';
export { forPlace } from './lib/sky.js';   // a real sky for show(el, id, { sky: forPlace(byId(id), { date, time }) })
import { mount, mountSoon, webglOK } from './engine.js';
import { withExplore } from './explore.js';
import { early, ready } from './cooked.js';
import { floorsEarly } from './cooked/floors.js';
import { paintedEarly, paintedReady, paintedAll } from './painted.js';
import { isPhone } from './fit.js';
import { ahead, aheadDone, aheadWait } from './shapes-ahead.js';

// scenes whose far things are drawn in fewer triangles on phones (src/lib/far.js): true: two blind judges saw no loss in it, 27 Dec 2026; else only with ?far=1 (Masuleh: its trees stand in cells already, gathered anew they were 1.8 million triangles while one turns, not 0.8). A scene may say it itself: `far: true` beside `build`
const FAR = { damavand: true, sabalan: true, masuleh: false, 'apadana-of-susa': true, soltaniyeh: true };
const lighter = async (id, def, opts) => { const q = new URLSearchParams(location.search).get('far'), F = FAR[id] ?? def.far; return F !== undefined && q !== '0' && (q === '1' || F) && isPhone(opts) ? (await import('./lib/far.js')).withFar(def) : def; };

// scenes that leave out what is not seen (src/lib/cull.js), each with its options; only where it was measured to gain and shown to leave no hole (src/lib/cull/README.md). ?cull=1 turns it on for any scene, ?cull=0 off, ?cull=frame: only what is outside the picture
const CULL = { 'kazerun-bazaar': true, 'imam-reza-shrine': true, 'imam-ali-shrine': true, 'masjid-al-haram': true, 'prophets-mosque': true, 'bayn-al-haramayn': true, 'nasir-al-mulk': true, masuleh: true, 'akbarieh-garden': true, 'dowlatabad-garden': true, 'arg-karim-khan': true, 'tomb-of-ferdowsi': true };
const leaner = async (id, def) => { const q = new URLSearchParams(location.search).get('cull'), c = CULL[id] ?? def.cull; return q !== '0' && (c || q) ? (await import('./lib/cull.js')).withCull(def, { ...(typeof c === 'object' ? c : {}), ...(q === 'frame' ? { behind: false } : {}) }) : def; };

// scenes whose first minute is made while the loading page still stands before them (src/pages/loading.js): on phones (`phone`) and computers (`desk`), of floor, parts, shades, `most` seconds in all. For a scene that would go on building under the
// visitor's feet and stand still for it. Meanwhile `window.__ld.behind` is there and `__ld.stage` is not 'done': the scene's update() may then take 100 ms and more at a time. A scene may say it itself: `behind` beside `build`
// (which gain, measured both ways in turn, tools/guard/behind.mjs, 30 Dec 2026: docs/CHANGELOG.md; Persepolis, Saffron fields and Pishkuh do not)
const ALL = ['floor', 'parts', 'shades'], both = { phone: ALL, desk: ALL, most: 10 }, phones = { phone: ALL, most: 10 };   // (ten seconds: where each shader costs the card 75 ms, all of them would take fifteen and more in the large shrines; the floor goes first)
const FIRST = { 'alaeddin-hossein-shrine': { phone: ['parts', 'floor', 'shades'], desk: ['parts', 'floor', 'shades'], most: 45 },
  'golestan-palace': both, 'nasir-al-mulk': both, 'masjid-al-haram': both, 'falak-ol-aflak': both, sabalan: both, 'prophets-mosque': both,
  'tomb-of-ferdowsi': phones, 'hormuz-island': phones, damavand: phones, 'lut-kaluts': phones, 'kazerun-bazaar': phones, 'imam-reza-shrine': phones, 'imam-ali-shrine': phones, 'bayn-al-haramayn': phones, 'akbarieh-garden': phones, baqi: phones, masuleh: phones };

// One line per built scene. Each loads only when asked for, so pages stay small.
export const LOADERS = {
  'shapur-cave': () => import('./scenes/shapur-cave.js'),
  'shahr-e-sukhteh': () => import('./scenes/shahr-e-sukhteh.js'),
  'apadana-of-susa': () => import('./scenes/apadana-of-susa.js'),
  'tang-e-tikab': () => import('./scenes/tang-e-tikab.js'),
  'bagh-e-nazar': () => import('./scenes/bagh-e-nazar.js'),
  'kazerun-bazaar': () => import('./scenes/kazerun-bazaar.js'),
  'radkan-tower': () => import('./scenes/radkan-tower.js'),
  'bayn-al-haramayn': () => import('./scenes/bayn-al-haramayn.js'),
  'baqi': () => import('./scenes/baqi.js'),
  'saffron-fields': () => import('./scenes/saffron-fields.js'),
  'alaeddin-hossein-shrine': () => import('./scenes/alaeddin-hossein-shrine.js'),
  'saadabad-palace': () => import('./scenes/saadabad-palace.js'),
  'imam-ali-shrine': () => import('./scenes/imam-ali-shrine.js'),
  'nasir-al-mulk': () => import('./scenes/nasir-al-mulk.js'),
  'masjid-al-haram': () => import('./scenes/masjid-al-haram.js'),
  'prophets-mosque': () => import('./scenes/prophets-mosque.js'),
  'pishkuh': () => import('./scenes/pishkuh.js'),
  'shazdeh-garden': () => import('./scenes/shazdeh-garden.js'),
  'arg-karim-khan': () => import('./scenes/arg-karim-khan.js'),
  'bishapur': () => import('./scenes/bishapur.js'),
  'naqsh-e-rostam': () => import('./scenes/naqsh-e-rostam.js'),
  damavand: () => import('./scenes/damavand.js'),
  'persepolis-site': () => import('./scenes/persepolis-site.js'),
  masuleh: () => import('./scenes/masuleh.js'),
  'si-o-se-pol': () => import('./scenes/si-o-se-pol.js'),
  'kandovan': () => import('./scenes/kandovan.js'),
  'lut-kaluts': () => import('./scenes/lut-kaluts.js'),
  'golestan-palace': () => import('./scenes/golestan-palace.js'),
  'hormuz-island': () => import('./scenes/hormuz-island.js'),
  'soltaniyeh': () => import('./scenes/soltaniyeh.js'),
  'chogha-zanbil': () => import('./scenes/chogha-zanbil.js'),
  'falak-ol-aflak': () => import('./scenes/falak-ol-aflak.js'),
  'tomb-of-ferdowsi': () => import('./scenes/tomb-of-ferdowsi.js'),
  'alamut-castle': () => import('./scenes/alamut-castle.js'),
  'takht-e-soleyman': () => import('./scenes/takht-e-soleyman.js'),
  'taq-e-bostan': () => import('./scenes/taq-e-bostan.js'),
  'sabalan': () => import('./scenes/sabalan.js'),
  'dowlatabad-garden': () => import('./scenes/dowlatabad-garden.js'),
  'narges-plain': () => import('./scenes/narges-plain.js'),
  'dasht-e-barm': () => import('./scenes/dasht-e-barm.js'),
  'akbarieh-garden': () => import('./scenes/akbarieh-garden.js'),
  'raffaello-wreck': () => import('./scenes/raffaello-wreck.js'),
  'carrier-wreck': () => import('./scenes/carrier-wreck.js'),
  'imam-reza-shrine': () => import('./scenes/imam-reza-shrine.js'),
};

// opts: { theme: 'day' | 'night', era: 'today' | 'complete' }. The view it returns tells the scene's states:
// `view.eras` (null when the scene has only one) and `view.era` (the one shown). To change state, show it again.
export async function show(el, id, opts) {
  if (!LOADERS[id]) throw new Error(`no scene "${id}"`);
  if (!webglOK()) return null;
  early(id, opts); floorsEarly(id, opts); if (opts?.soon) { paintedEarly(id, opts); ahead(id, opts.era); } const mod = await LOADERS[id]();
  // a scene's own files for the one state that is shown (`files(era)` beside `build`), fetched while the cooked sheets come and before anything is built: a page need not load both states
  const E = mod.default.eras, own = mod.default.files?.(E?.length ? (E.includes(opts?.era) ? opts.era : E[0]) : undefined), cooked = await ready(id, opts); if (own) await own; if (opts?.soon) await aheadWait(id);   // (cooked sheets, on phones)
  // `soon`: made in slices, asleep, while another view goes on (null when soon.off() says it is not wanted any more)
  const make = (def) => (opts?.soon ? mountSoon(el, def, { ...opts, asleep: true }, opts.soon.off) : mount(el, def, opts));
  if (opts?.fixed) return make(mod.default);
  // explore mode (src/explore.js): `view.explore` is its controller for a scene that opts in, else null; { fixed: true } leaves it out
  if (opts?.soon) await paintedReady(id); const hook = {}, v = await make(withExplore(await leaner(id, await lighter(id, mod.default, opts)), hook)); await paintedAll(); if (!v) return null; if (opts?.soon) aheadDone();   // (painted.js: sheets painted by workers)
  v.explore = hook.ctl || null; cooked?.(v); v.behind = FIRST[id] ?? mod.default.behind ?? null;
  if (v.explore) { const d = v.destroy; v.explore.zoomReset = () => v.setZoom(1); v.explore.frame = () => v.frame(); v.explore.tick = (p) => v.tick(p); v.destroy = () => { v.explore.dispose(); d(); }; }
  return v;
}

// The states a scene offers, without showing it: ['today', 'complete'] or null.
export async function erasOf(id) {
  if (!LOADERS[id]) return null;
  const e = (await LOADERS[id]()).default.eras;
  return Array.isArray(e) && e.length > 1 ? e.slice() : null;
}
