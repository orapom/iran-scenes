// The explore button on a place's page, beside the day/night switch, for a scene that opts in (src/explore.js):
// «گردش» goes in from the current view; while exploring it reads «بازگشت» and flies back to the set view, and a
// second button switches between walking and flying. ?explore=1 opens the page in it; the address follows.
const ICON = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const WALK = ICON('<circle cx="13" cy="4.2" r="1.9"/><path d="M10.2 21l2.1-6.2 2.6 2.4V21M8.6 12.4l1.6-4.3 3.6-.9 2.2 3.3 2.6 1.1M10.2 8.1l2.4 5.9"/>');
const FLY = ICON('<path d="M2.5 15.5l7-2 2.5-8 2 1-1 7 6.5-1.8c1.2-.3 2 .9 1.1 1.7L19 15l-14 3.6z"/><path d="M4 21h16"/>');
const BACK = ICON('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>');

export function exploreButtons(tr, getView, auto) {
  if (!getView()?.explore) return;
  const go = document.createElement('button'), fly = document.createElement('button');
  go.type = fly.type = 'button'; go.className = 'btn xp-go'; fly.className = 'btn xp-flybtn'; fly.hidden = true;
  const theme = tr.querySelector('.theme'); tr.insertBefore(go, theme); tr.insertBefore(fly, go);
  const ctl = () => getView()?.explore;
  const paint = () => {
    const c = ctl(), on = !!c && c.state === 'on', wait = c?.state === 'starting';   // starting: the walk is being made ready, the view goes on
    go.classList.toggle('xp-wait', wait); go.setAttribute('aria-busy', wait);
    go.innerHTML = wait ? `${WALK}<span lang="fa">آماده می‌شود…</span>` : on ? `${BACK}<span lang="fa">بازگشت</span>` : `${WALK}<span lang="fa">گردش</span>`;
    go.title = wait ? 'گردش آماده می‌شود؛ برای انصراف دوباره بزنید · Getting ready; press again to cancel' : on ? 'بازگشت به نمای صحنه (Esc) · Back to the view' : 'گردش در صحنه: راه رفتن و نگاه به هر سو · Explore: walk and look around';
    go.setAttribute('aria-label', wait ? 'گردش آماده می‌شود · Getting ready to explore' : on ? 'بازگشت به نمای صحنه · Back to the view' : 'گردش در صحنه · Explore');
    go.setAttribute('aria-pressed', on);
    fly.hidden = !on;
    fly.innerHTML = c?.fly ? `${WALK}<span lang="fa">راه رفتن</span>` : `${FLY}<span lang="fa">پرواز</span>`;
    fly.title = c?.fly ? 'راه رفتن روی زمین (F) · Walk' : 'پرواز بر فراز محوطه (F) · Fly over';
    fly.setAttribute('aria-pressed', !!c?.fly);
    document.body.classList.toggle('exploring', !!c?.active);
    const u = new URL(location.href), was = u.searchParams.get('explore') === '1';
    if (on !== was) { if (on) u.searchParams.set('explore', '1'); else u.searchParams.delete('explore'); history.replaceState(history.state, '', u); }
  };
  const bind = () => { const c = ctl(); if (c && c.onchange !== paint) c.onchange = paint; return c; };
  go.onclick = (e) => { bind()?.toggle(); if (e.detail) go.blur(); };
  fly.onclick = (e) => { const c = bind(); if (c) c.setFly(!c.fly); if (e.detail) fly.blur(); };
  bind(); paint();
  if (auto) requestAnimationFrame(() => bind()?.start());
  return { rebind() { bind(); paint(); } };
}
