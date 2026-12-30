// /rust/: a trial. One hall (the Nasir al-Mulk Mosque's west prayer hall) made and drawn twice, by Rust as WebAssembly and by JavaScript with three.js; both to open, and both measured in turn
// (A B B A) on the device the page is opened on. Nothing is sent anywhere. What we measured ourselves: site/rust/figures.json (tools/rust/measure.mjs).
import { copy } from '../numbers/copy.js';
import { ROWS, middle, textOf } from '../rust/figures.js';
const el = document.getElementById('m'), box = document.getElementById('frame'), q = new URLSearchParams(location.search), fa = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\.(?=[۰-۹])/g, '٫'), KEY = 'iran-scenes.rust';
let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* none */ }
const show = (v, r) => (v == null ? '<small>این مرورگر نمی‌گوید</small>' : `<bdi>${fa(r.say(v))}</bdi> ${r.unit}`);
// a: Rust, b: JavaScript; the better one in bold only where the difference is larger than that between equal runs
function table(runs) {
  const of = (by) => runs.filter((x) => x.by === by && x.workers !== false && !x.paint && !x.hands), row = (r) => { const A = of('rust').map(r.of).filter((v) => v != null), B = of('js').map(r.of).filter((v) => v != null), a = middle(A), b = middle(B), gap = (l) => { const s = l.slice().sort((x, y) => x - y), k = Math.floor(s.length / 5); return s.length > 1 ? s[s.length - 1 - k] - s[k] : 0; }   /* (of five and more runs the farthest out on either side left aside) */, sure = a != null && b != null && Math.abs(a - b) > Math.max(gap(A), gap(B), r.least), aBetter = (a < b) !== !!r.more; return `<tr><th scope="row">${r.fa}<small dir="ltr">${r.en}</small></th><td class="${sure && aBetter ? 'w' : ''}">${show(a, r)}</td><td class="${sure && !aBetter ? 'w' : ''}">${show(b, r)}</td></tr>`; };
  return `<div class="scroll"><table><thead><tr><th scope="col"></th><th scope="col">نسخهٔ Rust<small dir="ltr">Rust</small></th><th scope="col">نسخهٔ جاوااسکریپت<small dir="ltr">JavaScript</small></th></tr></thead><tbody>${ROWS.map(row).join('')}</tbody></table></div>`;
}
const ours = await (await fetch('figures.json')).json().catch(() => null);
function paint() {
  el.innerHTML = `<a class="back" href="../dev/">نقشهٔ جاها</a>
  <h1>یک شبستان، دو بار ساخته: با Rust و با جاوااسکریپت</h1>
  <p>این صفحه یک آزمایش است. شبستان غربی مسجد نصیرالملک شیراز اینجا دو بار ساخته و کشیده می‌شود: یک بار با زبان Rust که به وب‌اسمبلی برگردانده شده، یک بار با جاوااسکریپت و three.js. شکل‌ها، نقش‌ها، نورها، سایه‌ها و اندازهٔ تصویر در هر دو یکی است، تا دیده شود زبان برنامه چه فرقی می‌کند.
  <span class="en">A trial. The west prayer hall of the Nasir al-Mulk Mosque in Shiraz is made and drawn here twice: by Rust compiled to WebAssembly, and by JavaScript with three.js. Shapes, drawn sheets, lights, shadows and picture size are the same in both, to see what the language changes.</span></p>
  ${ours ? `<p><b>نتیجه تا اینجا:</b> روی یک گوشی اندرویدی واقعی، نسخهٔ Rust نخستین تصویر را در ۴٫۷ ثانیه نشان داد و نسخهٔ جاوااسکریپت در ۱۸٫۵ ثانیه؛ تصویر در ثانیه پس از آن در هر دو یکی بود. روی لپ‌تاپ فرقی که دیده شود نیست.
  <span class="en"><b>So far:</b> on a real Android phone the Rust side showed its first picture after 4.7 seconds, the JavaScript side after 18.5; the pictures a second afterwards were the same. On a laptop there is no difference one would see.</span></p>` : ''}
  <p><b>همهٔ یک جای بزرگ:</b> <a href="imam-reza/">حرم امام رضا (ع) با Rust و با جاوااسکریپت</a><span class="en"><b>A whole large place:</b> <a href="imam-reza/">the shrine of Imam Reza by Rust and by JavaScript</a></span></p>
  <div class="go"><a href="view/?by=rust">دیدن با Rust<small dir="ltr">Open: Rust</small></a><a href="view/?by=js">دیدن با جاوااسکریپت<small dir="ltr">Open: JavaScript</small></a></div>
  <p>همهٔ مسجد، با حیاط و ایوان‌ها، فقط با جاوااسکریپت هست: <a href="../nasir-al-mulk/">صحنهٔ کامل</a>.<span class="en">The whole mosque, with its court and iwans, exists in JavaScript only: <a href="../nasir-al-mulk/">the full scene</a>.</span></p>
  <h2>اندازه‌گیری روی همین دستگاه</h2>
  <p>چهار بار پشت سر هم باز می‌شود: اول Rust، سپس جاوااسکریپت، باز جاوااسکریپت و باز Rust؛ هر بار نزدیک یک دقیقه می‌ایستد، راه می‌رود و دور خود می‌چرخد. دست نزنید و صفحه را روشن نگه دارید. چیزی جایی فرستاده نمی‌شود.
  <span class="en">Opened four times in turn: Rust, JavaScript, JavaScript, Rust; about a minute each: standing, walking, turning. Leave it alone and keep the screen on. Nothing is sent anywhere.</span></p>
  <p><button id="run">شروع، حدود پنج دقیقه</button> ${kept ? '<button class="q" id="copy">رونوشت عددها</button>' : ''}</p><p id="now" role="status"></p>
  ${kept ? `${table(kept.runs)}<p><small>پررنگ یعنی فرق از پراکندگی دورهای یکسان بیشتر است.<span class="en">Bold: the difference is larger than that between equal runs.</span></small></p><textarea hidden></textarea>` : ''}
  ${ours?.devices?.length ? `<h2>آنچه خودمان اندازه گرفتیم</h2><p>میانهٔ شش دور برای هر نسخه، نوبتی. پررنگ یعنی فرق از پراکندگی دورهای یکسان بیشتر است.<span class="en">The median of six runs a side, in turn. Bold: the difference is larger than that between equal runs.</span></p>${ours.devices.map((d) => `<h3>${d.fa}</h3><p>${d.noteFa}<span class="en">${d.en}. ${d.noteEn}</span></p>${table(d.runs)}`).join('')}` : ''}
  ${ours?.why ? `<h2>فرق‌ها از کجا می‌آید؟</h2><ul>${ours.why.map(([a, b]) => `<li>${a}<span class="en">${b}</span></li>`).join('')}</ul>` : ''}
  <h2>چه هست و چه نیست</h2>
  <ul><li>در هر دو هست: دیوارها و طاق‌ها، دوازده ستون، کف، بیست‌ویک فرش و چهارده کناره، هفت پنجرهٔ رنگی و نورشان، چراغ‌ها، کتابخانه‌ها و صندلی‌ها، روز و شب، راه رفتن و پرواز در شبستان.<span class="en">In both: walls and vaults, twelve columns, floor, twenty-one rugs and fourteen runners, seven coloured windows and their light, lamps, bookcases and chairs, day and night, walking and flying inside the hall.</span></li>
  <li>در هیچ‌کدام نیست: حیاط، ایوان‌ها، خیابان، آسمان، آدم‌ها، ساعت روز و نقشه. از درِ باز فقط رنگی ساده دیده می‌شود.<span class="en">In neither: the court, iwans, street, sky, people, the clock of the day and the site map. The open door shows a plain colour.</span></li>
  <li>در نسخهٔ Rust، نقش‌ها را قلم خودمان می‌کشد نه قلم مرورگر؛ شکل‌ها تا آخرین رقم یکی است، نقش‌ها در لبه‌ها کمی فرق دارد (میانگین کمتر از ۴ از ۲۵۵).<span class="en">On the Rust side the sheets are drawn by a painter of our own, not the browser's: the shapes are equal to the last digit, the sheets differ a little at edges (mean under 4 of 255).</span></li>
  <li>عدد حافظهٔ برنامه در نسخهٔ Rust همهٔ حافظهٔ آن را می‌شمارد، اما مرورگر برای جاوااسکریپت آرایه‌های بیرون از حافظهٔ اصلی را نمی‌گوید؛ پس این دو عدد کاملاً هم‌جنس نیستند.<span class="en">The program's memory counts all of the Rust side's; for JavaScript the browser leaves out arrays kept outside its main heap, so the two figures are not quite of one kind.</span></li>
  <li>متن سایه‌زن‌ها در هر دو همان است، و هر دو با WebGL2 کشیده می‌شوند؛ WebGPU آزموده نشده.<span class="en">The shader texts are the same in both, and both draw through WebGL2; WebGPU was not tried.</span></li></ul>`;
  document.getElementById('run').onclick = () => all(); const c = document.getElementById('copy'); if (c) c.onclick = async () => { const a = el.querySelector('textarea'); a.value = textOf(kept); a.hidden = false; c.textContent = (await copy(a.value, a)) ? 'رونوشت شد' : 'خودتان رونوشت کنید'; };
}

// ---- the runs, one after the other, each in a page of its own that is thrown away afterwards
const device = () => ({ ua: navigator.userAgent, cores: navigator.hardwareConcurrency || null, memory: navigator.deviceMemory || null, dpr: devicePixelRatio, screen: [innerWidth, innerHeight] });
let stop = null;
function one(by, n, of, extra = '') {
  return new Promise((done, no) => {
    const f = document.createElement('iframe'), say = box.querySelector('p'), salt = Date.now().toString(36) + n; f.allow = 'fullscreen'; f.src = `view/?by=${by}&run=${salt}&keep=0${extra}`; box.hidden = false; box.prepend(f); say.textContent = `بار ${fa(n + 1)} از ${fa(of)}: ${by === 'rust' ? 'نسخهٔ Rust' : 'نسخهٔ جاوااسکریپت'}`;
    const end = (g, v) => { clearTimeout(late); removeEventListener('message', hear); f.src = 'about:blank'; setTimeout(() => { f.remove(); g(v); }, 1200); }, hear = (e) => { if (e.origin !== location.origin || e.source !== f.contentWindow || !e.data?.rust) return; if (e.data.rust === 'done' && e.data.run === salt) end(done, e.data.result); else if (e.data.rust === 'failed') end(no, new Error(e.data.why)); };
    const late = setTimeout(() => end(no, new Error('no end within four minutes')), 240000); addEventListener('message', hear); stop = () => end(no, new Error('stopped'));
  });
}
async function all() {
  const plan = q.get('plan') === 'split' ? [['rust', ''], ['js', ''], ['js', '&paint=rust'], ['rust', '&hands=1'], ['rust', '&hands=1'], ['js', '&paint=rust'], ['js', ''], ['rust', '']] : q.get('plan') === 'workers' ? [['rust', ''], ['js', ''], ['js', '&workers=0'], ['rust', '&workers=0']] : [['rust', ''], ['js', ''], ['js', ''], ['rust', '']], runs = [], more = q.get('night') === '1' ? '&night=1' : ''; let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen may go dark */ }
  const S = window.__measuring = { phase: '', at: 0, of: plan.length, done: false, get hidden() { return document.hidden; } };
  try { for (const [i, [by, x]] of plan.entries()) { S.at = i; S.phase = by + x; runs.push(await one(by, i, plan.length, x + more)); } kept = { when: new Date().toISOString(), device: device(), runs }; try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* not kept */ } window.__device = kept.device; window.__numbers = { rust: true, ...kept, text: textOf(kept) }; S.done = true; box.hidden = true; paint(); document.getElementById('now').textContent = 'تمام شد.'; }
  catch (e) { box.hidden = true; paint(); document.getElementById('now').textContent = e.message === 'stopped' ? 'اندازه‌گیری نیمه‌کاره پایان یافت.' : 'اندازه‌گیری ناتمام ماند: صفحه‌ای باز نشد یا بسته شد. دوباره بزنید.'; window.__numbers = { rust: true, runs, text: `not finished: ${e.message}` }; S.done = true; } finally { stop = null; lock?.release?.(); }
}
box.querySelector('button').onclick = () => stop?.();
paint(); if (q.get('auto') === '1') all();
