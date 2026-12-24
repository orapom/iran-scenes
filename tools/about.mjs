// "About this place": the page behind the link on every scene, <id>/about/, made by tools/build.mjs from the place's own files:
//   places/<id>/about.js    written for visitors, Persian and English (format: places/_template/about.js); optional but wanted
//   places/<id>/README.md   its "What it is" section, used while there is no about.js
//   places/<id>/SOURCES.md  every table in it: photos by site, plans, books, data, with links, author and licence
// It shows no photo, only links. `node tools/about.mjs` lists the places that still have no about.js.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { ageLine, faNum } from '../src/pages/age.js';
import { where } from '../src/places.js';

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isFa = (s) => (s.match(/[\u0600-\u06ff]/g) || []).length > (s.match(/[a-z]/gi) || []).length;
const unknown = (s) => !s || /^(unknown|none|n\/a|-|—|–)$/i.test(s.trim());
const clean = (u) => { try { const x = new URL(u); for (const k of [...x.searchParams.keys()]) if (/^utm_/.test(k)) x.searchParams.delete(k); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const urlsIn = (s) => [...new Set((String(s).match(/https?:\/\/[^\s<>|`"]+/g) || []).map((u) => clean(u.replace(/[),.;:]+$/, (e) => (e[0] === ')' && u.includes('(') ? ')' : '')))).filter(Boolean))];
// a little markdown: links, bold, code marks dropped
const md = (s) => esc(String(s).replace(/`/g, '')).replace(/\[([^\]]+)\]\((https?:[^\s]+?)\)(?!\))/g, (_, t, u) => `<a href="${u}" rel="noopener">${t}</a>`).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(«"“])\*([^\s*](?:[^*]*[^\s*])?)\*(?=$|[\s),.;:»"”])/g, '$1<i>$2</i>');
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, '|').replace(/^\s*`([^`]*)`\s*$/, '$1').trim());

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
      photos.push({ page, by: unknown(at(/licen|author/)) ? '' : at(/licen|author/), what: unknown(at(/what/)) ? '' : plain(at(/what/)) });
    } else if (c.some((x) => !unknown(x))) {
      const urls = urlsIn(c.join(' ')), rest = c.slice(1).filter((x) => !unknown(x) && !/^https?:\S+$/.test(x) && !/^unknown/i.test(x));
      other.push({ what: plain(c[0].replace(/https?:\/\/\S+/g, '')) || urls[0] || '', urls, gave: rest.map((x) => plain(x.replace(/https?:\/\/\S+/g, ''))).filter(Boolean).join(' · ') });
    }
  }
  return { photos, other, lost };
}
export const fromReadme = (text) => {
  const s = (text.split(/^## +What it is.*$/mi)[1] || '').split(/^## /m)[0], out = { fa: [], en: [] };
  for (const p of s.split(/\n\s*\n/)) { const t = p.replace(/\s*\n\s*/g, ' ').trim(); if (t && !/^[|#]/.test(t)) out[isFa(t) ? 'fa' : 'en'].push(t.replace(/^[-*] /, '')); }
  return { fa: out.fa, en: out.en };
};
const paras = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const both = (v) => (v ? `${paras(v.fa).map((t) => `<p lang="fa" dir="rtl">${md(t)}</p>`).join('')}${paras(v.en).map((t) => `<p class="en" lang="en" dir="ltr">${md(t)}</p>`).join('')}` : '');
const h2 = (fa, en, id = '') => `<h2${id ? ` id="${id}"` : ''}><span lang="fa">${fa}</span> <small lang="en" dir="ltr">${en}</small></h2>`;
const listOf = (v) => `<ul>${v.map((x) => `<li>${both(x)}</li>`).join('')}</ul>`;

export async function aboutHtml(p, { root = 'places' } = {}) {
  const dir = `${root}/${p.id}`, read = (f) => (existsSync(`${dir}/${f}`) ? readFileSync(`${dir}/${f}`, 'utf8') : '');
  const A = existsSync(`${dir}/about.js`) ? (await import(pathToFileURL(resolve(`${dir}/about.js`)).href)).about : null;
  const what = A?.what || fromReadme(read('README.md')), S = readSources(read('SOURCES.md'));
  let h = `<section>${h2('اینجا کجاست', 'What it is', 'what')}${both(what)}${p.age ? `<p lang="fa" dir="rtl" class="mute">${esc(ageLine(p.age, 'fa'))}</p><p class="en" lang="en" dir="ltr">${esc(ageLine(p.age, 'en'))}</p>` : ''}${p.age?.note ? both(p.age.note) : ''}</section>`;
  if (A?.eras?.length) h += `<section>${h2('دوره‌هایی که نشان داده می‌شود', 'The states shown', 'eras')}${A.eras.map((e) => `<article id="era-${esc(e.id)}"><h3><a href="../?era=${encodeURIComponent(e.id)}"><span lang="fa">${esc(e.name.fa)}</span> <small lang="en" dir="ltr">${esc(e.name.en)}</small></a></h3>${both(e.years)}${both(e.text)}</article>`).join('')}</section>`;
  for (const [k, fa, en] of [['known', 'چه چیزهایی از روی مدرک است', 'What rests on evidence'], ['assumed', 'چه چیزهایی حدس است', 'What is assumed'], ['missing', 'چه چیزهایی نیست، و چرا', 'What is missing, and why']]) if (A?.[k]?.length) h += `<section>${h2(fa, en, k)}${listOf(A[k])}</section>`;
  if (!A) h += '<p class="note" lang="fa" dir="rtl">توضیح کامل این صحنه هنوز نوشته نشده است.</p><p class="note en" lang="en" dir="ltr">The full account of this scene is still to be written.</p>';
  h += `<section>${h2('منابع', 'Sources', 'sources')}`;
  if (S.other.length) h += `<h3><span lang="fa">نقشه‌ها، نوشته‌ها و داده‌ها</span> <small lang="en" dir="ltr">Plans, writings and data (${S.other.length})</small></h3><ol class="src" dir="ltr">${S.other.map((o) => `<li>${md(o.what)}${o.urls.map((u) => ` <a class="u" href="${esc(u)}" rel="noopener">${esc(new URL(u).hostname.replace(/^www\./, ''))}</a>`).join('')}${o.gave ? `<span>${md(o.gave)}</span>` : ''}</li>`).join('')}</ol>`;
  const by = new Map(); for (const x of S.photos) { const k = new URL(x.page).hostname.replace(/^www\./, ''); if (!by.has(k)) by.set(k, new Map()); const m = by.get(k); if (!m.has(x.page)) m.set(x.page, x); }
  const n = [...by.values()].reduce((s, m) => s + m.size, 0);
  if (n) h += `<h3><span lang="fa">عکس‌ها و فیلم‌هایی که دیده شده</span> <small lang="en" dir="ltr">Photos and films looked at (${n})</small></h3>${both({ fa: 'از این عکس‌ها فقط برای نگاه کردن استفاده شده؛ هیچ عکسی در صحنه یا در این صفحه نیست.', en: 'Used for looking only: no photo is in the scene or on this page.' })}${[...by].sort((a, b) => b[1].size - a[1].size).map(([k, m]) => `<details><summary dir="ltr">${esc(k)} <small>${m.size}</small></summary><ol class="src" dir="ltr">${[...m.values()].map((x) => `<li><a href="${esc(x.page)}" rel="noopener">${esc((x.what || decodeURIComponent2(x.page)).slice(0, 220))}</a>${x.by ? `<span>${md(x.by)}</span>` : ''}</li>`).join('')}</ol></details>`).join('')}`;
  if (S.lost) h += both({ fa: `نشانی ${faNum(S.lost)} عکس دیگر ثبت نشده است.`, en: `The address of ${S.lost} more pictures was not recorded.` });
  if (!n && !S.other.length && !S.lost) h += both({ fa: 'منبعی ثبت نشده است.', en: 'No source is recorded.' });
  h += `<p class="en" dir="ltr"><a href="https://github.com/orapom/iran-scenes/tree/main/places/${p.id}">Working notes, measurements and history of the work</a></p></section>`;
  return h;
}
const decodeURIComponent2 = (u) => { try { return decodeURIComponent(u.split('/').filter(Boolean).pop()); } catch { return u; } };
export async function aboutPage(tpl, p) {
  const v = { 'fa.place': p.fa.place, 'en.place': p.en.place, id: p.id, 'fa.where': where(p, 'fa', { county: false }), 'en.where': where(p, 'en', { county: false }) }, body = await aboutHtml(p);
  return tpl.replace(/\{\{([\w.]+)\}\}/g, (_, k) => (k === 'body' ? body : esc(v[k])));
}
if (process.argv[1]?.endsWith('about.mjs')) {
  const { PLACES } = await import('../src/places.js'), none = PLACES.filter((p) => p.built && !existsSync(`places/${p.id}/about.js`)).map((p) => p.id);
  console.log(`${none.length} built places have no about.js: ${none.join(' ')}`);
}
