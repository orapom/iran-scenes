// A place that is still being fetched or built (src/explore.js): what a scene's `arriving` gave, the small quiet sign at the edge that says so, and the short
// dip to dark when one comes down through a roof. Nothing here covers the picture while somebody waits (owner, 27 Dec 2026; until then a veil did, for up to 20 s and
// more): the visitor is under way at once (explore-way.js), free to look, steer and fly, and comes down by themselves when there is a floor.
export const COMING = ['در راه است…', 'On its way…'];
export const FAILED = ['این بخش آماده نشد؛ دوباره امتحان کنید', 'This part could not be prepared; please try again'];
export const SLOWLY = ['بیش از معمول طول می‌کشد؛ تا آماده شود از بالا ببینید', 'Taking longer than usual; look round from above meanwhile'];
export const BESIDE = ['این بخش هنوز آماده نشده؛ در نزدیک‌ترین جای آماده فرود آمدید', 'This part is not ready yet; you are on the nearest ground that is'];
export const ALOFT = ['این بخش هنوز آماده نشده؛ آزادانه پرواز کنید و کمی بعد دوباره امتحان کنید', 'This part is not ready yet; fly as you like and try again in a while'];

// what a scene's hook `arriving(pos, level, ahead)` gave: nothing (null), a promise, or { ready: a promise, fa, en } with words of its own
export function asked(cfg, pos, level, ahead = false) {
  if (!cfg.arriving) return null; const r = cfg.arriving(pos, level ?? null, ahead); if (!r) return null;
  const p = typeof r.then === 'function' ? r : r.ready; return typeof p?.then === 'function' ? { ready: p, fa: r.fa, en: r.en } : null;
}
// how such a promise stands: { done, ok }; ok is false when it failed or gave `false`
export function watch(p) { const s = { done: false, ok: true }; p.then((v) => { s.ok = v !== false; s.done = true; }, (e) => { console.warn('explore, arriving:', e); s.ok = false; s.done = true; }); return s; }

// The small sign at the lower edge, for explore mode and for scenes that wait for a part of their own: const S = sign(host) (host: the box the canvas is in);
//   S.show([fa, en], cancel)  it stays; a tap calls cancel() (without one it is no button)      S.say([fa, en], ms)  for a moment      S.hide()      S.on
// Called each picture with the same words it does nothing. The picture beside it stays free: never lay anything over it.
export function sign(host) {
  let el = null, said = '', timer = 0;
  const S = {
    get on() { return !!el; },
    show([fa, en], cancel = null) {
      clearTimeout(timer); timer = 0; const now = `${fa}|${en}|${!!cancel}`; if (el && said === now) { el.onclick = cancel; return; } el?.remove(); style(); said = now;
      el = document.createElement(cancel ? 'button' : 'div'); if (cancel) { el.type = 'button'; el.title = 'انصراف · Cancel'; } el.className = 'xp-soon'; el.onclick = cancel; el.dir = 'rtl';
      el.innerHTML = `<i aria-hidden="true"></i><span role="status"><b lang="fa"></b><small lang="en" dir="ltr"></small></span>${cancel ? '<em aria-hidden="true">×</em>' : ''}`; el.querySelector('b').textContent = fa; el.querySelector('small').textContent = en; host.append(el);
    },
    say(words, ms = 4000) { S.show(words); el.classList.add('xp-said'); timer = setTimeout(S.hide, ms); },
    hide() { clearTimeout(timer); timer = 0; el?.remove(); el = null; said = ''; },
  };
  return S;
}

// a short dip to dark and back: dip(host, f) calls f() when it is dark (0.2 s), and it is light again as soon as f's promise is kept
export function dip(host, f) {
  style(); const el = document.createElement('div'); el.className = 'xp-dip'; host.append(el); el.getBoundingClientRect(); el.style.opacity = '1';
  return new Promise((r) => setTimeout(r, 200)).then(f).finally(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 320); });
}

function style() {
  if (document.getElementById('xp-soon-style')) return; const st = document.createElement('style'); st.id = 'xp-soon-style';
  st.textContent = `
.xp-soon{position:absolute;z-index:2;left:50%;bottom:72px;transform:translateX(-50%);display:flex;align-items:center;gap:9px;box-sizing:border-box;width:max-content;max-width:min(92vw,420px);padding:6px 14px;border:0;border-radius:999px;
  background:rgba(12,16,22,.66);color:#f3f1ea;font:500 13px/1.5 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif;text-align:right;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:xp-in .4s ease}
button.xp-soon{cursor:pointer}div.xp-soon{pointer-events:none}.xp-soon b{display:block;font-weight:500}.xp-soon small{display:block;font-size:10.5px;opacity:.75;text-align:right}
.xp-soon i{flex:none;width:14px;height:14px;box-sizing:border-box;border:2px solid rgba(243,241,234,.3);border-top-color:#f3f1ea;border-radius:50%;animation:xp-turn 1.1s linear infinite}.xp-said i{display:none}
.xp-soon em{flex:none;font:400 17px/1 system-ui,sans-serif;opacity:.7}
.xp-dip{position:absolute;inset:0;z-index:1;background:#0d0f12;opacity:0;pointer-events:none;transition:opacity .2s ease}
@keyframes xp-in{from{opacity:0}}@keyframes xp-turn{to{transform:rotate(360deg)}}
@media (max-width:600px){.xp-soon{left:auto;right:12px;bottom:76px;transform:none;max-width:calc(100vw - 176px);border-radius:18px}}   /* beside the walking stick, over the bar of the hours */
@media (prefers-reduced-motion:reduce){.xp-soon,.xp-soon i{animation:none}}`; document.head.append(st);
}
