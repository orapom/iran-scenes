// The loading overlay's later stages (its first, the download, runs inline in site/scene.html as window.__ld):
// building the scene (its modules starting, then mount), then the first frames (shaders compiled on the first render)
// until the canvas shows. Each stage's real time is kept per place in localStorage, so the next visit weighs the stages
// as they really take; the bar never goes back and reaches 100% only when the scene is drawn. Then it fades in ~300 ms.
import { firstView } from '../lib/ready.js';
const L = window.__ld;
const now = () => performance.now();
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

// Call around the first show(): `await loading.track(() => show(...))`.
export async function track(fn) {
  if (!L || L.stage === 'done') return fn();
  const tb = L.tDl ?? now(); L.told = true;   // (site/scene.html: this script says itself when the scene is there)
  await frame();   // let the stage line paint before a build blocks the page
  let v;
  try { v = await fn(); } catch (e) { fail(e); throw e; }
  const e = L.est;
  e.build = L.got.build = now() - tb;
  if (!v) { finish(false); return v; }   // no WebGL: the page says so itself
  const tf = now();
  // The engine's first frame compiles every shader, which can block the page for seconds. Hold that frame back once
  // (its draw becomes a no-op) so the stage line and the bar's transition are painted first; then let it draw. A still
  // (reduced-motion) view drew its frame already, inside mount. The new transition starts inside a frame, after the
  // build: started straight after it, it would start from the bar's stale place before the build and jump back.
  const hold = !matchMedia('(prefers-reduced-motion: reduce)').matches && v.renderer, r = v.renderer, draw = r?.render;
  if (hold) r.render = (...a) => { if (r.getRenderTarget()) draw.apply(r, a); };   // (pictures drawn into a texture meanwhile go on: they would stay empty)
  await frame();
  L.setStage('first');
  L.to((e.dl + e.build + 0.9 * e.first) / (e.dl + e.build + e.first), e.first);
  if (hold) { await frame(); await v.firstReady?.(); r.render = draw; }   // (one round of update() first: it says what is shown)
  // the engine draws in the next animation frame (its callback is asked for before ours); one more and it is on screen
  await frame(); await frame();
  await firstView();   // writing that stands in the opening view (src/lib/ready.js), a few seconds at most
  e.first = L.got.first = now() - tf;
  finish(true);
  return v;
}

export function fail(err) { L?.fail(err); }

let finished = false;
function finish(record) {
  if (finished) return; finished = true;   // a second call (two paths reach the end) would touch the removed overlay
  L.setStage('done'); L.to(1, 160);
  const el = document.getElementById('ld');
  if (record && !document.hidden && !L.again) save();   // (coming back to one's place takes longer than an opening: not the time to expect)
  // a moment for the bar to fill, then fade
  if (el) setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 340); }, 170);
  if (new URLSearchParams(location.search).get('debug') === '1') {
    window.__loadTimes = { dl: Math.round(L.est.dl), build: Math.round(L.est.build), first: Math.round(L.est.first), bytes: L.bytes };
    console.info('loading', window.__loadTimes);
  }
}

// the times seen, smoothed with earlier visits; `_avg` stands in for a place not visited yet
function save() {
  try {
    const H = L.H, o = H[L.id] || {}, m = (a, b) => Math.round(a ? 0.3 * a + 0.7 * b : b);
    H[L.id] = { dl: m(o.dl, L.est.dl), build: m(o.build, L.est.build), first: m(o.first, L.est.first), bytes: L.bytes || o.bytes || 0 };
    const all = Object.keys(H).filter((k) => k[0] !== '_').map((k) => H[k]);
    H._avg = { build: Math.round(all.reduce((s, x) => s + x.build, 0) / all.length), first: Math.round(all.reduce((s, x) => s + x.first, 0) / all.length) };
    localStorage.setItem(L.K, JSON.stringify(H));
  } catch {}
}
