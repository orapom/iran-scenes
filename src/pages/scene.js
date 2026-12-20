// A place's own page: the scene full screen, its name and age, day/night, back to the map, previous and next.
// ?embed=1 shows only the scene (for iframes); ?theme=day|night picks the time; ?era=today|complete picks the state of a
// scene that has two (then a switch beside the theme button changes it, cross-fading, without reloading).
import { show, PLACES, byId, LOADERS, erasOf } from '../view.js';
import { where } from '../places.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';
import { ageTagged, reconstructionText } from './age.js';
import { exploreButtons } from './explore-ui.js';
import { track, fail } from './loading.js';

const id = document.body.dataset.place, p = byId(id);
const q = new URLSearchParams(location.search);
const embed = q.get('embed') === '1', debug = q.get('debug') === '1';
let theme = initialTheme(); applyTheme(theme);
const stage = document.getElementById('stage');
const built = PLACES.filter((x) => x.built && LOADERS[x.id]);
const i = built.findIndex((x) => x.id === id), prev = built[(i - 1 + built.length) % built.length], next = built[(i + 1) % built.length];
const eras = await erasOf(id).catch((e) => { fail(e); throw e; });
// the state a page opens in: `opens` in places.js, else the scene's first one
const first = eras ? (eras.includes(p.opens) ? p.opens : eras[0]) : undefined;
let era = eras ? (eras.includes(q.get('era')) ? q.get('era') : first) : undefined;

const ERA_NAME = { today: { fa: 'امروز', en: 'Today' }, complete: { fa: 'کامل', en: 'Complete' } };
const ui = document.createElement('div'); ui.className = 'ui';
let paintEra = () => {};
if (embed) document.body.classList.add('embed');
else {
  // the age in one quiet line per language; a phone leaves out the era to keep it short
  const line = (lang) => { const a = ageTagged(p.age, lang); return a.length ? `<small class="age" lang="${lang}"${lang === 'fa' ? ' dir="rtl"' : ''}>${a.map((x, i) => `<span class="a-${x.k}">${i ? ' · ' : ''}${x.t}</span>`).join('')}</small>` : ''; };
  ui.innerHTML = `
    <a class="btn back" href="../" title="Map / نقشه">← <span>Map</span></a>
    <div class="tr">
      ${eras ? `<div class="era" role="radiogroup" aria-label="State of the place / وضعیت">${eras.map((e) => `<button type="button" role="radio" data-era="${e}"><b lang="fa">${ERA_NAME[e]?.fa || e}</b><span>${ERA_NAME[e]?.en || e}</span></button>`).join('')}</div>` : ''}
      <button class="btn theme" type="button" aria-label="Day or night"></button>
      ${eras ? '<p class="recon" hidden><span lang="fa" dir="rtl"></span><span class="en"></span></p>' : ''}
    </div>
    <div class="label" tabindex="0"><b lang="fa" dir="rtl">${p.fa.place}</b><span lang="fa" dir="rtl">${where(p, 'fa', { county: false })}</span><i>${p.en.place} · ${where(p, 'en', { county: false })}</i>${line('fa')}${line('en')}${p.age?.note ? `<small class="age anote" lang="fa" dir="rtl">${p.age.note.fa}</small><small class="age anote" lang="en">${p.age.note.en}</small>` : ''}</div>
    ${built.length > 1 ? `<nav class="pn"><a class="btn" href="../${prev.id}/" title="${prev.en.place}">‹</a><a class="btn" href="../${next.id}/" title="${next.en.place}">›</a></nav>` : ''}`;
  document.body.append(ui);
  const tb = ui.querySelector('.theme');
  const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Show by day' : 'Show by night'; };
  paint();
  tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); for (const v of live) v.setTheme(theme); };
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('.era') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft') location.href = `../${prev.id}/`; if (e.key === 'ArrowRight') location.href = `../${next.id}/`;
  });
  if (eras) {
    const sw = ui.querySelector('.era'), btns = [...sw.querySelectorAll('button')], rc = ui.querySelector('.recon');
    paintEra = () => {
      for (const b of btns) { const on = b.dataset.era === era; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
      const recon = era === 'complete';
      rc.hidden = !recon;
      if (recon) { rc.firstElementChild.textContent = reconstructionText(p.age, 'fa'); rc.lastElementChild.textContent = reconstructionText(p.age, 'en'); }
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

// The views alive now: the one shown, and for a moment the one fading out under it.
const live = new Set();
let view = null, seq = 0;
async function mountEra(e, first) {
  const my = ++seq;
  const v = await show(stage, id, { theme, era: e });
  if (!v) return null;
  if (my !== seq) { v.destroy(); return null; }   // another switch came while this one loaded
  const old = [...live]; live.add(v); view = v;
  if (debug) window.__view = v;
  if (!first) {
    // the new canvas fades in on top; then the old one goes, and its WebGL context with it
    for (const o of old) { o.canvas.style.transition = 'opacity .9s ease'; }
    setTimeout(() => { for (const o of old) if (live.delete(o)) o.destroy(); }, 950);
  }
  return v;
}
function setEra(e) {
  if (!eras || e === era || !eras.includes(e)) return;
  era = e; paintEra();
  const u = new URL(location.href);
  if (era === first) u.searchParams.delete('era'); else u.searchParams.set('era', era);
  history.replaceState(history.state, '', u);
  // more than two views at once (fast clicking): drop the oldest ones straight away
  while (live.size > 1) { const o = live.values().next().value; live.delete(o); o.destroy(); }
  mountEra(era, false);
}

const v0 = await track(() => mountEra(era, true));   // the loading overlay (./loading.js) times the build and first frame
if (!v0) stage.innerHTML = '<p class="nogl">This scene needs WebGL, which this browser does not offer.</p>';
// explore mode: a button beside the day/night switch for a scene that opts in; ?explore=1 opens in it
if (v0 && !embed) exploreButtons(ui.querySelector('.tr'), () => view, q.get('explore') === '1');
if (debug) window.__setEra = setEra;
