// "About this place": the page behind the link on every scene, <id>/about/, made by tools/build.mjs from the place's own files:
//   places/<id>/about.js    written for visitors, Persian and English (format: places/_template/about.js); optional but wanted
//                           with citations [@key] and a list of references it is laid out as a scholarly text by tools/about-cited.mjs
//   places/<id>/README.md   its "What it is" section, used while there is no about.js
//   places/<id>/SOURCES.md  every table in it: photos by site, plans, books, data, with links, author and licence
// Two pages, one per language: <id>/about/ (Persian) and <id>/about/en/ (English); the page itself is site/about.html, site/about.css and src/pages/about.js.
// It shows no photo, only links. `node tools/about.mjs` lists the places that still have no about.js.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { ageLine, faNum } from '../src/pages/age.js';
import { where } from '../src/places.js';
import { cells, urlsIn } from './about-refs.mjs';
import { citedHtml, isCited } from './about-cited.mjs';

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isFa = (s) => (s.match(/[\u0600-\u06ff]/g) || []).length > (s.match(/[a-z]/gi) || []).length;
const unknown = (s) => !s || /^(unknown|none|n\/a|-|—|–)$/i.test(s.trim());
// a little markdown: links, bold, code marks dropped
const md = (s) => esc(String(s).replace(/`/g, '')).replace(/\[([^\]]+)\]\((https?:[^\s]+?)\)(?!\))/g, (_, t, u) => `<a href="${u}" rel="noopener">${t}</a>`).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(«"“])\*([^\s*](?:[^*]*[^\s*])?)\*(?=$|[\s),.;:»"”])/g, '$1<i>$2</i>');

// Working notes a visitor has no use for: dates of finding, file codes and paths, pointers between rows. What a source was read as (only a summary,
// a page not checked) stays, in plain words.
const plain = (t) => String(t)
  .replace(/\bread (?:only )?as (?:a )?(?:web )?search summar(?:y|ies)\b/gi, 'known only from a summary').replace(/\bsearch summary only\b/gi, 'known only from a summary').replace(/\b(?:entry |page )?(?:(?:found|read|fetched|seen|opened)(?: on)? )?20\d\d-\d\d-\d\d\b/gi, '')
  .replace(/\bfor the (?:future|coming|later) `?complete`? (?:era|state)\b/gi, '').replace(/,?\s*\bsee (?:its|the|their)(?: \w+)? rows? (?:above|below)\b/gi, '')
  .replace(/`?\b(?:src|places|refs|tools|\.work|raw)\/[\w./*-]+`?/g, '').replace(/,?\s*\bsee NOTES(?:\.md)?\b/gi, '').replace(/\(\s*(?:history,\s*)?NOTES(?:,\s*history)?\s*\)/g, '').replace(/\bNOTES\.md(?:#[\w-]+)?/g, 'our notes')
  .replace(/`[a-z]{1,4}\d{2,4}`/g, '').replace(/\(\s*(?:[a-z]{1,3}\d{2,4}(?:\s*[,;]\s*|\s+and\s+)?)+\s*\)/g, '')
  .replace(/([(;,])\s*[,;]+/g, '$1').replace(/[,;]\s*\)/g, ')').replace(/\(\s*[,;]?\s*/g, '(').replace(/\(\)/g, '').replace(/\s+([,;.)])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^[\s,;·:]+|[\s,;·]+$/g, '');

// every table of a SOURCES.md: { photos: [{ page, by, what }], other: [{ what, urls, gave }], lost: photos with no address }
export function readSources(text) {
  const photos = [], other = []; let lost = 0, head = null;
  for (const l of text.split('\n')) {
    if (!/^\s*\|/.test(l)) { head = null; continue; }
    const c = cells(l);
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    if (!head) { head = c.map((x) => x.toLowerCase()); if (!/^(#|file|source|image|what|url|page|author|title|name|where|data|book|text|photo|plan)/.test(head[0])) head = [...head]; continue; }
    if (c.length > 2 && /^(?:link \d{4}-\d\d-\d\d.*|file: .+|own)$/.test(c.at(-1))) c.pop();   // "Kept", link or file: for us, not for visitors
    const at = (re) => { const i = head.findIndex((h) => re.test(h)); return i < 0 ? '' : c[i] || ''; };
    if (/^(file|image)/.test(head[0])) {
      const page = urlsIn(at(/page/))[0] || urlsIn(at(/image url/))[0] || urlsIn(c.join(' '))[0];
      if (!page) { lost++; continue; }
      photos.push({ row: c[0], page, by: unknown(at(/licen|author/)) ? '' : at(/licen|author/), what: unknown(at(/what/)) ? '' : plain(at(/what/)) });
    } else if (c.some((x) => !unknown(x))) {
      const urls = urlsIn(c.join(' ')), rest = c.slice(1).filter((x) => !unknown(x) && !/^https?:\S+$/.test(x) && !/^unknown/i.test(x));
      other.push({ row: c[0], what: plain(c[0].replace(/https?:\/\/\S+/g, '')) || urls[0] || '', urls, gave: rest.map((x) => plain(x.replace(/https?:\/\/\S+/g, ''))).filter(Boolean).join(' · ') });
    }
  }
  return { photos, other, lost };
}
export const fromReadme = (text) => {
  const s = (text.split(/^## +What it is.*$/mi)[1] || '').split(/^## /m)[0], out = { fa: [], en: [] };
  for (const p of s.split(/\n\s*\n/)) { const t = p.replace(/\s*\n\s*/g, ' ').trim(); if (t && !/^[|#]/.test(t)) out[isFa(t) ? 'fa' : 'en'].push(t.replace(/^[-*] /, '')); }
  return { fa: out.fa, en: out.en };
};
// one language at a time (owner, 28 Dec 2026: "english and persian language, but separated and not inside one page"): <id>/about/ is Persian, <id>/about/en/ English.
// kit(l): the words, headings and paragraphs of one of them. Every block carries data-k, the same on both pages, so that the reader keeps the place when changing the language.
export const kit = (l) => {
  const w = (fa, en) => (l === 'fa' ? fa : en), n = (x) => (l === 'fa' ? faNum(x) : String(x)), paras = (v) => (Array.isArray(v?.[l]) ? v[l] : v?.[l] ? [v[l]] : []);
  const own = (t) => (isFa(String(t)) === (l === 'fa') ? '' : l === 'fa' ? ' lang="en" dir="ltr"' : ' lang="fa" dir="rtl"');   // words of a source in its own language
  return { l, w, n, paras, own, sec: (id, fa, en, body, more = '') => `<section class="sec" id="${id}" data-sec${more}><h2 data-k="${id}">${w(fa, en)}</h2>${body}</section>` };
};

// the plans, writings, photos and films of SOURCES.md as lists (what they are called and show stays in the language of the lists)
function looked(S, id, { l, w, n, own }) {
  let h = ''; const host = (u) => esc(new URL(u).hostname.replace(/^www\./, ''));
  if (S.other.length) h += `<details><summary>${w('نقشه‌ها، نوشته‌ها و داده‌ها', 'Plans, writings and data')} <small>${n(S.other.length)}</small></summary><ol class="src" data-own>${S.other.map((o) => `<li><span class="t"${own(o.what)}>${md(o.what)}</span>${o.urls.map((u) => ` <a class="u" href="${esc(u)}" rel="noopener" dir="ltr">${host(u)}</a>`).join('')}${o.gave ? `<span class="gave"${own(o.gave)}>${md(o.gave)}</span>` : ''}</li>`).join('')}</ol></details>`;
  const by = new Map(); for (const x of S.photos) { const k = new URL(x.page).hostname.replace(/^www\./, ''); if (!by.has(k)) by.set(k, new Map()); const m = by.get(k); if (!m.has(x.page)) m.set(x.page, x); }
  const all = [...by.values()].reduce((s, m) => s + m.size, 0);
  if (all) h += `<h3>${w('عکس‌ها و فیلم‌هایی که دیده شده', 'Photos and films looked at')} <small>${n(all)}</small></h3><p>${w('از این عکس‌ها فقط برای نگاه کردن استفاده شده؛ هیچ عکسی در صحنه یا در این صفحه نیست.', 'Used for looking only: no photo is in the scene or on this page.')}</p>${[...by].sort((a, b) => b[1].size - a[1].size).map(([k, m]) => `<details><summary><bdi dir="ltr">${esc(k)}</bdi> <small>${n(m.size)}</small></summary><ol class="src" data-own>${[...m.values()].map((x) => { const t = (x.what || decodeURIComponent2(x.page)).slice(0, 220); return `<li><a href="${esc(x.page)}" rel="noopener"${own(t)}>${esc(t)}</a>${x.by ? `<span class="gave"${own(x.by)}>${md(x.by)}</span>` : ''}</li>`; }).join('')}</ol></details>`).join('')}`;
  if (S.lost) h += `<p>${w(`نشانی ${faNum(S.lost)} عکس دیگر ثبت نشده است.`, `The address of ${S.lost} more pictures was not recorded.`)}</p>`;
  if (!all && !S.other.length && !S.lost) h += `<p>${w('منبعی ثبت نشده است.', 'No source is recorded.')}</p>`;
  return `${h}<p class="work"><a href="https://github.com/orapom/iran-scenes/tree/main/places/${id}">${w('یادداشت‌های کار، اندازه‌ها و تاریخچهٔ ساخت', 'Working notes, measurements and history of the work')}</a></p>`;
}

const cache = new Map();
async function read(p, root) {
  if (cache.has(p.id + root)) return cache.get(p.id + root);
  const dir = `${root}/${p.id}`, file = (f) => (existsSync(`${dir}/${f}`) ? readFileSync(`${dir}/${f}`, 'utf8') : ''), A = existsSync(`${dir}/about.js`) ? (await import(pathToFileURL(resolve(`${dir}/about.js`)).href)).about : null;
  const r = { A, what: A?.what || fromReadme(file('README.md')), S: readSources(file('SOURCES.md')) }; cache.set(p.id + root, r); return r;
}
// → { html, toc: [{ id, name, sub }], data } for one language
export async function aboutHtml(p, l, { root = 'places' } = {}) {
  const { A, what, S } = await read(p, root), K = kit(l), { w, paras, sec } = K;
  if (isCited(A)) return citedHtml(A, { p, S, root, esc, md, looked, K });
  const toc = [], out = [], add = (id, fa, en, body) => { toc.push({ id, name: w(fa, en) }); out.push(sec(id, fa, en, body)); };
  const P = (v, k) => paras(v).map((t, i) => `<p data-k="${k}/${i + 1}">${md(t)}</p>`).join(''), items = (v, k) => `<ul class="its">${v.map((x, i) => `<li>${P(x, `${k}/${i + 1}`)}</li>`).join('')}</ul>`;
  add('what', 'اینجا کجاست', 'What it is', `${A ? '' : `<p class="note">${w('توضیح کامل این صحنه هنوز نوشته نشده است.', 'The full account of this scene is still to be written.')}</p>`}${P(what, 'what')}${p.age ? `<p class="mute">${esc(ageLine(p.age, l))}</p>` : ''}${p.age?.note ? P(p.age.note, 'age') : ''}`);
  if (A?.eras?.length) add('eras', 'دوره‌هایی که نشان داده می‌شود', 'The states shown', A.eras.map((e) => `<article id="era-${esc(e.id)}" data-sec data-era="${esc(e.id)}"><h3><a href="{{scene}}?era=${encodeURIComponent(e.id)}">${esc(e.name[l])}</a></h3>${P(e.years, `era-${e.id}/y`)}${P(e.text, `era-${e.id}`)}</article>`).join(''));
  for (const [k, fa, en] of [['known', 'چه چیزهایی از روی مدرک است', 'What rests on evidence'], ['assumed', 'چه چیزهایی حدس است', 'What is assumed'], ['missing', 'چه چیزهایی نیست، و چرا', 'What is missing, and why']]) if (A?.[k]?.length) add(k, fa, en, items(A[k], k));
  add('sources', 'منابع', 'Sources', looked(S, p.id, K));
  return { html: out.join(''), toc, parts: [], meta: '' };
}
const decodeURIComponent2 = (u) => { try { return decodeURIComponent(u.split('/').filter(Boolean).pop()); } catch { return u; } };
// the whole page: site/about.html filled in. `map`: { eras, names, opens } of the scene (tools/about-maps.mjs), null without a map; `pic`: has site/about/<id>-day.webp
export async function aboutPage(tpl, p, l = 'fa', { map = null, pic = null } = {}) {
  const K = kit(l), { w } = K, { A } = await read(p, 'places'), B = await aboutHtml(p, l), up = l === 'fa' ? '../../' : '../../../', scene = l === 'fa' ? '../' : '../../', site = 'https://orapom.github.io/iran-scenes/';
  const place = p[l].place, eras = (map?.eras || []).map((id) => ({ id, name: (A?.eras?.find((e) => e.id === id)?.name || map.names?.[id] || { today: { fa: 'امروز', en: 'Today' }, complete: { fa: 'کامل', en: 'Complete' } }[id] || { [l]: id })[l] }));
  const data = { id: p.id, map: !!map, eras, opens: p.opens && eras.some((e) => e.id === p.opens) ? p.opens : eras[0]?.id || null, parts: B.parts, missing: B.toc.some((t) => t.id === 'missing') ? 'missing' : 'what' };
  const v = {
    lang: l, dir: w('rtl', 'ltr'), up, scene, place: esc(place), other: esc(p[w('en', 'fa')].place), where: esc(where(p, l, { county: false })), meta: B.meta,
    title: esc(w(`${place}: توضیح و منابع`, `${place}: about and sources`)), desc: esc(w(`${place}: چیست، چه دوره‌هایی نشان داده شده، چه چیز دانسته و چه چیز حدس است، و همهٔ منابع.`, `${place}: what it is, the states shown, what is known and what is assumed, and all sources.`)),
    canon: `${site}${p.id}/about/${w('', 'en/')}`, urlfa: `${site}${p.id}/about/`, urlen: `${site}${p.id}/about/en/`, fa: w('./', '../'), en: w('en/', './'), curfa: w(' aria-current="page"', ''), curen: w('', ' aria-current="page"'),
    back: w('برگشت به صحنه', 'Back to the scene'), scenew: w('صحنه', 'Scene'), langs: w('زبان', 'Language'), contents: w('فهرست', 'Contents'), sheet: map ? w('نقشه و فهرست', 'Map and contents') : w('فهرست', 'Contents'), close: w('بستن', 'Close'),
    pic: pic ? `<figure class="pic"><a href="${scene}" tabindex="-1" aria-hidden="true"><img alt="" width="1600" height="900" data-day="${up}about/${p.id}-day.webp" data-night="${up}about/${p.id}-night.webp" fetchpriority="high"><script>(function(i){i.src=i.dataset[document.documentElement.dataset.theme==='night'?'night':'day']})(document.currentScript.previousElementSibling)</script></a><figcaption>${w('تصویری که صحنهٔ خود ما کشیده است؛ عکس نیست.', 'Drawn by our own scene; not a photograph.')}</figcaption></figure>` : '',
    toc: `<ol>${B.toc.map((t) => `<li><a href="#${t.id}">${t.name}</a>${t.sub?.length ? `<ol>${t.sub.map((x) => `<li><a href="#${x.id}">${x.name}</a></li>`).join('')}</ol>` : ''}</li>`).join('')}</ol>`,
    body: B.html, data: JSON.stringify(data).replace(/</g, '\\u003c'), nomap: map ? '' : ' nomap',
  };
  const fill = (s) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? ''); return fill(fill(tpl));
}
if (process.argv[1]?.endsWith('about.mjs')) {
  const { PLACES } = await import('../src/places.js'), none = PLACES.filter((p) => p.built && !existsSync(`places/${p.id}/about.js`)).map((p) => p.id);
  console.log(`${none.length} built places have no about.js: ${none.join(' ')}`);
}
