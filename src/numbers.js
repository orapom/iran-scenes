// ?numbers=1 on a scene's page: the page measures itself on the device it runs on, by itself. Three kinds of run, all begun from /phone/:
//   ?numbers=1               short, about two minutes: the opening view, going in, walking and turning, two jumps on the map, the other state
//   ?numbers=1&full=1        full: a tour over up to ten places of the site map and all else one can do (numbers/full.js); &high=1: only the opening and the view from high above (numbers/high.js)
//   ?numbers=1&pair=cook     two ways compared, the page opened anew by itself between the runs (numbers/pair.js); pair=pace the other
// The numbers stay in this browser until the visitor copies them. Written down as the run goes, so that one the browser cut off (out of memory) can be read afterwards,
// and a full one goes on where it stopped. &auto=1: a tool drives, nothing is asked; window.__measuring says how it stands, window.__numbers is there at the end.
import { meter } from './numbers/meter.js';
import { beat, device, deviceText, lastBeat, one, write } from './numbers/store.js';
import { speed } from './numbers/speed.js';
import { without } from './numbers/without.js';
import { card as ask, copyBox, gone, panel, ticker } from './numbers/panel.js';
import { frame, turn, wait } from './numbers/moves.js';
import { split } from './numbers/opening.js';
import { splitText, textOf } from './numbers/text.js';
import { BUILD } from './numbers/build.js';
import { arrived, change, other } from './numbers/state.js';
import { ORDER } from './numbers/judge.js';
import { watch } from './numbers/watch.js';
import { full } from './numbers/full.js';
import { begin, pairRun, pairText, pairTold, salted } from './numbers/pair.js';

const q = new URLSearchParams(location.search), auto = q.get('auto') === '1', long = q.get('full') === '1'; if (q.get('salt')) salted(q.get('salt'));
const M = meter(), W = watch(), tick = ticker(); let skew = 0, r = null, id = '', view = null, pair = null, calls = {}, timer = 0;
const name = (p) => p?.fa?.place || id;

const mem = () => { const n = M.N; return { tex: n.tex, texN: n.texN, texMax: n.texMax, buf: n.buf, bufN: n.bufN, bufMax: n.bufMax, rb: n.rb, heap: n.heap, heapMax: n.heapMax, prog: n.prog, sent: n.sent, lost: n.lost, pace: view?.fit?.pics?.stat.pace, small: view?.fit?.pics?.stat.small }; };
let told = 0, seen = 0, stop = null, seenLong = 0;
const canvas = () => { const c = view?.canvas; if (c) r.canvas = `${c.width}x${c.height}${view.fit?.size.step ? `, moving in ${[1, 0.85, 0.72][view.fit.size.step]} of it` : ''}`; };
function note() {
  if (!r || r.done || r.phase === 'state' || r.phase === 'without') return; r.lived = performance.now(); r.mem = mem(); canvas();
  for (; seen < M.frames.length; seen++) if (!stop || M.frames[seen][1] > stop.ms) stop = { t: M.frames[seen][0], ms: M.frames[seen][1] }; for (; seenLong < M.long.length; seenLong++) if (!stop || M.long[seenLong].ms > stop.ms) stop = M.long[seenLong];
  r.stop = stop; if (performance.now() - told > 5000 || r.phase === 'end') { told = performance.now(); r.worst = M.worst(); r.sums = { ...M.sums }; } write(id, r);
}
// twice a second: the short run writes itself down whole; the others, longer, only a sign of life (they write at each step, not while something is measured)
const alive = () => { if (!r || r.done) return; if (r.full) { beat({ id, at: r.at, phase: r.phase, lived: performance.now() }); say(); } else if (pair) say(); else note(); };
const say = (more) => { window.__measuring = { id, phase: pair ? 'comparing' : r?.phase, at: pair ? pair.p.at : r?.at, of: pair ? ORDER.length : r?.steps?.length, hidden: document.hidden, lock: W.lock, ...more }; };
const save = () => { if (r.phase !== 'state') { r.lived = performance.now(); canvas(); } r.sums = { ...M.sums }; write(id, r); say(); };

// before the scene: a run that was cut off is shown first, or goes on
export async function before(place) {
  if (q.get('pair')) {
    pair = await begin(place, q); if (pair?.done) { window.__numbers = pair.p; return still(end2(place)); }   // (all is told already: the scene is not made)
  }
  id = place + (q.get('fit') === '0' ? ' without the light layer' : '') + (q.get('cook') === '1' ? ', cooked' : '') + (long ? ', full' : ''); const last = pair ? null : one(id), open = last && !last.done;
  // the switch of state opens a phone's page anew: the run goes on here (its last step, below)
  if (open && last.phase === 'state' && Date.now() - last.state.at < 300000) { r = last; if (r.full) r.lostBefore = r.memMost?.lost || 0; timer = setInterval(alive, 500); return; }
  let on = null;
  if (open && last.full) {
    const b = lastBeat(), during = last.phase, left = !!last.gone; if (left) last.gone = false; else last.deaths[last.at] = (last.deaths[last.at] || 0) + 1;
    const many = Object.values(last.deaths).reduce((p, n) => p + n, 0) >= 8; if (many || last.at === 0 && last.deaths[0] >= 2) { last.error ??= many ? 'the page died 8 times: given up' : 'the page died twice while opening'; last.done = true; write(id, last); r = last; }
    else if (auto || !last.steps || await ask(`<p>${left ? 'این اندازه‌گیری نیمه‌کاره ماند' : 'مرورگر صفحه را بست'}، هنگام «${last.phaseFa || 'باز شدن'}». از همان‌جا ادامه می‌دهد.<span class="en">${left ? 'The run was left' : 'The browser ended the page'} during “${during}”. It goes on from there.</span></p>`, [['ادامه · Go on', true], ['از آغاز · From the start', false, true]], { after: 8 })) { if (last.steps) { on = last; (on.reopened ||= []).push({ during, left, lived: b?.id === id ? Math.round(b.lived) : null }); on.lostBefore = on.memMost?.lost || 0; } }
    if (r) return still(finished());
  } else if (open && !auto) { const c = ask('<p>این صحنه دفعهٔ پیش نیمه‌کاره بسته شد. لطفاً این متن را کپی کنید و بفرستید. · Last time this scene was cut off: please copy this text.</p>', [['دوباره · Again', 1], ['صحنه‌های دیگر · Others', 0, true]]); panel().append(copyBox(await text())); if (!await c) { location.href = '../phone/'; return new Promise(() => {}); } }
  gone(); const t = performance.now(), s = speed(); skew = performance.now() - t; calls = { ...M.sums };   // (its time is not the page's)
  if (on) { r = on; r.speed.push(s); r.life = t; } else r = { when: Date.now(), build: BUILD, phase: 'loading', phases: {}, scripts: t, speed: [s], done: false, ...(long && { full: true, at: 0, visit: (last?.visit || 0) + 1 }) };
  if (long) save(); else if (!pair) note(); timer = setInterval(alive, 500); addEventListener('error', (e) => { r.error ??= String(e.message).slice(0, 200); }); W.start();
  W.onleave = () => { if (r.full && !r.done && r.phase !== 'state') { r.gone = true; write(id, r); } };
}
// a tool that drives wants to know the device too; asked for only when all is measured
const drivenEnd = async () => { window.__device = await device(); say({ done: true }); };
const still = async (p) => { document.getElementById('ld')?.remove(); await p; return new Promise(() => {}); };
const text = async () => `${deviceText(await device())}\n${textOf(id, one(id) || r)}`;

export async function run(getView, map, { clock = null, panel: mapPanel = () => null, place = null } = {}) {
  if (pair?.done) return; view = getView(); const first = performance.now() - skew; say();
  if (r.phase === 'state' && !r.full) { await arrived({ r, M, getView, mem }); return end(place); }
  if (r.full && r.reopened?.length && r.phase !== 'state') Object.assign(r.reopened.at(-1), { first: Math.round(first), at: r.line?.length });
  if (r.first == null) { r.first = first; const g = window.__ld?.got; if (g) r.stages = { build: Math.max(0, g.build - skew), first: g.first }; r.early = M.N.linked; r.split = split(M, first, skew, calls); const B = window.__ld; if (B?.report && B.t1) r.bar = { shown: B.report(500), row: B.row, behind: B.behind }; }   // (skew: the speed test runs in the build's time)
  if (!view) { r.error = 'no WebGL'; r.done = true; write(id, r); window.__numbers = r; return; }
  if (pair) { r.first = first; const p = await pairRun({ p: pair.p, r, M, W, getView, map, tick }); pair = { p, done: true }; clearInterval(timer); window.__numbers = p; return end2(p.place, place); }
  M.clock(view.renderer);
  if (q.get('drive') === 'both') { try { const { both } = await import('./numbers/both.js'); await both({ r, M, getView, map, clock, save }); } catch (e) { r.error ??= String(e?.stack || e).slice(0, 400); } return end(place); }   // (a scene beside its Rust side: /rust/)
  if (r.full) { try { await full({ r, M, W, getView, map, clock, panel: mapPanel, tick, save, mem }); } catch (e) { r.error ??= String(e).slice(0, 200); } return end(place); }
  const phase = async (k, line, f) => { r.phase = k; tick.say(line); note(); await frame(); const a = performance.now(); await f(); r.phases[k] = M.between(a, performance.now()); note(); }, x = view.explore;
  try {
    await phase('opening', '۱ از ۵: نمای آغاز…', () => wait(8000));
    if (x) {
      const t = performance.now(); await phase('going in', '۲ از ۵: رفتن به درون…', async () => { await x.start(); await frame(); await frame(); }); r.step = performance.now() - t;
      await phase('walking', '۳ از ۵: راه رفتن…', () => turn(x, 15, 0.25, true));
      await phase('turning', '۴ از ۵: چرخیدن…', async () => { await turn(x, 6, 1.6); const i = x.info(); x.look(i.yaw + Math.PI, 0); await wait(1500); });
      await phase('jumps', '۵ از ۵: رفتن به جای دیگر…', async () => {
        const to = (await map?.())?.areas?.filter((a) => a.built && a.goto?.pos) || [];
        for (const a of to.length ? [to[to.length >> 1], to[to.length - 1]] : []) { x.goto(a.goto.pos, a.goto.yaw ?? 0, a.goto.pitch ?? 0, { fly: a.goto.fly, level: a.goto.level }); await wait(6000); }
        if (!to.length) await turn(x, 6, 0.5, true);
      });
      await phase('standing', 'پایان: ایستاده…', () => wait(5000));
      if (!auto || q.get('without') === '1') { note(); r.mem = mem(); r.phase = 'without'; write(id, r); tick.say('چه چیزی کندش می‌کند؟ تا یک دقیقه…'); r.without = await without(M, view); }   // (not in every run of the test tools: it takes up to a minute more)
      if (other()) { note(); r.mem = mem(); tick.say('حالت دیگر…'); await change({ r, M, getView, save: () => write(id, r), mem }); view = getView(); }   // a place with two states: the switch, where one stands
    }
  } catch (e) { r.error ??= String(e).slice(0, 200); }
  return end(place);
}
function end(place) {
  tick.stop(); clearInterval(timer); if (r.phase !== 'state' && !r.full) { r.phase = 'end'; note(); } r.speed?.push(speed()); r.lock = W.lock; if (W.touched) r.touched = W.touched; if (W.out > 500) r.away = Math.round(W.out); r.done = true; canvas(); write(id, r); beat(null); W.stop(); return finished(place);
}
async function finished(place) {
  window.__numbers = r; if (auto) { gone(); return drivenEnd(); }
  if (r.full) { const { told: page } = await import('./numbers/tell.js'); panel('big').innerHTML = page(name(place), r); }
  else panel().innerHTML = `<p>تمام شد. لطفاً متن را کپی کنید و بفرستید.<span class="en">Done: please copy the text and send it.${r.split ? ` First picture ${(r.first / 1000).toFixed(1)} s${splitText(r.split)}` : ''}${r.away ? ' The page was out of sight for a while: not to be trusted.' : ''}</span></p>`;
  panel(r.full ? 'big' : '').append(copyBox(await text()), others());
}
async function end2(place, p) { tick.stop(); W.stop(); if (auto) { gone(); return drivenEnd(); } const b = panel('big'); b.innerHTML = pairTold(pair.p, name(p) || place); b.append(copyBox(`${deviceText(await device())}\n${pairText(pair.p)}`), others()); }
const others = () => { const a = document.createElement('a'); a.href = '../phone/'; a.textContent = 'همهٔ اندازه‌گیری‌ها · All measurings'; return a; };
export { M };
