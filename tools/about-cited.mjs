// The account of a scene as a scholarly text (owner, 28 Dec 2026): every claim carries a number that leads to the numbered references at the foot of the page
// and a mark that says how it is known; each reference leads back to every place that cites it. Used by about.mjs for an about.js with `refs`.
import { GRADES, KINDS, READ, FIELDS, atFa, list, one, persian, references, tokens } from './about-refs.mjs';

export const isCited = (A) => !!(A && (A.refs || A.cited || A.parts));
const chip = (g, l) => (GRADES[g] ? `<span class="g g-${g}" title="${GRADES[g].mean[l]}">${GRADES[g][l]}</span>` : '');
const dayFa = (d) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));
const dayEn = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));

export function citedHtml(A, { p, S, root, esc, md, h2, looked }) {
  const refs = references(A, root, p.id), order = [], num = new Map(), back = new Map(), count = {};
  const no = (key) => { if (!num.has(key)) { num.set(key, order.push(key)); back.set(key, []); } return num.get(key); };
  const cite = ({ key, at }, l) => {
    if (refs.get(key).lost) return `<b class="lost">${l === 'fa' ? 'بی‌منبع' : 'no source'}</b>`;
    const n = no(key), B = back.get(key), id = `c${n}-${B.length + 1}`, t = l === 'fa' ? persian(n) : n; B.push({ id, l });
    return `<a class="c" id="${id}" href="#r${n}" aria-label="${l === 'fa' ? `منبع ${t}` : `reference ${t}`}">${t}</a>${at ? `<i>${l === 'fa' ? '، ' : ', '}${(l === 'fa' ? esc(atFa(at)).replace(/[A-Za-z]+\d+(?:-\d+)?/g, '<bdi dir="ltr">$&</bdi>') : esc(at))}</i>` : ''}`;
  };
  // words with their citations and marks; the little markdown is worked out over the whole text, with holes for the numbers
  const text = (s, l, implied) => {
    const holes = []; let marked = false;
    const flat = tokens(s).map((x) => { if (x.t != null) return x.t; if (x.mark) { marked = true; if (l === 'fa') count[x.mark] = (count[x.mark] || 0) + 1; holes.push(chip(x.mark, l)); } else holes.push(`<sup class="cs">[${x.cites.map((c) => cite(c, l)).join(l === 'fa' ? '؛ ' : '; ')}]</sup>`); return `\u0001${holes.length - 1}\u0002`; }).join('').replace(/\s+(?=\u0001)/g, '\u00a0');
    if (implied && implied !== 'none' && !marked) { if (l === 'fa') count[implied] = (count[implied] || 0) + 1; holes.push(chip(implied, l)); return `${md(flat)} ${holes.at(-1)}`.replace(/\u0001(\d+)\u0002/g, (_, i) => holes[i]); }
    // a mark keeps the full stop or comma after it on its own line
    return md(flat).replace(/((?:\u0001\d+\u0002(?:\u00a0|&nbsp;)?)+)([.,،؛;:)»]+)/g, '<span class="nb">$1$2</span>').replace(/\u0001(\d+)\u0002/g, (_, i) => holes[i]);
  };
  const P = (s, l, implied) => `<p lang="${l}" dir="${l === 'fa' ? 'rtl' : 'ltr'}"${l === 'en' ? ' class="en"' : ''}>${text(s, l, implied)}</p>`;
  const pair = (v, implied) => { const F = list(v?.fa), E = list(v?.en); return Array.from({ length: Math.max(F.length, E.length) }, (_, i) => `<div class="pr">${F[i] ? P(F[i], 'fa', implied) : ''}${E[i] ? P(E[i], 'en', implied) : ''}</div>`).join(''); };
  const two = (fa, en) => `<span lang="fa">${fa}</span> <small lang="en" dir="ltr">${en}</small>`;
  const items = (v, implied) => `<ul class="its">${v.map((x) => `<li>${pair(x, implied)}</li>`).join('')}</ul>`;
  const cell = (v, l) => `<span lang="${l}" dir="${l === 'fa' ? 'rtl' : 'ltr'}"${l === 'en' ? ' class="en"' : ''}>${v}</span>`;
  const measures = (M) => `<table class="ms"><thead><tr><th>${two('چه', 'What')}</th><th>${two('اندازه', 'Value')}</th><th>${two('از کجا، چقدر مطمئن', 'From where, how sure')}</th></tr></thead><tbody>${M.map((m) => `<tr>${['what', 'value'].map((k) => `<td>${['fa', 'en'].map((l) => cell(md(one(m[k], l)), l)).join('')}</td>`).join('')}<td>${['fa', 'en'].map((l) => cell(text(`${m.sure ? `${one(m.sure, l)} ` : ''}${one(m.cite, l)} [=${m.grade}]`, l), l)).join('')}</td></tr>`).join('')}</tbody></table>`;
  const fields = (X) => FIELDS.map(([f, fa, en, implied]) => (!X[f] || (f === 'measures' && !X[f].length) ? '' : `<h4>${two(fa, en)}</h4>${f === 'measures' ? measures(X[f]) : Array.isArray(X[f]) ? items(X[f], implied) : pair(X[f], implied)}`)).join('');
  const eraName = (id) => (A.eras || []).find((e) => e.id === id)?.name || { fa: id, en: id };
  const part = (x) => `<details class="part" id="part-${esc(x.id)}"><summary><h3>${two(esc(x.name.fa), esc(x.name.en))}</h3></summary>${x.states ? Object.entries(x.states).map(([e, X]) => `<h4 class="era-h">${two(esc(eraName(e).fa), esc(eraName(e).en))}</h4>${fields(X)}`).join('') : fields(x)}</details>`;

  const out = [], toc = [], add = (id, fa, en, body, sub = '') => { toc.push(`<li><a href="#${id}">${two(fa, en)}</a>${sub}</li>`); out.push(`<section>${h2(fa, en, id)}${body}</section>`); };
  if (A.what) add('what', 'اینجا کجاست', 'What it is', pair(A.what));
  if (A.method) add('method', 'روش کار: چگونه اندازه گرفتیم', 'Method: how it was measured', pair(A.method));
  if (A.eras?.length) add('eras', 'دوره‌هایی که نشان داده می‌شود', 'The states shown', A.eras.map((e) => `<article id="era-${esc(e.id)}"><h3><a href="../?era=${encodeURIComponent(e.id)}">${two(esc(e.name.fa), esc(e.name.en))}</a></h3>${pair(e.years)}${pair(e.text)}</article>`).join(''));
  if (A.parts?.length) add('parts', 'بخش به بخش', 'Part by part', `<p class="mute no-print"><button type="button" class="btn" data-open-all>${two('باز کردن همه', 'Open all')}</button></p>${A.parts.map(part).join('')}`, `<ul>${A.parts.map((x) => `<li><a href="#part-${esc(x.id)}">${two(esc(x.name.fa), esc(x.name.en))}</a></li>`).join('')}</ul>`);
  for (const [k, fa, en, implied] of [['disputes', 'جاهایی که منابع با هم نمی‌خوانند، و آنچه برگزیدیم', 'Where the sources contradict each other, and what we chose'], ['known', 'چه چیزهایی از روی مدرک است', 'What rests on evidence'], ['assumed', 'چه چیزهایی حدس است', 'What is assumed', 'guess'], ['missing', 'چه چیزهایی نیست، و چرا', 'What is missing, and why', 'none']]) if (A[k]?.length) add(k, fa, en, items(A[k], implied));

  // the numbered list, in the order of first citation
  const say = (v) => (typeof v === 'object' && v ? [v.fa && `<bdi lang="fa">${md(v.fa)}</bdi>`, v.en && `<bdi lang="en">${md(v.en)}</bdi>`].filter(Boolean).join(' · ') : `<bdi>${md(v)}</bdi>`);
  const entry = (key) => {
    const r = refs.get(key), n = num.get(key), k = KINDS[r.kind] || ['', ''], rd = READ[r.read] || (typeof r.read === 'object' && r.read ? [r.read.fa, r.read.en] : r.read ? [`خوانده شده: ${atFa(r.read)}`, `read: ${r.read}`] : ['', '']);
    const links = ['fa', 'en'].map((l) => { const B = back.get(key).filter((b) => b.l === l); return B.length ? `<span lang="${l}" dir="${l === 'fa' ? 'rtl' : 'ltr'}">${l === 'fa' ? 'بازگشت به متن:' : 'Back to the text:'} ${B.map((b, i) => `<a href="#${b.id}" aria-label="${l === 'fa' ? `بازگشت به جای ${persian(i + 1)}` : `back to place ${i + 1}`}">${l === 'fa' ? persian(i + 1) : i + 1}</a>`).join(' ')}</span>` : ''; }).join('');
    const bits = [r.author && `<b>${say(r.author)}</b>`, `<cite>${say(r.title)}</cite>`, r.site && say(r.site), r.year && esc(r.year), r.picture && `<code>${esc(r.picture)}</code>`].filter(Boolean).join('. ');
    return `<li id="r${n}" value="${n}">${bits}. ${r.url ? `<a class="u" href="${esc(r.url)}" rel="noopener">${esc(new URL(r.url).hostname.replace(/^www\./, ''))}</a>` : ''}${r.shelf ? ` ${say(r.shelf)}` : ''}<span class="how"><span lang="fa" dir="rtl">${k[0]}${r.kind === 'own' ? '' : `؛ ${rd[0]}`}${r.opened ? `، ${dayFa(r.opened)}` : ''}</span> <span lang="en">${k[1]}${r.kind === 'own' ? '' : `; ${rd[1]}`}${r.opened ? `, ${dayEn(r.opened)}` : ''}</span></span><span class="back">${links}</span></li>`;
  };
  const cited = new Set(order.map((k) => refs.get(k).row).filter(Boolean)), rest = { photos: S.photos.filter((x) => !cited.has(x.row)), other: S.other.filter((x) => !cited.has(x.row)), lost: S.lost };
  add('refs', 'منابعی که متن به آن‌ها ارجاع می‌دهد', 'References cited in the text', order.length ? `<ol class="src refs" dir="ltr">${order.map(entry).join('')}</ol>` : '<p lang="fa">هنوز هیچ.</p>');
  add('sources', 'دیده شده، ولی در متن به آن ارجاع نشده', 'Looked at, but not cited in the text', looked(rest, p.id));

  const T = A.text || {}, grades = `<table class="gr"><caption>${two('هر گفته نشانی دارد که می‌گوید آن را از کجا می‌دانیم', 'Each statement bears a mark that says how we know it')}</caption><tbody>${Object.entries(GRADES).map(([g, G]) => `<tr><th>${chip(g, 'fa')} ${chip(g, 'en')}</th><td>${cell(G.mean.fa, 'fa')}${cell(G.mean.en, 'en')}</td><td>${cell(persian(count[g] || 0), 'fa')}</td></tr>`).join('')}</tbody></table>`;
  const link = T.commit ? `<a href="https://github.com/orapom/iran-scenes/commit/${esc(T.commit)}" dir="ltr">${esc(T.commit)}</a>` : '';
  const when = T.date ? `<p class="mute" lang="fa" dir="rtl">متن ${dayFa(T.date)}${link ? `؛ صحنه را در نسخهٔ ${link} شرح می‌دهد` : ''}.</p><p class="en" lang="en" dir="ltr">Text of ${dayEn(T.date)}${link ? `; it describes the scene as of version ${link}` : ''}.</p>` : '';
  const half = A.cited === true ? '' : `<p class="note" lang="fa" dir="rtl">این متن هنوز کامل ارجاع‌دار نشده است: جمله‌ای که نه شماره دارد و نه نشان، هنوز به منبعش بسته نشده.</p><p class="note en" lang="en" dir="ltr">This text is not yet cited throughout: a sentence with neither a number nor a mark has not been tied to its source yet.</p>`;
  return `<div class="sci">${when}${half}${grades}<nav aria-label="فهرست · Contents"><h2>${two('فهرست', 'Contents')}</h2><ol>${toc.join('')}</ol></nav>${out.join('')}</div>`;
}
