// The scene's own site map as the contents of its account (src/pages/about.js): it marks what one reads, and leads to the part that speaks of the place one clicks.
//   aboutMap(host, D, { lang, w, still, free(), go(id) }) → { read(section, now), scrolled(), pick(areaId) }
import { sitemapPanel, forEra } from '../lib/sitemap.js';
import { MAPS } from 'about:maps';

const re = (s) => new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
export async function aboutMap(host, D, { lang, w, still, free, go }) {
  const load = MAPS[D.id]; if (!load) throw new Error('this scene has no map');
  const parts = D.parts.map((p) => ({ ...p, re: p.areas.map(re) })), eras = D.eras.map((e) => e.id), layers = new Map();
  // the part that speaks of an area: the one that names it, before one that names a group it belongs to
  const partOf = (id) => parts.find((p) => p.areas.includes(id)) || parts.find((p) => p.re.some((r) => r.test(id)));
  const leads = (a, era) => { const p = partOf(a.id); if (p) return `part-${p.id}${p.states?.includes(era) ? `-${era}` : ''}`; return a.built ? 'what' : D.missing; };
  let era = D.opens, now = null, turn = 0, key = '', held = false, heldAt = 0, y0 = 0, t = 0, want = null;
  const onHand = () => { held = true; heldAt = performance.now(); y0 = scrollY; clearTimeout(t); };
  async function layer(e) {   // a map for each state, made when it is first asked for; states that share one map share its layer
    if (layers.has(e)) return layers.get(e); const { sitemap } = await load(e || 'today'); if (layers.has(e)) return layers.get(e); const m = e ? forEra(sitemap, e) : sitemap; for (const q of layers.values()) if (q.m === m) { layers.set(e, q); return q; }
    const el = document.createElement('div'); el.className = 'layer off'; host.append(el); const L = { m, el, panel: sitemapPanel(el, m, { embed: { lang, onHand, wheel: free, onPick: (a) => { held = false; go(leads(a, era)); } } }) }; layers.set(e, L); return L;
  }
  const drawn = (p) => new Promise((ok) => { const from = performance.now(), look = () => (p.drawn > 0 || p.mode === '2d' || performance.now() - from > 6000 ? ok() : setTimeout(look, 60)); look(); });
  async function set(ids, e, secs) {
    const my = ++turn, L = await layer(e); if (my !== turn) return; const swap = L !== now; paint(e); era = e;
    L.panel.show(ids && L.m.areas.map((a) => a.id).filter((id) => ids.some((r) => r.test(id))), { secs: swap || still ? 0 : secs }); if (!swap) return;
    if (now) await drawn(L.panel); if (my !== turn) return; now?.el.classList.add('off'); L.el.classList.remove('off'); now = L;
  }
  const targetOf = (sec) => { const p = sec?.dataset.part && parts.find((x) => x.id === sec.dataset.part), e = sec?.dataset.era || (p?.states && !p.states.includes(era) ? p.states[0] : era); return { ids: p ? p.re : null, e: eras.length ? (eras.includes(e) ? e : era) : null, key: `${p ? p.id : ''}|${eras.includes(e) ? e : era}` }; };
  function read(sec, at) {   // calmly: only when one has stayed in a section for a moment, and not while the visitor's hand is on the map
    const g = targetOf(sec); if (held && !at) return; if (g.key === want?.key && !at) return; want = g; clearTimeout(t); const act = () => { if (key === g.key && !at) return; key = g.key; set(g.ids, g.e, 0.9); }; if (at) act(); else t = setTimeout(act, 260);
  }
  // the states' switch
  host.hidden = false; const sw = document.createElement('div');
  if (D.eras.length > 1) { sw.className = 'states'; sw.dataset.overMap = ''; sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', w('وضعیت مکان', 'State of the place')); for (const e of D.eras) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.era = e.id; b.textContent = e.name; b.onclick = () => { onHand(); set(want?.ids, e.id, 0); key = ''; }; sw.append(b); } sw.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const B = [...sw.children], n = B[(B.indexOf(document.activeElement) + d + B.length) % B.length]; n.click(); n.focus(); }; host.append(sw); }
  const paint = (e) => { for (const b of sw.children) { b.setAttribute('aria-checked', b.dataset.era === e); b.tabIndex = b.dataset.era === e ? 0 : -1; } };
  await layer(era); await set(null, era, 0);
  return {
    read, get panel() { return now?.panel; }, get era() { return era; }, get key() { return key; }, get held() { return held; }, leads: (id) => { const a = now.m.areas.find((x) => x.id === id); return a && leads(a, era); },
    scrolled() { if (held && performance.now() - heldAt > 500 && Math.abs(scrollY - y0) > innerHeight * 0.3) { held = false; want = null; key = ''; } },
  };
}
