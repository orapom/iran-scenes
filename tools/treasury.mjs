// The treasury (/treasury/) as it is shipped: site/treasury.html with site/treasury.css inside and one link for every thing, hall by hall,
// written from src/treasury/halls/ and the parts' own `meta`; and the module `treasury:index` its script reads (cards and builders).
// How a thing gets in: src/lib/README.md, "The treasury". Used by tools/build.mjs and tools/make-treasury-pictures.mjs.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { HALLS } from '../src/treasury/halls/index.js';
import { LEFT_OUT } from '../src/treasury/left-out.js';
import { HIDDEN } from '../src/treasury/hidden.js';
import { byId, where } from '../src/places.js';

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PICS = 'site/treasury', file = (id, t) => `${id.replace(/\//g, '--')}-${t}.webp`;
export const num = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
// 0.135 -> 13.5 cm, 2.8 -> 2.8 m, in both languages
export function measure(s) {
  if (!s) return null; const m = Math.max(s.w, s.h, s.d) >= 1, r = (v) => (m ? (v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100) : v * 100 >= 10 ? Math.round(v * 100) : Math.round(v * 1000) / 10);
  const flat = Math.min(s.d, s.h) < 0.035 * Math.max(s.w, s.h, s.d), a = flat ? (s.d < s.h ? [s.w, s.h] : [s.w, s.d]) : [s.w, s.d, s.h], n = a.map(r);
  return { fa: `${n.map(num).join(' × ')} ${m ? 'متر' : 'سانتی‌متر'}`, en: `${n.join(' × ')} ${m ? 'm' : 'cm'}`, flat };
}

// every thing with all it needs: the hall's own words first, then the part's meta
export async function treasury(parts, { warn = console.warn } = {}) {
  const by = new Map(parts.map((p) => [p.meta.id, p])), seen = new Set(), halls = [], out = new Set(Object.keys(LEFT_OUT)); let pics = {}; try { pics = JSON.parse(readFileSync(`${PICS}/pictures.json`, 'utf8')); } catch { /* none made yet */ }
  const maps = new Map(), spot = async (t) => {   // where it stands in its scene: `at`, or the place on the scene's site map (`area`)
    if (t.at) return t.at; if (!t.area) return null; if (!maps.has(t.place)) maps.set(t.place, await import(`../src/scenes/${t.place}/sitemap.js`).then((m) => { const q = m.sitemap ?? m.default; return typeof q === 'function' ? q(t.era ?? 'today') : q; }, () => null));
    const a = maps.get(t.place)?.areas.find((q) => q.id === t.area); if (!a?.goto) { warn(`treasury: ${t.id}: no area "${t.area}" with a goto on the map of ${t.place}`); return null; } const g = a.goto; return [...g.pos, g.yaw ?? 0, g.pitch ?? 0, g.fly ? 1 : 0].map((v) => (v == null ? '' : Math.round(v * 100) / 100));
  };
  const known = new Set(); const placed = new Set(HALLS.flatMap((h) => h.things.flatMap((t) => [t.id, t.part])));
  for (const h of HALLS) {
    const list = [];
    const put = async (t) => {
      const p = by.get(t.part ?? t.id), m = p?.meta ?? {}, own = m.card ?? {}, q = { ...h.def, ...own, ...t }; if (seen.has(t.id)) return; seen.add(t.id); seen.add(t.part ?? t.id); if (HIDDEN[t.id] && !process.env.TREASURY_ALL) { known.add(t.id); return; }
      if (!q.name && !m.name) { warn(`treasury: ${h.id}: "${t.id}" has no name`); return; }
      if (!p && !t.make) { warn(`treasury: ${h.id}: no part "${t.id}"`); return; }
      q.name ??= m.name;  q.place ??= m.place; q.made ??= m.made; q.file = p?.file; q.part ??= p ? m.id : null; q.kind = m.kind; q.hall = h.id; q.at = await spot(q); if (h.wall && q.hung == null) q.hung = true; if (q.hung) q.slab ??= !!(q.lay === 'hang' || (q.panel && !q.panel.ball) || /^(text|slab|susa|tiles|kind|band)$/.test(q.make?.[0])) || undefined;   // (a plain rectangle: its shade is drawn soft, not thrown)
      if (q.docs) { const d = ['SOURCES.md', 'README.md'].map((f) => `${q.docs}/${f}`).find((f) => existsSync(f)); if (d) q.docs = d; else { warn(`treasury: ${t.id}: no SOURCES.md or README.md in ${q.docs}`); q.docs = null; } }
      q.pic = pics[t.id]; if (q.size === 'meta') q.size = m.size; if (!q.size && q.pic) { const [w, d, h] = q.pic.s; q.size = { w, d, h }; } q.size ??= m.size; list.push(q);
    };
    for (const t of h.things) await put(t);
    // what the scenes and libraries made since: by its kind, or by `show: { group, order }` in its meta
    for (const { meta: m } of parts) { if (seen.has(m.id) || placed.has(m.id) || out.has(m.id) || m.show === false) continue; if (m.show?.group ? m.show.group === h.id : h.kinds?.includes(m.kind)) { if (!pics[m.id]) { warn(`treasury: new in "${h.id}": ${m.id} has no picture yet: look at it, then tools/make-treasury-pictures.mjs, or name it in src/treasury/left-out.js`); if (!process.env.TREASURY_ALL) continue; } await put({ id: m.id, order: m.show?.order }); } }
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)); if (list.length) halls.push({ ...h, things: list });   // a hall whose things are all out of sight is closed
  }
  if (!process.env.TREASURY_ALL) for (const id of Object.keys(HIDDEN)) if (!known.has(id)) warn(`treasury: hidden.js names "${id}", which is in no hall`);
  return halls;
}

export const makers = (halls) => halls.flatMap((h) => h.things).map((t) => `  ${JSON.stringify(t.id)}: () => ${t.make ? `import('./src/treasury/make.js').then((m) => (ctx) => m.make(ctx, ${JSON.stringify(t.make)}))` : `import(${JSON.stringify('./' + t.file)}).then((m) => (ctx) => m.build(ctx))`},`).join('\n');
const CARD = ['id', 'part', 'name', 'about', 'age', 'maker', 'place', 'from', 'at', 'era', 'made', 'how', 'sources', 'inferred', 'text', 'hung', 'yaw', 'turn', 'pitch', 'lay', 'lamp', 'only', 'hide', 'box', 'look', 'room', 'gain', 'panel', 'scale', 'free', 'under', 'hang', 'seen', 'hall', 'size', 'high', 'moves', 'walk', 'walkFrom', 'short', 'source', 'docs', 'front', 'lead', 'cutout', 'slab', 'mirror'];
export function indexModule(halls) {
  const cards = {}; for (const h of halls) for (const t of h.things) { const c = cards[t.id] = {}; for (const k of CARD) if (t[k] != null) c[k] = t[k]; c.measure = measure(t.size); const p = byId(t.place); if (p) c.scene = { id: p.id, built: !!p.built, fa: p.card?.name?.fa || p.fa.place, en: p.card?.name?.en || p.en.place }; }
  return { cards: `export default ${JSON.stringify(cards)};`, makers: `export const MAKE = {\n${makers(halls)}\n};` };
}

const first = (x) => /^.*?[.؟?!](?=\s|$)/.exec(x)?.[0] ?? x;   // the first sentence
export function treasuryPage(tpl, halls) {
  const h1 = createHash('sha1'); if (existsSync(PICS)) for (const f of readdirSync(PICS).sort()) h1.update(readFileSync(`${PICS}/${f}`)); h1.update(readFileSync('site/fonts/markazi-text.woff2')); const rev = h1.digest('hex').slice(0, 8);
  const url = (id, t) => `url(./${file(id, t)}?v=${rev})`, places = new Map();
  const thing = (t, h) => {
    const p = byId(t.place), pl = p ? { fa: p.card?.name?.fa || p.fa.place, en: p.card?.name?.en || p.en.place } : t.from ?? null; if (p) places.set(p.id, pl); const q = t.pic; if (!q) return '';
    const grow = h.grow ?? 0.5, big = Math.pow(Math.max(q.h, q.w * (h.wall ? 0.4 : 0.3)) / (h.ref ?? 2), grow) / Math.max(q.h, q.w * (h.wall ? 0.4 : 0.3)), w = q.w * big, hh = q.h * big;   // the larger the larger, but softened: a wren is still seen beside a stork
    const find = [t.name.fa, t.name.en, pl?.fa, pl?.en, t.find].filter(Boolean).join(' ').toLowerCase();
    const say = t.lead && t.about ? { fa: first(t.about.fa), en: first(t.about.en) } : null, long = q.w / q.h > 3.4;
    return `<li class="thing${t.lead ? ' lead' : ''}${t.lead && long ? ' long' : ''}" data-place="${esc(p ? p.id : '')}" data-find="${esc(find)}"><a href="?thing=${esc(t.id)}" data-id="${esc(t.id)}" style="--w:${w.toFixed(3)};--h:${hh.toFixed(3)}"><span class="pic"><i style="--d:${url(t.id, 'day')};--n:${url(t.id, 'night')};inset:${q.m.map((v) => (-v * 100).toFixed(1) + '%').join(' ')}"></i></span><span class="cap"><b lang="fa">${esc(t.short?.fa ?? t.name.fa)}</b><em lang="en">${esc(t.short?.en ?? t.name.en)}</em>${say ? `<span class="say"><span lang="fa">${esc(say.fa)}</span><span lang="en">${esc(say.en)}</span></span>` : ''}</span></a></li>`;
  };
  const body = halls.map((h) => `<section class="hall${h.wall ? ' wall' : ''}${h.hangs ? ' wall hangs' : ''}${h.dim ? ' dim' : ''}${h.afloat ? ' wall afloat' : ''}" id="${h.id}" data-name="${esc(h.name.fa)}" aria-labelledby="t-${h.id}">
<header${h.open ? ` class="pict" style="--d:${url('hall--' + h.id, 'day')};--n:${url('hall--' + h.id, 'night')}"` : ''}><h2 id="t-${h.id}"><span lang="fa">${esc(h.name.fa)}</span><small lang="en">${esc(h.name.en)}</small></h2><p><span lang="fa">${esc(h.line.fa)}</span><span lang="en">${esc(h.line.en)}</span></p></header>
<ol class="row">${h.things.map((t) => thing(t, h)).join('\n')}</ol></section>`).join('\n');
  const css = readFileSync('site/treasury.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, ''), all = halls.flatMap((h) => h.things);
  const nav = halls.map((h) => `<li><a href="#${h.id}"><span lang="fa">${esc((h.short ?? h.name).fa)}</span><small lang="en">${esc((h.short ?? h.name).en)}</small></a></li>`).join('');
  const front = FRONT.map((id) => all.find((t) => t.id === id)).filter((t) => t?.pic).map((t) => { const q = t.pic; return `<a href="?thing=${esc(t.id)}" data-id="${esc(t.id)}" data-hall="${t.hall}" class="${t.hung ? 'hung' : ''}" style="--w:${q.w};--h:${q.h};--n:${url(t.id, 'night')}" aria-label="${esc(t.name.fa)} · ${esc(t.name.en)}"><i style="--d:${url(t.id, 'day')};--n:${url(t.id, 'night')};inset:${q.m.map((v) => (-v * 100).toFixed(1) + '%').join(' ')}"></i></a>`; }).join('');
  const opts = [...places].sort((a, b) => a[1].fa.localeCompare(b[1].fa, 'fa')).map(([id, n]) => `<option value="${id}">${esc(n.fa)} · ${esc(n.en)}</option>`).join('');
  const v = { css, body, nav, front, places: opts, rev, n: String(all.filter((t) => t.pic).length), nfa: num(all.filter((t) => t.pic).length) };
  return tpl.replace(/\{\{(css|body|nav|front|places|n|nfa)\}\}/g, (_, k) => v[k]).replace(/\{\{rev\}\}/g, rev);
}
// the things on the first ledge, all at one true scale
export const FRONT = ['persepolis-site/winged-man-bull', 'shared/persian-guard', 'shared/carpet-qashqai', 'nasir-al-mulk/orosi'];
