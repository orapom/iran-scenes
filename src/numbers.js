// ?numbers=1 on a scene's page: a run of about two minutes by itself (the opening view, going in, walking and turning, a jump on the map,
// flying), measured on the device it runs on. The numbers stay in this browser until the visitor copies them (/phone/). Written down every
// half second, so that a run the browser cut off (out of memory) can be read afterwards: then the page asks before it tries again.
import { meter } from './numbers/meter.js';
import { read, write, device, deviceText, runText } from './numbers/store.js';
import { copy } from './numbers/copy.js';
import { speed } from './numbers/speed.js';
import { without } from './numbers/without.js';

const q = new URLSearchParams(location.search), auto = q.get('auto') === '1';   // auto: a test tool drives, nothing is asked
const M = meter(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), frame = () => new Promise((r) => requestAnimationFrame(r));
let skew = 0, r = null, id = '', view = null, box = null;

const CSS = `.nums{position:fixed;left:12px;right:12px;top:64px;z-index:60;max-width:520px;margin:auto;padding:12px 14px;border-radius:14px;background:#0f1417f2;color:#eef2ee;font:14px/1.6 system-ui,sans-serif;box-shadow:0 6px 30px #0008}
.nums.small{right:auto;max-width:200px;padding:6px 10px;font-size:12px;pointer-events:none}.nums p{margin:0 0 8px}.nums textarea{width:100%;height:34vh;box-sizing:border-box;font:11px/1.45 ui-monospace,monospace;background:#0006;color:inherit;border:1px solid #fff3;border-radius:8px;padding:8px}
.nums button,.nums a{display:inline-block;margin:8px 0 0 8px;padding:9px 16px;border-radius:99px;border:0;background:#e9c46a;color:#1a1a1a;font:600 14px system-ui,sans-serif;text-decoration:none}.nums a{background:#fff2;color:inherit}`;
function panel(cls = '') { if (!box) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); box = document.createElement('div'); document.body.append(box); } box.className = `nums ${cls}`; box.dir = 'rtl'; return box; }
async function card(say, again) {
  const text = `${deviceText(await device())}\n${Object.entries(read()).map(([k, v]) => runText(k, v)).join('\n')}`, b = panel();
  b.innerHTML = `<p>${say}</p><textarea readonly dir="ltr"></textarea><button type="button" data-c>کپی متن · Copy</button>${again ? '<button type="button" data-a>دوباره · Again</button>' : ''}<a href="../phone/">صحنه‌های دیگر · Others</a>`;
  const t = b.querySelector('textarea'), c = b.querySelector('[data-c]'); t.value = text; c.onclick = async () => { c.textContent = (await copy(text, t)) ? 'کپی شد · Copied' : 'متن را دستی کپی کنید · Copy by hand'; };
  return new Promise((ok) => { const a = b.querySelector('[data-a]'); if (a) a.onclick = () => { b.remove(); box = null; ok(); }; });
}

const mem = () => { const n = M.N; return { tex: n.tex, texN: n.texN, texMax: n.texMax, buf: n.buf, bufN: n.bufN, bufMax: n.bufMax, rb: n.rb, heap: n.heap, heapMax: n.heapMax, prog: n.prog, sent: n.sent, lost: n.lost, pace: view?.fit?.pics?.stat.pace, small: view?.fit?.pics?.stat.small }; };
let told = 0;
function note() { if (!r || r.done || r.phase === 'state' || r.phase === 'without') return; r.lived = performance.now(); r.mem = mem(); const c = view?.canvas; if (c) r.canvas = `${c.width}x${c.height}${view.fit?.size.step ? `, moving in ${[1, 0.85, 0.72][view.fit.size.step]} of it` : ""}`; let w = null; for (const [t, ms] of M.frames) if (!w || ms > w.ms) w = { t, ms }; for (const l of M.long) if (!w || l.ms > w.ms) w = l; r.stop = w; if (performance.now() - told > 5000 || r.phase === 'end') { told = performance.now(); r.worst = M.worst(); r.sums = { ...M.sums }; } write(id, r); }

// before the scene: a run that was cut off is shown first
export async function before(place) {
  id = place + (q.get('fit') === '0' ? ' without the light layer' : '') + (q.get('cook') === '1' ? ', cooked' : ''); const last = read()[id];
  // the switch of state opens a phone's page anew: the run goes on here (its last step, below)
  if (last && !last.done && last.phase === 'state' && Date.now() - last.state.at < 300000) { r = last; setInterval(note, 500); return; }
  if (last && !last.done && !auto) await card('این صحنه دفعهٔ پیش نیمه‌کاره بسته شد. لطفاً این متن را کپی کنید و بفرستید. · Last time this scene was cut off: please copy this text.', true);
  const t = performance.now(), s = speed(); skew = performance.now() - t;   // (its time is not the page's)
  r = { when: Date.now(), phase: 'loading', phases: {}, scripts: t, speed: [s], done: false }; note(); setInterval(note, 500);
  addEventListener('error', (e) => { r.error ??= String(e.message).slice(0, 200); });
}

const press = (code, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code === 'KeyW' ? 'w' : code, bubbles: true }));
export async function run(getView, map) {
  view = getView(); if (view && r.phase === 'state') { await arrived(); return end(); }
  r.first = performance.now() - skew; { const g = window.__ld?.got; if (g) r.stages = { build: Math.max(0, g.build - skew), first: g.first }; r.early = M.N.prog; }   // (skew: the speed test runs in the build's time)
  if (!view) { r.error = 'no WebGL'; r.done = true; write(id, r); return; }
  M.clock(view.renderer); const p = panel('small');
  const phase = async (name, say, f) => { r.phase = name; p.textContent = say; note(); await frame(); const a = performance.now(); await f(); r.phases[name] = M.between(a, performance.now()); note(); };
  const x = view.explore, turn = async (s, rate, walk) => {   // walking on and looking round, `rate` radians a second
    const t0 = performance.now(); let last = t0; if (walk) press('KeyW', true);
    while (performance.now() - t0 < s * 1000) { await frame(); const t = performance.now(), i = x.info(), k = (t - t0) / 1000; x.look(i.yaw + rate * Math.min(0.1, (t - last) / 1000), 0.12 * Math.sin(k)); last = t; }
    if (walk) press('KeyW', false);
  };
  try {
    await phase('opening', '۱ از ۵: نمای آغاز…', () => wait(8000));
    if (x) {
      const t = performance.now(); await phase('going in', '۲ از ۵: رفتن به درون…', async () => { await x.start(); await frame(); await frame(); }); r.step = performance.now() - t;
      await phase('walking', '۳ از ۵: راه رفتن…', () => turn(15, 0.25, true));
      await phase('turning', '۴ از ۵: چرخیدن…', async () => { await turn(6, 1.6, false); const i = x.info(); x.look(i.yaw + Math.PI, 0); await wait(1500); });
      await phase('jumps', '۵ از ۵: رفتن به جای دیگر…', async () => {
        const to = (await map?.())?.areas?.filter((a) => a.built && a.goto?.pos) || [];
        for (const a of to.length ? [to[to.length >> 1], to[to.length - 1]] : []) { x.goto(a.goto.pos, a.goto.yaw ?? 0, a.goto.pitch ?? 0, { fly: a.goto.fly, level: a.goto.level }); await wait(6000); }
        if (!to.length) await turn(6, 0.5, true);
      });
      await phase('standing', 'پایان: ایستاده…', () => wait(5000));
      if (!auto || q.get('without') === '1') { note(); r.mem = mem(); r.phase = 'without'; write(id, r); p.textContent = 'چه چیزی کندش می‌کند؟ تا یک دقیقه…'; r.without = await without(M, view); }   // (not in every run of the test tools: it takes up to a minute more)
      const other = document.querySelector('.era button[aria-checked="false"]');   // a place with two states: the switch, where one stands
      if (other) {
        note(); r.mem = mem(); const i = x.info(); r.phase = 'state'; r.state = { at: Date.now(), from: view.era, pos: i.pos, before: r.stop }; p.textContent = 'حالت دیگر…'; write(id, r); await frame(); const was = view, t0 = performance.now(); other.click();
        while (getView() === was && performance.now() - t0 < 120000) await frame();   // (on a phone the page is gone by now)
        view = getView(); await arrived(t0);
      }
    }
  } catch (e) { r.error ??= String(e).slice(0, 200); }
  end();
}
// the other state is there: how long it took, the longest stop meanwhile, how far one was moved, what is in memory now
async function arrived(from = 0) {
  const s = r.state; s.ms = Date.now() - s.at; for (let n = 0; n < 40 && view.explore?.state !== 'on'; n++) await wait(100); await wait(4000); let w = 0; for (const [t, ms] of M.frames) if (t >= from) w = Math.max(w, ms); for (const l of M.long) if (l.t >= from) w = Math.max(w, l.ms);
  const i = view.explore?.info(); s.to = view.era; s.stop = w; s.moved = i?.state === 'on' ? Math.hypot(...i.pos.map((v, k) => v - s.pos[k])) : null; s.mem = mem();
}
function end() {
  const p = panel('small'); if (r.phase !== 'state') { r.phase = 'end'; note(); } r.speed?.push(speed()); r.done = true; write(id, r); window.__numbers = r;
  if (!auto) card('تمام شد. لطفاً متن را کپی کنید و بفرستید. · Done: please copy the text and send it.', false); else p.remove();
}
export { M };
