// The map of Iran: the provinces, the seas and the islands of the Persian Gulf, a pin on each place. A province (click,
// tap, Enter) zooms in and shows its counties and its places grouped by county; a county zooms in further. Escape or
// the back button goes up a level. Built places open their page; the rest say they are coming.
import data from '../map/provinces.json';
import ISL from '../map/islands.json';
import { project } from '../map/project.js';
import { PLACES } from '../places.js';
import { ageLine, ageNote } from './age.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';

let theme = initialTheme(); applyTheme(theme);
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('map'), wrap = svg.parentElement;
const BASE = [-20, -20, data.view.w + 40, data.view.h + 40];
let HOME = BASE.slice();
// The map is as tall as it can be without going below the window; every view (the whole country too) is fitted to
// the box it has, so a zoomed province is never cut off at the bottom.
function sizeBox() {
  const W = svg.clientWidth || 800, top = svg.getBoundingClientRect().top + scrollY;
  const H = Math.round(Math.max(300, Math.min(W * BASE[3] / BASE[2], innerHeight - Math.min(top, 110) - 12)));
  svg.style.height = H + 'px';
  const a = W / H, [x, y, w, h] = BASE;
  HOME = a > w / h ? [x + w / 2 - h * a / 2, y, h * a, h] : [x, y + h / 2 - w / a / 2, w, w / a];
}
sizeBox();
const tip = document.getElementById('tip'), panel = document.getElementById('panel');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const el = (n, a = {}, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent?.append(e); return e; };
const real = PLACES.filter((p) => !p.imaginary);
const byProv = {}; for (const p of PLACES) (byProv[p.province] ||= []).push(p);
const XY = Object.fromEntries(PLACES.map((p) => [p.id, project(p.lon, p.lat)]));
const touch = matchMedia('(hover: none)').matches;

// ------------------------------------------------------------------ layers
svg.setAttribute('viewBox', HOME.join(' '));
const gW = el('g', { class: 'water' }, svg), gP = el('g', { class: 'provs' }, svg), gI = el('g', { class: 'isles' }, svg);
const gC = el('g', { class: 'counties' }, svg), gCL = el('g', { class: 'clabels' }, svg), gS = el('g', { class: 'slabels' }, svg);
const gD = el('g', { class: 'idots' }, svg), gL = el('g', { class: 'labels' }, svg), gN = el('g', { class: 'pins' }, svg);
for (const k in data.water) el('path', { d: data.water[k], class: 'sea' }, gW);
if (data.islets) el('path', { d: data.islets, class: 'islet' }, gI);
const SEAS = [
  { fa: 'خلیج فارس', en: 'Persian Gulf', lon: 51.25, lat: 27.05, big: 1 },
  { fa: 'دریای کاسپین', en: 'Caspian Sea', lon: 51.2, lat: 37.75, big: 1 },
  { fa: 'دریای عمان', en: 'Gulf of Oman', lon: 58.9, lat: 24.95, big: 0 },
];
for (const s of SEAS) {
  const [x, y] = project(s.lon, s.lat), t = el('text', { x, y, class: 'sea-name' + (s.big ? '' : ' small'), 'text-anchor': 'middle' }, gS);
  el('tspan', { x, class: 'fa' }, t).textContent = s.fa; el('tspan', { x, dy: '1.25em', class: 'en' }, t).textContent = s.en;
}

const provEls = {};
for (const [k, v] of Object.entries(data.provinces)) {
  const path = el('path', { d: v.d, class: 'prov' + (byProv[k]?.some((p) => p.built) ? ' built' : ''), tabindex: 0, role: 'button', 'aria-label': `${v.en} · ${v.fa}` }, gP);
  path.dataset.prov = k; provEls[k] = path;
  path.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') provTip(k, e); });
  path.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') provTip(k, e); });
  path.addEventListener('pointerleave', () => hideTip());
  path.addEventListener('click', () => { if (state.prov !== k) openProv(k); else if (state.county) openProv(k); });
  path.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProv(k); } });
}

// islands of the Persian Gulf: a dot each; the name shows when zoomed in
const islEls = ISL.islands.map((s) => {
  const [x, y] = project(s.lon, s.lat), g = el('g', { class: 'isl', transform: `translate(${x.toFixed(2)},${y.toFixed(2)})` }, gD);
  el('circle', { class: 'idot' }, g); return { s, x, y, g };
});

// ------------------------------------------------------------------ the pins
const pinEls = {};
for (const p of PLACES.slice().sort((a, b) => (a.built ? 1 : 0) - (b.built ? 1 : 0))) {   // built ones drawn last, on top
  const [x, y] = XY[p.id];
  const g = el('g', { class: 'pin' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : ''), transform: `translate(${x.toFixed(2)},${y.toFixed(2)})` }, gN);
  el('circle', { class: 'hit' }, g); if (p.built) el('circle', { class: 'ring' }, g); el('circle', { class: 'dot' }, g);
  wire(g, p); pinEls[p.id] = g;
}
function wire(node, p) {
  node.dataset.id = p.id;
  node.setAttribute('tabindex', '0'); node.setAttribute('role', p.built ? 'link' : 'button');
  node.setAttribute('aria-label', `${p.en.place}, ${p.en.province}${p.imaginary ? ' (imaginary)' : ''}`);
  node.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') placeTip(p, e); });
  node.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') placeTip(p, e); });
  node.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hideTip(); });
  node.addEventListener('click', (e) => {
    e.stopPropagation();
    // on a touch screen the first tap shows what it is; the link in the tip (or a second tap) opens it
    if ((touch || e.pointerType === 'touch') && pinnedId !== p.id) { placeTip(p, e, true); return; }
    if (p.built) location.href = `./${p.id}/`; else placeTip(p, e, true);
  });
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (p.built) location.href = `./${p.id}/`; else placeTip(p, null, true); } });
  node.addEventListener('focus', () => placeTip(p, null));
  node.addEventListener('blur', () => hideTip());
}
const hot = (id, on) => document.querySelectorAll(`[data-id="${id}"]`).forEach((e) => e.classList.toggle('hot', on));

// ------------------------------------------------------------------ the tooltip
function ageHTML(p, cls = '') {
  if (p.imaginary) return `<small class="age imag${cls}"><span lang="fa">خیالی</span> · Imaginary</small>`;
  if (!p.age) return '';
  return `<small class="age${cls}" lang="fa" dir="rtl">${esc(ageLine(p.age, 'fa'))}</small><small class="age en${cls}">${esc(ageLine(p.age, 'en'))}</small>`;
}
function where(p, lang) {
  const c = p.county?.[lang], pr = p[lang].province, city = p[lang].city;
  if (lang === 'fa') return [city, c && c !== city ? `شهرستان ${c}` : '', `استان ${pr}`].filter(Boolean).join('، ');
  return [city, c && c !== city ? `${c} County` : '', pr].filter(Boolean).join(', ');
}
let pinnedId = null;   // the place whose tip a tap has opened
function show(html, x, y, pinned) {
  pinnedId = pinned ? tip.dataset.id : null;
  tip.innerHTML = html; tip.hidden = false; tip.classList.toggle('pinned', !!pinned);
  const b = wrap.getBoundingClientRect();
  const left = Math.min(b.width - tip.offsetWidth - 8, Math.max(8, x - b.left + 14));
  let top = y - b.top - tip.offsetHeight - 12; if (top < 4) top = y - b.top + 18;
  tip.style.left = left + 'px'; tip.style.top = Math.max(4, top) + 'px';
}
function anchor(node) { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function placeTip(p, e, pinned) {
  document.querySelectorAll('.hot').forEach((n) => n.classList.remove('hot')); hot(p.id, true);
  tip.dataset.id = p.id;
  const [x, y] = e?.clientX ? [e.clientX, e.clientY] : anchor(pinEls[p.id]);
  const note = p.age?.note ? `<small class="note" lang="fa" dir="rtl">${esc(p.age.note.fa)}</small><small class="note en">${esc(p.age.note.en)}</small>` : '';
  const act = p.built ? (pinned ? `<a class="go" href="./${p.id}/">Open the scene · <span lang="fa">دیدن صحنه</span> →</a>` : '<em>Open the scene →</em>') : '<em>Coming soon · <span lang="fa">به‌زودی</span></em>';
  show(`<b lang="fa">${esc(p.fa.place)}</b><span lang="fa">${esc(where(p, 'fa'))}</span><i>${esc(p.en.place)} · ${esc(where(p, 'en'))}</i>${ageHTML(p)}${note}${act}`, x, y, pinned);
}
function provTip(k, e) {
  if (state.prov === k) return; // inside the open province the counties speak
  const v = data.provinces[k], ps = (byProv[k] || []).filter((p) => !p.imaginary);
  document.querySelectorAll('.hot').forEach((n) => n.classList.remove('hot'));
  provEls[k].classList.add('hot'); ps.forEach((p) => hot(p.id, true)); tip.dataset.id = '';
  const n = ps.length;
  show(`<b lang="fa">استان ${esc(v.fa)}</b><i>${esc(v.en)} province · ${n ? `${n} place${n > 1 ? 's' : ''}` : 'no place yet'}</i>${ps.length ? `<ul>${ps.map((p) => `<li${p.built ? ' class="built"' : ''}><span lang="fa">${esc(p.fa.place)}</span> · ${esc(p.en.place)}</li>`).join('')}</ul>` : ''}<em>${state.prov ? 'Click to go there' : 'Click to see its counties'} · <span lang="fa">شهرستان‌ها</span></em>`, e.clientX, e.clientY);
}
function hideTip() { tip.hidden = true; tip.dataset.id = ''; pinnedId = null; tip.classList.remove('pinned'); document.querySelectorAll('.hot').forEach((n) => n.classList.remove('hot')); }
svg.addEventListener('click', (e) => { if (e.target === svg || e.target.closest('.water')) hideTip(); });
document.addEventListener('pointerdown', (e) => { if (tip.classList.contains('pinned') && !tip.contains(e.target) && !e.target.closest('.pin')) hideTip(); });

// ------------------------------------------------------------------ zoom: the whole country, a province, a county
const state = { prov: null, county: null, vb: HOME.slice() };
svg.setAttribute('viewBox', HOME.join(' '));
let anim = 0;
function sizes() { // SVG units per screen pixel: labels and dots keep their size on screen at every zoom
  const u = state.vb[2] / (svg.clientWidth || 800);
  svg.style.setProperty('--u', u.toFixed(4));
  return u;
}
function fit([x, y, w, h], padPx = 24) {
  const W = svg.clientWidth || 800, H = svg.clientHeight || W * BASE[3] / BASE[2];
  const side = innerWidth > 760 && state.prov ? 270 : 0;           // room for the panel on the left
  const s = Math.min((W - 2 * padPx - side) / w, (H - 2 * padPx) / h);
  const vw = W / s, vh = H / s;
  return [x + w / 2 - vw / 2 - side / s / 2, y + h / 2 - vh / 2, vw, vh];
}
function zoomTo(vb, ms = 650) {
  cancelAnimationFrame(anim);
  const a = state.vb.slice(), t0 = performance.now();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
  const step = (now) => {
    const k = ms ? Math.min(1, (now - t0) / ms) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
    // zoom in log space, so the scale changes evenly
    const lw = Math.exp(Math.log(a[2]) + (Math.log(vb[2]) - Math.log(a[2])) * e), f = Math.abs(vb[2] - a[2]) > 1e-6 ? (lw - a[2]) / (vb[2] - a[2]) : e;
    state.vb = [a[0] + (vb[0] - a[0]) * f, a[1] + (vb[1] - a[1]) * f, lw, a[3] + (vb[3] - a[3]) * f];
    if (k >= 1) state.vb = vb.slice();
    svg.setAttribute('viewBox', state.vb.map((v) => v.toFixed(2)).join(' ')); sizes();
    if (k < 1) anim = requestAnimationFrame(step); else layout();
  };
  gL.classList.add('moving'); anim = requestAnimationFrame(step);
}
let counties = null; // loaded the first time a province is opened
const loadCounties = () => counties || (counties = import('../map/counties.json').then((m) => m.default));

async function openProv(k, countyId = null, push = true) {
  hideTip();
  state.prov = k; state.county = countyId;
  document.body.dataset.level = countyId ? 'county' : 'prov';
  for (const [kk, e] of Object.entries(provEls)) { e.classList.toggle('open', kk === k); e.classList.toggle('dim', kk !== k); }
  const C = await loadCounties();
  if (state.prov !== k) return;
  drawCounties(C, k);
  renderPanel(C, k);
  zoomTo(fit(boxOf(), countyId ? 40 : 24));
  if (push) setHash();
}
function goHome(push = true) {
  hideTip(); state.prov = state.county = null; document.body.dataset.level = 'iran';
  for (const e of Object.values(provEls)) e.classList.remove('open', 'dim');
  gC.replaceChildren(); gCL.replaceChildren(); panel.hidden = true;
  zoomTo(HOME.slice()); if (push) setHash();
}
function up() { if (state.county) openProv(state.prov); else if (state.prov) goHome(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!tip.hidden && tip.classList.contains('pinned')) hideTip(); else up(); } });
function setHash() { const h = state.prov ? `#${state.prov}${state.county ? '/' + state.county : ''}` : ''; history.replaceState(null, '', location.pathname + location.search + h); }

// the open province's or county's box in map units (county paths are drawn at scale C.scale)
function boxOf() {
  const n = state.county ? gC.querySelector(`[data-county="${state.county}"]`) : provEls[state.prov];
  if (!n) return HOME.slice();
  const b = n.getBBox(), k = state.county ? +gC.firstElementChild.getAttribute('transform').match(/[\d.]+/)[0] : 1;
  return [b.x * k, b.y * k, b.width * k, b.height * k];
}
let drawn = null;
const normC = (s) => (s || '').toLowerCase().replace(/[^a-z]/g, '');
const normF = (s) => (s || '').replace(/[\s\u200c\u200f-]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
const inCounty = (p, c) => [p.county, p.county?.y2019].some((n) => n && (normC(n.en) === normC(c.en) || normF(n.fa) === normF(c.fa)));
function drawCounties(C, k) {
  if (drawn !== k) {
    gC.replaceChildren(); gCL.replaceChildren(); drawn = k;
    const g = el('g', { transform: `scale(${C.scale})` }, gC);
    for (const c of C.counties[k] || []) {
      const path = el('path', { d: c.d, class: 'county', tabindex: 0, role: 'button', 'aria-label': `${c.en} County · شهرستان ${c.fa}` }, g);
      path.dataset.county = c.id;
      const ps = (byProv[k] || []).filter((p) => inCounty(p, c));
      if (ps.length) path.classList.add('has');
      path.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') countyTip(c, ps, e); });
      path.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') countyTip(c, ps, e); });
      path.addEventListener('pointerleave', () => hideTip());
      path.addEventListener('click', () => { if (state.county !== c.id) openProv(k, c.id); });
      path.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProv(k, c.id); } });
      const t = el('text', { x: (c.c[0] * C.scale).toFixed(1), y: (c.c[1] * C.scale).toFixed(1), class: 'cname', 'text-anchor': 'middle' }, gCL);
      el('tspan', { class: 'fa' }, t).textContent = c.fa;
      el('tspan', { x: (c.c[0] * C.scale).toFixed(1), dy: '1.15em', class: 'en' }, t).textContent = c.en;
      t.dataset.county = c.id;
    }
  }
  gC.querySelectorAll('.county').forEach((p) => p.classList.toggle('open', p.dataset.county === state.county));
}
function countyTip(c, ps, e) {
  document.querySelectorAll('.hot').forEach((n) => n.classList.remove('hot')); ps.forEach((p) => hot(p.id, true)); tip.dataset.id = '';
  show(`<b lang="fa">شهرستان ${esc(c.fa)}</b><i>${esc(c.en)} County</i>${ps.length ? `<ul>${ps.map((p) => `<li${p.built ? ' class="built"' : ''}><span lang="fa">${esc(p.fa.place)}</span> · ${esc(p.en.place)}</li>`).join('')}</ul>` : ''}`, e.clientX, e.clientY);
}

// the panel beside the open province: back, and its places grouped by county
function renderPanel(C, k) {
  const v = data.provinces[k], ps = byProv[k] || [];
  const groups = groupBy(ps, (p) => p.county?.en || '—');
  const cs = C.counties[k] || [];
  const cur = cs.find((c) => c.id === state.county);
  panel.innerHTML = `<button class="btn up" type="button">← <span>${cur ? `<span lang="fa">${esc(v.fa)}</span> · ${esc(v.en)}` : '<span lang="fa">همه ایران</span> · Iran'}</span></button>
    <h2><span lang="fa">${cur ? 'شهرستان ' + esc(cur.fa) : 'استان ' + esc(v.fa)}</span><small>${cur ? esc(cur.en) + ' County' : esc(v.en) + ' province'} · ${cs.length && !cur ? `${cs.length} counties · ` : ''}${ps.filter((p) => !p.imaginary).length || 'no'} place${ps.length === 1 ? '' : 's'}</small></h2>
    ${groups.map(([cn, list]) => `<div class="grp${cur && !inCounty(list[0], cur) ? ' other' : ''}">${grpHead(list[0])}${list.map((p) => item(p, true)).join('')}</div>`).join('') || '<p class="none">No place here yet · <span lang="fa">هنوز جایی نیست</span></p>'}`;
  panel.hidden = false;
  panel.querySelector('.up').onclick = up;
  hoverList(panel);
}
const grpHead = (p) => (p.county ? `<h3><span lang="fa">شهرستان ${esc(p.county.fa)}</span> <small>${esc(p.county.en)} County</small></h3>` : `<h3><span lang="fa">${p.imaginary ? 'خیالی' : 'در دریا'}</span> <small>${p.imaginary ? 'Imaginary' : 'At sea'}</small></h3>`);
function groupBy(list, f) { const m = new Map(); for (const x of list) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return [...m.entries()]; }

// ------------------------------------------------------------------ labels that keep out of each other's way
// Names are placed around their pin (eight spots, near then farther with a leader line); one that finds no free spot is
// left for the tooltip. Pins never move: they stay on their true position.
function layout() {
  gL.classList.remove('moving'); gL.replaceChildren();
  const u = sizes(), [vx, vy, vw, vh] = state.vb, lvl = state.county ? 2 : state.prov ? 1 : 0;
  const fs = (innerWidth < 600 ? 12 : 14.5) * u, boxes = [], dots = [];
  const inView = (x, y) => x > vx && x < vx + vw && y > vy && y < vy + vh;
  const vis = PLACES.filter((p) => inView(...XY[p.id]) && (lvl ? p.province === state.prov || lvl === 1 : p.built));
  for (const p of PLACES) { const [x, y] = XY[p.id]; dots.push([x - 7 * u, y - 7 * u, x + 7 * u, y + 7 * u]); }
  vis.sort((a, b) => (b.built ? 1 : 0) - (a.built ? 1 : 0) || ((b.province === state.prov) - (a.province === state.prov)) || XY[a.id][1] - XY[b.id][1]);
  const hit = (b) => b[0] < vx || b[2] > vx + vw || b[1] < vy || b[3] > vy + vh || boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) || dots.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const dirs = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
  const islandNames = lvl > 0;
  for (const p of vis) {
    const [x, y] = XY[p.id], name = p.fa.place.replace(/\s*\(خیالی\)/, ''), w = name.length * fs * 0.52 + 4 * u, h = fs * 1.15;
    let put = null;
    for (const r of [11, 24, 40, 60]) {
      for (const [dx, dy] of dirs) {
        const cx = x + dx * (r * u + (dx ? w / 2 : 0)), cy = y + dy * (r * u + (dy ? h / 2 : 0)) + (dy ? 0 : 0);
        const b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        if (!hit(b)) { put = { cx, cy, b, r }; break; }
      }
      if (put) break;
    }
    if (!put) continue;
    boxes.push(put.b);
    const g = el('g', { class: 'lab' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : '') }, gL); g.dataset.id = p.id;
    if (put.r > 11) { // a leader line from the pin to the edge of its name
      const ex = Math.max(put.b[0], Math.min(x, put.b[2])), ey = Math.max(put.b[1], Math.min(y, put.b[3]));
      el('line', { x1: x, y1: y, x2: ex, y2: ey, class: 'lead' }, g);
    }
    const t = el('text', { x: put.cx, y: put.cy + fs * 0.36, 'text-anchor': 'middle', class: 'name' }, g); t.textContent = name;
    t.style.fontSize = fs + 'px';
    wire(g, p); g.removeAttribute('tabindex');   // the pin itself is the keyboard stop
  }
  // island names once zoomed in, where there is room
  for (const { s, x, y, g } of islEls) {
    g.querySelector('text')?.remove();
    if (!islandNames || !inView(x, y) || s.place) continue;
    const name = s.fa.replace(/^جزیره(ٔ)?\s+/, ''), fsz = fs * 0.78, w = name.length * fsz * 0.52, h = fsz * 1.1;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const cx = dx * (6 * u + w / 2), cy = dy * (6 * u + h / 2), b = [x + cx - w / 2, y + cy - h / 2, x + cx + w / 2, y + cy + h / 2];
      if (hit(b)) continue;
      boxes.push(b); const t = el('text', { x: cx, y: cy + fsz * 0.36, 'text-anchor': 'middle', class: 'iname' }, g); t.textContent = name; t.style.fontSize = fsz + 'px';
      el('title', {}, t).textContent = `${s.fa} · ${s.en}`; break;
    }
  }
  // county names: hide those that would sit on a place's name
  gCL.querySelectorAll('.cname').forEach((t) => {
    const cx = +t.getAttribute('x'), cy = +t.getAttribute('y'), w = Math.max(t.textContent.length * 0.3, 4) * fs * 0.6, h = fs * 1.9;
    const b = [cx - w / 2, cy - h * 0.6, cx + w / 2, cy + h * 0.6];
    t.style.display = state.county && t.dataset.county !== state.county ? 'none' : boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ? 'none' : '';
    t.style.fontSize = (fs * 0.82) + 'px';
  });
}

// ------------------------------------------------------------------ the list under the map: province, then county
const list = document.getElementById('list');
function item(p, inPanel) {
  const tag = p.built ? `a href="./${p.id}/"` : 'div';
  return `<${tag} class="item${p.built ? ' built' : ''}${p.imaginary ? ' imaginary' : ''}" data-id="${p.id}">
    <b lang="fa" dir="rtl">${esc(p.fa.place)}</b>${inPanel ? '' : `<span lang="fa" dir="rtl">${esc(p.fa.city)}</span>`}<i>${esc(p.en.place)}</i>${ageHTML(p)}${!inPanel && p.age?.note ? `<small class="note" lang="fa" dir="rtl">${esc(p.age.note.fa)}</small><small class="note en">${esc(p.age.note.en)}</small>` : ''}${p.built ? '' : '<em>soon</em>'}
  </${p.built ? 'a' : 'div'}>`;
}
const provOrder = Object.keys(data.provinces).filter((k) => byProv[k]).sort((a, b) => (byProv[b].some((p) => p.built) - byProv[a].some((p) => p.built)) || data.provinces[a].en.localeCompare(data.provinces[b].en));
list.innerHTML = provOrder.map((k) => {
  const v = data.provinces[k], groups = groupBy(byProv[k].slice().sort((a, b) => (b.built ? 1 : 0) - (a.built ? 1 : 0)), (p) => p.county?.en || '—');
  return `<section class="prov-sec"><h2><button type="button" class="plink" data-prov="${k}"><span lang="fa">${esc(v.fa)}</span> <small>${esc(v.en)}</small></button></h2>
    ${groups.map(([cn, ps]) => `<div class="grp">${grpHead(ps[0])}<div class="items">${ps.map((p) => item(p)).join('')}</div></div>`).join('')}</section>`;
}).join('');
list.querySelectorAll('.plink').forEach((b) => b.addEventListener('click', () => { openProv(b.dataset.prov); wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
function hoverList(root) {
  root.querySelectorAll('.item').forEach((n) => { n.addEventListener('pointerenter', () => hot(n.dataset.id, true)); n.addEventListener('pointerleave', () => hot(n.dataset.id, false)); });
}
hoverList(list);
document.getElementById('count').textContent = `${real.filter((p) => p.built).length} of ${real.length}`;

const tb = document.getElementById('themebtn');
const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Day' : 'Night'; };
paint(); tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); };

// start where the address says (#fars or #fars/IRN.024.019), else the whole country
let lastWH = '';
const onSize = () => {
  sizeBox();
  const wh = svg.clientWidth + 'x' + svg.clientHeight; if (wh === lastWH) return; lastWH = wh;
  state.vb = state.prov && gC.firstElementChild ? fit(boxOf(), state.county ? 40 : 24) : HOME.slice();
  svg.setAttribute('viewBox', state.vb.join(' ')); layout();
};
new ResizeObserver(onSize).observe(svg.parentElement); addEventListener('resize', onSize);
function fromHash() {
  const [hp, hc] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (hp && provEls[hp]) openProv(hp, hc || null, false); else if (state.prov) goHome(false); else { document.body.dataset.level = 'iran'; layout(); }
}
addEventListener('hashchange', fromHash);
fromHash();
