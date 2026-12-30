// The flat site map: the whole place from straight above, north up, as SVG. It is the 2D view of the panel (easy to
// read, print and reach by keyboard) and what every map falls back to when WebGL is not to be had.
//   const p = plan(M, host, { state: () => 'mini' | 'full', onPick(area, why) })
//   lang: 'fa' | 'en' (names in that language only); p.mark(indices), p.look(indices | null, seconds)
//   p.setFloor(f), p.reset(), p.fit(), p.zoom(k), p.marker(me), p.goal(route), p.destroy()
import { esc, T } from './words.js';

const NS = 'http://www.w3.org/2000/svg';
const FILL = {
  building: '#c9a27a', tower: '#b98d62', wall: '#a88a6a', gate: '#d0a070', room: '#d9b994', hall: '#d9b994', iwan: '#e0c29c',
  court: '#e8dcc4', terrace: '#d8cfae', garden: '#9fbf86', park: '#a9c68f', hill: '#bcae92', water: '#7fb2d6', fountain: '#b0cace', stair: '#cdbfa6',
  street: '#d6d0c4', path: '#d6d0c4', roof: '#b0906c', area: '#d2cbb8',
};
export function plan(M, host, { state, onPick, onZoom, lang = null, wheel = () => true, still = true }) {
  const mapData = M.map, svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'sm-svg'); host.prepend(svg);
  // the drawing is in true metres: x east, y = -north
  const pts = (P) => P.map(([e, n]) => `${e.toFixed(2)},${(-n).toFixed(2)}`).join(' ');
  const pad = Math.max(8, 0.06 * Math.max(M.box[2] - M.box[0], M.box[3] - M.box[1]));
  const full = { x: M.box[0] - pad, y: -M.box[3] - pad, w: M.box[2] - M.box[0] + 2 * pad, h: M.box[3] - M.box[1] + 2 * pad };
  let vb = { ...full };
  svg.innerHTML = `<defs><pattern id="sm-hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9a9a9a" fill-opacity=".22"/><line x1="0" y1="0" x2="0" y2="6" stroke="#8a8a8a" stroke-width="2.2" stroke-opacity=".55"/></pattern></defs>
    <g class="sm-areas"></g><g class="sm-paths"></g><polyline class="sm-route"/><g class="sm-labels"></g><circle class="sm-goal" r="1" hidden/><g class="sm-me" hidden><path class="sm-cone"/><circle class="sm-dot" r="1"/><title></title></g>`;
  const $ = (q) => svg.querySelector(q), gA = $('.sm-areas'), gP = $('.sm-paths'), gL = $('.sm-labels'), me = $('.sm-me'), cone = $('.sm-cone'), dot = $('.sm-dot'), routeEl = $('.sm-route'), goalEl = $('.sm-goal');
  // biggest first, so rooms and courts lie on top of their buildings
  const area2 = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return Math.abs(a / 2); };
  const order = M.areas.map((a, i) => [area2(a.P), i]).sort((p, q) => q[0] - p[0]).map((p) => M.areas[p[1]]);
  for (const a of order) {
    const g = document.createElementNS(NS, 'polygon');
    g.setAttribute('points', pts(a.P)); g.dataset.id = a.id; g.setAttribute('class', `sm-a sm-${a.kind} ${a.built ? 'sm-built' : 'sm-not'}${a.built === 'shell' ? ' sm-shell' : ''}`); g.style.setProperty('--f', a.fill || FILL[a.kind] || FILL.area);
    const t = document.createElementNS(NS, 'title'); t.textContent = lang ? `${a.name[lang]}${a.built ? '' : ` (${lang === 'fa' ? T.notBuilt : T.notBuiltEn})`}` : `${a.name.fa} · ${a.name.en}${a.built === 'shell' ? ` (${T.shellTip} · ${T.shellTipEn})` : a.built ? '' : ` (${T.notBuilt} · ${T.notBuiltEn})`}`; g.append(t);
    if (a.built && !lang) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${T.go} ${a.name.fa} · ${T.goEn} ${a.name.en}`); }
    a.el = g; a.span = Math.sqrt(area2(a.P)); gA.append(g);
  }
  for (const p of M.paths) { const g = document.createElementNS(NS, 'polyline'); g.setAttribute('points', pts(p.L)); g.setAttribute('class', `sm-p sm-p-${p.kind || 'path'}`); if (p.name?.fa) { const t = document.createElementNS(NS, 'title'); t.textContent = lang ? p.name[lang] || '' : `${p.name.fa}${p.name.en ? ' · ' + p.name.en : ''}`; g.append(t); } p.el = g; gP.append(g); }
  const labelOf = (fa, en, c, cls, item) => { if (lang) { if (lang === 'en') fa = en || fa; en = ''; } const g = document.createElementNS(NS, 'text'), x = c[0].toFixed(2); g.setAttribute('class', `sm-t ${cls}`); g.setAttribute('x', x); g.setAttribute('y', (-c[1]).toFixed(2)); g.innerHTML = `<tspan>${esc(fa)}</tspan>${en ? `<tspan class="sm-tl-en" x="${x}" dy="1.25em">${esc(en)}</tspan>` : ''}`; item.tel = g; gL.append(g); };
  for (const a of M.areas) if (a.name?.fa && !a.nolabel) labelOf(a.name.fa, a.name.en, a.c, a.built ? 'sm-tb' : 'sm-tn', a);
  for (const l of M.labels) labelOf(l.name?.fa || l.fa, l.name?.en || l.en, l.c, 'sm-tx', l);
  const labelItems = [...M.areas, ...M.labels].filter((a) => a.tel);

  let floor = null;
  function setFloor(f) {
    floor = f;
    for (const a of M.areas) { const on = a.floors.includes(f.id); a.el.classList.toggle('sm-off', !on); if (a.tel) a.tel.classList.toggle('sm-off', !on); if (a.built && !lang) a.el.setAttribute('tabindex', on ? '0' : '-1'); }
    for (const a of order) if (!a.floors.includes(f.id)) gA.append(a.el);   // other floors faint and under this one
    for (const a of order) if (a.floors.includes(f.id)) gA.append(a.el);
    for (const p of M.paths) p.el.classList.toggle('sm-off', !p.floors.includes(f.id));
    for (const l of M.labels) l.tel.classList.toggle('sm-off', !l.floors.includes(f.id));
    names();
  }
  // ---------------------------------------------------------------- view box, zoom and pan
  let rect = { width: 1, height: 1, left: 0, top: 0 };
  const scale = () => Math.max(vb.w / (rect.width || 1), vb.h / (rect.height || 1));   // metres per css px
  function apply(all = true) {
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); if (all) rect = svg.getBoundingClientRect(); if (!rect.width) return;
    const mpp = scale(); svg.style.setProperty('--mpp', mpp); dot.setAttribute('r', (5 * mpp).toFixed(2)); goalEl.setAttribute('r', (6 * mpp).toFixed(2)); if (all) { names(); onZoom?.(mpp, rect.width); }
  }
  // names that fit and do not lie over each other, the larger areas first
  function names() {
    if (!rect.width || state() !== 'full') return; const mpp = scale(), kept = [], wide = (t) => (t.w ||= Math.max(...[...t.children].map((s, i) => s.textContent.length * (i ? 5.2 : 7.2))));
    for (const it of [...labelItems].sort((p, q) => (q.span || 1e3) - (p.span || 1e3))) { const t = it.tel; if (t.classList.contains('sm-off')) continue; const w = wide(t), x = it.c[0] / mpp, y = -it.c[1] / mpp, box = [x - w / 2, y - 9, x + w / 2, y + 22];
      const no = (it.span && it.span / mpp < 34) || kept.some((k) => box[0] < k[2] && box[2] > k[0] && box[1] < k[3] && box[3] > k[1]); t.classList.toggle('sm-small', no); if (!no) kept.push(box); }
  }
  function zoomAt(k, cx = rect.width / 2, cy = rect.height / 2) {   // k > 1 zooms in, about a css point in the svg
    const mpp = scale(), ox = vb.x + (vb.w - rect.width * mpp) / 2, oy = vb.y + (vb.h - rect.height * mpp) / 2, px = ox + cx * mpp, py = oy + cy * mpp;
    const w = Math.min(full.w * 1.5, Math.max(12, vb.w / k)), kk = vb.w / w; vb = { x: px - (px - vb.x) / kk, y: py - (py - vb.y) / kk, w, h: vb.h / kk }; apply();
  }
  const on = (t, f, o) => svg.addEventListener(t, f, o), rel = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  on('wheel', (e) => { if (state() !== 'full' || !wheel(e)) return; e.preventDefault(); zoomAt(Math.exp(-Math.max(-100, Math.min(100, e.deltaY)) * 0.0025), ...rel(e)); }, { passive: false });
  const ptr = new Map(); let pinch = 0, moved = 0, hold = 0, held = false;
  const pick = (e, why) => { const g = e.target.closest?.('.sm-a'), a = g && M.areas.find((q) => q.id === g.dataset.id); if (a) onPick(a, why, e.pointerType || 'mouse', g.classList.contains('sm-off')); return a; };
  on('pointerdown', (e) => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; held = false; clearTimeout(hold); if (state() === 'full' && e.button === 0) hold = setTimeout(() => { if (moved < 6 && ptr.size === 1) held = !!pick(e, 'goal'); }, 550); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  on('pointermove', (e) => {
    if (!ptr.has(e.pointerId) || state() !== 'full') return;
    const [x0, y0] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - rect.left, (a[1] + b[1]) / 2 - rect.top); pinch = d; moved += 10; return; }
    moved += Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0);
    if (moved > 4) { svg.setPointerCapture?.(e.pointerId); const mpp = scale(); vb.x -= (e.clientX - x0) * mpp; vb.y -= (e.clientY - y0) * mpp; apply(false); }
  });
  const up = (e) => { ptr.delete(e.pointerId); clearTimeout(hold); if (ptr.size < 2) pinch = 0; }; on('pointerup', up); on('pointercancel', up);
  on('contextmenu', (e) => { if (state() !== 'full') return; e.preventDefault(); if (!held) pick(e, 'goal'); });
  on('click', (e) => { if (moved > 6 || held) return; if (state() === 'mini') { onPick(null, 'grow'); return; } pick(e, 'go'); });
  on('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest?.('.sm-a'); if (!g) return; e.preventDefault(); e.stopPropagation(); pick(e, e.shiftKey ? 'goal' : 'go'); });

  // ---------------------------------------------------------------- you, the goal
  const D = 180 / Math.PI, MINI = mapData.miniSpan || 160, near = [];
  function marker(m) {
    if (!m) { me.setAttribute('hidden', ''); return; }
    const { E, N, brg, hf } = m; if (state() === 'mini') { const w = Math.min(Math.max(full.w, full.h), MINI), h = w * rect.height / (rect.width || 1); vb = { x: E - w / 2, y: -N - h / 2, w, h }; apply(false); }
    const mpp = scale(), L = Math.max(40 * mpp, Math.min(vb.w, vb.h) * (m.active ? 0.14 : 0.2)), a0 = (brg - hf / 2) / D, a1 = (brg + hf / 2) / D;
    cone.setAttribute('d', `M0 0L${(Math.sin(a0) * L).toFixed(2)} ${(-Math.cos(a0) * L).toFixed(2)}A${L.toFixed(2)} ${L.toFixed(2)} 0 0 1 ${(Math.sin(a1) * L).toFixed(2)} ${(-Math.cos(a1) * L).toFixed(2)}Z`);
    me.setAttribute('transform', `translate(${E.toFixed(2)} ${(-N).toFixed(2)})`); me.classList.toggle('sm-set', !m.active); me.classList.toggle('sm-dim', !!floor && m.floor.id !== floor.id); me.querySelector('title').textContent = m.active ? T.here : T.set; me.removeAttribute('hidden');
    for (const t of near) t.classList.remove('sm-near'); near.length = 0;   // no name under the dot
    for (const it of labelItems) if (Math.abs(it.c[0] - E) < 75 * mpp && Math.abs(it.c[1] - N) < 34 * mpp) { it.tel.classList.add('sm-near'); near.push(it.tel); }
  }
  function goal(route) { routeEl.setAttribute('points', route ? pts(route.L) : ''); goalEl.toggleAttribute('hidden', !route); if (route) { const g = route.L[route.L.length - 1]; goalEl.setAttribute('cx', g[0]); goalEl.setAttribute('cy', -g[1]); } }
  // some areas marked, and the view on them (or on the whole again)
  function mark(I) { M.areas.forEach((a, i) => a.el.classList.toggle('sm-sel', I.includes(i))); }
  let fly = 0; function look(I, secs = 0) {
    cancelAnimationFrame(fly); let to = { ...full }; const P = (I || []).flatMap((i) => M.areas[i].P);
    if (P.length) { const x = P.map((p) => p[0]), y = P.map((p) => -p[1]), x0 = Math.min(...x), y0 = Math.min(...y), w = Math.max(...x) - x0, h = Math.max(...y) - y0, m = 0.35 * Math.max(w, h, 14); to = { x: x0 - m, y: y0 - m, w: w + 2 * m, h: h + 2 * m }; }
    if (!secs || still) { vb = to; apply(); return; } const from = { ...vb }, t0 = performance.now();
    const step = () => { const t = Math.min(1, (performance.now() - t0) / 1000 / secs), e = 1 - (1 - t) ** 3; for (const k in to) vb[k] = from[k] + (to[k] - from[k]) * e; apply(t === 1); if (t < 1) fly = requestAnimationFrame(step); }; step();
  }
  on('pointerdown', () => cancelAnimationFrame(fly));
  return { el: svg, mark, look, setFloor, fit: () => apply(), reset() { vb = { ...full }; apply(); }, zoom: zoomAt, move(dx, dy) { const m = scale(); vb.x += dx * m; vb.y += dy * m; apply(); }, marker, goal, light(i, b) { M.areas[i]?.el.classList.toggle('sm-hot', b); }, destroy() { clearTimeout(hold); cancelAnimationFrame(fly); svg.remove(); } };
}
