// What can spoil a run without the run noticing: the screen going dark, the tab left for another, a finger on the picture. The screen is kept awake; the rest is counted and said.
export function watch() {
  const w = { hidden: 0, touched: 0, lock: null, left: false }; let since = document.hidden ? performance.now() : 0, on = false;
  const awake = async () => { if (!on || document.hidden || !navigator.wakeLock) { w.lock ??= navigator.wakeLock ? null : 'not offered here'; return; } try { const l = await navigator.wakeLock.request('screen'); w.lock = 'held'; if (!on) l.release(); w.let = l; } catch (e) { w.lock = `refused (${e.name})`; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) since = performance.now(); else { if (since) w.hidden += performance.now() - since; since = 0; awake(); } });
  addEventListener('pointerdown', (e) => { if (e.isTrusted && !e.target.closest?.('.nums')) w.touched++; }, true);
  addEventListener('pagehide', () => { w.left = true; w.onleave?.(); });
  return Object.assign(w, {
    start() { on = true; return awake(); }, stop() { on = false; w.let?.release?.().catch?.(() => {}); },
    // how long the page has been out of sight, up to now
    get out() { return w.hidden + (since ? performance.now() - since : 0); },
    // nothing is begun while nobody can see it: a hidden page draws no pictures
    seen: () => (document.hidden ? new Promise((ok) => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); setTimeout(ok, 1500); } }; document.addEventListener('visibilitychange', f); }) : null),
  });
}
