// The time control on a scene page: a timeline of the day to drag (its colours are that day's real night, twilight and
// daylight for the place), play/pause to let the sky run, a step back and forward (15 min; a day with Shift), and the
// date with the moon's phase (tap it for a date picker, a day back/forward, and "now"). Persian and English; touch works.
// A small cloud button picks the weather: fair (the default: the place's good-day sky for the season), the real
// weather drawn for the date, clear, cloudy or fog. The address keeps the choice: ?time=17:40&date=2026-03-21&clouds=auto.
import { sunDay, phaseName, fmtTime, utcToLocal } from '../lib/sky.js';
import { WX_PRESETS, offered } from '../lib/weather.js';
import { presetOf } from '../lib/sky.js';
import { visitsLine } from './visits-line.js';

const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
const FWD = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

// the moon's face for its phase (cyc 0 new → 0.5 full → 1), lit on the right while waxing (as seen from the north)
export function moonIcon(cyc, size = 18) {
  const r = size / 2 - 1, c = size / 2, k = (1 - Math.cos(cyc * 2 * Math.PI)) / 2, waxing = cyc < 0.5;
  const rx = Math.abs(1 - 2 * k) * r, side = waxing ? 1 : 0, bulge = k > 0.5 ? (waxing ? 1 : 0) : (waxing ? 0 : 1);
  const lit = k < 0.01 ? '' : k > 0.99 ? `<circle cx="${c}" cy="${c}" r="${r}" fill="#f4efdf"/>`
    : `<path d="M${c} ${c - r}A${r} ${r} 0 0 ${side} ${c} ${c + r}A${rx} ${r} 0 0 ${bulge} ${c} ${c - r}z" fill="#f4efdf"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="#283041"/>${lit}<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".35"/></svg>`;
}

const CLOUD = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 18h10.5a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 7.3 9.6 4.2 4.2 0 0 0 7 18z"/></svg>';
// the weather's levels, as sliders under the presets (src/lib/weather.js)
export const WX_LEVELS = [['mist', 'مه رقیق', 'Mist'], ['fog', 'مه', 'Fog'], ['rain', 'باران', 'Rain'], ['snow', 'برف', 'Snow'], ['hail', 'تگرگ', 'Hail'],
  ['snowCover', 'برف روی زمین', 'Snow lying'], ['wetness', 'خیسی', 'Wet'], ['wind', 'باد', 'Wind'], ['windDir', 'سوی باد', 'Wind from'], ['storm', 'توفان', 'Storm'], ['dust', 'گرد و خاک', 'Dust']];
export const WX_MODES = [['fair', 'هوای خوش', 'Fair'], ['auto', 'هوای واقعی روز', 'Real for the date'], ['clear', 'آسمان صاف', 'Clear'], ['cloudy', 'هوای ابری', 'Cloudy'], ['fog', 'مه', 'Fog']];

const SKYCOL = [[-18, [10, 14, 28]], [-12, [22, 30, 58]], [-6, [62, 64, 110]], [-2, [190, 110, 96]], [1, [236, 160, 100]], [6, [150, 182, 214]], [20, [112, 160, 220]], [90, [96, 146, 214]]];
const skyAt = (a) => { if (a <= SKYCOL[0][0]) return SKYCOL[0][1]; for (let i = 1; i < SKYCOL.length; i++) if (a <= SKYCOL[i][0]) { const p = SKYCOL[i - 1], q = SKYCOL[i], k = (a - p[0]) / (q[0] - p[0]); return p[1].map((v, j) => Math.round(v + (q[1][j] - v) * k)); } return SKYCOL.at(-1)[1]; };

// moments: a scene's own named times (`sky: { moments: [{ id, fa, en, date, time }] }`), as buttons above the date
export function timeControl(parent, clock, { onChange, moments = [] } = {}) {
  const el = document.createElement('div'); el.className = 'time'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Time of day and date / زمان و تاریخ');
  // only the weather that the place's climate can bring; the rare ones say so
  const can = offered(clock.place, presetOf(clock.place));
  const setList = Object.entries(WX_PRESETS).filter(([k]) => can[k] && k !== 'fair' && k !== 'clear'), some = setList.length > 0;
  const levels = WX_LEVELS.filter(([k]) => (can.snow || (k !== 'snow' && k !== 'snowCover')) && (can['dust-storm'] || k !== 'dust'));
  el.innerHTML = `
    <button type="button" class="tb tb-back" title="15 min back (Shift: a day) / ۱۵ دقیقه عقب" aria-label="15 minutes back / ۱۵ دقیقه عقب">${BACK}</button>
    <button type="button" class="tb play" aria-label="Play / پخش">${PLAY}</button>
    <button type="button" class="tb tb-fwd" title="15 min on (Shift: a day) / ۱۵ دقیقه جلو" aria-label="15 minutes on / ۱۵ دقیقه جلو">${FWD}</button>
    <div class="track"><div class="strip"></div><input type="range" min="0" max="1439" step="1" aria-label="Time of day / ساعت"></div>
    <button type="button" class="tb wxb" aria-haspopup="dialog" aria-expanded="false" title="Weather / هوا" aria-label="Weather / هوا">${CLOUD}</button>
    <div class="wxp" role="dialog" aria-label="Weather / هوا" hidden>
      <p class="wxh"><span lang="fa" dir="rtl">آسمان</span><span class="en">Sky</span></p>
      <div class="wxsky" role="radiogroup" aria-label="Sky / آسمان">${WX_MODES.filter(([k]) => k !== 'fog' || !some).map(([k, f, e]) => `<button type="button" role="radio" data-wx="${k}"><span lang="fa" dir="rtl">${f}</span><span class="en">${e}</span></button>`).join('')}</div>
${some ? `      <p class="wxh"><span lang="fa" dir="rtl">هوا</span><span class="en">Weather</span></p>
      <div class="wxset" role="radiogroup" aria-label="Weather / هوا">${setList.map(([k, [f, e]]) => `<button type="button" role="radio" data-set="${k}"${can[k] === 'rare' ? ' class="rare" title="Rare here / اینجا کم پیش می‌آید"' : ''}><span lang="fa" dir="rtl">${f}${can[k] === 'rare' ? '<small>نادر</small>' : ''}</span><span class="en">${e}${can[k] === 'rare' ? '<small>rare</small>' : ''}</span></button>`).join('')}</div>
      <details class="wxlv"><summary><span lang="fa" dir="rtl">اندازه‌ها</span><span class="en">Levels</span></summary>
        ${levels.map(([k, f, e]) => `<label><span lang="fa" dir="rtl">${f}</span><span class="en">${e}</span><input type="range" data-lv="${k}" min="0" max="${k === 'windDir' ? 359 : 1}" step="${k === 'windDir' ? 1 : 0.01}"><output></output></label>`).join('')}
        <button type="button" class="wxreset"><span lang="fa" dir="rtl">اندازه‌های خود هوا</span><span class="en">Preset levels</span></button>
      </details>` : ''}
    </div>
    <button type="button" class="when" aria-haspopup="dialog" aria-expanded="false"><b class="clk"></b><span class="ph"></span><small class="dt"></small></button>
    <div class="cal" role="dialog" aria-label="Date / تاریخ" hidden>
      <div class="moms" role="group" aria-label="Moments / لحظه‌ها" hidden></div>
      <div class="row"><button type="button" class="tb dm" aria-label="A day back / یک روز عقب">${BACK}</button><input type="date" aria-label="Date / تاریخ"><button type="button" class="tb dp" aria-label="A day on / یک روز جلو">${FWD}</button></div>
      <p class="pn2"><span class="ph2"></span><span class="pfa" lang="fa" dir="rtl"></span><span class="pen"></span></p>
      <div class="row"><button type="button" class="tb now"><span lang="fa">اکنون</span>&nbsp;·&nbsp;Now</button></div>
    </div>`;
  parent.append(el); { const l = visitsLine(); if (l) el.querySelector('.wxp').append(l); }
  const $ = (s) => el.querySelector(s);
  const range = $('input[type=range]'), strip = $('.strip'), play = $('.play'), when = $('.when'), cal = $('.cal'), dIn = $('input[type=date]');
  const wxb = $('.wxb'), wxp = $('.wxp'), wxBtns = [...wxp.querySelectorAll('[data-wx]')], setBtns = [...wxp.querySelectorAll('[data-set]')], lvIns = [...wxp.querySelectorAll('[data-lv]')];
  let lvDrag = false;
  let stripDate = '', dragging = false;

  function paintStrip(date) {
    if (date === stripDate) return; stripDate = date;
    const pts = sunDay(date, clock.lat, clock.lon, clock.country, 20);
    strip.style.background = `linear-gradient(90deg, ${pts.map(([m, a]) => `rgb(${skyAt(a).join(',')}) ${(m / 1440 * 100).toFixed(2)}%`).join(',')})`;
  }
  function paint(s) {
    paintStrip(s.date);
    if (!dragging) range.value = Math.round(s.minutes);
    const t = fmtTime(s.minutes), d = new Date(s.date + 'T12:00:00Z');
    $('.clk').innerHTML = `<span lang="fa">${fa(t)}</span><span class="en">${t}</span>`;
    let pd = ''; try { pd = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d); } catch {}
    const ed = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    $('.dt').innerHTML = `<span lang="fa" dir="rtl">${pd}</span><span class="en">${ed}</span>`;
    const ph = phaseName(s.moon.phase), icon = moonIcon(s.moon.phase);
    $('.ph').innerHTML = icon; $('.ph2').innerHTML = moonIcon(s.moon.phase, 22);
    $('.pfa').textContent = `${ph.fa} · ${fa(Math.round(s.moon.illum * 100))}٪`; $('.pen').textContent = `${ph.en} · ${Math.round(s.moon.illum * 100)}% lit`;
    when.title = `${ph.en} / ${ph.fa}`;
    dIn.value = s.date;
    play.innerHTML = s.playing ? PAUSE : PLAY; play.setAttribute('aria-label', s.playing ? 'Pause / توقف' : 'Play / پخش'); play.classList.toggle('on', s.playing);
    range.setAttribute('aria-valuetext', `${t}, ${ed}`);
    for (const b of wxBtns) b.setAttribute('aria-checked', b.dataset.wx === s.clouds && !s.weather.sky);
    const w = s.weather;
    for (const b of setBtns) b.setAttribute('aria-checked', b.dataset.set === w.name);
    for (const i of lvIns) { const k = i.dataset.lv, v = w.levels[k]; if (!lvDrag) i.value = v; i.nextElementSibling.textContent = k === 'windDir' ? `${Math.round(v)}°` : `${Math.round(v * 100)}`; i.classList.toggle('over', k in w.over); }
    wxb.classList.toggle('on', s.clouds !== 'fair' || w.name !== 'fair' || Object.keys(w.over).length > 0);
    wxb.title = `Weather / هوا: ${WX_PRESETS[w.name]?.[1] || w.name}${w.real ? ` (${WX_PRESETS[w.real.name]?.[1] || w.real.name})` : ''}`;
  }
  clock.on((s, why) => { wxb.classList.toggle('wait', !!s.waiting); wxb.setAttribute('aria-busy', !!s.waiting); if (why === 'weather-wait') return; paint(s); onChange?.(s, why); });
  paint(clock.get());

  range.addEventListener('pointerdown', () => { dragging = true; if (clock._st.playing) clock.pause(); });
  addEventListener('pointerup', () => { if (dragging) { dragging = false; onChange?.(clock.get(), 'drag-end'); } });
  range.addEventListener('input', () => clock.set({ minutes: +range.value, why: 'drag' }));
  range.addEventListener('change', () => { dragging = false; clock.set({ minutes: +range.value }); });
  play.onclick = () => clock.toggle();
  $('.tb-back').onclick = (e) => e.shiftKey ? clock.stepDays(-1) : clock.step(-15);
  $('.tb-fwd').onclick = (e) => e.shiftKey ? clock.stepDays(1) : clock.step(15);
  $('.dm').onclick = () => clock.stepDays(-1); $('.dp').onclick = () => clock.stepDays(1);
  dIn.addEventListener('change', () => { if (dIn.value) clock.set({ date: dIn.value }); });
  $('.now').onclick = () => { const n = utcToLocal(Date.now(), clock.country); clock.set({ date: n.date, minutes: n.minutes }); };
  const momBtns = moments.filter((m) => m && (m.date || m.time)).map((m) => {
    const b = document.createElement('button'), f = document.createElement('span'), e = document.createElement('span');
    b.type = 'button'; f.lang = 'fa'; f.dir = 'rtl'; f.textContent = m.fa; e.className = 'en'; e.textContent = m.en; b.append(f, e);
    b.onclick = () => { clock.pause(); clock.set({ ...(m.date && { date: m.date }), ...(m.time && { time: m.time }) }); };
    return [b, m];
  });
  const markMoms = (s) => { for (const [b, m] of momBtns) b.setAttribute('aria-pressed', (!m.date || m.date === s.date) && (!m.time || m.time === fmtTime(s.minutes))); };
  if (momBtns.length) { const box = $('.moms'); box.append(...momBtns.map(([b]) => b)); box.hidden = false; clock.on(markMoms); markMoms(clock.get()); }
  const open = (on) => { if (!on && cal.contains(document.activeElement)) document.activeElement.blur(); cal.hidden = !on; when.setAttribute('aria-expanded', on); el.classList.toggle('open', on); };
  when.onclick = () => { openWx(false); open(cal.hidden); };
  const openWx = (on) => { wxp.hidden = !on; wxb.setAttribute('aria-expanded', on); el.classList.toggle('open', on || !cal.hidden); };
  wxb.onclick = () => { open(false); openWx(wxp.hidden); };
  for (const b of wxBtns) b.onclick = () => clock.set({ clouds: b.dataset.wx, weather: 'fair' });   // a sky of its own: the weather clears
  for (const b of setBtns) b.onclick = () => clock.set({ weather: b.dataset.set });
  for (const i of lvIns) {
    i.addEventListener('pointerdown', () => { lvDrag = true; });
    i.addEventListener('input', () => clock.set({ wx: { [i.dataset.lv]: +i.value } }));
    i.addEventListener('change', () => { lvDrag = false; });
  }
  addEventListener('pointerup', () => { lvDrag = false; });
  // a slider used by mouse or finger gives the keyboard back to the scene (walking, arrows); one reached with Tab keeps it
  const freeKeys = () => setTimeout(() => { const a = document.activeElement; if (a?.type === 'range' && el.contains(a)) a.blur(); });
  addEventListener('pointerup', freeKeys); addEventListener('pointercancel', freeKeys);
  if (some) $('.wxreset').onclick = () => clock.set({ wx: null });
  addEventListener('pointerdown', (e) => { if (!el.contains(e.target)) { if (!cal.hidden) open(false); if (!wxp.hidden) openWx(false); } });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { open(false); openWx(false); }
    if (e.target.closest?.('input, textarea, select') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); clock.toggle(); }
    if (e.key === '[') clock.step(-15); if (e.key === ']') clock.step(15);
  });
  return el;
}
