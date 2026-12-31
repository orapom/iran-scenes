// A comparison in one go (?numbers=1&pair=cook or pair=pace, from a button on /phone/): the same short walk six times, the page opened anew by itself each time: a trial of each way,
// then A B B A, so that a phone growing hot weighs on both alike. Where it stands is kept in the browser (store.js, pairs): a page that dies goes on at the same run.
// Phones keep the shaders they have made, and a second run would find them ready: each run gives the shaders' result another name (salt), so each makes its own, as on a first visit.
import { frame, jump, now, turn, wait } from './moves.js';
import { pick } from './plan.js';
import { judge, ORDER, WAYS } from './judge.js';
import { fa } from './panel.js';
import { pairs } from './store.js';
import { BUILD } from './build.js';
const ONE = 75, TRIAL = 30;   // seconds a run takes, about
export const PAIR_MINUTES = Math.round((4 * ONE + 2 * TRIAL) / 60);

export const keyOf = (what, place) => `${what}, ${place}`;
const NOON = 'date=2026-12-22&time=12:00';
export function salted(n) {
  const P = globalThis.WebGL2RenderingContext?.prototype, was = P?.shaderSource; if (!was) return; const name = `pc_fragColor_${n.replace(/\W/g, '')}`;
  P.shaderSource = function (s, t) { return was.call(this, s, t.replace(/\bpc_fragColor\b/g, name)); };
}
const urlOf = (p) => { const [v] = ORDER[p.at]; return `?numbers=1&pair=${p.what}&${NOON}&salt=${p.when.toString(36)}${p.at}x${p.deaths?.[p.at] || 0}${v === 'b' ? `&${WAYS[p.what].query}` : WAYS[p.what].plain ? `&${WAYS[p.what].plain}` : ''}${p.auto ? '&auto=1' : ''}`; };
const go = (p) => { location.replace(urlOf(p)); return new Promise(() => {}); };   // (replace: the page left is not kept in memory for the way back)

// before the scene is made: where are we? Gives the pair when this page is to run, 'done' when all is told already; else the page goes elsewhere
export async function begin(place, q) {
  const what = q.get('pair'), key = keyOf(what, place); let p = pairs.one(key); if (!WAYS[what]) return null;
  if (q.get('start') === '1' || !p) { p = { what, place, at: 0, runs: [], deaths: {}, when: Date.now(), build: BUILD, auto: q.get('auto') === '1' }; pairs.write(key, p); return go(p); }
  if (p.at >= ORDER.length) return { p, done: true };
  if (p.began === p.at) {   // the page went away in the middle of this run
    const n = p.deaths[p.at] = (p.deaths[p.at] || 0) + 1; p.began = null; if (n >= 2 && !p.left) { p.runs[p.at] = { v: ORDER[p.at][0], trial: !!ORDER[p.at][1], died: true }; p.at++; } p.left = false; pairs.write(key, p); return p.at >= ORDER.length ? { p, done: true } : go(p);
  }
  const want = new URLSearchParams(urlOf(p)); if (['cook', 'pace', 'ahead', 'painted', 'salt'].some((k) => (want.get(k) || '') !== (q.get(k) || ''))) return go(p);
  p.began = p.at; pairs.write(key, p); addEventListener('pagehide', () => { if (p.began === p.at) { p.left = true; pairs.write(key, p); } }); return { p };
}

export async function pairRun({ p, r, M, W, getView, map, tick }) {
  const key = keyOf(p.what, p.place), [v, trial] = ORDER[p.at], view = getView(), x = view?.explore, left = () => { let s = 0; for (let k = p.at; k < ORDER.length; k++) s += ORDER[k][1] ? TRIAL : ONE; return s - (now() - r.first) / 1000; };
  const say = (t) => tick.say(`مقایسه، بار ${fa(p.at + 1)} از ${fa(ORDER.length)}${trial ? ' (آزمایشی)' : ''} · ${t}`, Math.max(5, left())), out = { v, trial: !!trial, first: r.first / 1000 }, fps = async (f) => { const a = now(); await f(); return M.between(a, now()); };
  await W.seen(); say('نمای آغاز…'); await wait(trial ? 4000 : 6000);
  if (!trial && x) {
    say('رفتن به درون…'); const t = now(); await x.start(); await frame(); await frame(); out.step = (now() - t) / 1000;
    say('راه رفتن…'); const w = await fps(() => turn(x, 20, 0.2, true)); out.walk = w.fps; const m = await map?.().catch(() => null);
    p.places ||= m ? pick(m, view.era, x.camera.position.toArray(), () => 0, 4).places.slice(1, 3).map((q) => ({ id: q.id, go: q.go })) : []; const J = [], A = [];   // (chosen once, the same in every run)
    for (const q of p.places) { say('رفتن به جای دیگر…'); const j = await jump(x, view, q.go, { rest: 1 }); if (j.reached) { J.push(j.open / 1000); A.push((await fps(() => turn(x, 8, 0.3, true))).fps); } }
    const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null); out.jump = mean(J); out.after = mean(A);
  }
  const n = M.N, late = M.frames.filter((f) => f[0] > r.first).map((f) => f[1]); out.stop = trial ? null : late.reduce((a, b) => Math.max(a, b), 0); out.tex = n.texMax / 1048576; out.heap = n.heapMax / 1048576; out.made = n.progMade; out.lost = n.lost; out.cpu = r.speed[0].cpu;
  out.waits = !!view?.renderer.getContext().__waits; out.cooked = !!window.__cooked; for (const k of Object.keys(out)) if (typeof out[k] === 'number') out[k] = +out[k].toFixed(2);
  if (W.out > 0) { out.hid = true; if (!(p.again ||= {})[p.at]) { p.again[p.at] = true; p.began = null; pairs.write(key, p); say('صفحه پنهان شده بود؛ این بار تکرار می‌شود'); await wait(2500); return go(p); } }
  p.runs[p.at] = out; p.at++; p.began = null; pairs.write(key, p); if (p.at >= ORDER.length) return p; say('صفحه خودش دوباره باز می‌شود…'); await wait(2500); return go(p);
}

const one = (x, u) => (u === 's' ? x.toFixed(1) : u === 'fps' ? x.toFixed(x < 20 ? 1 : 0) : Math.round(x)), UNIT = { s: 'ثانیه', fps: 'تصویر در ثانیه', ms: 'میلی‌ثانیه', MB: 'مگابایت' };
export function pairText(p) {
  const j = judge(p.what, p.runs), w = WAYS[p.what], L = [`== ${p.place}: ${w.en}, ${new Date(p.when).toISOString().slice(0, 16)}Z, build ${p.build || '?'}; A ${w.a[1]}, B ${w.b[1]}; in turn A B B A`];
  if (p.at < ORDER.length) L.push(`!! NOT FINISHED: ${p.at} of ${ORDER.length}`); if (j.empty) L.push(j.empty === 'cook' ? '!! nothing to compare: this device did not take the ready-made sheets' : '!! nothing to compare: this device can be asked whether a shader is ready, the pace is not used');
  L.push(`verdict: ${{ a: `A better (${w.a[1]})`, b: `B better (${w.b[1]})`, same: 'no difference larger than the spread', mixed: 'better in one, worse in another', none: 'none' }[j.best]}${j.lean ? `, leaning to ${j.lean.toUpperCase()}: run it once more` : ''}${j.few ? ' (fewer than two good runs of one way)' : ''}${j.hot > 0.2 ? `, the processor's speed changed by ${Math.round(j.hot * 100)}% between runs` : ''}${j.died.a + j.died.b ? `, the page died: A ${j.died.a}, B ${j.died.b}` : ''}`);
  for (const r of j.rows) L.push(`${r.en}: A ${r.A.map((x) => one(x, r.unit)).join(', ')} | B ${r.B.map((x) => one(x, r.unit)).join(', ')} ${r.unit}; ${r.d > 0 ? '+' : ''}${Math.round(r.part * 100)}%, ${r.spread == null ? 'spread unknown' : `spread ${one(r.spread, r.unit)}, ${r.sure ? 'LARGER THAN IT' : r.lean ? 'within it, but all runs of one way better' : Math.abs(r.d) > r.spread ? 'too small to matter' : 'within it'}`}`);
  const t = p.runs.filter((r) => r?.trial && !r.died); if (t.length) L.push(`trial openings: ${t.map((r) => `${r.v.toUpperCase()} ${one(r.first, 's')} s`).join(', ')}`); return L.join('\n');
}
export function pairTold(p, name) {
  const j = judge(p.what, p.runs), w = WAYS[p.what], win = j.best === 'a' ? w.a : w.b, say = (r) => `${r.fa} ${fa(one(r.better === 'a' ? r.a : r.b, r.unit))} ${UNIT[r.unit]} به جای ${fa(one(r.better === 'a' ? r.b : r.a, r.unit))}`;
  const line = j.empty === 'cook' ? 'این گوشی نقش‌های آماده را نگرفت؛ چیزی برای مقایسه نبود.' : j.empty === 'pace' ? 'این دستگاه خودش می‌گوید شیدر کی آماده است و این آهنگ در آن به کار نمی‌رود؛ چیزی برای مقایسه نبود.'
    : j.best === 'same' ? `تفاوتی بزرگ‌تر از پراکندگیِ بارهای برابر دیده نشد.${j.lean ? ` گرایشی به این سو هست: ${(j.lean === 'a' ? w.a : w.b)[0]}؛ برای اطمینان یک بار دیگر بیازمایید.` : ''}` : j.best === 'mixed' ? `در یکی بهتر و در دیگری بدتر: ${j.main.map((r) => `${r.better === 'a' ? w.a[0] : w.b[0]}، ${say(r)}`).join('؛ ')}.` : `بهتر: ${win[0]}. ${j.main.filter((r) => r.better === j.best).map(say).join('؛ ')}${j.main.length ? '؛ بیش از پراکندگی بارهای برابر.' : ''}${j.died.a + j.died.b ? ' صفحه با راه دیگر بسته شد.' : ''}`;
  return `<style>.np table{width:100%;border-collapse:collapse;font-size:.9em}.np td,.np th{border-top:1px solid #8883;padding:4px 3px;text-align:right;font-weight:400}.np .en{display:block;font-size:.8em;opacity:.72;direction:ltr;text-align:left}</style><div class="np"><p><b>${name}: ${w.fa}</b><span class="en">${w.en}</span></p><p>${line}${j.few ? ' (از یکی از دو راه کمتر از دو بارِ درست هست.)' : ''}${j.hot > 0.2 ? ' تندی پردازنده میان بارها عوض شده است؛ با گوشی خنک دوباره بیازمایید.' : ''}</p>
    <table><tr><th>اندازه</th><th>الف</th><th>ب</th><th>تفاوت</th><th>پراکندگی</th></tr>${j.rows.map((r) => `<tr><td>${r.fa}<span class="en">${r.en}, ${r.unit}</span></td><td>${fa(one(r.a, r.unit))}</td><td>${fa(one(r.b, r.unit))}</td><td>${r.sure ? '<b>' : ''}${r.better === 'b' ? 'ب بهتر، ' : r.better === 'a' ? 'الف بهتر، ' : ''}${fa(Math.round(Math.abs(r.part) * 100))}٪${r.sure ? '</b>' : ''}</td><td>${r.spread == null ? '؟' : fa(one(r.spread, r.unit))}</td></tr>`).join('')}</table><p><small>الف: ${w.a[0]}. ب: ${w.b[0]}. تنها آنچه پررنگ است از پراکندگی بزرگ‌تر است.</small></p></div>`;
}
