// The full run (?numbers=1&full=1): the opening, a tour over the scene's own site map (plan.js), flying, day and night, weather, the map, the opening place again, a place
// seen before, the other state. Each step is written down when it is done, so that a page the browser ends goes on at that step when it is opened again; a step it
// died in twice is left out and said.
import { frame, jump, now, turn, wait } from './moves.js';
import { lasts, pick, stepsOf, TAKES, weigher } from './plan.js';
import { fa } from './panel.js';
import { arrived, change, other } from './state.js';
import { high } from './high.js';
const NAME = { opening: 'نمای آغاز', in: 'رفتن به درون', fly: 'پرواز', high: 'از بالای بلند', night: 'روز و شب', weather: 'هوا', map: 'نقشه', again: 'نمای آغاز، بار دوم', back: 'برگشتن به جایی که دیده شد', state: 'تغییر حالت' };
const TAU = Math.PI * 2, cut = (b) => b && { s: +b.s.toFixed(1), fps: +b.fps.toFixed(1), p95: Math.round(b.p95), worst: Math.round(b.worst), js: +b.js.toFixed(1), gpu: b.gpu == null ? null : +b.gpu.toFixed(1), draws: Math.round(b.draws), tris: Math.round(b.tris) };

export async function full({ r, M, W, getView, map, clock, panel, tick, save, mem }) {
  let view = getView(), sec = 0; const x = view.explore, sitemap = await map?.().catch(() => null), eye = view.explore ? x.camera.position.toArray() : [0, 0, 0], has = { clock: !!clock, map: !!(sitemap && x), eras: !!other() && !!x };
  const small = () => { const m = mem(), q = (r.memMost ||= {}); for (const k of ['texMax', 'bufMax', 'heapMax', 'rb', 'prog']) q[k] = Math.max(q[k] || 0, m[k] || 0); q.lost = (r.lostBefore || 0) + m.lost; return { tex: m.tex, buf: m.buf, heap: m.heap, prog: m.prog }; };
  const line = () => { const to = Math.floor(now() / 1000), S = M.seconds(sec); for (let k = 0; k < to - sec; k++) r.line.push(S[k] || 0); sec = to; };   // pictures in each second, over all the pages the run has had
  const during = async (name, f) => { const a = now(); await f(); const b = cut(M.between(a, now())); if (name) r.phases[name] = b; return b; };
  // the places: chosen as soon as the map is there, the fullest once one is in (its things have been drawn then)
  const plan = (weight) => { const p = has.map ? pick(sitemap, view.era, eye, weight) : { places: [], of: 0, left: 0 }; r.places = p.places; r.of = p.of; r.left = p.left; r.steps = x ? stepsOf(r.places, has, r.only) : ['opening', has.clock && 'night', has.clock && 'weather', 'again'].filter(Boolean); };
  if (!r.steps) { if (new URLSearchParams(location.search).get('high') === '1') r.only = 'high'; r.line = []; r.marks = []; r.deaths = {}; plan(); r.told = Math.round(lasts(r.steps)); }
  let spent = 0, meant = 0; const left = (k) => { const slow = meant > 40 ? Math.min(2.5, Math.max(0.7, spent / meant)) : 1; return lasts(r.steps.slice(r.at), slow) - (k || 0); };
  const n = () => `${fa(r.at + 1)} از ${fa(r.steps.length)}`; let begun = 0; const say = (t) => tick.say(`${n()} · ${t}`, Math.max(5, left((now() - begun) / 1000)));

  const DO = {
    async opening() {
      say('نمای آغاز…'); await during('opening', () => wait(8000));
      let had = M.N.progMade, t = now(); const t0 = t; while (now() - t0 < 14000 && now() - t < 2500) { await wait(200); if (M.N.progMade !== had) { had = M.N.progMade; t = now(); } }   // until no new shader comes: what the end is compared with
      r.calm = { ...await during('', () => wait(5000)), mem: small() };
    },
    async in() { say('رفتن به درون…'); const t = now(); await during('going in', async () => { await x.start(); await frame(); await frame(); }); r.step = now() - t; await wait(1500); if (has.map) { plan(await weigher(view.scene)); r.told = Math.round(lasts(r.steps)); } },
    async place(i) {
      const p = r.places[i], a = now(), made = M.N.progMade, hid = W.out; p.at = r.line.length; const name = p.fa || p.en;
      say(`«${name}»: رفتن…`); const j = await jump(x, view, p.go); Object.assign(p, { open: j.open && Math.round(j.open), whole: j.whole && Math.round(j.whole), reached: j.reached, off: j.off, say: j.say });
      p.jump = cut(M.between(a, now())); p.madeJump = M.N.progMade - made;
      if (j.reached) {
        say(`«${name}»: ایستادن…`); p.stand = await during('', () => wait(3000)); say(`«${name}»: یک دور چرخیدن…`); p.turn = await during('', () => turn(x, 6, TAU / 6));
        say(`«${name}»: راه رفتن…`); p.walk = await during('', async () => { p.walked = Math.round(await turn(x, 15, 0.2, true)); }); say(`«${name}»: نگاه به بالا…`); p.up = await during('', () => turn(x, 3, 0.3, false, { up: 1.05 })); x.look(x.info().yaw, 0);
      }
      const b = now(); p.made = M.N.progMade - made; p.net = M.fetched(a, b); p.mem = small(); p.stop = Math.round(Math.max(0, ...M.frames.filter((q) => q[0] >= a && q[0] < b).map((q) => q[1]))); p.by = M.worst(1, a, b)[0]?.by?.map(([k, v]) => [k, Math.round(v)]); if (W.out > hid) p.hid = Math.round(W.out - hid); p.done = true;
    },
    async fly() {
      const at = x.info().pos, to = [...r.places].filter((p) => p.reached).sort((a, b) => Math.hypot(b.go.pos[0] - at[0], b.go.pos[2] - at[2]) - Math.hypot(a.go.pos[0] - at[0], a.go.pos[2] - at[2]))[0]?.go.pos || [0, 0, 0];
      say('پرواز بر فراز همه…'); r.flown = 0; await during('fly', async () => { x.setFly(true); await wait(2500); x.look(Math.atan2(at[0] - to[0], at[2] - to[2]), -0.3); r.flown = Math.round(await turn(x, 12, 0.06, true, { fast: true, up: -0.3 })); }); x.setFly(false); await wait(2500);
    },
    async high() {
      const stat = (a, b) => ({ most: Math.max(0, ...M.frames.filter((q) => q[0] >= a && q[0] < b).map((q) => q[4])) });   // (triangles of the heaviest single picture)
      await during('high', async () => { r.high = await high({ x, view, places: r.places, say, during, stat }); });
    },
    async night() {
      const dark = clock.get().sunAlt < -4, made = M.N.progMade; say(dark ? 'شب به روز…' : 'روز به شب…'); await during('night', async () => { clock.jump(dark ? 'day' : 'night'); await wait(9000); });
      say('و برگشت…'); await during('back to day', async () => { clock.jump(dark ? 'night' : 'day'); await wait(7000); }); r.phases.night.made = M.N.progMade - made; r.phases.night.from = dark ? 'night' : 'day';
    },
    async weather() {
      const { offered, presetOf } = await import('../lib/weather.js').then(async (w) => ({ ...w, presetOf: (await import('../lib/sky.js')).presetOf })), can = offered(clock.place, presetOf(clock.place)), kind = ['rain', 'snow', 'fog', 'mist', 'haze'].find((k) => can[k]); if (!kind) { r.weather = 'none offered'; return; }
      const made = M.N.progMade, t = now(); let ready = null; say('هوا عوض می‌شود…'); await during('weather', async () => { clock.set({ weather: kind }); await wait(300); while (clock.get().waiting && now() - t < 20000) await wait(100); ready = clock.get().waiting ? null : now() - t; await wait(8000); });
      Object.assign(r.phases.weather, { kind, ready: ready && Math.round(ready), made: M.N.progMade - made }); clock.set({ weather: 'fair' }); await wait(3000);
    },
    async map() { const p = panel(); if (!p) { r.nomap = true; return; } say('نقشه: باز و بسته…'); await during('map', async () => { p.open('mini'); await wait(4000); p.open('full'); await wait(5000); p.close(); await wait(1500); }); },
    async again() {
      say('دوباره نمای آغاز…'); if (x) { x.exit(); const t = now(); while (x.state !== 'off' && now() - t < 12000) await frame(); } await wait(3000); r.again = { ...await during('', () => wait(6000)), mem: small() };
    },
    async back() {
      await x.start(); const p = r.places.find((q) => q.reached); if (!p) return; say(`دوباره «${p.fa || p.en}»…`); const made = M.N.progMade, j = await jump(x, view, p.go), w = await during('', () => turn(x, 5, TAU / 6)); r.back = { id: p.id, first: p.open, open: j.open && Math.round(j.open), fps: w.fps, made: M.N.progMade - made };
    },
    async state() { say('حالت دیگر…'); small(); line(); await change({ r, M, getView, save, mem }); },
  };

  if (r.phase === 'state' && r.state && r.state.ms == null) { say('حالت دیگر…'); await arrived({ r, M, getView, mem }); small(); r.at++; line(); }
  else if (r.at > 1 && x && !['again', 'back'].includes(r.steps[r.at])) { say('ادامه از همان‌جا…'); const t = now(); await x.start(); r.reopened.at(-1).step = Math.round(now() - t); }
  for (; r.at < r.steps.length; r.at++) {
    const [k, i] = r.steps[r.at].split(' '); await W.seen(); line(); r.phase = k === 'place' ? `place ${+i + 1}, ${r.places[i].en}` : k; r.phaseFa = k === 'place' ? r.places[i].fa : NAME[k]; r.marks.push([r.line.length, r.steps[r.at]]); save(); begun = now(); const hid = W.out;
    if (k === 'place' && r.deaths[r.at] >= 2) { r.places[i].died = true; continue; }
    if (r.deaths[r.at] >= 2) { (r.skipped ||= []).push(k); continue; }
    try { await DO[k](+i); } catch (e) { r.error ??= `${k}: ${String(e).slice(0, 160)}`; }
    if (W.out > hid && k !== 'place') (r.hid ||= []).push(k); spent += (now() - begun) / 1000; meant += TAKES[k]; line(); small(); r.took = (r.took || 0) + Math.round((now() - begun) / 1000); view = getView();
  }
  small(); line();
}
