// A place's own page: the scene full screen, its name, day/night, back to the map, previous and next.
// ?embed=1 shows only the scene (for iframes); ?theme=day|night picks the time.
import { show, PLACES, byId, LOADERS } from '../view.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';

const id = document.body.dataset.place, p = byId(id);
const embed = new URLSearchParams(location.search).get('embed') === '1';
let theme = initialTheme(); applyTheme(theme);
const stage = document.getElementById('stage');
const built = PLACES.filter((x) => x.built && LOADERS[x.id]);
const i = built.findIndex((x) => x.id === id), prev = built[(i - 1 + built.length) % built.length], next = built[(i + 1) % built.length];

if (embed) document.body.classList.add('embed');
else {
  const ui = document.createElement('div'); ui.className = 'ui';
  ui.innerHTML = `
    <a class="btn back" href="../" title="Map of Iran / نقشه ایران">← <span>Map</span></a>
    <button class="btn theme" type="button" aria-label="Day or night"></button>
    <div class="label"><b lang="fa" dir="rtl">${p.fa.place}</b><span lang="fa" dir="rtl">${p.fa.city}، استان ${p.fa.province}</span><i>${p.en.place} · ${p.en.city}, ${p.en.province}</i></div>
    ${built.length > 1 ? `<nav class="pn"><a class="btn" href="../${prev.id}/" title="${prev.en.place}">‹</a><a class="btn" href="../${next.id}/" title="${next.en.place}">›</a></nav>` : ''}`;
  document.body.append(ui);
  const tb = ui.querySelector('.theme');
  const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Show by day' : 'Show by night'; };
  paint();
  tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); view?.setTheme(theme); };
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') location.href = `../${prev.id}/`; if (e.key === 'ArrowRight') location.href = `../${next.id}/`; });
}
const view = await show(stage, id, { theme });
if (!view) stage.innerHTML = '<p class="nogl">This scene needs WebGL, which this browser does not offer.</p>';
if (/[?&]debug=1/.test(location.search)) window.__view = view;
