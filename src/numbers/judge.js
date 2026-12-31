// Which of two ways is better, from runs in turn (A B B A) on the same device: how far apart the two means are, against how far apart equal runs are. Two runs each tell a
// clear difference from chance, not a small one; so what is within the spread is called no difference. Works without a browser (tools/test-numbers.mjs).
export const WAYS = {
  cook: { fa: 'نقش‌های آماده', en: 'ready-made sheets', a: ['نقش‌ها همان‌جا کشیده می‌شوند', 'drawn on the phone'], b: ['نقش‌های آماده', 'ready-made sheets'], query: 'cook=1', plain: 'cook=0', by: ['first', 'walk', 'tex'] },
  pace: { fa: 'آهنگ ساختن شیدرها هنگام راه رفتن', en: 'the pace of shaders while walking', a: ['آرام: هنگام راه رفتن یکی در هر ۱٫۲ ثانیه', 'on: one in 1.2 s, as now'], b: ['بی‌درنگ: پشت سر هم', 'off: one after another'], query: 'pace=0', by: ['walk', 'jump', 'after'] },
  ahead: { fa: 'خواستن شیدرها از همان آغاز', en: 'shaders asked for ahead', a: ['شیدرها پس از ساخته شدن صحنه', 'asked for when the scene is built'], b: ['از همان آغاز باز شدن صفحه', 'as the page opens, by a list'], query: 'ahead=1', plain: 'ahead=0', by: ['first', 'walk', 'stop'] },
  painted: { fa: 'نقش‌هایی که کارگرها با Rust می‌کشند', en: 'sheets painted by workers', a: ['نقش‌ها در خود صفحه کشیده می‌شوند', 'drawn by the page'], b: ['کارگرها از روی دستورها می‌کشند', 'painted by workers from orders'], query: 'painted=1', plain: 'painted=0', by: ['first', 'walk', 'heap'] },
};
export const FIGURES = {   // [fa, en, unit, more is better?, the least that matters]
  first: ['نخستین تصویر', 'first picture', 's', false, 0.3], step: ['نخستین گام', 'first step', 's', false, 0.3], walk: ['راه رفتن', 'walking', 'fps', true, 1], jump: ['رسیدن به جای دیگر', 'a jump', 's', false, 0.2], after: ['پس از رسیدن', 'after a jump', 'fps', true, 1],
  stop: ['بلندترین ایست', 'longest stop', 'ms', false, 50], tex: ['نقش‌ها در حافظه', 'textures in memory', 'MB', false, 10], heap: ['حافظهٔ صفحه', "the page's memory", 'MB', false, 30],
};
export const ORDER = [['a', true], ['b', true], ['a'], ['b'], ['b'], ['a']];   // the first two open the page only: what the browser keeps from a visit is then there for both
const mean = (l) => l.reduce((p, q) => p + q, 0) / l.length, range = (l) => Math.max(...l) - Math.min(...l);

export function judge(what, runs) {
  const ok = runs.filter((r) => r && !r.trial && !r.died && !r.hid), of = (v) => ok.filter((r) => r.v === v), rows = [];
  for (const [k, [fa, en, unit, more, least]] of Object.entries(FIGURES)) {
    const A = of('a').map((r) => r[k]).filter((x) => x != null), B = of('b').map((r) => r[k]).filter((x) => x != null); if (!A.length || !B.length) continue;
    const a = mean(A), b = mean(B), spread = A.length > 1 || B.length > 1 ? Math.max(range(A), range(B)) : null, d = b - a, sure = spread != null && Math.abs(d) > spread && Math.abs(d) >= least && Math.abs(d) >= 0.03 * Math.abs(a);
    const apart = A.length > 1 && B.length > 1 && (Math.min(...A) > Math.max(...B) || Math.min(...B) > Math.max(...A));   // every run of one way better than every run of the other: a leaning, no proof
    rows.push({ k, fa, en, unit, a, b, d, lean: !sure && apart && Math.abs(d) >= least && Math.abs(d) >= 0.03 * Math.abs(a), part: a ? d / a : 0, spread, sure, better: d === 0 ? null : (d > 0) === more ? 'b' : 'a', A, B });
  }
  const say = WAYS[what].by, main = rows.filter((r) => say.includes(r.k) && r.sure), wins = new Set(main.map((r) => r.better)), died = { a: runs.filter((r) => r?.died && r.v === 'a').length, b: runs.filter((r) => r?.died && r.v === 'b').length };
  let best = main.length === 0 ? 'same' : wins.size === 1 ? main[0].better : 'mixed'; if (died.a !== died.b) best = died.a > died.b ? 'b' : 'a';
  const L = new Set(rows.filter((r) => say.includes(r.k) && r.lean).map((r) => r.better)), lean = best === 'same' && L.size === 1 ? [...L][0] : null;
  const cpu = ok.map((r) => r.cpu).filter(Boolean), few = of('a').length < 2 || of('b').length < 2, hot = cpu.length > 1 ? Math.max(...cpu) / Math.min(...cpu) - 1 : 0;
  // is there anything to compare at all on this device?
  const empty = what === 'cook' && of('b').length && !of('b').some((r) => r.cooked) ? 'cook' : what === 'pace' && ok.length && !ok.some((r) => r.waits) ? 'pace' : null;
  return { best: empty ? 'none' : best, rows, main, lean, died, few, hot, empty };
}
