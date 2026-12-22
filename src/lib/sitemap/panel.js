// The site map panel on a scene's page: the whole place, north up, floor by floor, drawn as SVG from the scene's
// sitemap data (./README.md). A button opens a small corner map; it grows to the full screen (or press M). Built areas
// take you there in explore mode; areas not built yet are hatched grey and say so. While the map is open a marker
// shows where the eye is, which way it looks and how wide it sees, on its floor; with the map closed nothing runs.
//
//   import { sitemapPanel } from '../lib/sitemap.js';
//   const p = sitemapPanel(container, map, { getView: () => view, button: trElement });
//   p.open('mini' | 'full'), p.close(), p.state, p.destroy()
import { prepare } from './data.js';
import { yawToBearing } from './geo.js';

const NS = 'http://www.w3.org/2000/svg';
const ICON_MAP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>';
const T = {
  map: 'نقشه', mapEn: 'Site map', grow: 'بزرگ کردن نقشه · Larger map', shrink: 'کوچک کردن · Smaller', close: 'بستن نقشه · Close',
  notBuilt: 'هنوز ساخته نشده', notBuiltEn: 'not built yet', go: 'برو به', goEn: 'Go to', here: 'شما اینجایید', set: 'نمای صحنه',
  north: 'ش', floors: 'طبقه‌ها · Floors', noExplore: 'این صحنه هنوز گردش ندارد', noExploreEn: 'this scene cannot be explored yet',
};
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FILL = {
  building: '#c9a27a', tower: '#b98d62', wall: '#a88a6a', gate: '#d0a070', room: '#d9b994', hall: '#d9b994', iwan: '#e0c29c',
  court: '#e8dcc4', terrace: '#d8cfae', garden: '#9fbf86', park: '#a9c68f', hill: '#bcae92', water: '#7fb2d6', stair: '#cdbfa6',
  street: '#d6d0c4', path: '#d6d0c4', roof: '#b0906c', area: '#d2cbb8',
};

export function sitemapPanel(container, mapData, { getView = () => null, button = null, start = null } = {}) {
  const M = prepare(mapData);
  addStyle();
  // ---------------------------------------------------------------- the elements
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'btn sm-btn'; btn.innerHTML = `${ICON_MAP}<span lang="fa">${T.map}</span>`;
  btn.title = 'نقشهٔ محوطه (M) · Site map'; btn.setAttribute('aria-expanded', 'false');
  if (button) button.insertBefore(btn, button.firstChild); else container.append(btn);

  const el = document.createElement('div'); el.className = 'sm'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'نقشهٔ محوطه · Site map');
  el.innerHTML = `
    <div class="sm-bar" dir="rtl">
      <b lang="fa">${T.map}</b><span class="sm-en">${T.mapEn}</span>
      <div class="sm-floors" role="radiogroup" aria-label="${T.floors}"></div>
      <span class="sm-sp"></span>
      <button type="button" class="sm-x sm-size" aria-label="${T.grow}" title="${T.grow}"></button>
      <button type="button" class="sm-x sm-close" aria-label="${T.close}" title="${T.close}">×</button>
    </div>
    <div class="sm-view"><svg class="sm-svg" xmlns="${NS}"></svg>
      <div class="sm-north" aria-hidden="true"><i></i><span>${T.north}</span><span class="sm-en">N</span></div>
      <div class="sm-scale" aria-hidden="true"><i></i><span></span></div>
      <div class="sm-tip" role="status" aria-live="polite" hidden></div>
    </div>
    <div class="sm-key" dir="rtl"><span><i class="sm-k-b"></i>ساخته شده · built</span><span><i class="sm-k-n"></i>${T.notBuilt} · ${T.notBuiltEn}</span><span><i class="sm-k-me"></i>${T.here}</span></div>`;
  container.append(el);
  const svg = el.querySelector('svg'), viewEl = el.querySelector('.sm-view'), floorsEl = el.querySelector('.sm-floors');
  const sizeBtn = el.querySelector('.sm-size'), tip = el.querySelector('.sm-tip'), scaleEl = el.querySelector('.sm-scale');

  // ---------------------------------------------------------------- the drawing (true metres: x east, y = -north)
  const pts = (P) => P.map(([e, n]) => `${e.toFixed(2)},${(-n).toFixed(2)}`).join(' ');
  const pad = Math.max(8, 0.06 * Math.max(M.box[2] - M.box[0], M.box[3] - M.box[1]));
  const full = { x: M.box[0] - pad, y: -M.box[3] - pad, w: M.box[2] - M.box[0] + 2 * pad, h: M.box[3] - M.box[1] + 2 * pad };
  let vb = { ...full };
  svg.innerHTML = `<defs><pattern id="sm-hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9a9a9a" fill-opacity=".22"/><line x1="0" y1="0" x2="0" y2="6" stroke="#8a8a8a" stroke-width="2.2" stroke-opacity=".55"/></pattern></defs>
    <g class="sm-areas"></g><g class="sm-paths"></g><g class="sm-labels"></g>
    <g class="sm-me" hidden><path class="sm-cone"/><circle class="sm-dot" r="1"/></g>`;
  const gA = svg.querySelector('.sm-areas'), gP = svg.querySelector('.sm-paths'), gL = svg.querySelector('.sm-labels');
  const me = svg.querySelector('.sm-me'), cone = me.querySelector('.sm-cone'), dot = me.querySelector('.sm-dot');
  // biggest first, so rooms and courts lie on top of their buildings
  const area2 = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return Math.abs(a / 2); };
  const order = M.areas.map((a, i) => [area2(a.P), i]).sort((p, q) => q[0] - p[0]).map((p) => M.areas[p[1]]);
  for (const a of order) {
    const g = document.createElementNS(NS, 'polygon');
    g.setAttribute('points', pts(a.P)); g.dataset.id = a.id;
    g.setAttribute('class', `sm-a sm-${a.kind} ${a.built ? 'sm-built' : 'sm-not'}`);
    g.style.setProperty('--f', a.fill || FILL[a.kind] || FILL.area);
    const t = document.createElementNS(NS, 'title'); t.textContent = `${a.name.fa} · ${a.name.en}${a.built ? '' : ` (${T.notBuilt} · ${T.notBuiltEn})`}`; g.append(t);
    if (a.built) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${T.go} ${a.name.fa} · ${T.goEn} ${a.name.en}`); }
    a.el = g; a.span = Math.sqrt(area2(a.P)); gA.append(g);
  }
  for (const p of M.paths) {
    const g = document.createElementNS(NS, 'polyline'); g.setAttribute('points', pts(p.L)); g.setAttribute('class', `sm-p sm-p-${p.kind || 'path'}`);
    if (p.name?.fa) { const t = document.createElementNS(NS, 'title'); t.textContent = `${p.name.fa}${p.name.en ? ' · ' + p.name.en : ''}`; g.append(t); }
    p.el = g; gP.append(g);
  }
  // labels: every named area (its centre or `label`) plus the map's own labels
  const labelOf = (fa, en, c, cls, item) => {
    const g = document.createElementNS(NS, 'text'); g.setAttribute('class', `sm-t ${cls}`); g.setAttribute('x', c[0].toFixed(2)); g.setAttribute('y', (-c[1]).toFixed(2));
    g.innerHTML = `<tspan class="sm-fa">${esc(fa)}</tspan>${en ? `<tspan class="sm-tl-en" x="${c[0].toFixed(2)}" dy="1.25em">${esc(en)}</tspan>` : ''}`;
    item.tel = g; gL.append(g);
  };
  for (const a of M.areas) if (a.name?.fa && !a.nolabel) labelOf(a.name.fa, a.name.en, a.c, a.built ? 'sm-tb' : 'sm-tn', a);
  for (const l of M.labels) labelOf(l.name?.fa || l.fa, l.name?.en || l.en, l.c, 'sm-tx', l);
  const labelItems = [...M.areas, ...M.labels].filter((a) => a.tel);

  // ---------------------------------------------------------------- floors
  let floor = M.floors.find((f) => f.id === mapData.startFloor) || M.floors[0], pinned = 0, lastAuto = null;
  floorsEl.innerHTML = M.floors.length > 1 ? M.floors.map((f) => `<button type="button" role="radio" data-f="${esc(f.id)}"><b lang="fa">${esc(f.name.fa)}</b><span class="sm-en">${esc(f.name.en)}</span></button>`).join('') : '';
  floorsEl.hidden = M.floors.length < 2;
  const setFloor = (f, byHand) => {
    if (!f) return; floor = f; if (byHand) pinned = performance.now();
    for (const b of floorsEl.querySelectorAll('button')) b.setAttribute('aria-checked', b.dataset.f === f.id);
    for (const a of M.areas) { const on = a.floors.includes(f.id); a.el.classList.toggle('sm-off', !on); if (a.tel) a.tel.classList.toggle('sm-off', !on); if (a.built) a.el.setAttribute('tabindex', on ? '0' : '-1'); }
    // this floor's areas on top (biggest first among them), the faint ones of other floors under them
    for (const a of order) if (!a.floors.includes(f.id)) gA.append(a.el);
    for (const a of order) if (a.floors.includes(f.id)) gA.append(a.el);
    for (const p of M.paths) p.el.classList.toggle('sm-off', !p.floors.includes(f.id));
    for (const l of M.labels) l.tel.classList.toggle('sm-off', !l.floors.includes(f.id));
  };
  floorsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFloor(M.floors.find((f) => f.id === b.dataset.f), true); });
  setFloor(floor);

  // ---------------------------------------------------------------- view box, zoom and pan, the scale bar
  let rect = { width: 1, height: 1, left: 0, top: 0 };   // the svg's box, read on open and resize only
  const measure = () => { rect = svg.getBoundingClientRect(); };
  const applyVB = (remeasure) => {
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    if (remeasure !== false) measure(); const r = rect; if (!r.width) return;
    const mpp = Math.max(vb.w / r.width, vb.h / r.height);   // metres per css px (preserveAspectRatio meet)
    svg.style.setProperty('--mpp', mpp);
    const want = mpp * Math.min(110, r.width * 0.3), steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
    const len = steps.reduce((b, s) => (s <= want ? s : b), steps[0]);
    scaleEl.firstElementChild.style.width = `${len / mpp}px`; scaleEl.lastElementChild.textContent = len >= 1000 ? `${len / 1000} km` : `${len} m`;
    dot.setAttribute('r', (5 * mpp).toFixed(2)); if (remeasure !== false) markerDirty = true;
    // a name only where its area is big enough on screen to hold it (zoom in for the small ones)
    if (remeasure !== false) for (const a of M.areas) if (a.tel) a.tel.classList.toggle('sm-small', a.span / mpp < 46);
  };
  const zoomAt = (k, cx, cy) => {   // k > 1 zooms in, about the css point (cx, cy) in the svg
    const r = svg.getBoundingClientRect(), mpp = Math.max(vb.w / r.width, vb.h / r.height);
    const ox = vb.x + (vb.w - r.width * mpp) / 2, oy = vb.y + (vb.h - r.height * mpp) / 2;
    const px = ox + cx * mpp, py = oy + cy * mpp;
    const w = Math.min(full.w * 1.5, Math.max(12, vb.w / k)), kk = vb.w / w, h = vb.h / kk;
    vb = { x: px - (px - vb.x) / kk, y: py - (py - vb.y) / kk, w, h }; applyVB();
  };
  svg.addEventListener('wheel', (e) => { if (state !== 'full') return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoomAt(Math.exp(-Math.max(-100, Math.min(100, e.deltaY)) * 0.0025), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const ptr = new Map(); let pinch = 0, moved = 0;
  svg.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  svg.addEventListener('pointermove', (e) => {
    if (!ptr.has(e.pointerId) || state !== 'full') return;
    const [x0, y0] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    const r = svg.getBoundingClientRect(), mpp = Math.max(vb.w / r.width, vb.h / r.height);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; moved += 10; return; }
    moved += Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0);
    if (moved > 4) { svg.setPointerCapture?.(e.pointerId); vb.x -= (e.clientX - x0) * mpp; vb.y -= (e.clientY - y0) * mpp; applyVB(); }
  });
  const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

  // ---------------------------------------------------------------- clicks: go there, or say it is not built yet
  let tipT = 0;
  const say = (html) => { tip.innerHTML = html; tip.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { tip.hidden = true; }, 2600); };
  const activate = (a) => {
    if (!a.built) { say(`<b lang="fa">${esc(a.name.fa)}</b>: ${T.notBuilt}<span class="sm-en"> · ${esc(a.name.en)}: ${T.notBuiltEn}</span>`); return; }
    const x = getView()?.explore;
    if (!x) { say(`${T.noExplore}<span class="sm-en"> · ${T.noExploreEn}</span>`); return; }
    const g = a.go, p = g.pos;
    const f = M.floors.find((q) => q.id === a.floors[0]); if (f) setFloor(f, true);
    x.goto(p, g.yaw ?? 0, g.pitch ?? 0, { fly: g.fly, level: g.level ?? (x.level !== undefined && M.floors.some((q) => q.id === a.floors[0]) ? a.floors[0] : undefined) });
    if (state === 'full') open('mini');
    say(`${T.go} <b lang="fa">${esc(a.name.fa)}</b><span class="sm-en"> · ${esc(a.name.en)}</span>`);
  };
  svg.addEventListener('click', (e) => {
    if (moved > 6) return;
    if (state === 'mini') { open('full'); return; }
    const g = e.target.closest?.('.sm-a'); if (!g) return;
    const a = M.areas.find((q) => q.id === g.dataset.id); if (!a) return;
    // a faint area (another floor): show its floor first
    if (g.classList.contains('sm-off')) { setFloor(M.floors.find((f) => f.id === a.floors[0]), true); say(`<b lang="fa">${esc(a.name.fa)}</b><span class="sm-en"> · ${esc(a.name.en)}</span>`); return; }
    activate(a);
  });
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest?.('.sm-a'); if (!g) return; e.preventDefault();
    const a = M.areas.find((q) => q.id === g.dataset.id); if (a) activate(a);
  });

  // ---------------------------------------------------------------- the marker: only while the map is open
  const MINI_SPAN = mapData.miniSpan || 160;
  let raf = 0, markerDirty = true; const last = { x: NaN, y: 0, z: 0, b: 0, f: 0, act: null };
  const D = 180 / Math.PI;
  function tick() {
    raf = state === 'closed' ? 0 : requestAnimationFrame(tick);
    const v = getView(), x = v?.explore, cam = x?.camera;
    if (!cam) { me.hidden = true; return; }
    const p = cam.position, e = cam.matrixWorld.elements;   // the camera looks along its -z column
    const dx = -e[8], dz = -e[10], yaw = Math.atan2(-dx, -dz);
    const hf = 2 * Math.atan(Math.tan(cam.fov / D / 2) * cam.aspect) * D;
    if (!markerDirty && p.x === last.x && p.y === last.y && p.z === last.z && yaw === last.b && hf === last.f && x.active === last.act && x.level === last.lv) return;
    last.lv = x.level;
    last.x = p.x; last.y = p.y; last.z = p.z; last.b = yaw; last.f = hf; last.act = x.active; markerDirty = false;
    const [E, N] = M.toEN(p.x, p.z), brg = yawToBearing(mapData.north || 0, yaw);
    // the floor: explore's own level when the map has a floor of that id (scenes with `levels`), else by height
    const fl = (x.active && M.floors.find((q) => q.id === x.level)) || M.floorOf(p.y);
    if (fl !== lastAuto) { lastAuto = fl; if (performance.now() - pinned > 4000 || !pinned) setFloor(fl); }
    // the cone: as long as a fifth of the view, at least 40 css px
    // the corner map follows the eye: a square ~160 m across (the whole place if smaller), centred on it
    if (state === 'mini') { const w = Math.min(Math.max(full.w, full.h), MINI_SPAN); vb = { x: E - w / 2, y: -N - w / 2, w, h: w }; applyVB(false); }
    const r = rect, mpp = Math.max(vb.w / (r.width || 1), vb.h / (r.height || 1));
    const L = Math.max(40 * mpp, Math.min(vb.w, vb.h) * (x.active ? 0.14 : 0.2)), a0 = (brg - hf / 2) / D, a1 = (brg + hf / 2) / D;
    cone.setAttribute('d', `M0 0L${(Math.sin(a0) * L).toFixed(2)} ${(-Math.cos(a0) * L).toFixed(2)}A${L.toFixed(2)} ${L.toFixed(2)} 0 0 1 ${(Math.sin(a1) * L).toFixed(2)} ${(-Math.cos(a1) * L).toFixed(2)}Z`);
    me.setAttribute('transform', `translate(${E.toFixed(2)} ${(-N).toFixed(2)})`);
    me.classList.toggle('sm-set', !x.active); me.classList.toggle('sm-dim', fl.id !== floor.id);
    me.querySelector('title')?.remove(); const t = document.createElementNS(NS, 'title'); t.textContent = x.active ? T.here : T.set; me.append(t);
    me.hidden = false;
    // no name under the dot: a label within ~34 px of it is hidden while the dot is there
    const near = 34 * mpp, nx = E, ny = -N;
    for (const t of nearLabels) t.classList.remove('sm-near'); nearLabels.length = 0;
    for (const it of labelItems) { const c = it.c; if (Math.abs(c[0] - nx) < near * 2.2 && Math.abs(-c[1] - ny) < near) { it.tel.classList.add('sm-near'); nearLabels.push(it.tel); } }
  }
  const nearLabels = [];

  // ---------------------------------------------------------------- open and close
  let state = 'closed';
  function open(s = 'mini') {
    if (s === 'full' && state !== 'full') vb = { ...full };   // the full map opens on the whole place
    if (state === 'closed') { pinned = 0; lastAuto = null; }  // and on the floor the viewer is on
    state = s; el.hidden = false; el.classList.toggle('sm-full', s === 'full'); el.classList.toggle('sm-mini', s === 'mini');
    btn.setAttribute('aria-expanded', 'true'); btn.classList.add('sm-on');
    sizeBtn.innerHTML = s === 'full' ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 4v5H4M15 20v-5h5M4 4l5 5M20 20l-5-5"/></svg>' : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>';
    sizeBtn.title = sizeBtn.ariaLabel = s === 'full' ? T.shrink : T.grow;
    if (s === 'mini') vb = { ...full };
    requestAnimationFrame(applyVB); markerDirty = true;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function close() { state = 'closed'; el.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('sm-on'); if (raf) cancelAnimationFrame(raf); raf = 0; }
  btn.onclick = (e) => { if (state === 'closed') open('mini'); else close(); if (e.detail) btn.blur(); };
  sizeBtn.onclick = () => open(state === 'full' ? 'mini' : 'full');
  el.querySelector('.sm-close').onclick = close;
  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
    if (e.code === 'KeyM') { e.preventDefault(); if (state === 'full') close(); else open('full'); }
    else if (e.code === 'Escape' && state === 'full') { e.stopImmediatePropagation(); open('mini'); }
  };
  addEventListener('keydown', onKey, true);
  const onResize = () => { if (state !== 'closed') applyVB(); };
  addEventListener('resize', onResize);
  if (start) open(start);
  return {
    get state() { return state; }, open, close,
    // for tests: one marker update, forced (its cost is the map's whole per-frame cost while open)
    tickOnce() { markerDirty = true; const r0 = raf; tick(); if (!r0 && raf) { cancelAnimationFrame(raf); raf = 0; } else if (r0 && raf !== r0) { cancelAnimationFrame(raf); raf = r0; } }, setFloor: (id) => setFloor(M.floors.find((f) => f.id === id), true), data: M,
    destroy() { close(); removeEventListener('keydown', onKey, true); removeEventListener('resize', onResize); el.remove(); btn.remove(); },
  };
}

// the panel's own look (it brings it with it, from the page's colours when it has them)
function addStyle() {
  if (document.getElementById('sm-style')) return;
  const st = document.createElement('style'); st.id = 'sm-style';
  st.textContent = `
.sm{position:fixed;z-index:4;left:18px;top:66px;width:min(240px,42vw);display:flex;flex-direction:column;border-radius:16px;overflow:hidden;
  background:color-mix(in srgb,var(--bg,#f6f1e8) 94%,transparent);color:var(--ink,#1f2420);border:1px solid color-mix(in srgb,var(--ink,#000) 14%,transparent);
  box-shadow:0 6px 26px rgba(0,0,0,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:13px/1.4 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif}
.sm[hidden]{display:none}
.sm.sm-full{left:max(12px,3vw);top:max(12px,3vh);right:max(12px,3vw);bottom:max(12px,3vh);width:auto}
.sm-bar{display:flex;align-items:center;gap:6px;padding:6px 8px 6px 6px;flex-wrap:wrap}
.sm-bar b{font-size:14px}.sm .sm-en{opacity:.7;font-size:11px;direction:ltr}
.sm-sp{flex:1}
.sm-x{all:unset;cursor:pointer;width:28px;height:28px;display:inline-grid;place-items:center;border-radius:50%;font-size:20px;line-height:1}
.sm-x:hover,.sm-x:focus-visible{background:color-mix(in srgb,var(--ink,#000) 12%,transparent)}
.sm-floors{display:flex;gap:3px;flex-wrap:nowrap;overflow-x:auto;min-width:0;flex:0 1 auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sm-floors::-webkit-scrollbar{display:none}
.sm-floors button{flex:none;white-space:nowrap}.sm-floors button *{white-space:nowrap}
.sm.sm-mini .sm-bar{flex-wrap:nowrap}.sm.sm-mini .sm-sp{display:none}.sm.sm-mini .sm-floors{flex:1 1 auto}
.sm-floors button{all:unset;cursor:pointer;padding:2px 8px;border-radius:999px;display:inline-flex;gap:4px;align-items:baseline;border:1px solid color-mix(in srgb,var(--ink,#000) 15%,transparent)}
.sm-floors button[aria-checked=true]{background:var(--ink,#1f2420);color:var(--bg,#fff)}
.sm-floors button:focus-visible{outline:2px solid var(--pin,#a2462c)}
.sm.sm-mini .sm-floors button{padding:1px 7px;font-size:11.5px}.sm.sm-mini .sm-bar{padding:4px 6px;gap:4px}.sm.sm-mini .sm-bar>b{display:none}.sm.sm-mini .sm-tip{font-size:11px;padding:4px 8px;top:6px}
.sm.sm-mini .sm-floors .sm-en,.sm.sm-mini .sm-bar>.sm-en,.sm.sm-mini .sm-key{display:none}
.sm-view{position:relative;flex:1;min-height:0}
.sm.sm-mini .sm-view{height:min(220px,40vw)}
.sm-svg{display:block;width:100%;height:100%;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.sm.sm-mini .sm-svg{cursor:zoom-in}
.sm-a{fill:var(--f);stroke:color-mix(in srgb,var(--f) 55%,#000);stroke-width:calc(var(--mpp,.3) * 1px);vector-effect:non-scaling-stroke;stroke-width:1px}
.sm-a.sm-built{cursor:pointer}
.sm.sm-full .sm-a.sm-built:hover,.sm-a.sm-built:focus-visible{fill:color-mix(in srgb,var(--f) 70%,#fff);stroke:var(--pin,#a2462c);stroke-width:2px;outline:none}
.sm-a.sm-not{fill:url(#sm-hatch);stroke:#8c8c8c;stroke-dasharray:3 2;cursor:not-allowed}
.sm-a.sm-court.sm-built,.sm-a.sm-garden.sm-built,.sm-a.sm-park.sm-built,.sm-a.sm-hill.sm-built,.sm-a.sm-terrace.sm-built{fill-opacity:.85}
.sm-off{opacity:.2;pointer-events:none}.sm-a.sm-off{pointer-events:auto;cursor:pointer}.sm-t.sm-off,.sm-t.sm-small,.sm-t.sm-near{display:none}
.sm-p{fill:none;stroke:color-mix(in srgb,var(--ink,#000) 35%,transparent);stroke-width:1.5px;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.sm-p-water{stroke:#5d9ccc;stroke-width:2.5px}.sm-p-wall{stroke:#7d6248;stroke-width:2.5px}.sm-p-stair{stroke-dasharray:2 2}
.sm-t{font-size:calc(var(--mpp,.3) * 12px);text-anchor:middle;dominant-baseline:middle;fill:var(--ink,#1f2420);paint-order:stroke;stroke:var(--bg,#fff);stroke-width:calc(var(--mpp,.3) * 3px);stroke-linejoin:round;pointer-events:none;font-weight:600}
.sm-t .sm-tl-en{font-size:.78em;font-weight:400;opacity:.8}
.sm-tn{fill:color-mix(in srgb,var(--ink,#000) 60%,transparent);font-weight:400}
.sm.sm-mini .sm-t{display:none}
.sm-cone{fill:var(--pin,#a2462c);fill-opacity:.3;stroke:var(--pin,#a2462c);stroke-width:1.5px;vector-effect:non-scaling-stroke}
.sm-dot{fill:var(--pin,#a2462c);stroke:#fff;stroke-width:2px;vector-effect:non-scaling-stroke}
.sm-me.sm-set .sm-cone{fill-opacity:.14;stroke-dasharray:4 3}.sm-me.sm-dim{opacity:.45}
.sm-north{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;align-items:center;font-size:11px;font-weight:700;line-height:1.1;pointer-events:none;text-shadow:0 0 3px var(--bg,#fff)}
.sm-north i{width:0;height:0;border:6px solid transparent;border-bottom:12px solid var(--pin,#a2462c);border-top:0}
.sm-scale{position:absolute;left:10px;bottom:8px;display:flex;align-items:center;gap:6px;font-size:11px;pointer-events:none;text-shadow:0 0 3px var(--bg,#fff);direction:ltr}
.sm-scale i{display:block;height:6px;border:2px solid var(--ink,#1f2420);border-top:0}
.sm-tip{position:absolute;left:50%;top:10px;transform:translateX(-50%);max-width:90%;padding:6px 12px;border-radius:12px;background:rgba(12,16,22,.78);color:#f3f1ea;text-align:center;direction:rtl;pointer-events:none}
.sm-key{display:flex;gap:14px;flex-wrap:wrap;padding:6px 12px 8px;font-size:12px;opacity:.85}
.sm-key i{display:inline-block;width:14px;height:10px;margin-inline-end:5px;vertical-align:-1px;border-radius:2px}
.sm-k-b{background:#c9a27a}.sm-k-n{background:repeating-linear-gradient(45deg,#aaa 0 2px,transparent 2px 5px);border:1px dashed #8c8c8c}.sm-k-me{background:var(--pin,#a2462c);border-radius:50%!important;width:10px!important}
.btn.sm-btn.sm-on{background:color-mix(in srgb,var(--glass,#fff) 60%,var(--ink,#000) 16%)}
@media (max-width:600px){.sm{left:12px;top:60px}.sm.sm-mini .sm-view{height:150px}.sm .sm-bar b{font-size:13px}.btn.sm-btn span{display:none}}
@media (prefers-reduced-motion:reduce){.sm *{transition:none}}`;
  document.head.append(st);
}
