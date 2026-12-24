// The treasury (/treasury/): the halls are plain links written by tools/treasury.mjs; this script finds and filters them, and brings one
// thing at a time into its room (src/treasury/room.js) with its card. ?thing=<id> opens one and can be shared; the 3D part of the page
// is fetched only when a thing is opened, and the room is given back when one leaves it.
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';

const $ = (id) => document.getElementById(id), root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches, debug = new URLSearchParams(location.search).get('debug') === '1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let theme = initialTheme(); applyTheme(theme);
function paint() { const night = theme === 'night'; for (const b of [$('theme'), $('theme2'), $('theme3')]) { b.innerHTML = night ? SUN : MOON; b.title = night ? 'روز · Day' : 'شب · Night'; b.setAttribute('aria-label', b.title); } document.querySelector('meta[name=theme-color]').content = night ? '#101827' : '#cbd4d8'; }
paint(); $('theme').onclick = $('theme2').onclick = $('theme3').onclick = () => { theme = theme === 'night' ? 'day' : 'night'; applyTheme(theme); paint(); if (room) room.night = theme === 'night' ? 1 : 0; };

// ------------------------------------------------------------------ the halls: pictures come as they are neared; finding
const things = [...document.querySelectorAll('.thing')], links = things.map((l) => l.firstElementChild), order = links.map((a) => a.dataset.id), halls = [...document.querySelectorAll('.hall')];
const see = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }, { rootMargin: '500px 0px' });
for (const e of things) see.observe(e);
const wide = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); wide.unobserve(e.target); } }, { rootMargin: '30px 0px' }); for (const e of document.querySelectorAll('.pict')) wide.observe(e);
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا').replace(/ٔ/g, '').replace(/[ۀة]/g, 'ه').replace(/\u200c/g, ' ').replace(/['’]/g, '').replace(/[«»“”؛،:,;()]/g, ' ');
const words = things.map((l) => plain(l.dataset.find)), fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
function find() {
  const q = plain($('q').value).split(/\s+/).filter(Boolean), p = $('place').value; let n = 0;
  const whole = q.length && words.some((t) => q.every((w) => ` ${t} `.includes(` ${w} `)));   // «بز» finds the goat, not everything that is «بزرگ»
  things.forEach((l, i) => { const ok = q.every((w) => (whole ? ` ${words[i]} `.includes(` ${w} `) : words[i].includes(w))) && (!p || l.dataset.place === p); l.hidden = !ok; n += ok; });
  for (const h of halls) h.hidden = !h.querySelector('.thing:not([hidden])'); document.querySelector('.none').hidden = n > 0;
  $('count').textContent = q.length || p ? `${fa(n)} · ${n}` : ''; if ((q.length || p) && scrollY > document.querySelector('.seek').offsetTop) document.querySelector('main').scrollIntoView({ behavior: 'instant', block: 'start' });
}
// the bar: which hall one is in, once its great name has gone by; in the hall of lamps the bar is at evening too
const here = $('here'), bar = document.querySelector('.seek'); let at = 0;
const where = () => { at = 0; let now = null; for (const h of halls) if (!h.hidden && h.getBoundingClientRect().top < 90) now = h; const past = !now || now.querySelector('h2').getBoundingClientRect().bottom < 64; bar.classList.toggle('dim', !!now?.classList.contains('dim')); bar.classList.toggle('early', !past); if (now && here.dataset.id !== now.id) { here.dataset.id = now.id; here.textContent = now.dataset.name; here.href = `#${now.id}`; } if (!now && here.dataset.id) { here.dataset.id = ''; here.textContent = 'گنجینه'; here.href = '#top'; } };
addEventListener('scroll', () => { at ||= requestAnimationFrame(where); }, { passive: true }); where();
for (const a of document.querySelectorAll('.front a')) for (const [e, on] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) a.addEventListener(e, () => document.querySelector(`.plinth a[href="#${a.dataset.hall}"]`)?.classList.toggle('lit', !!on));
$('find').onclick = () => { const o = document.querySelector('.seek').classList.toggle('open'); $('find').setAttribute('aria-expanded', o); if (o) $('q').focus(); };
$('q').addEventListener('input', find); $('place').addEventListener('change', find); if ($('q').value || $('place').value) find();
const shown = () => { const v = order.filter((_, i) => !things[i].hidden); return v.includes(current) || !current ? v : order; };

// ------------------------------------------------------------------ one thing
const one = $('one'), lampB = $('lamp'); let canvas = $('room'), room = null, roomP = null, CARDS = null, MAKE = null, current = null, from = null, seq = 0, scale = null;
const load = () => (roomP ||= Promise.all([import('../treasury/room.js'), import('treasury:cards'), import('treasury:makers')]).then(([r, c, m]) => { CARDS = c.default; MAKE = m.MAKE; return r; }).catch((e) => { roomP = null; throw e; }));
const narrow = () => innerWidth <= 900;
const insets = () => (narrow() ? [58, 16, 20, 16] : [Math.max(36, innerHeight * 0.07), $('card').offsetWidth + innerWidth * 0.03, 92, CARDS?.[current]?.lamp ? 132 : 84]);
const ARR = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' };

function card(id) {
  const t = CARDS[id], s = t.scene, MADE = { code: ['شکلش با برنامه‌نویسی ساخته شده است', 'Its shape is written in code'], sculta: ['در یک نرم‌افزار حجم‌سازی، قطعه‌به‌قطعه تراشیده شده است', 'Cut piece by piece in a solid modeller'], blender: ['در نرم‌افزار پیکرتراشی سه‌بعدی ساخته شده است', 'Sculpted in 3D modelling software'], materialcraft: ['نقش سطحش در نرم‌افزار ساخت بافت درست شده است', 'Its surface was designed in a material editor'] };
  const how = t.how || { fa: MADE[t.made]?.[0], en: MADE[t.made]?.[1] }, link = (l) => { const out = []; for (const x of t.sources?.filter?.((x) => x.url) || []) out.push(`<a href="${esc(x.url)}" rel="noopener">${esc(x[l] || x.en)}</a>`); if (t.docs) out.push(`<a href="https://github.com/orapom/iran-scenes/blob/main/${esc(t.docs)}" rel="noopener">${l === 'fa' ? 'فهرست منابع این گروه (به انگلیسی)' : 'List of sources of this group'}</a>`); if (s?.built) out.push(`<a href="../${s.id}/about/">${l === 'fa' ? `منابع ${esc(s.fa)}` : `Sources of ${esc(s.en)}`}</a>`); return out; };
  const at = t.at ? `?explore=1&at=${t.at.join(',')}${t.era ? `&era=${t.era}` : ''}` : t.era ? `?era=${t.era}` : '';
  const K = { from: ['از', 'From'], age: ['زمان', 'Age'], maker: ['سازنده', 'Maker'], size: ['اندازه', 'Size'], how: ['ساخت', 'Made'], guess: ['حدس ما', 'Our guess'], src: ['منابع', 'Sources'] }, rows = [];
  const row = (k, f, e) => f && rows.push(`<dt><span lang="fa">${K[k][0]}</span><span lang="en">${K[k][1]}</span></dt><dd><span lang="fa">${f}</span>${e ? `<span lang="en">${e}</span>` : ''}</dd>`), both = (k, o) => row(k, esc(o?.fa), esc(o?.en));
  both('from', t.from ?? s); both('age', t.age); both('maker', t.maker); both('size', t.measure); both('how', how); both('guess', t.inferred); row('src', link('fa').join('<br>'), link('en').join('<br>'));
  const say = (o) => (o?.fa ? `<p lang="fa">${esc(o.fa)}</p>${o.en ? `<p lang="en">${esc(o.en)}</p>` : ''}` : ''), words = t.text?.words ? `<p class="words" lang="${t.text.lang || 'ar'}" dir="${t.text.dir || 'rtl'}">${esc(t.text.words)}</p>` : '';
  $('card').innerHTML = `<h2 id="name-fa"><span lang="fa">${esc(t.name.fa)}</span><small lang="en">${esc(t.name.en)}</small></h2>${words}${say(t.text)}${say(t.about)}<dl>${rows.join('')}</dl>${s?.built ? `<a class="go" href="../${s.id}/${esc(at)}"><span lang="fa">${t.at ? 'آن را سر جایش ببینید' : 'دیدن این مکان'}</span><small lang="en">${t.at ? 'See it where it stands' : 'See the place'}</small></a>` : ''}${t.part ? `<p class="tiny"><a href="../parts/?part=${esc(t.part)}">برای سازندگان · For builders</a></p>` : ''}`;
  $('card').scrollTop = 0; one.scrollTop = 0; canvas.setAttribute('aria-label', `${t.name.fa}؛ با کلیدهای جهت می‌چرخد، با + و − نزدیک و دور می‌شود، صفر همه‌اش را نشان می‌دهد. ${t.name.en}: arrow keys turn it, + and − come nearer and go back, 0 shows the whole.`); document.title = `${t.name.fa} · ${t.name.en} · گنجینه`;
}
function steps(id) { const v = shown(), i = v.indexOf(id); for (const [k, d] of [['prev', -1], ['next', 1]]) { const n = v[(i + d + v.length) % v.length], c = CARDS[n], a = $(k); a.href = `?thing=${n}`; a.dataset.id = n; const say = `<span><b lang="fa">${esc((c.short ?? c.name).fa)}</b><small lang="en">${esc((c.short ?? c.name).en)}</small></span>`; a.innerHTML = k === 'next' ? ARR.next + say : say + ARR.prev; a.setAttribute('aria-label', `${k === 'next' ? 'بعدی · Next' : 'قبلی · Previous'}: ${c.name.fa} · ${c.name.en}`); a.hidden = v.length < 2; } }
// the thing's small picture stands in its place until the thing itself is there
function hold(id) { const i = links[order.indexOf(id)]?.querySelector('i'), s = document.querySelector('.still'); if (!i) { s.style.backgroundImage = ''; return; } const [t, r, b, l] = insets(), st = document.querySelector('.stage'); Object.assign(s.style, { backgroundImage: i.style.getPropertyValue(theme === 'night' ? '--n' : '--d'), top: `${t}px`, left: `${l}px`, width: `${st.offsetWidth - l - r}px`, height: `${st.offsetHeight - t - b}px` }); s.classList.remove('gone'); }

async function open(id, { push = true, by = null } = {}) {
  if (!order.includes(id)) return leave({ push: false }); const my = ++seq, was = current; current = id; if (by) from = by;
  root.classList.add('one'); one.hidden = false; $('hall').inert = true; canvas.classList.remove('on'); lampB.hidden = true; $('whole').hidden = true; hold(id); $('wait').textContent = '';
  if (push) { const u = new URL(location.href); u.searchParams.set('thing', id); history[was && push !== 'new' ? 'replaceState' : 'pushState']({ one: id }, '', u.href.replace(/%2F/g, '/')); }
  const slow = setTimeout(() => { if (my === seq) $('wait').textContent = 'می‌آورندش… · It is being brought…'; }, 700);
  try {
    const { makeRoom } = await load(); if (my !== seq) return; card(id); steps(id); const t = CARDS[id]; one.classList.toggle('hung', !!t.hung); if (!was && push) $('close').focus({ preventScroll: true });
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); if (my !== seq) return;
    if (!room) { room = makeRoom(canvas, { still }); room.hand.onstart = () => { $('whole').hidden = false; }; room.ondraw = () => { lampPut(); one.classList.toggle('close', room.hand.goal.dist < room.hand.home.dist * (room.view?.t.walk && !room.hand.touched ? 0 : 0.86)); }; room.run(); if (debug) window.__room = room; }
    room.night = theme === 'night' ? 1 : 0; room.resize(document.querySelector('.stage').offsetWidth, document.querySelector('.stage').offsetHeight, insets());
    const make = await MAKE[id](); if (my !== seq) return; const v = await room.open(t, make); if (!v || my !== seq) return;
    v.moves = t.moves ?? !still; scale = t.scale ?? (Math.max(v.size.w, v.size.h, v.size.d) > 0.75 ? 'person' : 'hand'); $('ray').hidden = !v.lamp; press($('ray'), room.lampOn); lampB.hidden = !room.lampOn; lampPut(); $('who').hidden = scale === 'none'; if ($('who').getAttribute('aria-pressed') === 'true' && scale !== 'none') room.figure(true, scale);
    $('whole').hidden = !t.walk || still; canvas.classList.add('on'); document.querySelector('.still').classList.add('gone');
  } catch (e) { console.error(e); if (my === seq) $('wait').textContent = 'این یکی باز نشد. · This one could not be opened.'; clearTimeout(slow); return; }
  clearTimeout(slow); if (my === seq) $('wait').textContent = ''; if (debug) window.__opened = id;
}
function leave({ push = true } = {}) {
  if (!current) return; seq++; const id = current; current = null; root.classList.remove('one'); one.hidden = true; $('hall').inert = false; document.title = 'گنجینه · Treasury · Iran in 3D';
  if (push) { const u = new URL(location.href); u.searchParams.delete('thing'); history.pushState(null, '', u); }
  if (room) { room.leave(); room = null; const c = canvas.cloneNode(); c.classList.remove('on'); canvas.replaceWith(c); canvas = c; }   // (a canvas whose graphics were given back cannot be used again)
  const a = links[order.indexOf(id)]; if (a) { a.closest('.thing').classList.add('in'); if (from !== a) a.scrollIntoView({ block: 'center', behavior: 'instant' }); a.focus({ preventScroll: true }); } from = null;
}

document.addEventListener('click', (e) => { const a = e.target.closest('a[data-id]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); open(a.dataset.id, { by: one.hidden ? a : null, push: one.hidden ? 'new' : true }); });
for (const a of [...links, ...document.querySelectorAll('.front a')]) a.addEventListener('pointerenter', () => load().catch(() => {}), { once: true });
$('close').onclick = () => leave();
addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('thing'); if (id) open(id, { push: false }); else leave({ push: false }); });

// ------------------------------------------------------------------ the buttons, the lamp, the keys, the phone's swipe
const press = (b, on) => b.setAttribute('aria-pressed', on ? 'true' : 'false');
$('whole').onclick = () => { room?.hand.back(); $('whole').hidden = true; canvas.focus({ preventScroll: true }); };
$('who').onclick = () => { const on = $('who').getAttribute('aria-pressed') !== 'true'; press($('who'), on); room?.figure(on, scale); };
$('ray').onclick = () => { if (!room?.view) return; room.lampOn = !room.lampOn; press($('ray'), room.lampOn); lampB.hidden = !room.lampOn; lampPut(); };
function lampPut() { if (lampB.hidden || !room) return; const p = room.lampAt(); if (!p) return; const m = 26, w = narrow() ? innerWidth : innerWidth - $('card').offsetWidth, h = document.querySelector('.stage').offsetHeight; lampB.style.transform = `translate(${Math.min(w - m, Math.max(m, p[0])).toFixed(1)}px,${Math.min(h - m, Math.max(m, p[1])).toFixed(1)}px)`; }
let held = null;
lampB.addEventListener('pointerdown', (e) => { held = e.pointerId; lampB.setPointerCapture(held); e.preventDefault(); lampB.focus(); });
lampB.addEventListener('pointermove', (e) => { if (e.pointerId !== held || !room) return; const r = canvas.getBoundingClientRect(); room.lampFrom(e.clientX - r.left, e.clientY - r.top); lampPut(); });
for (const n of ['pointerup', 'pointercancel']) lampB.addEventListener(n, () => { held = null; });
addEventListener('keydown', (e) => {
  if (one.hidden || !room || e.altKey || e.metaKey || e.ctrlKey) { if (!one.hidden && e.key === 'Escape') leave(); return; } const k = e.key, on = document.activeElement, D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k];
  if (k === 'Escape') { leave(); return; }
  if (D && on === lampB) { room.lampTo(room.at.u + D[0] * 0.08, room.at.v + D[1] * 0.08); lampPut(); e.preventDefault(); return; }
  if (D && on === canvas) { room.hand.turn(-D[0] * 40, D[1] * 30); e.preventDefault(); return; }
  if (D && !D[1]) { open($(D[0] < 0 ? 'next' : 'prev').dataset.id); e.preventDefault(); return; }
  if (k === '+' || k === '=') room.hand.zoom(0.75); else if (k === '-') room.hand.zoom(1.33); else if (k === '0') $('whole').onclick();
  if (k === 'Tab') { const f = [...one.querySelectorAll('button:not([hidden]),a[href]:not([hidden]),canvas')].filter((x) => x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && on === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && on === z) { a.focus(); e.preventDefault(); } }
});
let sw = null; one.addEventListener('touchstart', (e) => { sw = e.target.closest('.stage') || e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
one.addEventListener('touchend', (e) => { if (!sw) return; const dx = e.changedTouches[0].clientX - sw[0], dy = e.changedTouches[0].clientY - sw[1]; sw = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) open($(dx > 0 ? 'next' : 'prev').dataset.id); }, { passive: true });
let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { if (room) { const s = document.querySelector('.stage'); room.resize(s.offsetWidth, s.offsetHeight, insets()); lampPut(); } }); });
const first = new URLSearchParams(location.search).get('thing'); if (first) open(first, { push: false });
if (debug) window.__treasury = { open, leave, order };
