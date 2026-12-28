// The two pages of an account (<id>/about/ and <id>/about/en/), as tools/about.mjs makes them: is each whole, in one language, and does everything lead somewhere? No browser needed.
//   node tools/check-about-page.mjs <id ...|all>        exit code 1 when a page has a fault
// FAULTS: a paragraph in the other language outside titles and names (data-own, bdi, the language selector); a link to a place the page does not have; an id used twice; a number of citations or marks that is
// not that of about.js; a block (data-k) only one of the pages has; an area of the scene's map, in any state, that leads nowhere.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { PLACES } from '../src/places.js';
import { forEra } from '../src/lib/sitemap/data.js';
import { aboutPage } from './about.mjs';
import { mapOf } from './about-maps.mjs';
import { tokens, walk } from './about-refs.mjs';

const VOID = new Set(['meta', 'link', 'img', 'path', 'br', 'hr', 'input']), AR = /[\u0600-\u06ff]/g, LA = /[A-Za-z]/g, n = (s, r) => (s.match(r) || []).length;
// the page's blocks of text: [{ text, other }], other: inside something that may be in another language
export function blocks(html) {
  const out = [], stack = []; let buf = ''; const B = /^(p|li|h[1-6]|td|th|dt|dd|summary|caption|div|section|figcaption|button|a|span|nav|main|body)$/; const flush = () => { const t = buf.replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim(); if (t) out.push(t); buf = ''; };
  for (const m of html.replace(/<(script|style|head)\b[\s\S]*?<\/\1>/g, '').matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/gi)) {
    if (m[4]) { if (!stack.some((s) => s.own)) buf += m[4]; continue; } const t = m[2].toLowerCase(); if (VOID.has(t)) continue;
    if (/^(p|li|h[1-6]|td|th|dt|dd|summary|caption|div|section|figcaption|button|nav|main|ul|ol|table|tr|article|header|aside)$/.test(t)) flush();
    if (m[1]) { while (stack.length && stack.pop().t !== t); } else stack.push({ t, own: /\bdata-own\b/.test(m[3]) || t === 'bdi' || t === 'code' || /class="lang"/.test(m[3]) });
  }
  flush(); return out;
}
export async function checkPage(id) {
  const p = PLACES.find((x) => x.id === id), bad = [], tpl = readFileSync('site/about.html', 'utf8'), map = mapOf(id), H = {}, keys = {}, A = existsSync(`places/${id}/about.js`) ? (await import(pathToFileURL(path.resolve(`places/${id}/about.js`)).href)).about : null, cited = !!(A && (A.refs || A.cited || A.parts));
  for (const l of ['fa', 'en']) {
    const h = H[l] = await aboutPage(tpl, p, l, { map }), ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), S = new Set(ids);
    if (/\{\{|undefined|\[object/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad.push(`${l}: an empty place in the page (${h.match(/\{\{\w*|.{20}undefined.{10}|\[object/)?.[0]})`);
    if (ids.length !== S.size) bad.push(`${l}: used twice as id: ${[...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))].slice(0, 5).join(', ')}`);
    const dead = [...new Set([...h.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((x) => !S.has(x)))]; if (dead.length) bad.push(`${l}: ${dead.length} link(s) to nothing: ${dead.slice(0, 5).join(', ')}`);
    for (const t of blocks(h)) { const a = n(t, AR), b = n(t, LA); if (l === 'fa' ? b > a && b > 24 : a > b && a > 3) bad.push(`${l}: in the other language: "${t.slice(0, 70)}"`); }
    keys[l] = [...h.matchAll(/data-k="([^"]+)"/g)].map((m) => m[1]);
    if (cited) { let c = 0, m = 0; for (const t of walk(A)) for (const s of t[l]) { let own = 0; for (const x of tokens(s)) { c += x.cites?.length || 0; if (x.mark) own++; } m += own || (t.implied && t.implied !== 'none' ? 1 : 0); } const c1 = n(h, /class="c"/g) + n(h, /class="lost"/g), m1 = n(h.replace(/<div class="key">[\s\S]*?<\/dl><\/div>/, ''), /class="g g-/g); if (c1 !== c) bad.push(`${l}: ${c1} citations on the page, ${c} in about.js`); if (m1 !== m) bad.push(`${l}: ${m1} marks on the page, ${m} in about.js`); H[`${l}n`] = [c1, m1, n(h, /data-ref\b/g)]; }
  }
  if (cited) { const a = new Set(keys.fa), b = new Set(keys.en), one = [...keys.fa.filter((k) => !b.has(k)), ...keys.en.filter((k) => !a.has(k))]; if (one.length) bad.push(`only on one of the pages: ${one.slice(0, 5).join(', ')}`); }
  let areas = 0;
  if (map) {
    const load = Function('imp', `return (${map.expr.replace(/\bimport\(/g, 'imp(')})`)((f) => import(pathToFileURL(path.resolve('src/scenes', f)).href)), D = JSON.parse(H.fa.match(/id="about-data">([\s\S]*?)<\/script>/)[1]), re = (s) => new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
    for (const e of map.eras.length ? map.eras : ['today']) for (const a of forEra((await load(e)).sitemap, e).areas) { areas++; const q = D.parts.find((x) => x.areas.some((s) => re(s).test(a.id))), to = q ? `part-${q.id}` : a.built ? 'what' : D.missing; if (!H.fa.includes(`id="${to}"`)) bad.push(`the map's area "${a.id}" (${e}) leads to #${to}, which is not there`); if (D.parts.length && !q && a.built) bad.push(`the map's area "${a.id}" (${e}) is built, and no part speaks of it`); }
  }
  return { bad, say: `${cited ? `${H.fan[2]} references; Persian ${H.fan[0]} citations, ${H.fan[1]} marks; English ${H.enn[0]}, ${H.enn[1]}; ` : ''}${areas ? `${areas} map areas lead somewhere` : 'no map'}` };
}
if (process.argv[1]?.endsWith('check-about-page.mjs')) {
  let ids = process.argv.slice(2), f = 0; if (!ids.length) { console.log('usage: node tools/check-about-page.mjs <id ...|all>'); process.exit(2); } if (ids[0] === 'all') ids = PLACES.filter((p) => p.built).map((p) => p.id);
  for (const id of ids) { const r = await checkPage(id).catch((e) => ({ bad: [`could not be checked: ${e.message.slice(0, 200)}`] })); if (r.bad.length) { f++; console.log(`PAGE ${id}: ${r.bad.length} fault(s)`); for (const b of r.bad.slice(0, 12)) console.log(`     ${b}`); } else console.log(`ok ${id}: ${r.say}`); }
  process.exitCode = f ? 1 : 0;
}
