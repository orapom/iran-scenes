// The loading page's later stages (its first, the download, and all that is drawn: site/loading-bar.js, inline in the page as window.__ld):
// building the scene (its modules starting, then mount), its shaders, then the first picture, until the canvas shows. What is done of each is said by those who
// do it (`__ld.step()` in the engine and beside.js, `__ld.work()` in first-shaders.js); the bar shows the share of the time and is full only when the scene is drawn. Then it fades in ~300 ms.
import { isPhone } from '../fit.js';
import { firstView } from '../lib/ready.js';
const L = window.__ld;
const now = () => performance.now();
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

// Call around the first show(): `await loading.track(() => show(...))`.
export async function track(fn) {
  if (!L || L.stage === 'done') return fn();
  const tb = L.tDl ?? now(); L.told = true;   // (site/loading-bar.js: this script says itself when the scene is there)
  L.step(); await frame();   // let the stage line paint before a build blocks the page
  let v;
  try { v = await fn(); } catch (e) { fail(e); throw e; }
  L.got.build = now() - tb;
  if (!v) { finish(false); return v; }   // no WebGL: the page says so itself
  const tf = now(), ask = L.again ? null : BEHIND ?? v.behind?.[isPhone() ? 'phone' : 'desk'], own = ask?.length ? ask : null, z = own ? 0.08 : 1;   // (own: what is made behind the bar; then the first drawing is only the smallest share of this stage)
  // The engine's first frame compiles every shader, which can block the page for seconds. Hold that frame back once
  // (its draw becomes a no-op) so the stage line and the bar's plan are painted first; then let it draw. A still
  // (reduced-motion) view drew its frame already, inside mount.
  const hold = !matchMedia('(prefers-reduced-motion: reduce)').matches && v.renderer, r = v.renderer, draw = r?.render;
  if (hold) r.render = (...a) => { if (r.getRenderTarget()) draw.apply(r, a); };   // (pictures drawn into a texture meanwhile go on: they would stay empty)
  L.setStage('first'); L.work(2, 0.001);
  await frame();
  if (hold) { await frame(); await v.firstReady?.(); r.render = draw; }   // (one round of update() first: it says what is shown)
  L.work(3, 0.7 * z);
  // the engine draws in the next animation frame (its callback is asked for before ours); one more and it is on screen
  await frame(); L.work(3, 0.8 * z); await frame(); L.work(3, 0.9 * z);
  await firstView();   // writing that stands in the opening view (src/lib/ready.js), a few seconds at most
  if (own) await more(v, own, Q.get('most') ? MOST : 1000 * (v.behind?.most || 15), z);
  L.got.first = now() - tf;
  finish(true);
  return v;
}

// What a scene asks for (`FIRST` in src/view.js), or ?behind=1 (a trial, 27 Dec 2026): what the first minute will need and what stopped the walk until now is made while the bar still stands before the scene: the walking floor
// (floor), the shaders of all that is there but not seen, the places near by and those of the first jumps (shades), and parts, sheets and letters still on their way (parts), `MOST` ms in all.
// ?behind=floor,shades,parts: only those named; &most=20: so many seconds
const Q = new URLSearchParams(location.search), BEHIND = Q.get('behind') === '0' ? [] : Q.get('behind') ? (Q.get('behind') === '1' ? ['floor', 'parts', 'shades'] : Q.get('behind').split(',')) : null, MOST = 1000 * (Q.get('most') || 15);
async function more(v, list, most, z) {
  const t0 = now(), late = () => now() - t0 > most, did = L.behind = {}, until = async (p, on = () => 0) => { let done = false; Promise.resolve(p).then(() => { done = true; }, () => { done = true; }); while (!done && !late()) { on(); await frame(); } return done; };
  const r = v.renderer, draw = r?.render; let n6 = 0; if (r) r.render = (...a) => { if (r.getRenderTarget() || n6++ % 6 === 0) draw.apply(r, a); };   // (nobody sees the pictures meanwhile: one in six is drawn, for what waits to be seen)
  for (const [i, k] of list.entries()) {
    const t = now(), at = (x) => L.work(3, 0.9 * z + (0.99 - 0.9 * z) * (i + Math.min(1, x)) / list.length); at(0);
    try {
      if (k === 'floor' && v.explore) did[k] = await v.explore.prepare(() => v.explore.camera.position, late);
      else if (k === 'parts' && v.pending) { const n = Math.max(1, v.pending().length); did[k] = await until(v.ready, () => at(1 - v.pending().length / n)); }
      else if (k === 'shades' && v.warm) { const w = v.warm.ahead(v.scene, true), n = Math.max(1, v.warm.info()?.left || 1); did[k] = await until(w, () => at(1 - (v.warm.info()?.left || 0) / n)); w.drop?.(); }
    } catch (e) { console.warn('behind the bar:', k, e); }
    did[`${k} ms`] = Math.round(now() - t);
  }
  if (r) { r.render = draw; await frame(); await frame(); }
}

export function fail(err) { L?.fail(err); }

let finished = false;
function finish(record) {
  if (finished) return; finished = true;   // a second call (two paths reach the end) would touch the removed overlay
  L.end(record);
  const el = document.getElementById('ld');
  // a moment for the bar to fill, then fade
  if (el) setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 340); }, 170);
  if (new URLSearchParams(location.search).get('debug') === '1') {
    window.__loadTimes = { dl: Math.round(L.got.dl), build: Math.round(L.got.build), first: Math.round(L.got.first), bytes: L.bytes };
    console.info('loading', window.__loadTimes);
  }
}
