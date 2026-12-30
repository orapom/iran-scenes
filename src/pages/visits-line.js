// The plain line that says what is sent when a visitor leaves a scene, and why, with its switch (src/visits/may.js): on the main page and in a scene beside the sky's and weather's settings.
// null while nothing is sent anywhere (no receiver yet).
import { asked, isOn, there, turn } from '../visits/may.js';
const FA = 'برای این‌که بدانیم صحنه‌ها روی دستگاه‌های واقعی چگونه کار می‌کنند و کُندی‌ها را درست کنیم، هنگام رفتن از هر صحنه چند عدد فرستاده می‌شود: کدام صحنه و کدام نسخه، زمان باز شدن، روانی تصویر و جایی از صحنه که گیر کرده، پرش‌ها، حجم دریافت، خطاها، و نوع دستگاه (کارت گرافیک، هسته‌ها، حافظه، اندازهٔ صفحه، نوع خط). نام، نشانی اینترنتی (IP) و مکان شما ثبت نمی‌شود و کوکی هم در کار نیست.';
const EN = 'To learn how the scenes run on real devices and mend what is slow, a few figures are sent when you leave a scene: which scene and version, how long it took to open, how smoothly it ran and where in the scene it stuck, jumps, bytes fetched, errors, and the kind of device (graphics card, cores, memory, screen size, kind of line). Your name, IP address and location are not recorded, and there are no cookies.';
export function visitsLine() {
  if (!there()) return null; const el = document.createElement('div'), no = asked(); el.className = 'visits'; let on = !no && isOn();
  el.innerHTML = `<p lang="fa" dir="rtl">${FA}</p><p lang="en" dir="ltr">${EN}</p>${no ? '<p class="v-no" lang="fa" dir="rtl">مرورگر شما خواسته است دنبال نشود؛ پس چیزی فرستاده نمی‌شود. <span lang="en" dir="ltr">Your browser asks not to be followed: nothing is sent.</span></p>'
    : '<button type="button" role="switch"><span lang="fa" dir="rtl">فرستادن این عددها</span><span lang="en" dir="ltr">Send these figures</span><i aria-hidden="true"></i></button>'}`;
  const b = el.querySelector('button'), paint = () => b.setAttribute('aria-checked', on); if (b) { paint(); b.onclick = () => { turn(!on); on = isOn(); paint(); }; } return el;
}
