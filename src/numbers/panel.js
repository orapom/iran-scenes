// The run's own box over the picture: a small line while it goes on (what is being done, how long still), a card at the end or when something is asked.
import { copy } from './copy.js';
const CSS = `.nums{position:fixed;left:12px;right:12px;top:64px;z-index:60;max-width:560px;margin:auto;padding:12px 14px;border-radius:14px;background:#0f1417f2;color:#eef2ee;font:15px/1.7 system-ui,sans-serif;box-shadow:0 6px 30px #0008;box-sizing:border-box}
.nums.big{top:10px;bottom:10px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.nums.small{right:auto;max-width:230px;padding:6px 10px;font-size:12px;line-height:1.55;pointer-events:none}.nums p{margin:0 0 8px}.nums textarea{width:100%;height:26vh;box-sizing:border-box;font:11px/1.45 ui-monospace,monospace;background:#0006;color:inherit;border:1px solid #fff3;border-radius:8px;padding:8px}
.nums button,.nums a{display:inline-block;margin:8px 0 0 8px;padding:9px 16px;border-radius:99px;border:0;background:#e9c46a;color:#1a1a1a;font:600 14px system-ui,sans-serif;text-decoration:none}.nums a,.nums button.q{background:#fff2;color:inherit}
.nums .en{display:block;font-size:.8em;opacity:.72;direction:ltr;text-align:left}`;
let box = null;
export function panel(cls = '') { if (!box) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); box = document.createElement('div'); document.body.append(box); } const c = `nums ${cls}`; if (box.className !== c) { box.className = c; box.dir = 'rtl'; } return box; }
export function gone() { box?.remove(); box = null; }
export const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/(?<=[۰-۹])\.(?=[۰-۹])/g, '٫');
export const minutes = (s) => (s < 50 ? 'کمتر از یک دقیقه' : `حدود ${fa(Math.max(1, Math.round(s / 60)))} دقیقه`);

// the line while it runs: written anew once a second and only when it reads differently, so that the box costs the pictures nothing
export function ticker() {
  let what = '', end = 0, had = '', timer = 0; const paint = () => { const s = `${what}${end ? `؛ هنوز ${minutes((end - performance.now()) / 1000)}` : ''}`; if (s !== had) { had = s; panel('small').textContent = s; } };
  return { say(t, left = null) { what = t; end = left == null ? 0 : performance.now() + left * 1000; paint(); timer ||= setInterval(paint, 1000); }, stop() { clearInterval(timer); timer = 0; had = ''; } };
}
// a card: html, then buttons [[label, value, quiet?]]; gives the value of the one pressed; `after`: seconds until the first one presses itself
export function card(html, buttons = [], { after = 0, big = false } = {}) {
  const b = panel(big ? 'big' : ''); b.innerHTML = html; const row = document.createElement('div'); b.append(row);
  return new Promise((ok) => { let t = 0; const go = (v) => { clearInterval(t); ok(v); }; const made = buttons.map(([label, v, quiet]) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = label; if (quiet) e.className = 'q'; e.onclick = () => go(v); row.append(e); return e; });
    if (after && made[0]) { let n = after; const l = buttons[0][0], say = () => { made[0].textContent = `${l} (${fa(n)})`; }; say(); t = setInterval(() => { if (document.hidden) return; if (--n <= 0) go(buttons[0][1]); else say(); }, 1000); } });
}
export const copyBox = (text) => { const d = document.createElement('div'); d.innerHTML = '<textarea readonly dir="ltr"></textarea><button type="button">کپی متن · Copy</button>'; const [t, b] = d.children; t.value = text; b.onclick = async () => { b.textContent = (await copy(text, t)) ? 'کپی شد · Copied' : 'متن را دستی کپی کنید · Copy by hand'; }; return d; };
