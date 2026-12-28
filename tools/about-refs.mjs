// The scholarly side of an about.js (format: places/_template/about.js; page: about-cited.mjs; check: check-about.mjs): citations [@key, p. 12], marks of
// certainty [=doc], and the references they lead to, which take address, author and day from the rows of SOURCES.md and LIBRARY.md so that nothing stands twice.
import { existsSync, readFileSync } from 'node:fs';

export const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, '|').replace(/^\s*`([^`]*)`\s*$/, '$1').trim());
export const clean = (u) => { try { const x = new URL(u); for (const k of [...x.searchParams.keys()]) if (/^utm_/.test(k)) x.searchParams.delete(k); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
export const urlsIn = (s) => [...new Set((String(s).match(/https?:\/\/[^\s<>|`"]+/g) || []).map((u) => clean(u.replace(/[),.;:]+$/, (e) => (e[0] === ')' && u.includes('(') ? ')' : '')))).filter(Boolean))];

export const GRADES = {
  doc: { fa: 'مدرک', en: 'documented', mean: { fa: 'در نوشته، نقشه یا کتیبه‌ای که خود آن را دیده‌ایم آمده است.', en: 'Stated by a text, plan or inscription that we have opened ourselves.' } },
  photo: { fa: 'اندازه‌گیری ما', en: 'measured by us', mean: { fa: 'خودمان از روی عکس، فیلم، عکس ماهواره‌ای یا نقشه دیده، خوانده یا اندازه گرفته‌ایم.', en: 'Seen, read or measured by us on photos, films, satellite pictures or maps.' } },
  inferred: { fa: 'نتیجه‌گیری', en: 'inferred', mean: { fa: 'دیده نشده؛ از چیزی همانند یا از کنار هم گذاشتن مدرک‌ها نتیجه گرفته‌ایم.', en: 'Not seen: concluded from something comparable, or by putting evidence together.' } },
  guess: { fa: 'حدس', en: 'guess', mean: { fa: 'هیچ مدرکی نداریم؛ برای خالی نماندن جای آن چیزی ساده گذاشته‌ایم.', en: 'No evidence: something plain put there so that the place is not empty.' } },
};
export const KINDS = {
  book: ['کتاب', 'book'], article: ['مقاله', 'article'], thesis: ['پایان‌نامه', 'thesis'], report: ['گزارش', 'report'], plan: ['نقشهٔ بنا', 'plan'], data: ['نقشه یا داده', 'map or data'],
  web: ['صفحهٔ وب', 'web page'], photo: ['عکس', 'photo'], film: ['فیلم', 'film'], archive: ['سند بایگانی', 'archive'], own: ['اندازه‌گیری خود ما', 'our own measurement'],
};
export const READ = { whole: ['همهٔ آن خوانده شده', 'read whole'], summary: ['تنها چکیده‌ای از آن دیده شده', 'only a summary seen'], picture: ['خود تصویر دیده شده', 'the picture itself looked at'], used: ['داده به کار رفته', 'data used'] };

const TOKEN = /\[@([^\]]*)\]|\[=(\w+)\]/g;
// a text cut into plain words, citations and marks: [{ t }, { cites: [{ key, at }] }, { mark }]
export function tokens(text) {
  const out = []; let i = 0; const s = String(text ?? '');
  for (const m of s.matchAll(TOKEN)) {
    if (m.index > i) out.push({ t: s.slice(i, m.index) });
    if (m[2]) out.push({ mark: m[2] });
    else out.push({ cites: m[1].split(';').map((c) => { const [, key = '', at = ''] = c.trim().match(/^@?([^\s,،]*)\s*[,،]?\s*(.*)$/s) || []; return { key, at: at.trim() }; }) });
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push({ t: s.slice(i) });
  return out;
}
export const latin = (s) => String(s).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660);
export const persian = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
// one place in a source written once for both languages: "pp. 31-32" -> «ص ۳۱-۳۲»
export const atFa = (s) => String(s).replace(/\bpp?\.\s*/g, 'ص ').replace(/\b(?:pls?\.|plates?)\s*/gi, 'تصویر ').replace(/\bfigs?\.\s*/gi, 'شکل ').replace(/\bnotes?\s+/gi, 'یادداشت ').replace(/\bmin\.\s*/gi, 'دقیقهٔ ').replace(/\bvol\.\s*/gi, 'جلد ').replace(/\brows?\s+/gi, 'ردیف ').replace(/,/g, '،').replace(/[A-Za-z]+\d+(?:-\d+)?|\d+/g, (d) => (/^\d/.test(d) ? persian(d) : d));
export const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// the fields of a part, in the order of the page; `mark` = the grade the whole field carries by itself
export const FIELDS = [
  ['stands', 'در صحنه چه هست', 'What stands in the scene'], ['built', 'از روی چه ساخته شد', 'Built from what'], ['measures', 'اندازه‌ها', 'Measures'], ['colours', 'رنگ و جنس', 'Colours and materials'],
  ['writing', 'نوشته‌ها', 'Writing'], ['inferred', 'آنچه نتیجه گرفته‌ایم، و از چه', 'Inferred, and from what', 'inferred'], ['guess', 'آنچه تنها حدس است', 'Plain guess', 'guess'], ['missing', 'آنچه نیست یا نادرست است', 'Missing, or known to be wrong', 'none'],
];
// every pair of texts of an account in the order of the page: { where, fa: [], en: [], implied, measure? }
export function* walk(A) {
  const pair = (where, v, implied) => ({ where, fa: list(v.fa), en: list(v.en), implied });
  if (A.what) yield pair('what', A.what);
  if (A.method) yield pair('method', A.method);
  for (const e of A.eras || []) if (e.text) yield pair(`eras/${e.id}`, e.text);
  for (const p of A.parts || []) for (const [era, S] of p.states ? Object.entries(p.states) : [[null, p]]) for (const [f, , , implied] of FIELDS) {
    if (!S[f]) continue; const where = `parts/${p.id}${era ? `/${era}` : ''}/${f}`;
    if (f === 'measures') { for (const [i, m] of S.measures.entries()) yield { where: `${where}/${i + 1}`, fa: [measureText(m, 'fa')], en: [measureText(m, 'en')], measure: m }; } else for (const v of list(S[f])) yield pair(where, v, implied);
  }
  for (const [k, implied] of [['disputes'], ['known'], ['assumed', 'guess'], ['missing', 'none']]) for (const [i, v] of (A[k] || []).entries()) yield pair(`${k}/${i + 1}`, v, implied);
}
export const one = (v, l) => (v && typeof v === 'object' ? v[l] ?? '' : v ?? '');
// a row of the table of measures as one text: what: value (how sure) [@..] [=grade]
export const measureText = (m, l) => `${one(m.what, l)}: ${one(m.value, l)}${m.sure ? ` (${one(m.sure, l)})` : ''} ${one(m.cite, l)} [=${m.grade}]`;

// ---- the references
const EXT = /\.(jpe?g|png|webp|gif|avif|mp4|webm|mkv|pdf)$/i;
export function rowsOf(dir) {
  const rows = [];
  for (const file of ['SOURCES.md', 'LIBRARY.md']) {
    if (!existsSync(`${dir}/${file}`)) continue; let head = null;
    for (const l of readFileSync(`${dir}/${file}`, 'utf8').split('\n')) {
      if (!/^\s*\|/.test(l)) { head = null; continue; }
      const c = cells(l); if (c.every((x) => /^:?-+:?$/.test(x))) continue;
      if (!head) { head = c.map((x) => x.toLowerCase()); continue; }
      const H = head, at = (re) => { const i = H.findIndex((h) => re.test(h)); return i < 0 ? '' : c[i] || ''; };
      rows.push({ file, first: c[0], raw: l, at, picture: file === 'SOURCES.md' && /^(file|image)/.test(H[0]), film: /film|frame/i.test(at(/kept/)) || /\.(mp4|webm|mkv)$/i.test(c[0]) });
    }
  }
  return rows;
}
const bare = (s) => s.replace(EXT, '').trim().toLowerCase();
export function findRow(rows, name) {
  const n = bare(name), hit = rows.filter((r) => bare(r.first) === n), near = hit.length ? hit : rows.filter((r) => r.first.toLowerCase().startsWith(name.toLowerCase()));
  return { row: near[0] || null, count: near.length };
}
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const none = (s) => !s || /^(unknown\b.*|none|n\/a|-|—|–)$/i.test(s.trim());

// references of one place: get(key) -> { key, kind, title, author, year, site, url, shelf, opened, read, row, faults: [] }
export function references(A, root, id) {
  const cache = new Map(), rowsAt = new Map(), rows = (d) => { if (!rowsAt.has(d)) rowsAt.set(d, rowsOf(d)); return rowsAt.get(d); };
  const get = (key) => {
    if (cache.has(key)) return cache.get(key);
    const R = A.refs?.[key], r = { key, faults: [], ...(R || {}) }, dir = R?.in || `${root}/${id}`; cache.set(key, r); r.faults = [];
    if (R?.kind === 'own' || R?.notes) {   // our own measurement: a heading of NOTES.md, CHANGELOG.md, or of a file under src/ or docs/
      r.kind = 'own'; const [f, h] = (R.notes || '').split('#'), src = /^(src|docs)\//.test(f), file = src ? `${root}/../${f}` : `${root}/${id}/${f}`, text = f && existsSync(file) ? readFileSync(file, 'utf8') : '';
      if (!text) r.faults.push(`${key}: its notes "${R.notes || ''}" are not there`); else if (h && !text.split('\n').some((l) => /^#+ /.test(l) && slug(l.replace(/^#+ /, '')) === h)) r.faults.push(`${key}: no heading #${h} in ${f}`);
      r.url ||= `https://github.com/orapom/iran-scenes/blob/main/${src ? '' : `places/${id}/`}${R.notes}`; r.read ||= 'whole'; if (!r.title) r.faults.push(`${key}: no title`);
      return r;
    }
    const wanted = R ? R.row : key, { row, count } = wanted ? findRow(rows(dir), wanted) : { row: null, count: 0 };
    if (wanted && !row) { r.faults.push(R ? `${key}: no row "${wanted}" in ${dir}/SOURCES.md or LIBRARY.md` : `[@${key}] has no entry in refs and no row in SOURCES.md or LIBRARY.md`); r.lost = !R; }
    if (count > 1) r.faults.push(`${key}: "${wanted}" fits ${count} rows, name it more exactly`);
    if (row) {
      const urls = urlsIn(row.raw), by = row.at(/licen|author/), day = row.raw.match(/20\d\d-\d\d-\d\d/)?.[0];
      if (R?.url && !urls.includes(clean(R.url))) r.faults.push(`${key}: its address is not the one in the row "${row.first.slice(0, 40)}"`);
      r.row = row.first; r.url ||= urlsIn(row.at(/page|^url|link|address/))[0] || urls[0]; r.opened ||= row.at(/date|opened/).match(/20\d\d-\d\d-\d\d/)?.[0] || day; r.rowRef = row;
      if (row.picture) { r.kind ||= row.film ? 'film' : 'photo'; r.read ||= 'picture'; r.title ||= row.at(/what/); r.author ||= none(by) || /^unknown/i.test(by) ? r.author : by; r.picture = row.first; }
      if (row.file === 'LIBRARY.md' && /^\s*no\b/i.test(row.at(/^read/))) r.faults.push(`${key}: LIBRARY.md says it was not read`);
    }
    if (r.url && !clean(r.url)) r.faults.push(`${key}: "${r.url}" is no address`);
    if (r.lost) return r;
    if (!one(r.title, 'en') && !one(r.title, 'fa')) r.faults.push(`${key}: no title`);
    if (!r.url && !r.shelf) r.faults.push(`${key}: neither an address nor a shelf mark`);
    if (!KINDS[r.kind]) r.faults.push(`${key}: kind "${r.kind ?? ''}" is none of ${Object.keys(KINDS).join(', ')}`);
    if (!r.read) r.faults.push(`${key}: does not say how much of it was read`); else if (r.read === 'no') r.faults.push(`${key}: cited but not opened`);
    if (!r.author && !r.site && r.url && !['photo', 'film'].includes(r.kind)) r.faults.push(`${key}: neither an author nor a publisher or site`);
    return r;
  };
  return { get };
}
