// /phone/: what to measure on this device (a scene, short or full; or two ways compared), and all that was found, to look at again and to copy in one tap. Nothing is sent
// anywhere by itself.
import { PLACES } from '../places.js';
import { read, clear, device, deviceText, pairs } from '../numbers/store.js';
import { textOf } from '../numbers/text.js';
import { copy } from '../numbers/copy.js';
import { MINUTES } from '../numbers/plan.js';
import { ORDER, WAYS } from '../numbers/judge.js';
import { PAIR_MINUTES, keyOf, pairText, pairTold } from '../numbers/pair.js';
import { told } from '../numbers/tell.js';
import { BUILD } from '../numbers/build.js';
import { fa } from '../numbers/panel.js';
const FIRST = ['alaeddin-hossein-shrine', 'persepolis-site', 'bishapur'], built = PLACES.filter((p) => p.built), main = FIRST.map((id) => built.find((p) => p.id === id)).filter(Boolean);
const COOKED = ['alaeddin-hossein-shrine'], NOON = 'date=2026-12-22&time=12:00';   // COOKED: scenes whose drawn sheets can be fetched ready made (src/cooked.js). At noon of one day, so that runs can be compared
const el = document.getElementById('m'), d = await device(), named = (id) => PLACES.find((p) => p.id === id)?.fa.place || id;
const state = (r, min) => (!r ? `حدود ${fa(min)} دقیقه` : r.done ? 'انجام شد ✓' : 'نیمه‌کاره ماند');
function paint() {
  const runs = read(), P = pairs.all(), all = [...Object.entries(runs).map(([k, v]) => textOf(k, v)), ...Object.values(P).map(pairText)], text = `${deviceText(d)}\n${all.join('\n')}`;
  const row = (p) => { const f = runs[`${p.id}, full`], min = f?.done && f.took ? Math.max(1, Math.round(f.took / 60)) : MINUTES; return `<li class="c"><b>${p.fa.place}</b><div><a href="../${p.id}/?numbers=1&${NOON}">کوتاه<small>${state(runs[p.id], 2)}</small></a><a href="../${p.id}/?numbers=1&full=1&${NOON}">کامل<small>${f && !f.done ? 'ادامه از جایی که ماند' : `${f ? 'انجام شد ✓، ' : ''}${f?.done ? '' : 'تا '}${fa(min)} دقیقه`}</small></a></div></li>`; };
  const pair = (what, id) => { const p = P[keyOf(what, id)], on = p && p.at < ORDER.length; return `<li class="c"><b>${WAYS[what].fa}</b><small>${named(id)}: ${WAYS[what].a[0]}، در برابر: ${WAYS[what].b[0]}<span class="en">${WAYS[what].en}</span></small><div><a href="../${id}/?numbers=1&pair=${what}${on ? '' : '&start=1'}">${on ? 'ادامه' : p ? 'دوباره' : 'مقایسه'}<small>${on ? `بار ${fa(p.at + 1)} از ${fa(ORDER.length)}` : `${p ? 'انجام شد ✓، ' : ''}حدود ${fa(PAIR_MINUTES)} دقیقه`}</small></a></div></li>`; };
  const seen = Object.entries(runs).filter(([, r]) => r.full && r.steps).map(([k, r]) => [named(k.replace(/, full$/, '').replace(/ without.*|, cooked/, '')), told(named(k.replace(/, full$/, '').replace(/ without.*|, cooked/, '')), r)]), cmp = Object.values(P).filter((p) => p.at >= ORDER.length).map((p) => [`مقایسه: ${WAYS[p.what].fa}`, pairTold(p, named(p.place))]);
  el.innerHTML = `<h1>صحنه‌ها روی این گوشی چطور کار می‌کنند؟</h1><p>یکی را بزنید و تا پایان دست نزنید؛ خودش راه می‌رود و اندازه می‌گیرد. اگر صفحه بسته شد، همین‌جا برگردید و دوباره بزنید: از همان‌جا ادامه می‌دهد. چیزی خودبه‌خود فرستاده نمی‌شود.
    <span class="en">Tap one and leave it: it walks and measures by itself. If the page dies, come back and tap again: it goes on from there. Nothing is sent by itself. “Full” is a tour over up to ten places.</span></p>
    <ul>${main.map(row).join('')}</ul><details><summary>صحنه‌های دیگر · Other scenes</summary><ul>${built.filter((p) => !main.includes(p)).map(row).join('')}</ul></details>
    <h2>مقایسهٔ دو راه</h2><p>صفحه شش بار خودش باز می‌شود و در پایان می‌گوید کدام بهتر است.<span class="en">The page opens itself six times and says at the end which way is better.</span></p><ul>${COOKED.map((id) => pair('cook', id)).join('')}${pair('pace', main[0].id)}</ul><details><summary>آهنگ شیدرها در صحنه‌های دیگر · The pace in other scenes</summary><ul>${built.filter((p) => p !== main[0]).map((p) => pair('pace', p.id)).join('')}</ul></details>
    ${seen.length + cmp.length ? `<h2>نتیجه‌ها</h2>${[...seen, ...cmp].map(([n, h]) => `<details class="r"><summary>${n}</summary>${h}</details>`).join('')}` : ''}
    <p><button type="button" data-c>کپی همهٔ متن · Copy</button><button type="button" class="q" data-x>پاک کردن · Clear</button></p><textarea readonly dir="ltr"></textarea><p class="en">${BUILD ? `Build ${BUILD}` : ''}</p>`;
  const t = el.querySelector('textarea'), c = el.querySelector('[data-c]'), x = el.querySelector('[data-x]'); t.value = text;
  c.onclick = async () => { c.textContent = (await copy(text, t)) ? 'کپی شد · Copied' : 'متن را دستی کپی کنید · Copy by hand'; };
  x.onclick = () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'همه پاک شود؟ دوباره بزنید · Sure?'; return; } clear(); paint(); };
}
paint(); addEventListener('pageshow', (e) => { if (e.persisted) paint(); });
