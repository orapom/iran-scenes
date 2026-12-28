// The account of a scene (<id>/about/, /en/): what the page of text does by itself. The text is whole without it.
//   the language        the selector keeps the reader's place (the same paragraph: data-k is the same on both pages) and is remembered ('iran-scenes.lang')
//   the references      a number leads to its reference, which then carries a button back to exactly that number; so does the browser's Back
//   the map             ./about-map.js, after the text: contents that follow the reading; on narrow screens in a sheet
const doc = document.documentElement, lang = doc.lang, w = (fa, en) => (lang === 'fa' ? fa : en), $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const D = JSON.parse($('#about-data').textContent), still = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width:960px)');
const bar = () => $('.bar').offsetHeight, side = $('#side');

// ---------------------------------------------------------------- jumps: an element brought to a height of the window, held there until the page has settled
let jumping = 0, hand = 0; for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, () => { hand++; }, { passive: true, capture: true });
function place(el, top) {
  const my = ++jumping, h = hand, end = performance.now() + 700; let calm = 0;
  const step = () => { if (my !== jumping) return; const d = el.getBoundingClientRect().top - top; if (Math.abs(d) > 1) { calm = 0; scrollBy({ top: d, behavior: 'instant' }); } else calm++; if (h !== hand || calm > 8 || performance.now() > end) { jumping = 0; later(); } else requestAnimationFrame(step); }; step();
}
const tint = (el) => { el.classList.remove('here'); void el.offsetWidth; el.classList.add('here'); setTimeout(() => el.classList.remove('here'), still ? 1600 : 2300); };
function show(el, { top, focus = true, glow = true } = {}) {
  for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  const small = el.matches('.c, li, tr'); place(el, top ?? (small ? innerHeight * 0.32 : bar() + 22)); if (glow && small) tint(el);
  if (focus) { if (!el.matches('a,button,summary')) el.tabIndex = -1; el.focus({ preventScroll: true }); }
}
// an old or foreign address: a place in the text that this page counts otherwise leads to its reference, an unknown part to the parts
function find(hash) {
  let id; try { id = decodeURIComponent(hash.replace(/^#/, '')); } catch { return null; } if (!id) return null; const e = document.getElementById(id); if (e) return e;
  const c = id.match(/^c(\d+)-/); if (c) return document.getElementById(`r${c[1]}`); if (id.startsWith('part-')) return document.getElementById(id.replace(/-[a-z]+$/, '')) || $('#parts'); return id.startsWith('era-') ? $('#eras') : id === 'refs' ? $('#sources') : null;
}

// ---------------------------------------------------------------- to a reference and back
let ret = null; const dropRet = () => { ret?.io.disconnect(); ret?.b.remove(); ret = null; };
function putRet(li, cite, top) {
  dropRet(); const b = document.createElement('button'); b.type = 'button'; b.className = 'ret'; b.title = b.ariaLabel = w('بازگشت به متن', 'Back to the text'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5.5 11.5L12 5l6.5 6.5"/></svg>'; li.prepend(b);
  let seen = false; const io = new IntersectionObserver((E) => { for (const e of E) { if (e.isIntersecting) seen = true; else if (seen && !jumping) dropRet(); } }); io.observe(b); ret = { b, io };
  b.onclick = () => { if (history.state?.ref && history.state.cite === cite) history.back(); else goBack(cite, top); };
}
function goBack(cite, top) { dropRet(); const a = document.getElementById(cite); if (a) show(a, { top }); }
const toRef = (id, cite, top) => { const li = document.getElementById(id); if (!li) return; show(li); putRet(li, cite, top); };
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const el = find(a.hash); if (!el) return; e.preventDefault();
  if (a.matches('.c')) { const top = a.getBoundingClientRect().top; history.replaceState({ cite: a.id, top }, ''); history.pushState({ ref: el.id, cite: a.id, top }, '', a.hash); toRef(el.id, a.id, top); return; }
  dropRet(); if (location.hash !== a.hash) history.pushState({}, '', a.hash); sheet(false); show(el);
});
addEventListener('popstate', (e) => { const s = e.state; dropRet(); if (s?.ref) toRef(s.ref, s.cite, s.top); else if (s?.cite) goBack(s.cite, s.top); else { const el = find(location.hash); if (el) show(el); } });

// ---------------------------------------------------------------- a mark says its word when pointed at or tapped; what it means is read from the key above the text
let said = null; const hush = () => { said?.remove(); said = null; }, mean = (g) => { const k = [...g.classList].find((c) => c.startsWith('g-')); return $(`.key .${k}`)?.closest('div').querySelector('dd').textContent || ''; };
function tell(g) {
  hush(); said = document.createElement('div'); said.className = 'say'; said.setAttribute('aria-hidden', 'true'); const b = document.createElement('b'); b.textContent = g.textContent; said.append(b, mean(g)); document.body.append(said);
  const r = g.getBoundingClientRect(), W = said.offsetWidth, H = said.offsetHeight, up = r.top - H - 4 > bar(); said.style.left = `${Math.max(16, Math.min(doc.clientWidth - W - 16, r.left + r.width / 2 - W / 2)) + scrollX}px`; said.style.top = `${(up ? r.top - H : r.bottom) + scrollY}px`;
}
for (const g of $$('main p .g')) g.onclick = () => {};   // (a phone leads a finger to the nearest thing with a handler: without one the number beside it would take the tap)
const markAt = (e) => { const g = e.target.closest?.('main .g'); return g && !g.closest('.key,.ms') ? g : null; };
document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const g = markAt(e); if (g) tell(g); else if (said) hush(); }); document.addEventListener('click', (e) => { const g = markAt(e); if (g) tell(g); else hush(); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') hush(); });

// ---------------------------------------------------------------- the language: the same paragraph at the same height on the other page
const KEEP = 'iran-scenes.about-place', store = (s, k, v) => { try { if (v === undefined) return s().getItem(k); if (v === null) s().removeItem(k); else s().setItem(k, v); } catch { return null; } };
const reading = () => { const y = bar() + 8; let best = null; for (const e of $$('main [data-k]')) { const r = e.getBoundingClientRect(); if (!r.height || r.bottom < y) continue; best = [e, r.top]; break; } return best; };
for (const a of $$('.lang a')) a.addEventListener('click', () => { store(() => localStorage, 'iran-scenes.lang', a.hreflang); const r = scrollY > 40 && reading(); if (r) { store(() => sessionStorage, KEEP, JSON.stringify({ id: D.id, k: r[0].dataset.k, top: r[1], t: Date.now() })); if (cur) a.hash = cur.id; } });
const kept = (() => { const v = store(() => sessionStorage, KEEP); store(() => sessionStorage, KEEP, null); try { const k = JSON.parse(v); return k && k.id === D.id && Date.now() - k.t < 60000 ? k : null; } catch { return null; } })();

// ---------------------------------------------------------------- where one reads: the last section, part or state whose head has passed the upper third
const secs = $$('main [data-sec]'), links = new Map($$('.toc a').map((a) => [a.hash.slice(1), a])), whereEl = $('.where span'), label = whereEl.textContent; let cur = null, raf = 0, map = null, lit = null;
function look() {
  raf = 0; const y = bar() + innerHeight * 0.28; let c = null; for (const s of secs) { if (s.getBoundingClientRect().top <= y) c = s; else if (c && !c.contains(s)) break; }
  if (scrollY + innerHeight >= doc.scrollHeight - 4) c = secs.at(-1); if (c !== cur) { cur = c; mark(); } if (!jumping) map?.read(cur);
}
function mark() {
  let a = null; for (let e = cur; e && !a; e = e.parentElement.closest('[data-sec]')) a = links.get(e.id); if (a === lit) return; lit?.removeAttribute('aria-current'); lit = a; a?.setAttribute('aria-current', 'true'); whereEl.textContent = a ? a.textContent : label;
  if (a && (wide.matches || side.classList.contains('up'))) { const t = $('.toc'), r = a.getBoundingClientRect(), q = t.getBoundingClientRect(); if (r.top < q.top + 30 || r.bottom > q.bottom - 30) t.scrollBy({ top: r.top - q.top - q.height * 0.35, behavior: still ? 'instant' : 'smooth' }); }
}
const later = () => { raf ||= requestAnimationFrame(look); }; addEventListener('scroll', () => { map?.scrolled(); later(); }, { passive: true }); addEventListener('resize', later);

// ---------------------------------------------------------------- the sheet of narrow screens
let veil = null; const opener = $('.where');
function sheet(on) {
  if (side.classList.contains('up') === on || (on && wide.matches)) return; side.classList.toggle('up', on); opener.setAttribute('aria-expanded', on); $('main').inert = on; veil?.remove(); veil = null; doc.style.overflow = on ? 'hidden' : '';
  if (on) { veil = document.createElement('div'); veil.className = 'veil'; veil.onclick = () => sheet(false); side.before(veil); side.setAttribute('role', 'dialog'); side.setAttribute('aria-modal', 'true'); $('.shut').focus({ preventScroll: true }); lit?.scrollIntoView({ block: 'center' }); openMap().then(() => { map?.read(cur, true); lit?.scrollIntoView({ block: 'center' }); }); }
  else { side.removeAttribute('role'); side.removeAttribute('aria-modal'); opener.focus({ preventScroll: true }); }
}
opener.onclick = () => sheet(true); $('.shut').onclick = () => sheet(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('up')) { e.preventDefault(); sheet(false); } }); wide.addEventListener('change', () => { sheet(false); if (wide.matches) openMap(); });

// ---------------------------------------------------------------- the map, once the text stands
let asked = null;
function openMap() {
  if (!D.map) return Promise.resolve();
  return asked ||= import('./about-map.js').then((m) => m.aboutMap($('.map'), D, { lang, w, still, free: () => !wide.matches, go(id) { const el = find(`#${id}`); if (!el) return; dropRet(); if (location.hash !== `#${id}`) history.pushState({}, '', `#${id}`); sheet(false); show(el); } })).then((m) => { map = m; if (!jumping) m.read(cur, true); }).catch((e) => { console.info('about: no map:', e.message || e); $('.map').hidden = true; document.body.classList.add('nomap'); });
}
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 200), start = () => idle(() => { if (wide.matches) openMap(); });
if (kept) { const el = $$('main [data-k]').find((e) => e.dataset.k === kept.k); if (el) show(el, { top: kept.top, focus: false, glow: false }); } else if (location.hash) { const s = history.state, el = find(location.hash); if (s?.ref) toRef(s.ref, s.cite, s.top); else if (el) show(el); }
look(); if (document.readyState === 'complete') start(); else addEventListener('load', start);
// printing: every folded list of sources stands open
let was = null; addEventListener('beforeprint', () => { was = $$('main details').map((d) => [d, d.open]); for (const [d] of was) d.open = true; }); addEventListener('afterprint', () => { for (const [d, o] of was || []) d.open = o; was = null; });
if (new URLSearchParams(location.search).has('debug')) window.__about = { get map() { return map; }, get cur() { return cur?.id; }, get jumping() { return jumping; } };
