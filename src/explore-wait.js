// Waiting for a place that is still being fetched or built (src/explore.js, goto): the picture goes on where one is, softly veiled behind a line
// that says so, until the scene's promise is kept, the floor's grid and the shaders are ready, or the time is up; then one is there. Esc, the
// button, another jump or leaving explore mode ends the wait and one stays where one was. Time up and no floor there yet: the veil goes, the wish
// stays (explore.js, seek()), and a small sign says so (27 Dec 2026: until then such a jump came to nothing).
const WORDS = ['این بخش آماده می‌شود…', 'This part is being prepared…'], FAILED = ['این بخش آماده نشد؛ دوباره امتحان کنید', 'This part could not be prepared; please try again'];

// what a scene's hook `arriving(pos, level)` gave: nothing (null), a promise, or { ready: a promise, fa, en } with words of its own
export function asked(cfg, pos, level) {
  if (!cfg.arriving) return null; const r = cfg.arriving(pos, level ?? null); if (!r) return null;
  const p = typeof r.then === 'function' ? r : r.ready; return typeof p?.then === 'function' ? { ready: p, fa: r.fa, en: r.en } : null;
}
// how such a promise stands: { done, ok }; ok is false when it failed or gave `false`
export function watch(p) { const s = { done: false, ok: true }; p.then((v) => { s.ok = v !== false; s.done = true; }, (e) => { console.warn('explore, arriving:', e); s.ok = false; s.done = true; }); return s; }

function veil(host) {
  let el = null, timer = 0;
  return {
    get on() { return !!el; },
    show([fa, en], cancel) {
      clearTimeout(timer);
      if (!el) {
        el = document.createElement('div'); el.className = 'xp-veil'; el.setAttribute('role', 'status');
        el.innerHTML = '<span lang="fa" dir="rtl"></span><small lang="en"></small><button type="button"><span lang="fa">انصراف</span> <small lang="en">Cancel</small></button>'; host.append(el); el.getBoundingClientRect(); el.style.opacity = '1';
      }
      el.children[0].textContent = fa; el.children[1].textContent = en; const b = el.children[2]; b.style.visibility = cancel ? '' : 'hidden'; b.onclick = cancel || null;
    },
    hide(ms = 0) { clearTimeout(timer); timer = setTimeout(() => { const old = el; el = null; if (!old) return; old.style.pointerEvents = 'none'; old.style.opacity = '0'; setTimeout(() => old.remove(), 600); }, ms); },
    gone() { clearTimeout(timer); el?.remove(); el = null; },
  };
}

// steps(over): makes the floors ready, a generator that is run a step a frame; go(cut): the jump itself, false when there is nowhere to stand
export function waiter(host, frame, most = 20) {
  const V = veil(host); let me = null, pill = null;
  const fail = () => { V.show(FAILED); V.hide(2200); };
  const stop = (keep) => { if (!me) return false; me.off = true; clearTimeout(me.timer); me = null; if (!keep) V.hide(); return true; };
  return {
    get on() { return !!me; }, stop, gone() { stop(true); V.gone(); this.sign(null); }, failed: fail,
    // the small sign, one can look round and walk beside it: cancel() on a tap; null: away with it
    sign(cancel) {
      pill?.remove(); pill = null; if (!cancel) return;
      pill = document.createElement('button'); pill.type = 'button'; pill.className = 'xp-edge xp-soon'; pill.onclick = () => cancel();
      pill.innerHTML = '<span role="status" lang="fa" dir="rtl">این بخش در راه است؛ آماده که شد به آنجا می‌روید</span><small lang="en">On its way: you go there as soon as it is ready. Tap to cancel</small>'; host.append(pill);
    },
    hold(ask, steps, go, longer) {   // longer: { unseen(): how much is left out of the picture; press(): the parts waiting to be shown go on without a pause; haste(b): its shaders without a pause; waits(): is the floor still missing?, wish(): go on waiting without the veil, false when nothing is to come }
      const had = V.on; stop(true); const my = me = { off: false }, t0 = performance.now(), over = () => performance.now() - t0 > most * 1000, words = [ask?.fa || WORDS[0], ask?.en || WORDS[1]];
      my.timer = setTimeout(() => { if (!my.off) V.show(words, () => stop()); }, had ? 0 : 250);   // (what comes at once does not make the picture blink)
      (async () => {
        const s = ask ? watch(ask.ready) : { done: true, ok: true };
        while (!s.done && !over()) { longer?.press?.(); await frame(); if (my.off) return; }   // (time up: one goes there with what there is)
        if (s.ok) for (const _ of steps(over)) { longer?.press?.(); await frame(); if (my.off) return; }
        const ok = s.ok && !longer?.waits() && go(V.on); clearTimeout(my.timer); me = null; if (!ok && s.ok && longer?.wish()) { V.hide(); return; }
        if (ok) {
          if (V.on) {   // the veil stays until the picture there is whole (10 s at most): what is still left out of it for want of its shader (fit.js, holdBack), and parts that
            // wait hidden for theirs (ctx.warm(part).then(show)), come first of all
            for (let i = 0; i < 3; i++) await frame(); const t = performance.now(); longer?.haste?.(true); try { for (let n = 0; n < 3 && !me && V.on && performance.now() - t < 10000;) { longer?.press?.(); n = longer?.unseen?.() ? 0 : n + 1; await frame(); } } finally { longer?.haste?.(false); }
            if (!me) V.hide(120);
          }
        } else fail();
      })().catch((e) => { console.warn('explore:', e); if (me === my) stop(); });
    },
  };
}
