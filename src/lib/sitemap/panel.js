// The site map panel on a scene's page: the whole place, floor by floor, drawn from the scene's sitemap data
// (./README.md) as a 3D schematic model (./view3d.js, loaded when it first opens) or flat from above (./plan.js: the 2D
// button, and the fallback without WebGL). A button opens a small corner map that turns with you; it grows to the full
// map (or press M). Built areas take you there in explore mode; areas not built yet are hatched ghosts and say so. A
// long press or the other mouse button sets a goal: a route on the map and a pin in the scene. With the map closed and
// no goal set nothing runs, and everything the 3D map made is freed.
//
//   import { sitemapPanel } from '../lib/sitemap.js';
//   const p = sitemapPanel(container, map, { getView: () => view, button: trElement });
//   embedded in a page of text (src/pages/about.js), without explore mode, in one language, still while nothing moves:
//   sitemapPanel(host, map, { embed: { lang: 'fa' | 'en', onPick(area), onHand(), wheel: () => bool, quiet } })
//   p.show(areaIds | null, { secs })  marks these areas and frames them on their floor, or shows the whole place again
//   p.open('mini' | 'full'), p.close(), p.state, p.setFloor(id | null), p.setGoal(id | null), p.setMode('2d' | '3d'), p.destroy()
import { prepare } from './data.js';
import { yawToBearing } from './geo.js';
import { addStyle } from './style.js';
import { plan } from './plan.js';
import { router } from './route.js';
import { beacon } from './beacon.js';
import { T, KIND, ICON, esc, faN, metres, one } from './words.js';

const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
export function sitemapPanel(container, mapData, { getView = () => null, button = null, start = null, embed = null } = {}) {
  const lang = embed?.lang || null, say1 = (h) => one(h, lang);
  const M = prepare(mapData), k = 1 / (mapData.scale || 1), still = matchMedia('(prefers-reduced-motion: reduce)').matches; addStyle();
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn sm-btn'; btn.innerHTML = `${ICON.map}<span lang="fa">${T.map}</span>`; btn.title = 'نقشهٔ محوطه (M) · Site map'; btn.setAttribute('aria-label', 'نقشهٔ محوطه · Site map'); btn.setAttribute('aria-expanded', 'false');
  if (embed) { /* no button: it is always open */ } else if (button) button.insertBefore(btn, button.firstChild); else container.append(btn);
  const title = mapData.meta?.name || { fa: T.map, en: T.mapEn }, bt = (c, t, inner, more = '') => `<button type="button" class="sm-b ${c}" aria-label="${t}" title="${t}" ${more}>${inner}</button>`;
  const el = document.createElement('div'); el.className = 'sm'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'نقشهٔ محوطه · Site map');
  el.innerHTML = `<div class="sm-view"></div>
    <div class="sm-top" dir="rtl"><div class="sm-title"><b lang="fa">${esc(title.fa)}</b><span class="sm-en">${esc(title.en)}</span></div><span class="sm-sp"></span>
      ${bt('sm-drop', T.dropGoal, ICON.goal + '×', 'hidden')}${M.floors.length > 1 && mapData.apart !== false ? bt('sm-apart', T.apart, ICON.apart, 'aria-pressed="false"') : ''}${bt('sm-mode', T.flat, '')}${bt('sm-size', T.grow, '')}${bt('sm-close', T.close, ICON.close)}</div>
    <div class="sm-floors" dir="rtl" role="radiogroup" aria-label="${T.floors}"></div>
    ${bt('sm-dial', T.turnN, '<i><b lang="fa">ش</b></i>')}<div class="sm-zoom">${bt('sm-in', 'نزدیک‌تر · Closer', '+')}${bt('sm-out', 'دورتر · Farther', '−')}</div>
    <div class="sm-scale" aria-hidden="true"><i></i><span></span></div>
    <div class="sm-key" dir="rtl"><span><i class="sm-k-b"></i>${T.built} <span class="sm-en">${T.builtEn}</span></span>${M.areas.some((a) => a.built === 'shell') ? `<span><i class="sm-k-s"></i>${T.shell} <span class="sm-en">${T.shellEn}</span></span>` : ''}<span><i class="sm-k-n"></i>${T.notBuilt} <span class="sm-en">${T.notBuiltEn}</span></span><span><i class="sm-k-me"></i>${T.here} <span class="sm-en">${T.hereEn}</span></span></div>
    <div class="sm-line"><span class="sm-where" lang="fa"></span><button type="button" class="sm-b sm-dist" lang="fa" aria-label="${T.dropGoal}" title="${T.dropGoal}" hidden></button>${bt('sm-fl', T.floors, '')}${bt('sm-hn', T.turnN, '')}</div>
    <div class="sm-card" hidden></div><div class="sm-tip" role="status" aria-live="polite" hidden></div><ul class="sm-list" aria-label="${T.parts}"></ul>`;
  if (embed) {
    el.classList.add('sm-embed'); el.setAttribute('role', 'group'); el.dir = lang === 'en' ? 'ltr' : 'rtl'; for (const q of ['.sm-drop', '.sm-size', '.sm-close', '.sm-title', '.sm-list', '.sm-line', '.sm-k-me']) { const x = el.querySelector(q); if (q === '.sm-k-me') x.parentElement.remove(); else if (['.sm-title'].includes(q)) x.remove(); else x.style.display = 'none'; }
    if (lang === 'en') el.querySelector('.sm-dial i').innerHTML = '<b>N</b>'; say1(el);
  }
  container.append(el);
  const $ = (q) => el.querySelector(q), viewEl = $('.sm-view'), floorsEl = $('.sm-floors'), tip = $('.sm-tip'), card = $('.sm-card'), scaleEl = $('.sm-scale'), dial = $('.sm-dial i'), whereEl = $('.sm-where'), distEl = $('.sm-dist'), flBtn = $('.sm-fl'), hnBtn = $('.sm-hn'), listEl = $('.sm-list'), modeBtn = $('.sm-mode'), sizeBtn = $('.sm-size'), dropBtn = $('.sm-drop'), apartBtn = $('.sm-apart');

  // ---------------------------------------------------------------- the two drawings: `flat` (SVG) and `deep` (3D)
  let state = 'closed', mode = keep('sm-mode') === '2d' ? '2d' : '3d', no3d = false, flat = null, deep = null, loading = null, seq = 0;
  let floor = null, pinned = false, auto = null, headUp = keep('sm-north') !== '1', chosen = -1, goal = null, me = null;
  const drawing = () => (mode === '2d' || no3d ? '2d' : '3d'), theme = () => (document.documentElement.dataset.theme === 'night' ? 'night' : 'day');
  function draw() {   // have the drawing the state asks for, and only that
    if (drawing() === '2d') {
      drop3d(); if (!flat) { flat = plan(M, viewEl, { state: () => state, onPick: (a, why, how, off) => { if (!a) return open('full'); if (off) { pickFloor(a.floors[0]); return; } pick(M.areas.indexOf(a), why, how); }, onZoom: (m, w) => scaleBar(m, w), lang, still, wheel: byWheel }); flat.setFloor(floor || auto || M.floors[0]); if (goal?.way) flat.goal(goal.way); }
    } else {
      flat?.destroy(); flat = null; if (deep || loading) return; const my = ++seq;
      loading = Promise.all([import('./view3d.js'), import('./guide3d.js'), import('./labels.js'), import('./input.js'), embed ? import('./glow.js') : null]).then(async ([a, b, c, d, e]) => {
        const model = await a.modelOf(M);   // (a few ms at a time; kept for the next opening)
        if (my !== seq || state === 'closed' || drawing() !== '3d') { if (my === seq) loading = null; return; } loading = null;
        const v = a.view3d(M, viewEl, { theme: theme(), still, model }); v.guide = b.guide(v); v.labels = c.labels(v, viewEl, lang); if (e) v.glow = e.glow(v); v.onlost = () => { no3d = true; draw(); shape(); };
        v.input = d.input(v, v.canvas, { full: () => state === 'full', onGrow: () => open('full'), onHover: hover, onTouch: soon, wheel: byWheel, onPick: (i, x, y, why, how) => { if (i >= 0) pick(i, why, how, x, y); else unpick(); } });
        deep = v; paintTheme(); if (goal?.way) v.guide.route(goal.way, goal.f); shape(true); wake();
      }).catch((e) => { loading = null; if (my !== seq) return; console.info('site map: flat map instead of 3D:', e.message || e); no3d = true; if (state !== 'closed') { draw(); shape(); } });
    }
  }
  function drop3d() { seq++; loading = null; if (!deep) return; deep.input.destroy(); deep.labels.destroy(); deep.glow?.dispose(); deep.dispose(); deep = null; }
  function paintTheme() { if (!deep) return; deep.setTheme(theme()); deep.guide.colours(getComputedStyle(el).getPropertyValue('--pin').trim() || '#a2462c', theme() === 'night'); deep.glow?.colour(getComputedStyle(el).getPropertyValue('--pin').trim() || '#a2462c'); }
  const themes = new MutationObserver(() => { if (deep && deep.theme !== theme()) { paintTheme(); wake(); } }); themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const home = { az: 0, tilt: 48, ...mapData.view };   // north up, unless the map says from where it is best seen
  // the camera for a new state: the whole place, or close behind you
  function shape(first) {
    if (flat) { if (state === 'full') flat.reset(); else flat.fit(); if (me) flat.marker(me); return; } if (!deep) return; deep.resize(); deep.explode(state === 'full' && apartBtn?.getAttribute('aria-pressed') === 'true');
    if (state === 'full') { deep.labels.hideRim(); deep.off.x = 0; const [W] = deep.size; deep.off.y = W < 700 ? -0.07 : 0; deep.pose(deep.fit(home.tilt, home.az, W < 700 ? 0.86 : 0.84), first ? 0 : 0.9); deep.setInside(null, null); deep.setFloor(floorIx()); }
    else { deep.off.x = 0; deep.off.y = 0.2; deep.setFloor(null); if (me) follow(0.6, true); }
    if (embed && sel.length) frameSel(0); last.x = NaN; wake();
  }
  const floorIx = () => (floor ? M.floors.indexOf(floor) : null);

  // ---------------------------------------------------------------- embedded: some areas marked from outside, and the visitor's hand on the map
  let sel = [], gripped = false; const byWheel = (e) => !embed || e.ctrlKey || gripped || !!embed.wheel?.();   // (else the wheel goes on scrolling the page, until the map has been taken hold of)
  if (embed) { el.addEventListener('pointerdown', () => { gripped = true; embed.onHand?.(); }, true); el.addEventListener('pointerleave', () => { gripped = false; }); el.addEventListener('wheel', (e) => { if (byWheel(e)) embed.onHand?.(); }, { passive: true, capture: true }); }
  const INNER = ['room', 'hall', 'iwan', 'stair'], under = (a) => M.areas.some((o) => o !== a && o.A > a.A && (INNER.includes(o.kind) || o.kind === 'roof') && within(o.P, ...a.c));
  function show(ids, { secs = 0.9 } = {}) {
    unpick(); sel = ids?.length ? M.areas.flatMap((a, i) => (ids.includes(a.id) ? [i] : [])) : [];
    // the floor most of them lie on; the ground floor is shown standing, with its roofs, unless they are rooms or lie under a roof
    const n = new Map(); let inn = 0; for (const i of sel) { const a = M.areas[i]; if (a.floors.length === M.floors.length && M.floors.length > 1) continue; n.set(a.floors[0], (n.get(a.floors[0]) || 0) + 1); if (INNER.includes(a.kind) || under(a)) inn++; }
    const best = [...n].sort((a, b) => b[1] - a[1])[0]?.[0], g = Math.max(0, M.floors.findIndex((q) => q.id === mapData.startFloor)), ix = M.floors.findIndex((q) => q.id === best);
    const f = ix >= 0 && (ix > g || inn * 2 > sel.length) ? M.floors[ix] : null; setFloor(f || (drawing() === '2d' ? M.floors[g] : null)); frameSel(secs);
  }
  function frameSel(secs) {
    if (flat) { flat.mark(sel); flat.look(sel, secs); }
    if (deep) { const W = deep.size[0]; if (!sel.length) { deep.glow?.set([]); deep.pose(deep.fit(home.tilt, home.az, W < 700 ? 0.86 : 0.84), secs); } else { const p = deep.fit(home.tilt, home.az, 0.6, false, sel); p.span = Math.max(p.span, 24); deep.glow?.set(sel, p.span); deep.pose(p, secs); } }
    wake();
  }

  // ---------------------------------------------------------------- floors
  const many = M.floors.length > 1; floorsEl.hidden = !many; flBtn.hidden = !many;
  if (many) floorsEl.innerHTML = [...M.floors].reverse().map((f) => `<button type="button" role="radio" data-f="${esc(f.id)}"><b lang="fa">${esc(f.name.fa)}</b><span class="sm-en">${esc(f.name.en)}</span></button>`).join('') + `<button type="button" role="radio" data-f=""><b lang="fa">${T.whole}</b><span class="sm-en">${T.wholeEn}</span></button>`; say1(floorsEl);
  function setFloor(f, byHand) {   // f: a floor, or null for the whole place standing
    floor = f; if (byHand) pinned = true;
    for (const b of floorsEl.children) { const on = b.dataset.f === (f?.id || ''); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && embed && floorsEl.scrollWidth > floorsEl.clientWidth + 2) { const r = b.getBoundingClientRect(), q = floorsEl.getBoundingClientRect(); floorsEl.scrollBy({ left: (r.left + r.right - q.left - q.right) / 2 }); } }
    flat?.setFloor(f || auto || M.floors[0]); if (deep) { deep.setFloor(state === 'mini' && !pinned ? miniFloor() : floorIx()); } miniLine(); fillList(); wake();
  }
  const pickFloor = (id) => setFloor(M.floors.find((f) => f.id === id) || null, true), miniFloor = () => (auto && M.floors.indexOf(auto) > 0 ? M.floors.indexOf(auto) : null);
  floorsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { unpick(); pickFloor(b.dataset.f); } });
  floorsEl.addEventListener('keydown', (e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const L = [...floorsEl.children], n = L[(L.findIndex((b) => b.getAttribute('aria-checked') === 'true') + d + L.length) % L.length]; n.click(); n.focus(); });
  flBtn.onclick = () => { const i = M.floors.indexOf((pinned && floor) || auto || M.floors[0]); setFloor(M.floors[(i + 1) % M.floors.length], true); };
  function miniLine() { const f = (pinned && floor) || auto || M.floors[0]; flBtn.innerHTML = `<b lang="fa">${esc(f.name.fa)}</b>`; hnBtn.innerHTML = headUp ? ICON.up : '<b lang="fa">ش</b>'; hnBtn.title = hnBtn.ariaLabel = headUp ? T.turnN : T.turnMe; say1(hnBtn); }
  hnBtn.onclick = () => { headUp = !headUp; keep('sm-north', headUp ? '0' : '1'); miniLine(); last.x = NaN; follow(0.4, true); wake(); };
  if (apartBtn) apartBtn.onclick = () => { const on = apartBtn.getAttribute('aria-pressed') !== 'true'; apartBtn.setAttribute('aria-pressed', on); if (mode === '2d') { mode = '3d'; draw(); shape(); } unpick(); if (deep) { deep.explode(on); deep.pose(on ? deep.fit(62, deep.want.az, 0.74, true) : deep.fit(home.tilt, home.az, 0.84), 0.8); wake(); } };

  // ---------------------------------------------------------------- what is under the pointer, clicks, goals
  let tipT = 0; const say = (h) => { tip.innerHTML = h; say1(tip); tip.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { tip.hidden = true; }, 2800); };
  const card1 = (a) => { card.innerHTML = cardOf(a); say1(card); }, cardOf = (a) => { const K = KIND[a.kind] || KIND.area, f = M.floors.filter((q) => a.floors.includes(q.id)); return `<b lang="fa">${esc(a.name.fa)}</b><div class="sm-ce">${esc(a.name.en)}</div><small>${K[0]}${many && f.length < M.floors.length ? ` · ${esc(f.map((q) => q.name.fa).join('، '))}` : ''} · ${a.built === 'shell' ? T.shell : a.built ? T.built : `<span class="sm-no">${T.notBuilt}</span>`}</small><small class="sm-ce">${K[1]}${many && f.length < M.floors.length ? ` · ${esc(f.map((q) => q.name.en).join(', '))}` : ''} · ${a.built === 'shell' ? T.shellEn : a.built ? T.builtEn : `<span class="sm-no">${T.notBuiltEn}</span>`}</small><div class="sm-acts">${embed ? `<button type="button" class="sm-b sm-go">${T.read}<span class="sm-en">${T.readEn}</span></button>` : a.built ? `<button type="button" class="sm-b sm-go">${T.goBtn}<span class="sm-en">${T.goBtnEn}</span></button>` : ''}${embed ? '' : `<button type="button" class="sm-b sm-set2">${ICON.goal}${T.setGoal}<span class="sm-en">${T.setGoalEn}</span></button>`}</div>`; };
  function hover(i, x, y) {
    if (chosen >= 0) return; deep?.heat(i ?? -1); deep?.canvas.classList.toggle('sm-over', i >= 0); wake(); if (!(i >= 0) || x === undefined) { card.hidden = true; return; }
    if (card.dataset.i !== String(i)) { card1(M.areas[i]); card.dataset.i = i; clearTimeout(restT); restT = setTimeout(() => { if (!card.hidden && card.dataset.i === String(i)) soon(i); }, 350); } card.classList.remove('sm-dock'); card.hidden = false; const w = card.offsetWidth, h = card.offsetHeight, W = el.clientWidth, H = el.clientHeight; card.style.transform = `translate(${Math.min(W - w - 8, x + 16 + w > W - 8 ? Math.max(8, x - w - 14) : x + 16)}px,${Math.min(H - h - 8, y + 16)}px)`;
  }
  function choose(i) { chosen = i; soon(i); deep?.heat(i); flat?.light(i, true); card1(M.areas[i]); card.dataset.i = i; card.classList.add('sm-dock'); card.hidden = false; el.classList.add('sm-picked'); const g = card.querySelector('.sm-go'); if (g) g.onclick = () => go(i); const g2 = card.querySelector('.sm-set2'); if (g2) g2.onclick = () => { unpick(); setGoal(i); }; wake(); }
  // a finger lies on a place, a card is open, a mouse rests on it: explore mode begins what is needed there (explore.js, expect)
  let restT = 0; function soon(i) { const a = M.areas[i], x = getView()?.explore; if (a?.built && a.go && !a.go.fly && x?.active) x.expect?.(a.go.pos, a.go.level ?? (M.floors.some((q) => q.id === a.floors[0]) ? a.floors[0] : undefined)); }
  function unpick() { if (chosen >= 0) flat?.light(chosen, false); chosen = -1; card.hidden = true; el.classList.remove('sm-picked'); card.dataset.i = ''; deep?.heat(-1); wake(); }
  function pick(i, why, how) {
    const a = M.areas[i]; if (embed && why === 'goal') return; if (why === 'goal') { unpick(); setGoal(i); return; }
    if (how !== 'mouse' && how !== 'key' && chosen !== i) { unpick(); choose(i); return; } go(i);   // a finger first sees what it is
  }
  // the full map has just been opened: the place gone to most often from here on this device, else the nearest one that is not where one stands, is begun when a second has passed
  const WENT = `sm-went:${typeof location === 'undefined' ? '' : location.pathname}`; let guessT = 0; const went = () => { try { return JSON.parse(keep(WENT)) || {}; } catch { return {}; } };
  function guess() {
    if (state !== 'full' || chosen >= 0 || !me?.active) return; const w = went(); let best = -1, b = Infinity;
    M.areas.forEach((a, i) => { if (!a.built || !a.go || a.go.fly || a.go.guess) return; const [E, N] = M.toEN(a.go.pos[0], a.go.pos[2]), d = Math.hypot(E - me.E, N - me.N), v = d < 12 ? Infinity : d - 1e5 * (w[a.id] || 0); if (v < b) { b = v; best = i; } }); if (best >= 0) soon(best);
  }
  function go(i) {
    const a = M.areas[i]; if (embed) { unpick(); if (!a.built) say(`<b lang="fa">${esc(a.name.fa)}: ${T.notBuilt}</b><span class="sm-en">${esc(a.name.en)}: ${T.notBuiltEn}</span>`); embed.onPick?.(a); return; } if (!a.built) { say(`<b lang="fa">${esc(a.name.fa)}</b>: ${T.notBuilt}<span class="sm-en">${esc(a.name.en)}: ${T.notBuiltEn}</span>`); return; }
    const x = getView()?.explore; if (!x) { say(`${T.noExplore}<span class="sm-en">${T.noExploreEn}</span>`); return; }
    const g = a.go, w = went(); w[a.id] = (w[a.id] || 0) + 1; keep(WENT, JSON.stringify(w)); unpick(); x.hold = false; const jump = () => x.goto(g.pos, g.yaw ?? 0, g.pitch ?? 0, { fly: g.fly, level: g.level ?? (x.level !== undefined && M.floors.some((q) => q.id === a.floors[0]) ? a.floors[0] : undefined) });
    if (x.state === 'on' || !x.start) jump(); else x.start().then((ok) => { if (ok) jump(); });   // (from the set view: once the walk is ready)
    if (goal?.i === i) setGoal(-1); if (state === 'full') open('mini'); say(`${T.go} <b lang="fa">${esc(a.name.fa)}</b><span class="sm-en">${esc(a.name.en)}</span>`);
  }
  const way = router(M); let pin = null;
  function setGoal(i) {
    goal = null; pin?.hide(); if (i == null || i < 0) { dropBtn.hidden = true; distEl.hidden = true; flat?.goal(null); deep?.guide.route(null); wake(); return; }
    const a = M.areas[i], f = Math.max(0, M.floors.findIndex((q) => q.id === a.floors[0])), p = a.go && !a.go.fly && !a.go.guess ? M.toEN(a.go.pos[0], a.go.pos[2]) : a.c, x = getView()?.explore;
    const s = a.go && !a.go.fly && !a.go.guess ? [a.go.pos[0], a.go.pos[2]] : M.toScene(a.c), y = a.go?.pos[1] != null && !a.go.fly ? a.go.pos[1] : (a.base ?? 0) + M.floors[f].z + 1.6;
    goal = { i, a, f, p, s, y, at: null }; pin ||= beacon(container); pin.name(a.name); dropBtn.hidden = false; if (x) me = seen() || me; steer(true); say(`${T.goal}: <b lang="fa">${esc(a.name.fa)}</b><span class="sm-en">${T.goalEn}: ${esc(a.name.en)}</span>`); wake();
  }
  function steer(now) {   // the route again when you have moved; the pin every frame
    if (!goal || !me) return; const { p, at } = goal;
    if (now || !at || Math.hypot(at[0] - me.E, at[1] - me.N) > 2.5) { goal.at = [me.E, me.N]; goal.way = way(goal.at, p); const it = deep?.model.items[goal.i]; if (deep) { goal.way.y = Math.max(deep.model.topAt(...p, 0), it.ground ? 0 : it.y) + 0.4; deep.guide.route(goal.way, goal.f); } flat?.goal(goal.way); }
    const x = getView()?.explore, gy = x?.active && x.heightAt ? x.heightAt(...goal.s) : NaN; if (Number.isFinite(gy) && Math.abs(gy + 1.6 - goal.y) < 12) goal.y = gy + 1.6;
    const m = goal.way.m + Math.abs(me.y - goal.y * k), cam = x?.camera; const far = metres(m)[0]; if (distEl.dataset.m !== far) { distEl.dataset.m = far; distEl.innerHTML = `${far} <span aria-hidden="true">×</span>`; } distEl.hidden = false;
    if (cam && state !== 'full') pin.show(cam, [goal.s[0], goal.y + 0.6, goal.s[1]], m); else pin.hide();
    if (x?.active && !still && Math.hypot(me.E - p[0], me.N - p[1]) < 3.5 && Math.abs(me.y - goal.y * k) < 3) { const { a } = goal; setGoal(-1); say(`${T.arrived}: <b lang="fa">${esc(a.name.fa)}</b><span class="sm-en">${T.arrivedEn}</span>`); }
  }

  // ---------------------------------------------------------------- you: read from the scene's camera while the map is open
  const last = { x: NaN }, D = 180 / Math.PI; let raf = 0, was = 0, drawn = 0, speed = 0;
  function seen() {
    const x = getView()?.explore, cam = x?.camera; if (!cam) return null; const p = cam.position, e = cam.matrixWorld.elements, dx = -e[8], dz = -e[10], yaw = Math.hypot(dx, dz) > 1e-3 ? Math.atan2(-dx, -dz) : last.b || 0, hf = 2 * Math.atan(Math.tan(cam.fov / D / 2) * cam.aspect) * D;
    const [E, N] = M.toEN(p.x, p.z), own = x.active && M.floors.find((q) => q.id === x.level), h = !own && x.active && x.fly ? x.heightAt?.(p.x, p.z) : NaN, fl = own || M.floorOf(Number.isFinite(h) ? h + 1.6 : p.y);   // (in the air: the floor under one, not the one at that height)
    return { E, N, y: p.y * k, brg: yawToBearing(mapData.north || 0, yaw), yaw, hf, active: x.active, floor: fl, px: p.x, py: p.y, pz: p.z };
  }
  function follow(secs, snap) {   // the corner map's camera: behind you and above, wider when you are fast or high
    if (!deep || !me || state !== 'mini') return; const [x, z] = deep.model.toXZ([me.E, me.N]), g = deep.model.topAt(me.E, me.N, 0), feet = Math.max(g, me.y - 1.6), base = Math.min(deep.bigSpan * 0.8, (mapData.miniSpan || 160) * 0.62), high = feet - g;
    const span = Math.max(base * (1 + 0.9 * Math.min(1, Math.max(0, (speed - 3.5) / 22))), Math.min(deep.bigSpan, high * 1.5 + base * 0.6)); if (snap) wide = span; wide += (span - wide) * 0.06; if (Math.abs(span - wide) > 0.02 * span) deep.touch();
    const p = { x, z, y: feet * 0.75 + g * 0.25, span: wide, az: headUp ? me.brg : 0, tilt: headUp ? 57 : 44 }; if (deep.moving && !snap) Object.assign(deep.want, { ...p, az: deep.want.az + ((p.az - deep.want.az + 540) % 360 + 360) % 360 - 180 }); else deep.pose(p, secs);
    const en = [me.E, me.N], ix = M.floors.indexOf(me.floor); deep.setInside(en, ix, true); if (!pinned) deep.setFloor(miniFloor());
  }
  let wide = 100;
  function tick(now = performance.now(), force) {
    raf = 0; const alive = state !== 'closed' || goal; if (!alive) return; raf = requestAnimationFrame(tick); const dt = was ? Math.min(0.1, (now - was) / 1000) : 1 / 60; if (!force && state === 'mini' && now - was < 30) return; was = now;   // the corner map at 30 frames a second
    const m = seen(); let moved = false;
    if (m) {
      moved = !(Math.abs(m.px - last.x) < 1e-3 && Math.abs(m.py - last.y) < 1e-3 && Math.abs(m.pz - last.z) < 1e-3 && Math.abs(m.yaw - last.b) < 2e-4 && Math.abs(m.hf - last.f) < 0.05 && m.active === last.act && m.floor === last.fl);
      if (state !== 'closed' && !m.active && !Number.isNaN(last.x) && !force) moved = Math.hypot(m.px - last.x, m.py - last.y, m.pz - last.z) > 0.25 || Math.abs(m.yaw - last.b) > 0.01 || m.active !== last.act;   // the set view's own slow sway is not a move
      const v = Number.isNaN(last.x) || !moved ? 0 : Math.hypot(m.px - last.x, m.pz - last.z) * k / dt; speed += ((v > 300 ? 0 : v) - speed) * Math.min(1, dt * 2.5);
      if (moved || force) { Object.assign(last, { x: m.px, y: m.py, z: m.pz, b: m.yaw, f: m.hf, act: m.active, fl: m.floor }); me = m; if (m.floor !== auto) { auto = m.floor; if (state !== 'full') { pinned = false; if (!deep) setFloor(auto); else if (state === 'mini') deep.setFloor(miniFloor()); } for (const b of floorsEl.children) b.classList.toggle('sm-mefl', b.dataset.f === auto.id); miniLine(); } }
    }
    if (goal) steer();
    if (state === 'closed') return;
    if (flat) { if (moved || force) flat.marker(me); if (moved || force) where(); if (embed) sleep(); return; }
    if (!deep) { if (embed && !loading) sleep(); return; }
    if (me && (moved || force)) { const [x, z] = deep.model.toXZ([me.E, me.N]); deep.guide.marker({ x, z, y: me.y - 1.6, brg: me.brg, hf: me.hf, active: me.active, floor: M.floors.indexOf(me.floor) }); where(); }
    if (state === 'mini' && (moved || force || speed > 0.05 || deep.dirty)) follow(0);
    if (deep.frame(dt, force)) { drawn++; if (state === 'full') { deep.labels.full(chosen >= 0 ? chosen : +(card.hidden ? -9 : card.dataset.i || -9)); dial.style.transform = `rotate(${(-deep.cam.az).toFixed(1)}deg)`; dial.firstChild.style.transform = `rotate(${deep.cam.az.toFixed(1)}deg)`; bar3d(); } else deep.labels.mini(goal && deep.guide.goalAt); } else if (embed && !deep.moving && !deep.dirty) sleep();
  }
  const sleep = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };   // embedded: nothing runs while nothing moves (wake() starts it again)
  function wake() { if (!raf && (state !== 'closed' || goal)) { was = 0; raf = requestAnimationFrame(tick); } }
  function where() { if (state !== 'mini' || !me) return; let b = null; for (const a of M.areas) if (a.built && a.floors.includes(me.floor.id) && (!b || a.A < b.A) && within(a.P, me.E, me.N)) b = a; const t = b ? b.name.fa : me.active ? '' : T.set; if (whereEl.textContent !== t) whereEl.textContent = t; }
  const within = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  for (const a of M.areas) { let s = 0; a.P.forEach((p, i) => { const q = a.P[(i + 1) % a.P.length]; s += p[0] * q[1] - q[0] * p[1]; }); a.A = Math.abs(s / 2); }
  let barW = 0; function scaleBar(mpp, w) { const wantM = mpp * Math.min(110, w * 0.3), len = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].reduce((b, s) => (s <= wantM ? s : b), 1), px = Math.round(len / mpp); if (px === barW) return; barW = px; scaleEl.firstElementChild.style.width = `${px}px`; scaleEl.lastElementChild.textContent = lang === 'fa' ? (len >= 1000 ? `${faN(len / 1000)} کیلومتر` : `${faN(len)} متر`) : len >= 1000 ? `${len / 1000} km` : `${len} m`; }
  const bar3d = () => scaleBar(deep.cam.span / Math.min(...deep.size), deep.size[0]);   // true at the middle of the view

  // ---------------------------------------------------------------- by keyboard and for screen readers: a list of the places
  function fillList() {
    if (embed || state !== 'full' || drawing() === '2d') { listEl.innerHTML = ''; return; } const L = M.areas.map((a, i) => [a, i]).filter(([a]) => !floor || a.floors.includes(floor.id));
    listEl.innerHTML = L.map(([a, i]) => `<li><button type="button" data-i="${i}" ${a.built ? '' : 'aria-disabled="true"'}>${esc(a.name.fa)} · ${esc(a.name.en)}${a.built === 'shell' ? ` (${T.shell} · ${T.shellEn})` : a.built ? '' : ` (${T.notBuilt} · ${T.notBuiltEn})`}</button></li>`).join('');
  }
  listEl.addEventListener('focusin', (e) => { const i = +e.target.dataset.i; if (!(i >= 0) || !deep) return; choose(i); const it = deep.model.items[i], [x, z] = deep.model.toXZ(it.a.c); deep.pose({ x, z, span: Math.min(deep.want.span, Math.max(40, it.box.L * 7)) }, 0.5); });
  listEl.addEventListener('focusout', unpick);
  listEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); e.stopPropagation(); setGoal(+e.target.dataset.i); } }); listEl.addEventListener('click', (e) => { const i = e.target.dataset.i; if (i !== undefined) go(+i); });

  // ---------------------------------------------------------------- open and close
  function open(s = 'mini') {
    const from = state, r0 = from === 'mini' ? el.getBoundingClientRect() : null, v = getView(); state = s; el.hidden = false; el.classList.toggle('sm-full', s === 'full'); el.classList.toggle('sm-mini', s === 'mini'); if (!embed) document.body.classList.toggle('sm-open', s === 'full');
    if (from === 'closed') { auto = null; last.x = NaN; speed = 0; } if (from !== s) { unpick(); pinned = false; tip.hidden = true; }
    btn.setAttribute('aria-expanded', 'true'); btn.classList.add('sm-on'); if (!embed) el.setAttribute('aria-modal', s === 'full'); sizeBtn.innerHTML = s === 'full' ? ICON.shrink : ICON.grow; sizeBtn.title = sizeBtn.ariaLabel = s === 'full' ? T.shrink : T.grow;
    v?.setPace?.(s === 'full' ? 140 : 0); if (v?.explore) v.explore.hold = s === 'full';   // the scene behind the full map runs slowly, and its keys wait
    me = seen() || me; draw();
    if (s === 'full' && from !== 'full') { const inn = me?.active && M.areas.some((a) => a.built && ['room', 'hall', 'iwan', 'stair'].includes(a.kind) && a.floors.includes(me.floor.id) && within(a.P, me.E, me.N)); setFloor(drawing() === '2d' ? me?.floor || M.floors[0] : inn || (me?.active && M.floors.indexOf(me.floor) > 0) ? me.floor : null); } else if (s === 'mini') setFloor(flat ? me?.floor || M.floors[0] : null);
    modePaint(); shape(from === 'closed'); fillList(); clearTimeout(guessT); if (s === 'full') guessT = setTimeout(guess, 1000);
    if (r0 && s === 'full' && !still && el.animate) { const r = el.getBoundingClientRect(); el.animate([{ clipPath: `inset(${r0.top - r.top}px ${r.right - r0.right}px ${r.bottom - r0.bottom}px ${Math.max(0, r0.left - r.left)}px round 20px)` }, { clipPath: 'inset(0 round 20px)' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
    wake();
  }
  function close() {
    const v = getView(); v?.setPace?.(0); if (v?.explore) v.explore.hold = false; state = 'closed'; el.hidden = true; document.body.classList.remove('sm-open'); btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('sm-on'); unpick(); clearTimeout(tipT); clearTimeout(restT); clearTimeout(guessT); drop3d(); flat?.destroy(); flat = null; if (raf) cancelAnimationFrame(raf); raf = 0; if (goal) wake();
  }
  function modePaint() { const d2 = drawing() === '2d'; modeBtn.innerHTML = d2 ? `${ICON.deep}<span class="sm-en">3D</span>` : `${ICON.flat}<span class="sm-en">2D</span>`; modeBtn.title = modeBtn.ariaLabel = d2 ? T.deep : T.flat; if (embed) { modeBtn.lastElementChild.remove(); modeBtn.append(lang === 'fa' ? (d2 ? 'سه‌بعدی' : 'دوبعدی') : d2 ? '3D' : '2D'); say1(modeBtn); } modeBtn.hidden = no3d; el.classList.toggle('sm-2d', d2); $('.sm-dial').hidden = d2; hnBtn.hidden = d2; const w = floorsEl.lastElementChild; if (w && many) w.hidden = d2; miniLine(); }
  function setMode(m) { mode = m; keep('sm-mode', m); unpick(); draw(); if (m === '2d' && !floor) setFloor(auto || M.floors[0]); else if (m === '3d' && state === 'full') setFloor(null); if (embed && sel.length) show(sel.map((i) => M.areas[i].id), { secs: 0 }); modePaint(); fillList(); shape(true); last.x = NaN; wake(); }
  modeBtn.onclick = () => setMode(drawing() === '2d' ? '3d' : '2d'); btn.onclick = (e) => { if (state === 'closed') open('mini'); else close(); if (e.detail) btn.blur(); }; sizeBtn.onclick = () => open(state === 'full' ? 'mini' : 'full'); $('.sm-close').onclick = close; dropBtn.onclick = distEl.onclick = () => setGoal(-1);
  $('.sm-dial').onclick = () => { deep?.pose({ az: 0, tilt: home.tilt }, 0.6); wake(); }; const zoom = (q) => { if (deep) deep.input.zoom(q); else flat?.zoom(q); wake(); }; $('.sm-in').onclick = () => zoom(1.5); $('.sm-out').onclick = () => zoom(1 / 1.5);
  const onKey = (e) => {
    if (embed && (!el.contains(e.target) || e.code === 'KeyM' || (e.code === 'Escape' && chosen < 0))) return;
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return; const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (embed && e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') embed.onHand?.();
    if (e.code === 'KeyM') { e.preventDefault(); if (state === 'full') close(); else open('full'); return; } if (state !== 'full') return;
    if (e.code === 'Escape') { eat(); if (chosen >= 0) unpick(); else open('mini'); return; } if (e.target?.closest?.('.sm-floors, .sm-list') && e.code.startsWith('Arrow')) { if (!e.code.endsWith('Up') && !e.code.endsWith('Down')) eat(); return; }
    const A = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12], KeyA: [-0.12, 0], KeyD: [0.12, 0], KeyW: [0, -0.12], KeyS: [0, 0.12] }[e.code];
    if (A) { eat(); if (deep) deep.input.move(...A); else flat?.move(A[0] * 600, A[1] * 600); } else if (e.key === '+' || e.key === '=') { eat(); zoom(1.3); } else if (e.key === '-') { eat(); zoom(1 / 1.3); } else if (e.code === 'KeyQ' || e.code === 'KeyE') { eat(); deep?.input.turn(e.code === 'KeyQ' ? -15 : 15); }
    else if (e.code === 'KeyR' || e.code === 'KeyF') { eat(); deep?.input.turn(0, e.code === 'KeyR' ? -8 : 8); } else if (e.code === 'PageUp' || e.code === 'PageDown') { eat(); const L = drawing() === '2d' ? M.floors : [null, ...M.floors], i = L.indexOf(floor); setFloor(L[Math.min(L.length - 1, Math.max(0, i + (e.code === 'PageUp' ? 1 : -1)))], true); } else if (e.key === '0') { eat(); shape(); } wake();
  };
  addEventListener('keydown', onKey, true); const ro = new ResizeObserver(() => { if (state === 'closed') return; const w = el.clientWidth; deep?.resize(); if (flat) flat.fit(); if (w !== ro.w && ro.w) shape(true); ro.w = w; wake(); }); ro.observe(el);
  el.addEventListener('pointerdown', wake); el.addEventListener('pointermove', wake); el.addEventListener('wheel', wake, { passive: true });
  miniLine(); if (embed) open('full'); else if (start) open(start);
  return {
    get state() { return state; }, get mode() { return drawing(); }, get deep() { return deep; }, get goal() { return goal; }, get drawn() { return drawn; }, open, close, setMode, show, get shown() { return sel.map((i) => M.areas[i].id); }, get floor() { return floor?.id ?? null; }, get running() { return !!raf; }, data: M,
    setFloor: (id) => setFloor(M.floors.find((f) => f.id === id) || null, true), setGoal: (id) => setGoal(typeof id === 'string' ? M.areas.findIndex((a) => a.id === id) : -1), go: (id) => go(M.areas.findIndex((a) => a.id === id)),
    tickOnce() { const r = raf; tick(performance.now(), true); if (raf && raf !== r) { cancelAnimationFrame(raf); raf = r; } },   // for tests: one update, forced
    destroy() { setGoal(-1); close(); pin?.destroy(); themes.disconnect(); ro.disconnect(); removeEventListener('keydown', onKey, true); el.remove(); btn.remove(); },
  };
}
