// The map's words, Persian first, English second; and small helpers for text.
export const T = {
  map: 'نقشه', mapEn: 'Site map', grow: 'بزرگ کردن نقشه · Larger map', shrink: 'کوچک کردن · Smaller', close: 'بستن نقشه · Close',
  notBuilt: 'هنوز ساخته نشده', notBuiltEn: 'not built yet', built: 'ساخته شده', builtEn: 'built', shell: 'فقط پوسته ساخته شده', shellEn: 'shell only', shellTip: 'فقط بیرون یا کف آن ساخته شده', shellTipEn: 'only its outside or floor is built', go: 'برو به', goEn: 'Go to', goBtn: 'برو', goBtnEn: 'Go', here: 'شما اینجایید', hereEn: 'you are here', set: 'نمای صحنه',
  floors: 'طبقه‌ها · Floors', whole: 'همه', wholeEn: 'Whole', noExplore: 'این صحنه هنوز گردش ندارد', noExploreEn: 'this scene cannot be explored yet',
  flat: 'نقشهٔ تخت از بالا · Flat plan', deep: 'نقشهٔ سه‌بعدی · 3D map', apart: 'جدا کردن طبقه‌ها · Pull the floors apart', turnN: 'شمال رو به بالا · North up', turnMe: 'چرخش با نگاه شما · Turn with you',
  goal: 'مقصد', goalEn: 'Goal', setGoal: 'مقصد کن', setGoalEn: 'Set goal', dropGoal: 'پاک کردن مقصد · Clear the goal', arrived: 'رسیدید', arrivedEn: 'you are there', parts: 'جاهای این نقشه · Places on this map',
  tips: 'برای جابه‌جایی بکشید؛ راست‌کلیک و کشیدن می‌چرخاند؛ نگه داشتن روی یک جا مقصد می‌گذارد', tipsEn: 'Drag to move, right-drag to turn, hold on a place to set a goal',
};
export const KIND = {
  building: ['ساختمان', 'building'], tower: ['برج', 'tower'], wall: ['دیوار', 'wall'], gate: ['دروازه', 'gate'], room: ['اتاق', 'room'], hall: ['تالار', 'hall'], iwan: ['ایوان', 'iwan'], court: ['حیاط', 'court'],
  terrace: ['سکو', 'terrace'], garden: ['باغ', 'garden'], park: ['دشت و پارک', 'open ground'], hill: ['تپه', 'hill'], water: ['آب', 'water'], stair: ['پلکان', 'stair'], street: ['خیابان', 'street'], path: ['راه', 'path'], roof: ['بام', 'roof'], area: ['محدوده', 'area'],
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const faN = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
export const metres = (m) => { const v = m < 20 ? Math.round(m) : m < 1000 ? Math.round(m / 5) * 5 : Math.round(m / 100) / 10; return m < 1000 ? [`${faN(v)} متر`, `${v} m`] : [`${faN(v)} کیلومتر`, `${v} km`]; };
const I = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  map: I('<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'), grow: I('<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>', 16), shrink: I('<path d="M9 4v5H4M15 20v-5h5M4 4l5 5M20 20l-5-5"/>', 16), close: I('<path d="M6 6l12 12M18 6L6 18"/>', 16),
  up: I('<path d="M12 3l6.5 17L12 16l-6.5 4z"/>', 14), flat: I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 11h9M13 4v16"/>'), deep: I('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>'), apart: I('<path d="M12 3l8 3.5-8 3.5-8-3.5zM4 12l8 3.5 8-3.5M4 17.5L12 21l8-3.5"/>'), goal: I('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 16),
};
