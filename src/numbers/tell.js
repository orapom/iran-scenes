// The page at the end of a full run, in Persian (small English): a verdict for each part, the worst place and why, the pictures a second over the whole run with the places
// marked, the places one by one. Everything one sees here is worked out from what was written down (verdict.js), so /phone/ shows the same again later.
import { LIMITS, ageing, fpsOf, grade, overall, reasons, verdicts, worstPlace } from './verdict.js';
import { fa } from './panel.js';
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), WORD = [['خوب', 'good'], ['میانه', 'middling'], ['بد', 'bad']], SIGN = ['●', '◐', '○'];
const STYLE = `<style>.nt{--g0:#3fa77a;--g1:#c99a2e;--g2:#d4604f}.nt h2{font-size:1.15em;margin:.2em 0 .4em}.nt h3{font-size:1em;margin:1.1em 0 .3em}.nt table{border-collapse:collapse;width:100%;font-size:.92em}.nt td{padding:4px 2px;border-top:1px solid #8883;vertical-align:top}.nt td:last-child{direction:ltr;text-align:left;font-variant-numeric:tabular-nums;font-size:.9em;opacity:.85}
.nt i{font-style:normal;white-space:nowrap;font-weight:600}.nt .g0{color:var(--g0)}.nt .g1{color:var(--g1)}.nt .g2{color:var(--g2)}.nt small{opacity:.7}.nt svg{width:100%;height:auto;display:block;direction:ltr}.nt .en{display:block;font-size:.8em;opacity:.72;direction:ltr;text-align:left}</style>`;
const G = (g) => `<i class="g${g}">${SIGN[g]} ${WORD[g][0]}</i>`;

// pictures in each second of the run; the numbers above stand where a place begins
export function chart(r) {
  const L = r.line || []; if (L.length < 5) return ''; const W = 520, H = 120, T = 16, top = Math.max(60, Math.min(120, Math.max(...L))), X = (i) => i / (L.length - 1) * W, Y = (v) => T + (H - T) * (1 - Math.min(top, v) / top), step = Math.max(1, Math.ceil(L.length / W));
  let d = ''; for (let i = 0; i < L.length; i += step) { const q = L.slice(i, i + step); d += `${d ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(Math.min(...q)).toFixed(1)}`; }   // (the lowest of each step: stops must not vanish)
  const marks = (r.marks || []).map(([t, k]) => { const [w, i] = k.split(' '), x = X(Math.min(t, L.length - 1)).toFixed(1); return `<path d="M${x} ${T - 2}V${H}" stroke="currentColor" opacity="${w === 'place' ? 0.35 : 0.15}"/>${w === 'place' ? `<text x="${+x + 3}" y="11" font-size="11" fill="currentColor">${fa(+i + 1)}</text>` : ''}`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="Pictures a second over the run"><path d="M0 ${Y(LIMITS.fps[0])}H${W}" stroke="var(--g0)" stroke-dasharray="4 4"/><path d="M0 ${Y(LIMITS.fps[1])}H${W}" stroke="var(--g2)" stroke-dasharray="4 4"/>${marks}<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
    <small>تصویر در ثانیه، از آغاز تا پایان؛ شماره‌ها جاها هستند. خط‌چین بالا ${fa(LIMITS.fps[0])} (خوب)، پایین ${fa(LIMITS.fps[1])} (زیر آن بد).<span class="en">Pictures a second over the run; the numbers are the places below.</span></small>`;
}

export function told(name, r) {
  const v = verdicts(r), all = overall(v), w = worstPlace(r), why = w ? reasons(w) : [], a = ageing(r), away = r.reopened?.length, n = (x) => fa(Math.round(x));
  const HEAT = { heat: 'گوشی گرم شده است', memory: 'حافظه بزرگ شده است', unknown: 'علتش از این اندازه‌ها پیدا نیست' };
  const note = [r.hid?.length || r.places?.some((p) => p.hid) ? 'هنگام اندازه‌گیری صفحه مدتی پنهان بود؛ آن بخش‌ها درست نیستند · The page was hidden for a while: those parts are spoiled' : '', away ? `در این میان صفحه ${fa(away)} بار بسته شد و کار از همان‌جا ادامه یافت · The page went away and the run went on` : '', r.lock && r.lock !== 'held' ? 'بیدار نگه داشتن نمایشگر ممکن نشد · The screen could not be kept awake' : ''].filter(Boolean);
  return `${STYLE}<div class="nt"><h2>${esc(name)}: ${G(all)}</h2>${note.map((t) => `<p>${t}</p>`).join('')}
    <table>${v.map(([g, f, e, say]) => `<tr><td>${esc(f)} <small>${esc(e)}</small></td><td>${G(g)}</td><td>${esc(say)}</td></tr>`).join('')}</table>
    ${w ? `<h3>بدترین جا: ${esc(w.fa)}</h3><p>${w.died ? 'مرورگر دو بار صفحه را این‌جا بست.' : w.reached === false ? 'به این‌جا نرسیدیم.' : `این‌جا ${n(fpsOf(w))} تصویر در ثانیه دیده شد. ${why.length ? `سنگین‌تر از حد: ${why.map((q) => fa(q[2])).join('، ')}.` : 'چیزی از حد نگذشته است.'}`}<span class="en">Worst: ${esc(w.en)}. ${esc(why.map((q) => q[3]).join('; '))}</span></p>` : ''}
    ${a && a.why !== 'none' ? `<p>در پایان کندتر از آغاز است (${n(r.calm.fps)} به ${n(r.again.fps)}): ${HEAT[a.why]}.</p>` : ''}${r.back?.open ? `<p>برگشتن به جایی که دیده بودیم ${fa((r.back.open / 1000).toFixed(1))} ثانیه شد؛ بار نخست ${fa((r.back.first / 1000).toFixed(1))}.<span class="en">Back to a place already seen, against the first time.</span></p>` : ''}
    <h3>روند</h3>${chart(r)}${r.only ? '' : `<h3>جاها</h3>`}<table>${r.only ? '' : (r.places || []).map((p, i) => { const f = fpsOf(p); return `<tr><td>${fa(i + 1)}. ${esc(p.fa)} <small>${esc(p.en)}</small></td><td>${p.died ? G(2) : p.reached ? G(Math.max(grade('fps', f), grade('stop', p.stop), grade('jump', p.open))) : !p.done ? 'ناتمام' : G(2)}</td><td>${p.died ? 'the page died' : p.reached ? `${Math.round(f)} fps, ${(p.open / 1000).toFixed(1)} s, stop ${p.stop}` : p.done ? 'not reached' : ''}</td></tr>`; }).join('')}</table>
    ${r.left ? `<p><small>از نقشه ${fa(r.of)} جا را می‌شد رفت و ${fa(r.places.length)} تا برگزیده شد.</small></p>` : ''}</div>`;
}
