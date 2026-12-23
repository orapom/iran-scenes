// The workshop's map (/dev/; the main page is ./home.js): Iran's provinces, its seas and the islands of the Persian Gulf, a pin on each place. A province (click, tap,
// Enter) zooms in and lists its places grouped by county. The zoom-out button (or Escape from a province, or a pinch)
// shows the region around Iran, Egypt and Turkey to Afghanistan and Uzbekistan, whose country outlines load only then;
// a country with places zooms in to them. Escape or the back button goes up a level. Built places open their page; the
// rest say they are coming. The list under the map has the same places, with filters by kind.
import data from '../map/provinces.json';
import ISL from '../map/islands.json';
import { project, unproject } from '../map/project.js';
import { AREAS, areaIn, pathRings, inRings } from '../map/areas.js';
import { PLACES, COUNTRIES, countryOf, where } from '../places.js';
import { ageLine } from './age.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';
import { cameFrom } from './from.js';

let theme = initialTheme(); applyTheme(theme); cameFrom('dev');
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('map'), wrap = svg.parentElement;
const BASE = [-20, -20, data.view.w + 40, data.view.h + 40];
let HOME = BASE.slice();
// the region view: Egypt and Turkey to India and Kazakhstan (lon/lat), in map units: every place abroad is inside it
const RV = (() => { const [x0, y0] = project(22, 46), [x1, y1] = project(80, 12); return [x0, y0, x1 - x0, y1 - y0]; })();
// The map is as tall as it can be without going below the window; every view is fitted to the box it has.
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
const byProv = {}; for (const p of PLACES) if (p.province) (byProv[p.province] ||= []).push(p);
const byCountry = {}; for (const p of PLACES) if (!p.province && !p.sea) (byCountry[countryOf(p)] ||= []).push(p);
const away = (p) => !p.province;                       // abroad or in open sea: shown only when zoomed out
const XY = Object.fromEntries(PLACES.map((p) => [p.id, project(p.lon, p.lat)]));
const touch = matchMedia('(hover: none)').matches;
const KINDS = [
  { k: 'nature', fa: 'طبیعت', en: 'Nature' }, { k: 'historic', fa: 'تاریخی', en: 'Historic' }, { k: 'holy', fa: 'مقدس', en: 'Holy' },
  { k: 'poets', fa: 'شاعران', en: 'Poets' }, { k: 'sea', fa: 'جزیره و دریا', en: 'Islands and sea' },
  { k: 'iranica', fa: 'ایران بزرگ و فرهنگ ایرانی', en: 'Greater Iran and Persian culture' },
];
// how important a place is, for which names show first when zoomed out: built, then `imp` (1 world-famous … 3)
const rank = (p) => (p.built ? 0 : p.imp || 2);
const state = { level: 'iran', prov: null, country: null, vb: HOME.slice(), kind: null };
const shown = (p) => !state.kind || p.kinds?.includes(state.kind);
const plural = (n) => `${n || 'no'} place${n === 1 ? '' : 's'}`;

// ------------------------------------------------------------------ layers
svg.setAttribute('viewBox', HOME.join(' '));
const gR = el('g', { class: 'region' }, svg);           // the countries around: filled when first zoomed out
const gW = el('g', { class: 'water' }, svg), gP = el('g', { class: 'provs' }, svg), gI = el('g', { class: 'isles' }, svg);
const gS = el('g', { class: 'slabels' }, svg), gCL = el('g', { class: 'clabels' }, svg);
const gD = el('g', { class: 'idots' }, svg), gL = el('g', { class: 'labels' }, svg), gN = el('g', { class: 'pins' }, svg);
const gST = el('g', { class: 'slabels top' }, svg);   // a sea's name that has to cover pins goes over them
for (const k in data.water) el('path', { d: data.water[k], class: 'sea' }, gW);
if (data.islets) el('path', { d: data.islets, class: 'islet' }, gI);
const SEAS = [
  { fa: 'خلیج فارس', en: 'Persian Gulf', lon: 51.25, lat: 27.05, big: 1 },
  { fa: 'دریای کاسپین', en: 'Caspian Sea', lon: 51.2, lat: 37.75, big: 1, far: [50.8, 42.5], phone: [51.3, 38.85] },   // far: zoomed out; phone: on a narrow map, clear of the coast's pins
  { fa: 'دریای عمان', en: 'Sea of Oman', lon: 58.9, lat: 24.95, big: 0, far: [61.6, 22.6], far3: [60.6, 23.3] },   // far3: in the 3D map, out in open water
  { fa: 'دریای سرخ', en: 'Red Sea', lon: 39.9, lat: 18.0, big: 1, only: 'far' },
];
const KM = (project(50, 30)[1] - project(50, 31)[1]) / 111.2;   // flat-map units per km (north-south)
const seaEls = SEAS.map((s) => {
  const [x, y] = project(s.lon, s.lat), t = el('text', { x, y, class: 'sea-name' + (s.big ? '' : ' small') + (s.only ? ' far' : ''), 'text-anchor': 'middle' }, gS);
  el('tspan', { x, class: 'fa' }, t).textContent = s.fa; el('tspan', { x, dy: '1.25em', class: 'en' }, t).textContent = s.en;
  // its own water (areas.js): the name is tried only at points inside it
  const A = areaIn(AREAS[s.en], project, KM);
  return { s, x, y, t, at: s.far ? project(...s.far) : [x, y], ph: s.phone ? project(...s.phone) : [x, y], A, pts: A.pts(5) };
});

const provEls = {};
for (const [k, v] of Object.entries(data.provinces)) {
  const path = el('path', { d: v.d, class: 'prov' + (byProv[k]?.some((p) => p.built) ? ' built' : ''), tabindex: 0, role: 'button', 'aria-label': `${v.en} · ${v.fa}` }, gP);
  path.dataset.prov = k; provEls[k] = path;
  path.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') provTip(k, e); });
  path.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') provTip(k, e); });
  path.addEventListener('pointerleave', () => hideTip());
  path.addEventListener('click', () => { if (state.level === 'region') goHome(); else if (state.prov !== k) openProv(k); });
  path.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProv(k); } });
}

// islands of the Persian Gulf: a dot each; the name shows when zoomed in
const islEls = ISL.islands.map((s) => {
  const [x, y] = project(s.lon, s.lat), g = el('g', { class: 'isl', transform: `translate(${x.toFixed(2)},${y.toFixed(2)})` }, gD);
  el('circle', { class: 'idot' }, g); return { s, x, y, g };
});

// ------------------------------------------------------------------ the countries around (loaded when first zoomed out)
let R = null, regionP = null;
const ctyEls = {};
const loadRegion = () => regionP || (regionP = import('../map/region.json').then((m) => { R = m.default; drawRegion(R); return R; }));
function drawRegion(R) {
  const [bx, by, bw, bh] = R.box;
  el('rect', { x: bx, y: by, width: bw, height: bh, class: 'sea sea-bg' }, gR);
  const gc = el('g', { class: 'ctys' }, gR);
  for (const c of R.countries) {
    const has = byCountry[c.iso]?.length, home = c.id === 'IRN';
    const path = el('path', { d: c.d, class: 'cty' + (has ? ' has' : '') + (home ? ' home' : '') }, gc);
    path.dataset.cty = c.id; ctyEls[c.id] = { c, path };
    if (has) { path.setAttribute('tabindex', 0); path.setAttribute('role', 'button'); path.setAttribute('aria-label', `${c.en} · ${c.fa}: ${plural(has)}`); }
    path.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') countryTip(c, e); });
    path.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') countryTip(c, e); });
    path.addEventListener('pointerleave', () => hideTip());
    const go = () => { if (home) goHome(); else if (has) openCountry(c.iso); };
    path.addEventListener('click', (e) => { if ((touch || e.pointerType === 'touch') && !has && !home) countryTip(c, e, true); else go(); });
    path.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }
  el('path', { d: R.borders.solid, class: 'border' }, gR);
  el('path', { d: R.borders.dashed, class: 'border disputed' }, gR);
}
const ctyByIso = (iso) => Object.values(ctyEls).find((x) => x.c.iso === iso);

// ------------------------------------------------------------------ the pins
const pinEls = {};
for (const p of PLACES.slice().sort((a, b) => (a.built ? 1 : 0) - (b.built ? 1 : 0))) {   // built ones drawn last, on top
  const [x, y] = XY[p.id];
  const g = el('g', { class: 'pin' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : '') + (away(p) ? ' away' : ''), transform: `translate(${x.toFixed(2)},${y.toFixed(2)})` }, gN);
  el('circle', { class: 'hit' }, g); if (p.built) el('circle', { class: 'ring' }, g); el('circle', { class: 'dot' }, g);
  wire(g, p); pinEls[p.id] = g;
}
function wire(node, p) {
  node.dataset.id = p.id;
  node.setAttribute('tabindex', '0'); node.setAttribute('role', p.built ? 'link' : 'button');
  node.setAttribute('aria-label', `${p.en.place}, ${where(p, 'en')}${p.imaginary ? ' (imaginary)' : ''}`);
  node.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') placeTip(p, e); });
  node.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') placeTip(p, e); });
  node.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hideTip(); });
  node.addEventListener('click', (e) => {
    e.stopPropagation();
    // on a touch screen the first tap shows what it is; the link in the tip (or a second tap) opens it
    if ((touch || e.pointerType === 'touch') && pinnedId !== p.id) { placeTip(p, e, true); return; }
    if (p.built) location.href = `../${p.id}/`; else placeTip(p, e, true);
  });
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (p.built) location.href = `../${p.id}/`; else placeTip(p, null, true); } });
  node.addEventListener('focus', () => placeTip(p, null));
  node.addEventListener('blur', () => hideTip());
}
const hot = (id, on) => document.querySelectorAll(`[data-id="${id}"]`).forEach((e) => e.classList.toggle('hot', on));
const unhot = () => document.querySelectorAll('.hot').forEach((n) => n.classList.remove('hot'));

// ------------------------------------------------------------------ the tooltip
function ageHTML(p, cls = '') {
  if (p.imaginary) return `<small class="age imag${cls}"><span lang="fa">خیالی</span> · Imaginary</small>`;
  if (!p.age) return '';
  return `<small class="age${cls}" lang="fa" dir="rtl">${esc(ageLine(p.age, 'fa'))}</small><small class="age en${cls}">${esc(ageLine(p.age, 'en'))}</small>`;
}
const noteHTML = (p) => (p.age?.note ? `<small class="note" lang="fa" dir="rtl">${esc(p.age.note.fa)}</small><small class="note en">${esc(p.age.note.en)}</small>` : '');
// the place's tie to Iran and Persian culture (the `iranica` kind)
const tieHTML = (p) => (p.iran ? `<small class="note tie" lang="fa" dir="rtl">${esc(p.iran.fa)}</small><small class="note tie en">${esc(p.iran.en)}</small>` : '');
const listHTML = (ps) => (ps.length ? `<ul>${ps.map((p) => `<li${p.built ? ' class="built"' : ''}><span lang="fa">${esc(p.fa.place)}</span> · ${esc(p.en.place)}</li>`).join('')}</ul>` : '');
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
function placeTip(p, e, pinned, at) {
  unhot(); hot(p.id, true);
  tip.dataset.id = p.id;
  const [x, y] = e?.clientX ? [e.clientX, e.clientY] : at || anchor(pinEls[p.id]);
  const act = p.built ? (pinned ? `<a class="go" href="../${p.id}/">Open the scene · <span lang="fa">دیدن صحنه</span> →</a>` : '<em>Open the scene →</em>') : '<em>Coming soon · <span lang="fa">به‌زودی</span></em>';
  show(`<b lang="fa">${esc(p.fa.place)}</b><span lang="fa">${esc(where(p, 'fa'))}</span><i>${esc(p.en.place)} · ${esc(where(p, 'en'))}</i>${ageHTML(p)}${tieHTML(p)}${noteHTML(p)}${act}`, x, y, pinned);
}
function provTip(k, e) {
  if (state.prov === k) return;
  const v = data.provinces[k], ps = (byProv[k] || []).filter((p) => !p.imaginary);
  unhot(); provEls[k].classList.add('hot'); tip.dataset.id = '';
  if (state.level === 'region') { show(`<b lang="fa">ایران</b><i>Iran · ${real.filter((p) => p.province).length} places</i><em>Click to zoom in · <span lang="fa">بزرگ‌نمایی</span></em>`, e.clientX, e.clientY); return; }
  ps.forEach((p) => hot(p.id, true));
  show(`<b lang="fa">استان ${esc(v.fa)}</b><i>${esc(v.en)} province · ${plural(ps.length)}</i>${listHTML(ps)}<em>${state.prov ? 'Click to go there' : 'Click to see its places'} · <span lang="fa">دیدن جاها</span></em>`, e.clientX, e.clientY);
}
function countryTip(c, e, pinned) {
  if (c.id === 'IRN') { unhot(); tip.dataset.id = ''; show(`<b lang="fa">${esc(c.fa)}</b><i>${esc(c.en)}</i><em>Click to zoom in · <span lang="fa">بزرگ‌نمایی</span></em>`, e.clientX, e.clientY, pinned); return; }
  if (state.level === 'country' && state.country === c.iso) return;
  const ps = (byCountry[c.iso] || []).filter((p) => !p.imaginary);
  unhot(); ctyEls[c.id].path.classList.add('hot'); ps.forEach((p) => hot(p.id, true)); tip.dataset.id = '';
  show(`<b lang="fa">${esc(c.fa)}</b><i>${esc(c.en)}${ps.length ? ` · ${plural(ps.length)}` : ''}</i>${listHTML(ps)}${ps.length ? '<em>Click to see them · <span lang="fa">دیدن جاها</span></em>' : ''}`, e.clientX, e.clientY, pinned);
}
function hideTip() { tip.hidden = true; tip.dataset.id = ''; pinnedId = null; tip.classList.remove('pinned'); unhot(); }
svg.addEventListener('click', (e) => { if (e.target === svg || e.target.closest('.water') || e.target.classList.contains('sea-bg')) hideTip(); });
document.addEventListener('pointerdown', (e) => { if (tip.classList.contains('pinned') && !tip.contains(e.target) && !e.target.closest('.pin, .cty, .t3-pin')) hideTip(); });

// ------------------------------------------------------------------ zoom: the region, Iran, a province, a country
let anim = 0;
function sizes() { // SVG units per screen pixel: labels and dots keep their size on screen at every zoom
  const u = state.vb[2] / (svg.clientWidth || 800);
  svg.style.setProperty('--u', u.toFixed(4));
  return u;
}
function fit([x, y, w, h], padPx = 24) {
  const W = svg.clientWidth || 800, H = svg.clientHeight || W * BASE[3] / BASE[2];
  const side = innerWidth > 760 && (state.level === 'prov' || state.level === 'country') ? 270 : 0;   // room for the panel
  const s = Math.min((W - 2 * padPx - side) / w, (H - 2 * padPx) / h);
  const vw = W / s, vh = H / s;
  return [x + w / 2 - vw / 2 - side / s / 2, y + h / 2 - vh / 2, vw, vh];
}
let zoomDone = null;
function zoomTo(vb, ms = 650) {
  cancelAnimationFrame(anim); zoomDone?.();
  const a = state.vb.slice(), t0 = performance.now();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
  return new Promise((res) => {
    zoomDone = res;
    const step = (now) => {
      const k = ms ? Math.min(1, (now - t0) / ms) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      // zoom in log space, so the scale changes evenly
      const lw = Math.exp(Math.log(a[2]) + (Math.log(vb[2]) - Math.log(a[2])) * e), f = Math.abs(vb[2] - a[2]) > 1e-6 ? (lw - a[2]) / (vb[2] - a[2]) : e;
      state.vb = [a[0] + (vb[0] - a[0]) * f, a[1] + (vb[1] - a[1]) * f, lw, a[3] + (vb[3] - a[3]) * f];
      if (k >= 1) state.vb = vb.slice();
      svg.setAttribute('viewBox', state.vb.map((v) => v.toFixed(2)).join(' ')); sizes();
      if (k < 1) anim = requestAnimationFrame(step); else { layout(); zoomDone = null; res(); }
    };
    gL.classList.add('moving'); gCL.classList.add('moving'); anim = requestAnimationFrame(step);
  });
}
function setLevel(level, prov = null, country = null) {
  hideTip();
  Object.assign(state, { level, prov, country });
  document.body.dataset.level = level;
  for (const [k, e] of Object.entries(provEls)) { e.classList.toggle('open', k === prov); e.classList.toggle('dim', !!prov && k !== prov); }
  for (const { c, path } of Object.values(ctyEls)) path.classList.toggle('open', c.iso === country);
  paintZoomBtn();
}
const boxOf = () => {
  if (state.level === 'prov') { const b = provEls[state.prov].getBBox(); return fit([b.x, b.y, b.width, b.height]); }
  if (state.level === 'country') {
    const x = ctyByIso(state.country);
    // the country, but never so small that its places crowd; with its places always inside
    let [x0, y0, x1, y1] = (() => { const b = x.path.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; })();
    let [p0, q0, p1, q1] = [1e9, 1e9, -1e9, -1e9];
    for (const p of byCountry[state.country]) { const [px, py] = XY[p.id]; p0 = Math.min(p0, px); q0 = Math.min(q0, py); p1 = Math.max(p1, px); q1 = Math.max(q1, py); }
    // a big country (India, China, Russia, Kazakhstan) whose places lie in one corner: their part of it, at least 260 units
    // (about 600 km) across; otherwise the whole country
    if ((x1 - x0) * (y1 - y0) > 9 * Math.max(260 * 260, (p1 - p0 + 160) * (q1 - q0 + 160))) {
      const cx = (p0 + p1) / 2, cy = (q0 + q1) / 2, hw = Math.max(130, (p1 - p0) / 2 + 80), hh = Math.max(130, (q1 - q0) / 2 + 80);
      [x0, y0, x1, y1] = [cx - hw, cy - hh, cx + hw, cy + hh];
    }
    x0 = Math.min(x0, p0); y0 = Math.min(y0, q0); x1 = Math.max(x1, p1); y1 = Math.max(y1, q1);
    return fit([x0, y0, x1 - x0, y1 - y0], 30);
  }
  if (state.level === 'region') return fit(RV, 8);
  return HOME.slice();
};
async function openProv(k, push = true) {
  setLevel('prov', k); renderPanel(); if (push) setHash();
  return zoomTo(boxOf());
}
async function openCountry(iso, push = true) {
  await loadRegion(); if (!ctyByIso(iso)) return goRegion(push);
  setLevel('country', null, iso); renderPanel(); if (push) setHash();
  return zoomTo(boxOf());
}
async function goRegion(push = true) {
  document.body.classList.add('loading');
  await loadRegion(); document.body.classList.remove('loading');
  setLevel('region'); panel.hidden = true; if (push) setHash();
  return zoomTo(boxOf());
}
function goHome(push = true) {
  setLevel('iran'); panel.hidden = true; if (push) setHash();
  return zoomTo(HOME.slice());
}
function up() { if (state.level === 'prov') goHome(); else if (state.level === 'country') goRegion(); else if (state.level === 'region') goHome(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!tip.hidden && tip.classList.contains('pinned')) hideTip(); else if (mode !== '3d') up(); } });
function setHash() {
  const h = state.level === 'prov' ? `#${state.prov}` : state.level === 'country' ? `#c/${state.country}` : state.level === 'region' ? '#region' : '';
  history.replaceState(null, '', location.pathname + location.search + h);
}
// a pinch (or ctrl + wheel) out goes up a level; in, from the region, back to Iran
let wheelT = 0;
svg.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const now = performance.now(); if (now - wheelT < 700) return; wheelT = now;
  if (e.deltaY > 0) { if (state.level === 'iran') goRegion(); else up(); } else if (state.level === 'region') goHome();
}, { passive: false });

// the zoom button in the map's corner: out to the region, or back in to Iran
const zb = document.createElement('button');
zb.type = 'button'; zb.className = 'btn zoomout'; wrap.append(zb);
zb.onclick = () => (state.level === 'iran' ? goRegion() : goHome());
function paintZoomBtn() {
  const out = state.level === 'iran';
  zb.hidden = state.level === 'prov' || state.level === 'country';
  zb.innerHTML = out ? '<span aria-hidden="true">⊖</span> <span lang="fa">منطقه</span> · Region' : '<span aria-hidden="true">⊕</span> <span lang="fa">ایران</span> · Iran';
  zb.title = out ? 'Zoom out to the region around Iran' : 'Zoom back in to Iran';
}
paintZoomBtn();

// the panel beside an open province (its places grouped by county) or country (grouped by city)
function renderPanel() {
  let back, head, sub, groups;
  if (state.level === 'prov') {
    const v = data.provinces[state.prov], ps = byProv[state.prov] || [];
    back = '<span lang="fa">همه ایران</span> · Iran';
    head = 'استان ' + esc(v.fa); sub = `${esc(v.en)} province · ${plural(ps.filter((p) => !p.imaginary).length)}`;
    groups = groupBy(ps, (p) => p.county?.en || '—');
  } else {
    const C = COUNTRIES[state.country] || ctyByIso(state.country).c, ps = byCountry[state.country] || [];
    back = '<span lang="fa">منطقه</span> · Region';
    head = esc(C.fa); sub = `${esc(C.en)} · ${plural(ps.filter((p) => !p.imaginary).length)}`;
    groups = groupBy(ps, (p) => p.en.city);
  }
  panel.innerHTML = `<button class="btn up" type="button">← <span>${back}</span></button>
    <h2><span lang="fa">${head}</span><small>${sub}</small></h2>
    ${groups.map(([, list]) => `<div class="grp">${grpHead(list[0])}${list.map((p) => item(p, true)).join('')}</div>`).join('') || '<p class="none">No place here yet · <span lang="fa">هنوز جایی نیست</span></p>'}`;
  panel.hidden = false;
  panel.querySelector('.up').onclick = up;
  wireItems(panel); applyFilter();
}
// a group's heading: the county (Iran), the city (elsewhere) or the sea
function grpHead(p) {
  if (p.province) return p.county ? `<h3><span lang="fa">شهرستان ${esc(p.county.fa)}</span> <small>${esc(p.county.en)} County</small></h3>` : `<h3><span lang="fa">در دریا</span> <small>At sea</small></h3>`;
  if (p.sea) return `<h3><span lang="fa">${esc(p.sea.fa)}</span> <small>${esc(p.sea.en)}</small></h3>`;
  return `<h3><span lang="fa">${esc(p.fa.city)}</span> <small>${esc(p.en.city)}</small></h3>`;
}
function groupBy(list, f) { const m = new Map(); for (const x of list) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return [...m.entries()]; }

// ------------------------------------------------------------------ labels that keep out of each other's way
// Names are placed around their pin (eight spots, near then farther with a leader line); one that finds no free spot is
// left for the tooltip. Pins never move: they stay on their true position. Country names go first, sea names are kept
// clear.
const overlaps = (b, o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1];
function layout() {
  gL.classList.remove('moving'); gCL.classList.remove('moving'); gL.replaceChildren(); gCL.replaceChildren();
  const u = sizes(), [vx, vy, vw, vh] = state.vb, lvl = state.level, far = lvl === 'region' || lvl === 'country';
  const phone = innerWidth < 600, fs = (phone ? 12 : 14.5) * u, boxes = [], dots = [];
  const inView = (x, y) => x > vx && x < vx + vw && y > vy && y < vy + vh;
  // how far a box must move to lie wholly inside the map, with a small margin
  const inward = (b) => { const m = 6 * u; return [b[0] < vx + m ? vx + m - b[0] : b[2] > vx + vw - m ? vx + vw - m - b[2] : 0, b[1] < vy + m ? vy + m - b[1] : b[3] > vy + vh - m ? vy + vh - m - b[3] : 0]; };
  // a leader line must not cross a name already placed
  const lineHit = (x1, y1, x2, y2) => { for (let i = 1; i < 10; i++) { const x = x1 + ((x2 - x1) * i) / 10, y = y1 + ((y2 - y1) * i) / 10; if (boxes.some((o) => x > o[0] && x < o[2] && y > o[1] && y < o[3])) return true; } return false; };
  const hit = (b) => b[0] < vx || b[2] > vx + vw || b[1] < vy || b[3] > vy + vh || boxes.some((o) => overlaps(b, o)) || dots.some((o) => overlaps(b, o));
  // the buttons over the map (the 2D/3D switch, the zoom button) are obstacles: no name goes under them
  { const S = svg.getBoundingClientRect();
    for (const e of [wrap.querySelector('.modesw'), zb]) { if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
      boxes.push([vx + (r.left - S.left - 4) * u, vy + (r.top - S.top - 4) * u, vx + (r.right - S.left + 4) * u, vy + (r.bottom - S.top + 4) * u]); } }
  // the pins on show, and the filter
  for (const p of PLACES) {
    const on = shown(p), vis = far || !away(p);
    pinEls[p.id].classList.toggle('off', !on);
    if (vis && on) { const [x, y] = XY[p.id]; dots.push([x - 7 * u, y - 7 * u, x + 7 * u, y + 7 * u]); }
  }
  // sea names first, each over its own water: at the point inside its area nearest its usual spot whose box is free, the
  // name's width over that water too; if none, smaller; then over unbuilt pins; the Persian Gulf always shows
  const builtDots = PLACES.filter((p) => p.built && shown(p) && (far || !away(p))).map((p) => { const [x, y] = XY[p.id]; return [x - 7 * u, y - 7 * u, x + 7 * u, y + 7 * u]; });
  const inBox = (b) => b[0] > vx + 4 * u && b[2] < vx + vw - 4 * u && b[1] > vy + 4 * u && b[3] < vy + vh - 4 * u;
  for (const e of seaEls) {
    const { s, t, A } = e;
    e.shown = null;
    if (s.only && !far) { t.style.display = ''; continue; }
    const [x0, y0] = far ? e.at : phone && lvl === 'iran' ? e.ph : [e.x, e.y];
    const cs = [[x0, y0, 0], ...e.pts.filter(([x, y]) => inView(x, y)).map(([x, y]) => [x, y, Math.hypot(x - x0, y - y0)])].filter(([x, y]) => A.has(x, y));
    cs.sort((a, b) => a[2] - b[2]);
    const pick = []; for (const c of cs) { if (pick.length > 200) break; if (!pick.some((p) => Math.abs(p[0] - c[0]) < 6 * u && Math.abs(p[1] - c[1]) < 6 * u)) pick.push(c); }
    const must = s.en === 'Persian Gulf' && (lvl === 'iran' || lvl === 'region');
    // stages: [smaller, pins it must keep clear of, how far in from each end the name must be over its water (0: only
    // its middle), may cover pins]
    const unbuilt = dots.filter((d) => !builtDots.some((o) => o[0] === d[0] && o[1] === d[1]));
    const stages = [[false, dots, 0.12, false], [true, dots, 0.12, false], [true, dots, 0.3, false], [true, builtDots, 0.12, true], [true, builtDots, 0.3, true], ...(must ? [[true, [], 0, true]] : [])];
    let put = null;
    t.style.display = ''; gS.append(t);
    const at = (x, y) => { t.setAttribute('x', x); t.setAttribute('y', y); t.querySelectorAll('tspan').forEach((n) => n.setAttribute('x', x)); };
    for (const [tight, ds, ends, cover] of stages) {
      t.classList.toggle('tight', tight);
      at(x0, y0); const bb = t.getBBox(), ox = bb.x - x0, oy = bb.y - y0;
      let best = null;
      for (const [x, y, d] of pick) {
        const b = [x + ox, y + oy, x + ox + bb.width, y + oy + bb.height], my = (b[1] + b[3]) / 2;
        if (!inBox(b) || boxes.some((o) => overlaps(b, o)) || ds.some((o) => overlaps(b, o))) continue;
        if (!A.has((b[0] + b[2]) / 2, my)) continue;
        if (ends && (!A.has(b[0] + bb.width * ends, my) || !A.has(b[2] - bb.width * ends, my))) continue;
        if (!cover) { best = [x, y, b]; break; }
        // covering pins: the spot that covers the fewest (built ones count most), then the nearest
        const cost = builtDots.filter((o) => overlaps(b, o)).length * 100 + unbuilt.filter((o) => overlaps(b, o)).length + d / (1000 * u);
        if (!best || cost < best[3]) best = [x, y, b, cost];
      }
      if (best) { put = best[2]; at(best[0], best[1]); if (cover && dots.some((o) => overlaps(put, o))) gST.append(t); break; }
    }
    if (!put) { t.classList.remove('tight'); t.style.display = 'none'; continue; }
    boxes.push(put); e.shown = [(put[0] + put[2]) / 2, (put[1] + put[3]) / 2];
  }
  // country names, where the country is big enough on screen for them (Palestine always, beside it with a leader line):
  // at its label point, or the nearest free point inside the country with the whole name in the map
  if (far && R) {
    for (const c of R.countries) {
      if (c.id === 'IRN' && lvl === 'country') continue;
      const ps = c.iso === 'PS', k = fs * (ps ? 0.74 : 0.86);
      // measured as drawn (the English is capitals, letter-spaced)
      const g = el('g', { class: 'cname' + (ps ? ' ps' : '') }, gCL); g.dataset.iso = c.iso;
      const t = el('text', { x: 0, y: 0, 'text-anchor': 'middle' }, g); t.style.fontSize = k + 'px';
      el('tspan', { x: 0, class: 'fa' }, t).textContent = c.fa;
      el('tspan', { x: 0, dy: '1.1em', class: 'en' }, t).textContent = c.en;
      const tb = t.getBBox(), w = tb.width || Math.max(c.fa.length * k * 0.5, c.en.length * k * 0.47), h = tb.height || k * 2.6, oy = tb.height ? tb.y : -k;
      const big = Math.sqrt(c.a) * 1.1 > w + 8 * u;
      if (!big && !ps) { g.remove(); continue; }
      // the box of the name whose middle is (cx, cy); the text then goes at (cx, cy + dy)
      const dy = -oy - h / 2;
      c.rings ||= pathRings(c.d);
      let spot = null;
      if (ps) {
        const cx = c.l[0] - w / 2 - 16 * u, cy = c.l[1] - 8 * u, b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        if (inView(...c.l) && inBox(b) && !boxes.some((o) => overlaps(b, o)) && !dots.some((o) => overlaps(b, o))) spot = [cx, cy, b];
      } else {
        if (!c.pts) { c.pts = []; let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9]; for (const r of c.rings) for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
          const st = Math.max(3, Math.min(x1 - x0, y1 - y0) / 30); for (let y = y0 + st / 2; y < y1; y += st) for (let x = x0 + st / 2; x < x1; x += st) if (inRings(c.rings, x, y)) c.pts.push([x, y]); }
        const cs = [c.l, ...c.pts].filter(([x, y]) => inView(x, y)).map(([x, y]) => [x, y, Math.hypot(x - c.l[0], y - c.l[1])]).sort((a, b) => a[2] - b[2]);
        let n = 0;
        for (const [cx, cy] of cs) {
          if (n++ > 120) break;
          const b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
          if (!inRings(c.rings, cx, cy) || !inBox(b) || boxes.some((o) => overlaps(b, o)) || dots.some((o) => overlaps(b, o))) continue;
          spot = [cx, cy, b]; break;
        }
      }
      if (!spot) { g.remove(); continue; }
      const [cx, cy, b] = spot;
      boxes.push(b);
      if (ps) g.insertBefore(el('line', { x1: b[2], y1: cy, x2: c.l[0], y2: c.l[1], class: 'lead' }, g), t);
      t.setAttribute('x', cx); t.setAttribute('y', cy + dy); t.querySelectorAll('tspan').forEach((n) => n.setAttribute('x', cx));
      g.dataset.at = (ps ? c.l : [cx, cy]).map((v) => v.toFixed(2)).join(',');
    }
  }
  // which places get a name: Iran's built ones (fewer on a phone); in a province, all in view; zoomed out, the ones abroad
  let vis = PLACES.filter((p) => shown(p) && inView(...XY[p.id]) && (
    lvl === 'iran' ? p.built && !away(p) : lvl === 'prov' ? !away(p) : lvl === 'region' ? away(p) : !p.province));
  vis.sort((a, b) => rank(a) - rank(b) || ((b.province === state.prov) - (a.province === state.prov)) || XY[a.id][1] - XY[b.id][1]);
  // zoomed out to the region, names by importance: only the world-famous (and built) ones, fewer on a phone
  if (lvl === 'region') vis = vis.filter((p) => rank(p) <= 1);
  if (phone) vis = vis.slice(0, lvl === 'iran' ? 10 : lvl === 'region' ? 7 : 12);
  // leader lines stay short where it is crowded: zoomed out, and on a phone
  const radii = phone ? [11, 24] : far ? [11, 24, 40] : [11, 24, 40, 60];
  const dirs = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
  for (const p of vis) {
    const [x, y] = XY[p.id], name = p.fa.place;
    // the name is measured as drawn (italic and bracketed names run wider than a guess), so its leader line ends at its edge
    const g = el('g', { class: 'lab' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : '') }, gL); g.dataset.id = p.id;
    const t = el('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'name' }, g); t.textContent = name;
    t.style.fontSize = fs + 'px';
    // (the box is the letters' own height: Vazirmatn's letters reach 0.82 em above the line and 0.34 em below)
    const w = (t.getBBox().width || name.length * fs * 0.52) + 6 * u, h = fs * 1.16, top = fs * (0.36 - 0.82);
    let put = null;
    for (const r of radii) {
      for (const [dx, dy] of dirs) {
        const cx = x + dx * (r * u + (dx ? w / 2 : 0)), cy = y + dy * (r * u + (dy ? h / 2 : 0));
        const b = [cx - w / 2, cy + top, cx + w / 2, cy + top + h];
        if (hit(b)) continue;
        const ex = Math.max(b[0], Math.min(x, b[2])), ey = Math.max(b[1], Math.min(y, b[3]));
        if (r > 11 && lineHit(x, y, ex, ey)) continue;
        put = { cx, cy, b, r, ex, ey }; break;
      }
      if (put) break;
    }
    if (!put) { g.remove(); continue; }
    boxes.push(put.b);
    if (put.r > 11) { // a leader line from the pin to the edge of its name, stopping just short of it
      const L = Math.hypot(put.ex - x, put.ey - y) || 1, k = Math.max(0, L - 2.5 * u) / L;
      g.insertBefore(el('line', { x1: x, y1: y, x2: x + (put.ex - x) * k, y2: y + (put.ey - y) * k, class: 'lead' }, g), t);
      for (let i = 1; i < 6; i++) { const lx = x + ((put.ex - x) * i) / 6, ly = y + ((put.ey - y) * i) / 6; boxes.push([lx - u, ly - u, lx + u, ly + u]); }
    }
    t.setAttribute('x', put.cx); t.setAttribute('y', put.cy + fs * 0.36);
    wire(g, p); g.removeAttribute('tabindex');   // the pin itself is the keyboard stop
  }
  // island names in a province, where there is room
  for (const { s, x, y, g } of islEls) {
    g.querySelector('text')?.remove();
    if (lvl !== 'prov' || !inView(x, y) || s.place) continue;
    const name = s.fa.replace(/^جزیره(ٔ)?\s+/, ''), fsz = fs * 0.78, w = name.length * fsz * 0.52, h = fsz * 1.1;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const cx = dx * (6 * u + w / 2), cy = dy * (6 * u + h / 2), b = [x + cx - w / 2, y + cy - h / 2, x + cx + w / 2, y + cy + h / 2];
      if (hit(b)) continue;
      boxes.push(b); const t = el('text', { x: cx, y: cy + fsz * 0.36, 'text-anchor': 'middle', class: 'iname' }, g); t.textContent = name; t.style.fontSize = fsz + 'px';
      el('title', {}, t).textContent = `${s.fa} · ${s.en}`; break;
    }
  }
}

// ------------------------------------------------------------------ the list under the map
const list = document.getElementById('list');
function item(p, inPanel) {
  const name = p.built ? `<a class="open" href="../${p.id}/">${esc(p.fa.place)}</a>` : esc(p.fa.place);
  const city = p.province ? p.fa.city : p.sea ? '' : `${p.fa.city}، ${COUNTRIES[countryOf(p)].fa}`;
  return `<div class="item${p.built ? ' built' : ''}${p.imaginary ? ' imaginary' : ''}" data-id="${p.id}" data-kinds="${(p.kinds || []).join(' ')}">
    <b lang="fa" dir="rtl">${name}</b>${inPanel || !city ? '' : `<span lang="fa" dir="rtl">${esc(city)}</span>`}<i>${esc(p.en.place)}</i>${ageHTML(p)}${!inPanel ? tieHTML(p) + noteHTML(p) : ''}${p.built ? '' : '<em>soon</em>'}
    ${inPanel ? '' : `<button type="button" class="loc" title="Show on the map · روی نقشه" aria-label="Show ${esc(p.en.place)} on the map"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/></svg></button>`}
  </div>`;
}
const part = (fa, en, n) => `<h2 class="part"><span lang="fa">${fa}</span> <small>${en}${n ? ` · ${n}` : ''}</small></h2>`;
const provOrder = Object.keys(data.provinces).filter((k) => byProv[k]).sort((a, b) => (byProv[b].some((p) => p.built) - byProv[a].some((p) => p.built)) || data.provinces[a].en.localeCompare(data.provinces[b].en));
const builtFirst = (ps) => ps.slice().sort((a, b) => (b.built ? 1 : 0) - (a.built ? 1 : 0));
const seaPlaces = PLACES.filter((p) => p.sea);
const countryOrder = Object.keys(byCountry).sort((a, b) => COUNTRIES[a].en.localeCompare(COUNTRIES[b].en));
list.innerHTML = part('ایران', 'Iran', `${real.filter((p) => p.province).length} places`) + provOrder.map((k) => {
  const v = data.provinces[k], groups = groupBy(builtFirst(byProv[k]), (p) => p.county?.en || '—');
  return `<section class="prov-sec"><h2><button type="button" class="plink" data-prov="${k}"><span lang="fa">${esc(v.fa)}</span> <small>${esc(v.en)}</small></button></h2>
    ${groups.map(([, ps]) => `<div class="grp">${grpHead(ps[0])}<div class="items">${ps.map((p) => item(p)).join('')}</div></div>`).join('')}</section>`;
}).join('')
  + (seaPlaces.length ? part('دریاها', 'Seas') + groupBy(seaPlaces, (p) => p.sea.en).map(([, ps]) => `<section class="prov-sec"><h2><button type="button" class="plink" data-region="1"><span lang="fa">${esc(ps[0].sea.fa)}</span> <small>${esc(ps[0].sea.en)}</small></button></h2>
    <div class="grp"><div class="items">${ps.map((p) => item(p)).join('')}</div></div></section>`).join('') : '')
  + (countryOrder.length ? part('کشورهای دیگر', 'Other countries') + countryOrder.map((iso) => {
    const C = COUNTRIES[iso], groups = groupBy(builtFirst(byCountry[iso]), (p) => p.en.city);
    return `<section class="prov-sec"><h2><button type="button" class="plink" data-country="${iso}"><span lang="fa">${esc(C.fa)}</span> <small>${esc(C.en)}</small></button></h2>
    ${groups.map(([, ps]) => `<div class="grp">${grpHead(ps[0])}<div class="items">${ps.map((p) => item(p)).join('')}</div></div>`).join('')}</section>`;
  }).join('') : '');
const toMap = () => wrap.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
list.querySelectorAll('.plink').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.prov) openProv(b.dataset.prov); else if (b.dataset.country) openCountry(b.dataset.country); else goRegion();
  toMap();
}));
// a place on the map: zoom to where it is shown, then open its tip
async function locate(p) {
  toMap();
  if (state.kind && !shown(p)) setKind(null);
  if (mode === '3d' && m3) { const at = await m3.locate(p); placeTip(p, null, true, at); return; }
  if (p.province) await (state.level === 'prov' && state.prov === p.province ? Promise.resolve() : openProv(p.province));
  else if (p.sea) await goRegion(); else await openCountry(countryOf(p));
  placeTip(p, null, true);
}
const placeOf = Object.fromEntries(PLACES.map((p) => [p.id, p]));
function wireItems(root) {
  root.querySelectorAll('.item').forEach((n) => {
    const p = placeOf[n.dataset.id];
    n.addEventListener('pointerenter', () => hot(p.id, true)); n.addEventListener('pointerleave', () => hot(p.id, false));
    n.querySelector('.loc')?.addEventListener('click', (e) => { e.stopPropagation(); locate(p); });
    // a place not built yet: the whole card shows it on the map (in the panel, where the map already shows it, its tip)
    if (!p.built) n.addEventListener('click', () => (root === panel ? placeTip(p, null, true) : locate(p)));
  });
}
wireItems(list);

// the filters: one kind at a time, for the list and the pins
const filters = document.getElementById('filters');
filters.innerHTML = `<button type="button" data-kind="" aria-pressed="true"><span lang="fa">همه</span> · All</button>` +
  KINDS.map((k) => `<button type="button" data-kind="${k.k}" aria-pressed="false"><span lang="fa">${k.fa}</span> · ${k.en} <small>${PLACES.filter((p) => p.kinds?.includes(k.k)).length}</small></button>`).join('');
filters.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind || null)));
function setKind(k) { state.kind = k; applyFilter(); layout(); m3?.setKind(shown); }
function applyFilter() {
  filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.kind || null) === state.kind)));
  for (const root of [list, panel]) {
    root.querySelectorAll('.item').forEach((n) => { n.hidden = !!state.kind && !n.dataset.kinds.split(' ').includes(state.kind); });
    root.querySelectorAll('.grp').forEach((g) => { g.hidden = !g.querySelector('.item:not([hidden])'); });
  }
  list.querySelectorAll('.prov-sec').forEach((s) => { s.hidden = !s.querySelector('.item:not([hidden])'); });
  // a part heading (Iran, Seas, Other countries) goes when every section under it is hidden
  list.querySelectorAll('.part').forEach((h) => { let n = h.nextElementSibling, any = false; while (n && !n.classList.contains('part')) { if (!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; });
}
document.getElementById('count').textContent = `${real.filter((p) => p.built).length} of ${real.length}`;

const tb = document.getElementById('themebtn');
const paint = () => { tb.innerHTML = theme === 'night' ? SUN : MOON; tb.title = theme === 'night' ? 'Day' : 'Night'; };
paint(); tb.onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); m3?.setTheme(theme); };

// start where the address says (#fars, #region, #c/IQ), else Iran
let lastWH = '';
const onSize = () => {
  sizeBox();
  const wh = svg.clientWidth + 'x' + svg.clientHeight; if (wh === lastWH) return; lastWH = wh;
  state.vb = boxOf();
  svg.setAttribute('viewBox', state.vb.join(' ')); layout();
};
new ResizeObserver(onSize).observe(svg.parentElement); addEventListener('resize', onSize);
function fromHash() {
  const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (a && provEls[a]) openProv(a, false);
  else if (a === 'region') goRegion(false);
  else if (a === 'c' && b) openCountry(b, false);
  else if (state.level !== 'iran') goHome(false);
  else { document.body.dataset.level = 'iran'; layout(); }
}
addEventListener('hashchange', fromHash);
fromHash();

// ------------------------------------------------------------------ 2D or 3D
// The flat map is the opening view; 3D is an extra one, remembered once chosen. It loads (three.js, the terrain) only
// when opened, and if WebGL fails the flat map stays.
const MK = 'iran-scenes.mapmode';
let mode = '2d', m3 = null, m3box = null, m3gen = 0;
const sw = document.createElement('div');
sw.className = 'modesw'; sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', 'Flat or 3D map · نقشهٔ تخت یا سه‌بعدی');
sw.innerHTML = '<button type="button" role="radio" data-m="2d"><b lang="fa">دوبعدی</b><span>2D</span></button><button type="button" role="radio" data-m="3d"><b lang="fa">سه‌بعدی</b><span>3D</span></button>';
wrap.append(sw);
sw.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m)));
sw.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setMode(mode === '2d' ? '3d' : '2d'); sw.querySelector(`[data-m="${mode}"]`).focus(); } });
const paintSw = () => sw.querySelectorAll('button').forEach((b) => { const on = b.dataset.m === mode; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
const gl2 = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
function sizeBox3() { if (m3box) m3box.style.height = Math.max(340, Math.min(innerHeight - Math.min(wrap.getBoundingClientRect().top + scrollY, 110) - 12, wrap.clientWidth * 1.25)) + 'px'; }
async function setMode(m, remember = true) {
  if (m === mode) return;
  if (m === '3d' && !gl2()) { fail3d(); return; }
  mode = m; paintSw(); hideTip();
  if (remember) try { localStorage.setItem(MK, m); } catch {}
  document.body.classList.toggle('mode3d', m === '3d');
  if (m === '2d') { const g = ++m3gen; m3?.destroy(); m3 = null; m3box?.remove(); m3box = null; onSize(); layout(); return g; }
  const g = ++m3gen;
  m3box = document.createElement('div'); m3box.className = 'map3d'; wrap.insertBefore(m3box, tip); sizeBox3();
  try {
    const { open3d } = await import('./map3d.js');
    if (g !== m3gen) return;
    const view = await open3d(m3box, {
      PLACES, SEAS, theme, loadRegion, preserve: new URLSearchParams(location.search).has('shot'),
      view: state.level === 'region' || state.level === 'country' ? 'region' : 'iran',
      dead: () => g !== m3gen,
      pick: (p, e, at) => {
        const tch = touch || e.pointerType === 'touch';
        if (tch && pinnedId !== p.id) { placeTip(p, null, true, rel(at)); return; }
        if (p.built) location.href = `../${p.id}/`; else placeTip(p, null, true, rel(at));
      },
      hover: (p, e, at) => placeTip(p, e, false, at), unhover: () => { if (!tip.classList.contains('pinned')) hideTip(); },
      unpin: () => hideTip(),
    });
    if (g !== m3gen) { view?.destroy(); return; }
    m3 = view; m3.setKind(shown);
    if (new URLSearchParams(location.search).has('shot')) window.__m3 = m3;   // for the checks
  } catch (err) {
    console.warn('3D map failed:', err);
    if (g === m3gen) { setMode('2d', false); fail3d(); }
  }
}
// the pin's spot on screen, from coordinates inside the 3D box
const rel = ([x, y]) => { const b = m3box.getBoundingClientRect(); return [b.left + x, b.top + y]; };
function fail3d() {
  const n = document.createElement('p'); n.className = 'm3fail'; n.setAttribute('role', 'status');
  n.innerHTML = '<span lang="fa">نقشهٔ سه‌بعدی روی این دستگاه باز نشد.</span> The 3D map could not start on this device: here is the flat map.';
  wrap.append(n); setTimeout(() => n.remove(), 6000);
}
addEventListener('resize', sizeBox3);
paintSw();
{ let saved = null; try { saved = localStorage.getItem(MK); } catch {} const q = new URLSearchParams(location.search).get('map'); if ((q || saved) === '3d') setMode('3d', !q); }
// for the checks: the flat map's names on show, with the point each stands for (lon, lat)
if (new URLSearchParams(location.search).has('shot')) window.__m2 = {
  go: (h) => (h === 'iran' ? goHome() : h === 'region' ? goRegion() : h.startsWith('c/') ? openCountry(h.slice(2)) : openProv(h)),
  names: () => [
    ...seaEls.filter((e) => e.shown && e.t.style.display !== 'none').map((e) => ({ kind: 'sea', key: e.s.en, at: unproject(...e.shown) })),
    ...[...gCL.querySelectorAll('.cname')].map((g) => ({ kind: 'country', key: g.dataset.iso, at: unproject(...g.dataset.at.split(',').map(Number)) })),
  ],
};
