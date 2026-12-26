// The switch to a place's other state (today / complete), where one stands: how long it takes, the longest stop meanwhile, how far one was moved, what is in memory
// then. A phone opens the page anew for it (src/pages/scene.js), so the run is written down first and goes on in the new page (`arrived`).
import { frame, now, wait } from './moves.js';
export const other = () => document.querySelector('.era button[aria-checked="false"]');

export async function change({ r, M, getView, save, mem }) {
  const view = getView(), i = view.explore.info(), b = other(); r.phase = 'state'; r.state = { at: Date.now(), from: view.era, pos: i.pos, before: r.stop }; save(); await frame(); const t0 = now(); b.click();
  while (getView() === view && now() - t0 < 120000) await frame();   // (on a phone the page is gone by now)
  await arrived({ r, M, getView, mem }, t0);
}
export async function arrived({ r, M, getView, mem }, from = 0) {
  const s = r.state; s.ms = Date.now() - s.at; const view = getView(); for (let n = 0; n < 40 && view.explore?.state !== 'on'; n++) await wait(100);
  await wait(4000); let w = 0; for (const [t, ms] of M.frames) if (t >= from) w = Math.max(w, ms); for (const l of M.long) if (l.t >= from) w = Math.max(w, l.ms);
  const i = view.explore?.info(); s.to = view.era; s.stop = w; s.moved = i?.state === 'on' ? Math.hypot(...i.pos.map((v, k) => v - s.pos[k])) : null; s.mem = mem();
}
