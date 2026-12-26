// /phone/: which scene to measure on this device, and all that was found, to copy in one tap. Nothing is sent anywhere by itself.
import { PLACES } from '../places.js';
import { read, clear, device, deviceText, runText } from '../numbers/store.js';
import { copy } from '../numbers/copy.js';
const FIRST = ['alaeddin-hossein-shrine', 'persepolis-site', 'bishapur'], built = PLACES.filter((p) => p.built), main = FIRST.map((id) => built.find((p) => p.id === id)).filter(Boolean);
const COOKED = ['alaeddin-hossein-shrine'];   // measured with their drawn sheets fetched ready made as well (src/cooked.js)
const el = document.getElementById('m'), d = await device();
function paint() {
  const runs = read(), text = `${deviceText(d)}\n${Object.entries(runs).map(([k, v]) => runText(k, v)).join('\n')}`;
  const row = (p) => `<li><a href="../${p.id}/?numbers=1"><span>${p.fa.place}</span><small>${!runs[p.id] ? 'حدود دو دقیقه' : runs[p.id].done ? 'انجام شد ✓' : 'نیمه‌کاره بسته شد'}</small></a><a class="b" href="../${p.id}/?numbers=1&fit=0"><small>همان صحنه بدون لایهٔ سبک · without the light layer${runs[`${p.id} without the light layer`]?.done ? ' ✓' : ''}</small></a>${COOKED.includes(p.id) ? `<a class="b" href="../${p.id}/?numbers=1&cook=1"><small>همان صحنه با نقش‌های آماده · with ready-made sheets${runs[`${p.id}, cooked`]?.done ? ' ✓' : ''}</small></a>` : ''}</li>`;
  el.innerHTML = `<h1>صحنه‌ها روی این گوشی چطور کار می‌کنند؟</h1><p>یک صحنه را بزنید و حدود دو دقیقه دست نزنید؛ خودش راه می‌رود و اندازه می‌گیرد. اگر صفحه بسته شد، همین‌جا برگردید. در پایان متن را کپی کنید و بفرستید؛ چیزی خودبه‌خود فرستاده نمی‌شود.
    <span class="en">Tap a scene and leave it for two minutes: it walks and measures by itself. If the page dies, come back here. Then copy the text and send it; nothing is sent by itself.</span></p>
    <ul>${main.map(row).join('')}</ul><details><summary>صحنه‌های دیگر · Other scenes</summary><ul>${built.filter((p) => !main.includes(p)).map(row).join('')}</ul></details>
    <p><button type="button" data-c>کپی همهٔ متن · Copy</button><button type="button" class="q" data-x>پاک کردن · Clear</button></p><textarea readonly dir="ltr"></textarea>`;
  const t = el.querySelector('textarea'), c = el.querySelector('[data-c]'); t.value = text;
  c.onclick = async () => { c.textContent = (await copy(text, t)) ? 'کپی شد · Copied' : 'متن را دستی کپی کنید · Copy by hand'; };
  el.querySelector('[data-x]').onclick = () => { clear(); paint(); };
}
paint(); addEventListener('pageshow', (e) => { if (e.persisted) paint(); });
