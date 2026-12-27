// A place's own page: the scene full screen, its name and age, day/night, back to the map, previous and next.
// ?embed=1 shows only the scene (for iframes); ?theme=day|night picks the time; ?era=today|complete picks the state of a
// scene that has two (then a switch beside the theme button changes it, cross-fading, without reloading).
// The sky is real (src/lib/sky.js): the place's sun, moon, stars and clouds at a date and local time. ?time=17:40 and
// ?date=2026-03-21 choose them (else the scene's own choice, else now); ?theme=day|night means noon or 22:00 today;
// ?clouds=fair|auto|clear|cloudy|fog (or a preset or weather; default fair: the scene's own `sky.clouds`, else the
// place's typical fair weather for the season; auto: the real seasonal draw, grey days and fog included) and ?exact=1
// (true sun and moon places, even out of view); ?weather=<preset>&cover=0.6&wind=0.8... the weather (src/lib/weather.js). The time control, with its weather picker, is on the
// bottom bar (./time-ui.js); the day/night button jumps to noon or 22:00.
import { show, PLACES, byId, LOADERS, erasOf } from '../view.js';
import { early } from '../cooked.js';
import { where } from '../places.js';
import { isPhone } from '../fit.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';
import { mapOf as mapFrom } from './from.js';
import { ageTagged, reconstructionText } from './age.js';
import { exploreButtons } from './explore-ui.js';
import { track, fail } from './loading.js';
import { forPlace, parseTime } from '../lib/sky.js';
import { weatherFromQuery, weatherToQuery } from '../lib/weather.js';
import { timeControl } from './time-ui.js';

const id = document.body.dataset.place, p = byId(id);
const q = new URLSearchParams(location.search);
const embed = q.get('embed') === '1', debug = q.get('debug') === '1';
const numbers = q.get('numbers') === '1' ? await import('../numbers.js') : null; await numbers?.before(id);   // ?numbers=1: a measured run on this device (/phone/)
let theme = initialTheme(); applyTheme(theme);
if (isPhone() && q.get('glass') !== '1') document.documentElement.classList.add('noblur');   // (site/style.css; ?glass=1: with the blur, to compare)
const stage = document.getElementById('stage');
// the map one came from (./from.js): "Map" leads back to it, previous and next go round the places on it
const from = mapFrom(p), built = PLACES.filter((x) => x.built && LOADERS[x.id] && (from === 'dev' || x.home));
if (from === 'home') built.sort((a, b) => a.lon - b.lon);   // as they stand there, west to east
const i = built.findIndex((x) => x.id === id), prev = built[(i - 1 + built.length) % built.length], next = built[(i + 1) % built.length];
early(id); const eras = await erasOf(id).catch((e) => { fail(e); throw e; });
// the state a page opens in: `opens` in places.js, else the scene's first one
const first = eras ? (eras.includes(p.opens) ? p.opens : eras[0]) : undefined;
let era = eras ? (eras.includes(q.get('era')) ? q.get('era') : first) : undefined;

// the clock: the address, else the scene's own date and time (`sky: { date, time, clouds, exact }` beside `build`), else now
const own = (await LOADERS[id]()).default.sky || {};
const qTheme = q.get('theme'), qTime = parseTime(q.get('time'));
const clock = forPlace(p, { date: q.get('date') || own.date, time: qTime != null ? q.get('time') : qTheme === 'night' ? '22:00' : qTheme === 'day' ? '12:00' : own.time,
  clouds: q.get('clouds') || 'fair', fair: own.clouds, exact: q.get('exact') === '1' || own.exact, weather: weatherFromQuery(q) || own.weather });
const themeOf = (s) => s.sunAlt < -4 ? 'night' : 'day';
// scenes that show only their old day/night sky, with no time bar (none now: the desert keeps its own look in the real sky
// through `sky: { keep: true }`, see src/lib/sky/README.md)
const OWN_SKY = new Set([]);
const ownSky = q.get('sky') === '1' ? false : own.own || OWN_SKY.has(id) || q.get('sky') === '0';   // ?sky=1: the real sky even for those
if (!ownSky) { theme = themeOf(clock.get()); applyTheme(theme); }

// a scene may name its own eras: `eraNames: { complete: { fa: 'حدود ۱۹۲۷', en: 'c. 1927' } }` beside `eras`
const ERA_NAME = { today: { fa: 'امروز', en: 'Today' }, complete: { fa: 'کامل', en: 'Complete' }, ...(await LOADERS[id]()).default.eraNames };
let keepTime = null;   // the time chosen, into the address at once (reopen() below)
const ui = document.createElement('div'); ui.className = 'ui';
let paintEra = () => {};
if (embed) document.body.classList.add('embed');
else {
  // the age in one quiet line per language; a phone leaves out the era to keep it short
  const line = (lang) => { const a = ageTagged(p.age, lang); return a.length ? `<small class="age" lang="${lang}"${lang === 'fa' ? ' dir="rtl"' : ''}>${a.map((x, i) => `<span class="a-${x.k}">${i ? ' · ' : ''}${x.t}</span>`).join('')}</small>` : ''; };
  ui.innerHTML = `
    <a class="btn back" href="${from === 'dev' ? '../dev/' : '../'}" title="Map / نقشه">← <span>Map</span></a>
    <div class="tr">
      ${eras ? `<div class="era" role="radiogroup" aria-label="State of the place / وضعیت">${eras.map((e) => `<button type="button" role="radio" data-era="${e}"><b lang="fa">${ERA_NAME[e]?.fa || e}</b><span>${ERA_NAME[e]?.en || e}</span></button>`).join('')}</div>` : ''}
      <button class="btn theme" type="button" aria-label="Day or night"></button>
      ${eras ? '<p class="recon" hidden><span lang="fa" dir="rtl"></span><span class="en"></span></p>' : ''}
    </div>
    <div class="label" tabindex="0"><b lang="fa" dir="rtl">${p.fa.place}</b><span lang="fa" dir="rtl">${where(p, 'fa', { county: false })}</span><i>${p.en.place} · ${where(p, 'en', { county: false })}</i>${line('fa')}${line('en')}${p.age?.note ? `<small class="age anote" lang="fa" dir="rtl">${p.age.note.fa}</small><small class="age anote" lang="en">${p.age.note.en}</small>` : ''}<a class="abt" lang="fa" dir="rtl" href="about/">توضیح و منابع <span lang="en" dir="ltr">About &amp; sources</span></a></div>
    ${built.length > 1 ? `<nav class="pn"><a class="btn" href="../${prev.id}/" title="${prev.en.place}">‹</a><a class="btn" href="../${next.id}/" title="${next.en.place}">›</a></nav>` : ''}`;
  document.body.append(ui);
  const tb = ui.querySelector('.theme');
  const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Show by day' : 'Show by night'; };
  paint();
  // a quick jump: to noon, or to 22:00 (the sky runs there in a second); the page's colours follow the sun
  if (ownSky) tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); for (const v of live) v.setTheme(theme); };
  else tb.onclick = () => clock.jump(theme === 'night' ? 'day' : 'night', !matchMedia('(prefers-reduced-motion: reduce)').matches);
  let urlT = 0;
  const keepUrl = (s) => { const u = new URL(location.href); u.searchParams.set('time', s.time); u.searchParams.set('date', s.date); u.searchParams.delete('theme'); if (s.clouds && s.clouds !== 'fair') u.searchParams.set('clouds', s.clouds); else u.searchParams.delete('clouds'); weatherToQuery(u, s.weather); history.replaceState(history.state, '', u.href.replace(/%3A/g, ':')); };
  keepTime = () => { if (urlT) { clearTimeout(urlT); keepUrl(clock.get()); } };
  if (!ownSky) timeControl(ui, clock, { moments: own.moments, onChange(s, why) {
    const th = themeOf(s); if (th !== theme) { theme = th; applyTheme(theme); paint(); }
    if (why === 'tick' || why === 'tween' || why === 'drag') return;
    clearTimeout(urlT); urlT = setTimeout(() => keepUrl(clock.get()), 250);
  } });
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('.era, input, textarea, select') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft') location.href = `../${prev.id}/`; if (e.key === 'ArrowRight') location.href = `../${next.id}/`;
  });
  if (eras) {
    const sw = ui.querySelector('.era'), btns = [...sw.querySelectorAll('button')], rc = ui.querySelector('.recon');
    paintEra = () => {
      for (const b of btns) { const on = b.dataset.era === era; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
      // every state but today is a reconstruction and says so: its own `eraNames.<era>.line: { fa, en }`, else the usual words
      const recon = era !== 'today', own = ERA_NAME[era]?.line, about = { ...p.age, completeYear: era === 'complete' ? p.age?.completeYear : undefined };
      rc.hidden = !recon;
      if (recon) { rc.firstElementChild.textContent = own?.fa || reconstructionText(about, 'fa'); rc.lastElementChild.textContent = own?.en || reconstructionText(about, 'en'); }
      document.body.dataset.era = era;
    };
    for (const b of btns) b.onclick = () => setEra(b.dataset.era);
    sw.addEventListener('keydown', (e) => { // arrow keys move between the two, as in any radio group
      const k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!k) return;
      e.preventDefault(); const n = eras[(eras.indexOf(era) + k + eras.length) % eras.length];
      setEra(n); btns[eras.indexOf(n)].focus();
    });
    paintEra();
  }
}

// The views alive now: the one shown, for a moment the one fading out under it, and the era just left, asleep.
const live = new Set();
let view = null, seq = 0, mapOf = null, xpButtons = null, kept = null, keptT = 0;
async function mountEra(e) {
  const v = await show(stage, id, { theme, era: e, sky: ownSky ? null : clock, debug, free: true, soon: { off: () => false, slice: 40 } });   // (in slices, so that the loading bar goes on) ?sky=0: the old two-look sky (to compare)
  // (asleep until the visitor's place is ready: awake, the engine drew its first picture meanwhile, before its shaders were asked for together, and the page stood still for them one by one: 7 to 9 s on a real phone at each change of state, 27 Dec 2026)
  if (v) { live.add(v); if (back?.at && v.explore) { if (OLD) v.sleep(false); await returnTo(v, back.at); } v.sleep(false); shown(v); if (v.fit) v.canvas.addEventListener('webglcontextlost', (x) => { x.preventDefault(); if (live.has(v)) lost(); }); }
  return v;
}
function shown(v) { view = v; if (debug) { window.__view = v; if (v.explore) window.__explore = v.explore; } }
// A phone (view.fit, src/fit.js) carries one state of a place at a time, and keeps its pictures and shapes on the graphics card alone: there the other
// state, or a card that has let go of everything (another app wanted the memory), means opening the page again, with the visitor in the same place.
const PLACE = 'iran-scenes.place';
function reopen() {
  keepTime?.(); const a = view?.explore?.state === 'on' ? view.explore.at() : null;
  try { sessionStorage.setItem(PLACE, JSON.stringify({ id, t: Date.now(), at: a && { p: a.p.toArray(), yaw: a.yaw, pitch: a.pitch, fly: a.fly, level: a.level } })); } catch { /* no storage: it opens at the set view */ }
  // the last picture stays, dimmed, behind the loading bar until the new one is there (site/scene.html)
  try {
    const c = view?.canvas; if (c && !view.renderer.getContext().isContextLost()) {
      view.frame(); const k = document.createElement('canvas'), f = Math.min(1, 1100 / Math.max(c.width, c.height)); k.width = c.width * f; k.height = c.height * f;
      k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); sessionStorage.setItem('iran-scenes.last', JSON.stringify({ id, t: Date.now(), url: k.toDataURL('image/jpeg', 0.8) }));
    }
  } catch { /* no room for it: the plain loading page */ }
  location.reload();
}
const back = (() => { try { const b = JSON.parse(sessionStorage.getItem(PLACE)); sessionStorage.removeItem(PLACE); return b?.id === id && Date.now() - b.t < 120000 ? b : null; } catch { return null; } })();
// the visitor's place is made ready under the loading bar (its floors, its shaders), so that the page opens there and never at the set view first
const OLD = q.get('back') === '0';   // (to compare)
async function returnTo(v, a) {
  const [x, y, z] = a.p, p = { x, y, z }, at = { ...a, p }, t = performance.now();
  // (a large place on a slow phone takes more than a minute: until 26 Dec 2026 one gave up after 40 s, showed the set view and flew there later, "moved 445 m")
  try { const ok = await v.explore.prepare(() => p, () => performance.now() - t > 150000, () => a.level, !OLD); if (v.explore.stay(at, true) || ok) back.at = null; } catch (e) { console.warn('explore:', e); }   // (else it flies there, below)
}
function lost() {
  if (numbers) return; const go = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', go); if (!back || performance.now() > 60000) reopen(); } };   // (not again and again)
  document.addEventListener('visibilitychange', go); go();
}
const drop = (v) => { if (live.delete(v)) v.destroy(); };
// The other era is made while the one shown goes on (one can walk about in it meanwhile): its parts in slices, its walking
// grid and its shaders ahead; then it fades in with the visitor in the same place. The era left sleeps for a while, so that
// going back and forth to compare is quick; not on phones, nor when memory is short.
const KEEP = 90000, roomy = () => !matchMedia('(pointer: coarse)').matches && (navigator.deviceMemory ?? 8) >= 8 && (performance.memory?.usedJSHeapSize || 0) < 1.6e9;
// (made out here: a view keeps this function, and one made inside change() would keep the view before it as well)
const offOf = (my) => () => my !== seq;
async function change() {
  const off = offOf(++seq), e = era, sw = ui.querySelector('.era');
  if (view.era === e) { sw.classList.remove('era-busy'); return; }   // back before the other was ready
  sw.classList.add('era-busy');
  const frame = () => new Promise((r) => requestAnimationFrame(r)); await frame(); await frame();   // (the button shows it first)
  if (off()) return;
  let v = kept?.era === e ? kept : null;
  if (!v) { if (kept) { drop(kept); kept = null; } v = await show(stage, id, { theme, era: e, sky: ownSky ? null : clock, debug, soon: { off } }); if (!v) { if (!off()) sw.classList.remove('era-busy'); return; } live.add(v); }
  else if (ownSky) v.setTheme(theme);   // (else it follows the shared clock)
  const old = view, x = old.explore, mine = () => (x?.state === 'on' ? x.at() : null);
  const go = v.explore && mine() ? await v.explore.prepare(() => mine()?.p || v.explore.camera.position, off, () => mine()?.level) : v.warm ? (await Promise.race([v.warm.ahead(v.scene, true), new Promise((r) => setTimeout(r, 6000))]), !off()) : !off();
  if (!go || off()) { if (v !== kept && v !== view) drop(v); return; }
  // the visitor stays where they are: walking or flying at the same spot, looking the same way
  const at = mine(), hold = x?.hold;
  if (at && v.explore) { v.explore.stay(at, true); v.explore.hold = hold; } else if (!at) v.takeZoom(old.zoomNow());
  clearTimeout(keptT); kept = null; shown(v); xpButtons?.rebind(); x?.quit(); v.sleep(false); sw.classList.remove('era-busy'); mapOf?.(e);
  old.sleep(true, true);   // (its last picture stays under the new one while that fades in)
  setTimeout(() => {
    if (view === old) return;
    if (old.keeps && roomy()) { old.sleep(true); kept = old; keptT = setTimeout(() => { if (kept === old) { kept = null; drop(old); } }, KEEP); } else drop(old);
  }, 1000);
}
function setEra(e) {
  if (!eras || e === era || !eras.includes(e)) return;
  era = e; paintEra();
  const u = new URL(location.href);
  if (era === first) u.searchParams.delete('era'); else u.searchParams.set('era', era);
  history.replaceState(history.state, '', u);
  if (view?.fit) { ui.querySelector('.era').classList.add('era-busy'); reopen(); return; }
  change().catch((err) => { console.error(err); ui.querySelector('.era').classList.remove('era-busy'); });
}

const v0 = await track(() => mountEra(era));   // the loading overlay (./loading.js) times the build and first frame
if (!v0) stage.innerHTML = '<p class="nogl">This scene needs WebGL, which this browser does not offer.</p>';
// explore mode: a button beside the day/night switch for a scene that opts in; ?explore=1 opens in it
if (v0 && !embed) xpButtons = exploreButtons(ui.querySelector('.tr'), () => view, q.get('explore') === '1');
// ?at=x,y,z,yaw,pitch,fly (metres, radians; y left empty: on foot): straight to a spot in explore mode; the treasury's cards lead to a thing this way
const spot = q.get('at')?.split(',').map((v) => (v === '' ? null : Number(v)));
if (v0?.explore && spot?.length >= 3 && spot.every((v) => v === null || Number.isFinite(v))) requestAnimationFrame(() => v0.explore.goto(spot.slice(0, 3), spot[3] || 0, spot[4] || 0, spot[5] ? { fly: true } : {}));
if (v0?.explore && back?.at) requestAnimationFrame(() => v0.explore.goto(back.at.p, back.at.yaw, back.at.pitch, { fly: back.at.fly, level: back.at.level }));
// the site map (src/lib/sitemap/README.md): a button and a corner map for a scene that has `sitemap` beside `build`;
// ?map=mini|full opens it; M toggles the full map. Loaded only for those scenes; nothing changes for the others.
const sm = (await LOADERS[id]()).default.sitemap; let mapPanel = () => null;
if (v0 && !embed && sm) {
  // a scene with two eras may have a map for each: `sitemap: (era) => import(...)`, or areas, paths and labels with an `era` of their own
  // (./sitemap/README.md); then the panel is made anew when the era changes, open as it was
  const parts = import('../lib/sitemap.js'); let panel = null, shownMap = null, turn = 0; mapPanel = () => panel;
  const only = (m, e) => {
    const K = ['areas', 'paths', 'labels'].filter((k) => m[k]?.some?.((a) => a.era)); if (!K.length) return m;
    const n = { ...m }; for (const k of K) n[k] = m[k].filter((a) => !a.era || a.era === e);
    if (m.floors?.length > 1 && n.areas) { const f = n.areas.flatMap((a) => a.floor ?? []); if (!f.includes('*')) { n.floors = m.floors.filter((x, i) => f.includes(x.id) || (!i && n.areas.some((a) => a.floor == null))); if (!n.floors.length) n.floors = m.floors; } }   // (no button for a floor this era does not have)
    return n;
  };
  mapOf = async (e) => {
    const my = ++turn;
    try {
      const [{ sitemap }, { sitemapPanel }] = await Promise.all([sm(e), parts]); const m = only(sitemap, e);
      if (my !== turn || m === shownMap) return;
      const start = panel ? (panel.state === 'closed' ? null : panel.state) : ['mini', 'full'].includes(q.get('map')) ? q.get('map') : null;
      panel?.destroy(); shownMap = m; panel = sitemapPanel(ui, m, { getView: () => view, button: ui.querySelector('.tr'), start });
      if (debug) window.__sitemap = panel;
    } catch (err) { console.warn('site map:', err); }
  };
  mapOf(era);
}
numbers?.run(() => view, sm && (() => sm(era).then((m) => m.sitemap)), { clock: ownSky ? null : clock, panel: () => mapPanel(), place: p });
if (debug) { window.__setEra = setEra; window.__clock = clock; }
