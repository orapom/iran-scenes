// The map of Iran: every province, a pin on each place. Built places open their page; the rest say they are coming.
import data from '../map/provinces.json';
import { project } from '../map/project.js';
import { PLACES } from '../places.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';

let theme = initialTheme(); applyTheme(theme);
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('map');
svg.setAttribute('viewBox', `-20 -20 ${data.view.w + 40} ${data.view.h + 40}`);
const tip = document.getElementById('tip');
const byProv = Object.fromEntries(PLACES.map((p) => [p.province, p]));
const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const gP = el('g', { class: 'provs' }), gN = el('g', { class: 'pins' });
svg.append(gP, gN);

function hover(p, on, x, y) {
  document.querySelectorAll(`[data-id="${p.id}"]`).forEach((e) => e.classList.toggle('hot', on));
  if (!on) { tip.hidden = true; return; }
  tip.innerHTML = `<b lang="fa">${p.fa.place}</b><span lang="fa">${p.fa.city}، استان ${p.fa.province}</span><i>${p.en.place} · ${p.en.province}</i><em>${p.built ? 'Open the scene →' : 'Coming soon'}</em>`;
  tip.hidden = false;
  const b = svg.parentElement.getBoundingClientRect();
  tip.style.left = Math.min(b.width - tip.offsetWidth - 8, Math.max(8, x - b.left + 14)) + 'px';
  tip.style.top = Math.max(8, y - b.top - tip.offsetHeight - 10) + 'px';
}
const go = (p) => { if (p.built) location.href = `./${p.id}/`; };
function wire(node, p) {
  node.dataset.id = p.id;
  node.classList.toggle('built', !!p.built);
  node.addEventListener('pointerenter', (e) => hover(p, true, e.clientX, e.clientY));
  node.addEventListener('pointermove', (e) => hover(p, true, e.clientX, e.clientY));
  node.addEventListener('pointerleave', () => hover(p, false));
  node.addEventListener('click', () => go(p));
  if (p.built) { node.setAttribute('tabindex', '0'); node.setAttribute('role', 'link'); node.setAttribute('aria-label', `${p.en.place}, ${p.en.province}`); node.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(p); }); }
}
for (const [k, v] of Object.entries(data.provinces)) {
  const path = el('path', { d: v.d, class: 'prov' });
  const p = byProv[k]; if (p) wire(path, p);
  gP.append(path);
}
for (const p of PLACES) {
  const [x, y] = project(p.lon, p.lat);
  const g = el('g', { class: 'pin', transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` });
  g.append(el('circle', { r: p.built ? 16 : 0, class: 'ring' }), el('circle', { r: p.built ? 7 : 4.5, class: 'dot' }));
  if (p.built) { const t = el('text', { y: -14, class: 'name', 'text-anchor': 'middle' }); t.textContent = p.fa.place; g.append(t); }
  wire(g, p); gN.append(g);
}

// the list under the map
const list = document.getElementById('list');
list.innerHTML = PLACES.slice().sort((a, b) => (b.built ? 1 : 0) - (a.built ? 1 : 0) || a.en.province.localeCompare(b.en.province)).map((p) => `
  <${p.built ? `a href="./${p.id}/"` : 'div'} class="item${p.built ? ' built' : ''}" data-id="${p.id}">
    <b lang="fa" dir="rtl">${p.fa.place}</b><span lang="fa" dir="rtl">${p.fa.city}، ${p.fa.province}</span><i>${p.en.place} · ${p.en.province}</i>${p.built ? '' : '<em>soon</em>'}
  </${p.built ? 'a' : 'div'}>`).join('');
list.querySelectorAll('.item').forEach((n) => { const p = PLACES.find((x) => x.id === n.dataset.id); n.addEventListener('pointerenter', () => document.querySelectorAll(`svg [data-id="${p.id}"]`).forEach((e) => e.classList.add('hot'))); n.addEventListener('pointerleave', () => document.querySelectorAll(`svg [data-id="${p.id}"]`).forEach((e) => e.classList.remove('hot'))); });
document.getElementById('count').textContent = `${PLACES.filter((p) => p.built).length} of ${PLACES.length}`;

const tb = document.getElementById('themebtn');
const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Day' : 'Night'; };
paint(); tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); };
