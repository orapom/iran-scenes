// What a full run says, in grades: 0 good (inside the limits of docs/PERFORMANCE.md, numbers in budget.js), 1 middling (up to about half as much again), 2 bad. Works
// without a browser (tools/test-numbers.mjs). The limits marked * have none in that list; they are set here, 27 Dec 2026, from what the lighter scenes do.
import { BUDGET as B } from './budget.js';
const MB = 1048576, n1 = (x) => +x.toFixed(1), s = (ms) => n1(ms / 1000);
export const LIMITS = { first: [B.first, 22000], step: [10000, 16000], fps: [40, 26], jump: [4000, 9000] /* * */, stop: [B.stop, 1500], tris: [B.tris * 1000, 1.5 * B.tris * 1000], draws: [B.draws, 1.5 * B.draws], js: [8, 14], prog: [B.prog, 180], tex: [B.tex * MB, 1.5 * B.tex * MB], buf: [B.buf * MB, 1.5 * B.buf * MB], rb: [B.rb * MB, 1.5 * B.rb * MB], heap: [B.heapMax * MB, 1.4 * B.heapMax * MB], moved: [0.5, 3], slower: [0.1, 0.25] /* * */ };
export const grade = (k, x) => { if (x == null || Number.isNaN(x)) return null; const [a, b] = LIMITS[k]; return a > b ? (x >= a ? 0 : x >= b ? 1 : 2) : x <= a ? 0 : x <= b ? 1 : 2; };
const worst = (...g) => { const l = g.filter((x) => x != null); return l.length ? Math.max(...l) : null; }, mean = (l) => (l.length ? l.reduce((p, q) => p + q, 0) / l.length : null);
export const PARTS = ['stand', 'turn', 'walk', 'up'];
// pictures a second over all one did at a place, each part by its time
export const fpsOf = (p) => { const l = PARTS.map((k) => p[k]).filter(Boolean); const t = l.reduce((q, x) => q + x.s, 0); return t ? l.reduce((q, x) => q + x.fps * x.s, 0) / t : null; };

// what holds a place back, the heaviest first: [name, how far over its limit, fa, en]
export function reasons(p) {
  const m = p.mem || {}, w = p.walk || p.stand || {}, L = LIMITS, o = [], put = (k, x, most, fa, en) => { if (x > most) o.push([k, x / most, fa, en]); };
  const by = p.by?.[0]?.[1] > p.stop / 4 ? ` (${p.by[0][0]})` : ''; put('stop', p.stop, L.stop[0], `یک ایست ${n1(p.stop / 1000)} ثانیه‌ای${by}`, `a stop of ${n1(p.stop / 1000)} s${by}`); put('way', p.open, L.jump[0], `${n1(p.open / 1000)} ثانیه تا رسیدن`, `${n1(p.open / 1000)} s to get there`);
  put('shaders', p.made, 8, `${p.made} شیدر تازه`, `${p.made} new shaders`); put('triangles', w.tris, L.tris[0], `${Math.round(w.tris / 1000)} هزار مثلث`, `${Math.round(w.tris / 1000)}k triangles`); put('draws', w.draws, L.draws[0], `${Math.round(w.draws)} بار کشیدن`, `${Math.round(w.draws)} draws`);
  put('memory', Math.max(m.tex / L.tex[0], m.buf / L.buf[0], m.heap / L.heap[0]), 1, `حافظه (نقش‌ها ${Math.round(m.tex / MB)}، شکل‌ها ${Math.round(m.buf / MB)}، صفحه ${Math.round(m.heap / MB)} مگابایت)`, `memory (textures ${Math.round(m.tex / MB)}, shapes ${Math.round(m.buf / MB)}, page ${Math.round(m.heap / MB)} MB)`);
  put('script', w.js, L.js[0], `کار خود صفحه ${n1(w.js || 0)} میلی‌ثانیه در هر تصویر`, `script ${n1(w.js || 0)} ms a picture`); put('network', p.net?.bytes, 1.5 * MB, `${n1((p.net?.bytes || 0) / MB)} مگابایت از شبکه`, `${n1((p.net?.bytes || 0) / MB)} MB fetched`);
  if (!o.some((x) => !['memory', 'stop', 'way'].includes(x[0])) && grade('fps', fpsOf(p))) o.unshift(['card', 1, 'کارت گرافیک: سایه‌زنی نقطه‌ها، نه شمار مثلث‌ها', "the card's work on each point, not the number of triangles"]);
  return o.sort((a, b) => b[1] - a[1]);
}
// how bad a place was, to find the worst: few pictures, long stops, a long way there, or never there
export const badness = (p) => (p.died ? 100 : p.reached === false ? 50 : 0) + 40 / Math.max(4, fpsOf(p) ?? 40) + (p.stop || 0) / B.stop / 3 + (p.open || 0) / 4000 / 3;
export const worstPlace = (r) => (r.places || []).filter((p) => p.done || p.died || p.reached === false).sort((a, b) => badness(b) - badness(a))[0] || null;

// slower at the end than at the start: heat (the same small sum takes longer too), or memory that grew?
export function ageing(r) {
  if (!r.calm || !r.again) return null; const slower = 1 - r.again.fps / r.calm.fps, [a, b] = [r.speed?.[0], r.speed?.[r.speed.length - 1]], hot = a && b && a !== b ? Math.max(b.cpu / a.cpu, a.gpu && b.gpu - a.gpu > 2 ? b.gpu / a.gpu : 0) - 1 : null;
  const m0 = r.calm.mem, m1 = r.again.mem, grew = m0 && m1 ? { tex: (m1.tex - m0.tex) / MB, buf: (m1.buf - m0.buf) / MB, heap: (m1.heap - m0.heap) / MB } : null, big = grew && grew.tex + grew.buf + grew.heap > 150;
  return { slower, hot, grew, why: slower <= LIMITS.slower[0] ? 'none' : hot > 0.2 ? 'heat' : big ? 'memory' : 'unknown' };
}

// every part of the run: [grade, fa, en, figures]
export function verdicts(r) {
  const o = [], put = (g, fa, en, say) => { if (g != null) o.push([g, fa, en, say]); }, ps = (r.places || []).filter((p) => p.done), m = r.memMost || {}, W = ps.map((p) => p.walk).filter(Boolean), F = ps.map(fpsOf).filter((x) => x != null), J = ps.filter((p) => p.open != null).map((p) => p.open);
  put(grade('first', r.first), 'باز شدن', 'opening', r.first == null ? '' : `${s(r.first)} s`); put(grade('step', r.step), 'رفتن به درون', 'going in', r.step == null ? '' : `${s(r.step)} s`);
  if (F.length) put(worst(grade('fps', mean(F)), Math.min(1, grade('fps', Math.min(...F)))), 'گشتن در جاها', 'walking about', `${Math.round(mean(F))} (${Math.round(Math.min(...F))}-${Math.round(Math.max(...F))}) fps`);
  if (J.length) put(worst(grade('jump', mean(J)), Math.min(1, grade('jump', Math.max(...J)))), 'رفتن از جایی به جایی', 'jumps', `${s(mean(J))} (${s(Math.min(...J))}-${s(Math.max(...J))}) s`);
  const missed = (r.places || []).filter((p) => p.reached === false).length; if (missed) put(2, 'جاهایی که به آن‌ها نرسیدیم', 'places not reached', `${missed} of ${r.places.length}`);
  const stops = ps.map((p) => p.stop).filter((x) => x != null); if (stops.length) put(grade('stop', Math.max(...stops)), 'بلندترین ایست در جاها', 'longest stop at the places', `${Math.round(Math.max(...stops))} ms`);
  for (const [k, fa, en] of [['fly', 'پرواز', 'flying'], ['night', 'روز و شب', 'day and night'], ['weather', 'هوا', 'weather'], ['map', 'نقشه', 'map']]) { const p = r.phases?.[k]; if (p) put(worst(grade('fps', p.fps), grade('stop', p.worst)), fa, en, `${Math.round(p.fps)} fps, stop ${Math.round(p.worst)} ms`); }
  if (r.high?.length) { const H = r.high.filter((q) => q.fps), f = Math.min(...H.map((q) => q.fps)), t = Math.max(...H.map((q) => q.worst)); if (H.length) put(worst(f >= 30 ? 0 : f >= 20 ? 1 : 2, t <= 500 ? 0 : t <= 1000 ? 1 : 2), 'از بالای بلند', 'from high above', `at least ${Math.round(f)} fps, stop ${Math.round(t)} ms`); }
  put(worst(grade('tex', m.texMax), grade('buf', m.bufMax), grade('heap', m.heapMax), m.lost ? 2 : 0), 'حافظه', 'memory', m.texMax == null ? '' : `${Math.round(m.texMax / MB)} + ${Math.round(m.bufMax / MB)} + ${Math.round(m.heapMax / MB)} MB${m.lost ? ', LOST' : ''}`); put(grade('prog', m.prog), 'شیدرها', 'shaders', `${m.prog}`);
  if (W.length) put(grade('tris', Math.max(...W.map((w) => w.tris))), 'مثلث‌ها', 'triangles', `most ${Math.round(Math.max(...W.map((w) => w.tris)) / 1000)}k`);
  const a = ageing(r); if (a) put(grade('slower', a.slower), 'پایان در برابر آغاز', 'end against start', `${a.slower > 0 ? `${Math.round(a.slower * 100)}% slower` : 'no slower'}${a.why === 'none' ? '' : `, ${a.why}`}`);
  if (r.state?.ms) put(worst(r.state.moved == null ? 1 : grade('moved', r.state.moved), grade('first', r.state.ms)), 'تغییر حالت', 'change of state', `${s(r.state.ms)} s, moved ${r.state.moved == null ? 'to the set view' : `${n1(r.state.moved)} m`}`);
  const dead = Object.values(r.deaths || {}).reduce((p, q) => p + q, 0); if (dead) put(2, 'بسته شدن صفحه', 'the page died', `${dead} x`);
  return o;
}
// the whole: bad when what one does all the time is bad (or much else is), middling when something is bad or much is middling
const CORE = new Set(['opening', 'walking about', 'jumps', 'memory', 'the page died', 'places not reached']);
export const overall = (v) => { const bad = v.filter((x) => x[0] === 2), mid = v.filter((x) => x[0] === 1).length; return bad.some((x) => CORE.has(x[2])) || bad.length > 4 ? 2 : bad.length || mid > v.length / 3 ? 1 : 0; };
