// While a part that the visitor has jumped to is still being fetched and built, the picture dims behind a line that says so; it clears by itself.
export function veil(renderer) {
  let el = null, on = false, timer = 0;
  const make = () => { const h = renderer.domElement.parentElement; if (!h) return; el = document.createElement('div'); el.setAttribute('role', 'status'); el.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#0d0f12;color:#ece6d8;opacity:0;transition:opacity .45s ease;font:500 18px/1.6 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif;text-align:center'; h.append(el); };
  return {
    show(b, fa, en) {
      if (b === on) return; on = b; clearTimeout(timer);
      if (b) { if (!el) make(); if (!el) { on = false; return; } el.innerHTML = '<span lang="fa" dir="rtl"></span><small lang="en" style="opacity:.75;font-size:14px"></small>'; el.firstChild.textContent = fa; el.lastChild.textContent = en; el.getBoundingClientRect(); el.style.opacity = '1'; }
      else if (el) { el.style.opacity = '0'; const old = el; el = null; timer = setTimeout(() => old.remove(), 600); }
    },
    gone() { el?.remove(); el = null; },
  };
}
