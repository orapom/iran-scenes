// The account of a scene as a scholarly text (owner, 28 Dec 2026): every claim carries a number that leads to the numbered references at the foot of the page
// and a mark that says how it is known; each reference can list every place that cites it. Used by about.mjs for an about.js with `refs`, once per language.
import { GRADES, KINDS, READ, FIELDS, atFa, list, one, persian, references, tokens, walk } from './about-refs.mjs';

export const isCited = (A) => !!(A && (A.refs || A.cited || A.parts));
const day = { fa: new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) };

export function citedHtml(A, { p, S, root, esc, md, looked, K }) {
  const { l, w, own } = K, fa = l === 'fa', dig = (x) => (fa ? persian(x) : String(x)), date = (d) => day[l].format(new Date(`${d}T12:00:00Z`));
  const refs = references(A, root, p.id), num = new Map(), order = [], back = new Map(), count = {}; let here = null;   // here: the section a citation stands in
  // the numbers are the same on both pages: in the order of the Persian text
  for (const t of walk(A)) for (const q of ['fa', 'en']) for (const s of t[q]) for (const x of tokens(s)) for (const { key } of x.cites || []) if (!refs.get(key).lost && !num.has(key)) { num.set(key, order.push(key)); back.set(key, []); }
  const chip = (g) => (GRADES[g] ? `<span class="g g-${g}"><span class="gw">${GRADES[g][l]}</span></span>` : '');
  const cite = ({ key, at }) => {
    if (refs.get(key).lost) return `<b class="lost">${w('بی‌منبع', 'no source')}</b>`;
    if (!num.has(key)) { num.set(key, order.push(key)); back.set(key, []); }
    const n = num.get(key), B = back.get(key), id = `c${n}-${B.length + 1}`, t = dig(n); B.push({ id, here });
    return `<a class="c" id="${id}" href="#r${n}" aria-label="${w('منبع', 'reference')} ${t}">${t}</a>${at ? `<i>${w('، ', ', ')}${fa ? esc(atFa(at)).replace(/[A-Za-z]+\d+(?:-\d+)?/g, '<bdi dir="ltr">$&</bdi>') : esc(at)}</i>` : ''}`;
  };
  // words with their citations and marks; the little markdown is worked out over the whole text, with holes for the numbers
  const text = (s, implied) => {
    const holes = []; let marked = false; const mark = (g) => { count[g] = (count[g] || 0) + 1; holes.push(chip(g)); };
    let flat = tokens(s).map((x) => { if (x.t != null) return x.t; if (x.mark) { marked = true; mark(x.mark); } else { const C = x.cites.map(cite), z = C.length - 1; holes.push(`<sup class="cs${C.length < 3 && C.join('').replace(/<[^>]*>/g, '').length < 25 ? ' k' : ''}">${C.map((c, i) => `<span class="n${c.replace(/<[^>]*>/g, '').length > 24 ? ' long' : ''}">${i ? '' : '['}${c}${i < z ? w('؛', ';') : ']'}</span>`).join(' ')}</sup>`); }; return `\u0001${holes.length - 1}\u0002`; }).join('').replace(/\s+(?=\u0001)/g, '\u00a0');
    if (implied && implied !== 'none' && !marked) { mark(implied); flat += `\u00a0\u0001${holes.length - 1}\u0002`; }
    // numbers and marks never begin a line: they are bound to the word before them and to the full stop or comma after
    // and the full stop follows them everywhere, also where the text has it before
    return md(flat).replace(/\.((?:\u00a0*\u0001\d+\u0002)+)(?![.,،؛;:)»])/g, '$1.').replace(/[^\s<>\u0001\u0002]*(?:\u00a0*\u0001\d+\u0002)+[.,،؛;:)»]*/g, '<span class="nb">$&</span>').replace(/\u0001(\d+)\u0002/g, (_, i) => holes[i]);
  };
  const paras = (v, k, implied) => list(v?.[l]).map((s, i) => `<p data-k="${k}/${i + 1}">${text(s, implied)}</p>`).join('');
  const items = (v, k, implied) => `<ul class="its">${v.map((x, i) => `<li>${paras(x, `${k}/${i + 1}`, implied)}</li>`).join('')}</ul>`;
  const measures = (M, k) => `<table class="ms"><thead><tr><th>${w('چه', 'What')}</th><th>${w('اندازه', 'Value')}</th><th>${w('از کجا، چقدر مطمئن', 'From where, how sure')}</th></tr></thead><tbody>${M.map((m, i) => `<tr data-k="${k}/${i + 1}"><td>${md(one(m.what, l))}</td><td>${md(one(m.value, l))}</td><td>${text(`${m.sure ? `${one(m.sure, l)} ` : ''}${one(m.cite, l)} [=${m.grade}]`)}</td></tr>`).join('')}</tbody></table>`;
  const fields = (X, k, h) => FIELDS.map(([f, fF, fE, implied]) => (!X[f] || (f === 'measures' && !X[f].length) ? '' : `<${h} class="f">${w(fF, fE)}</${h}>${f === 'measures' ? measures(X[f], `${k}/${f}`) : Array.isArray(X[f]) ? items(X[f], `${k}/${f}`, implied) : paras(X[f], `${k}/${f}`, implied)}`)).join('');
  const eraName = (id) => esc((A.eras || []).find((e) => e.id === id)?.name[l] || id);
  const part = (x) => { here = { id: `part-${x.id}`, name: esc(x.name[l]) }; const id = `part-${esc(x.id)}`; return `<section class="part" id="${id}" data-sec data-part="${esc(x.id)}"><h3 data-k="${id}">${esc(x.name[l])}</h3>${x.states ? Object.entries(x.states).map(([e, X]) => `<div class="state" id="${id}-${esc(e)}" data-sec data-part="${esc(x.id)}" data-era="${esc(e)}"><h4 class="era-h" data-k="${id}-${esc(e)}">${eraName(e)}</h4>${fields(X, `${id}-${e}`, 'h5')}</div>`).join('') : fields(x, id, 'h4')}</section>`; };

  const out = [], toc = [], add = (id, nF, nE, make, sub) => { here = { id, name: w(nF, nE) }; const body = make(); toc.push({ id, name: w(nF, nE), sub }); out.push(K.sec(id, nF, nE, body)); };
  if (A.what) add('what', 'اینجا کجاست', 'What it is', () => paras(A.what, 'what'));
  if (A.method) add('method', 'روش کار: چگونه اندازه گرفتیم', 'Method: how it was measured', () => paras(A.method, 'method'));
  if (A.eras?.length) add('eras', 'دوره‌هایی که نشان داده می‌شود', 'The states shown', () => A.eras.map((e) => `<article id="era-${esc(e.id)}" data-sec data-era="${esc(e.id)}"><h3><a href="{{scene}}?era=${encodeURIComponent(e.id)}">${esc(e.name[l])}</a></h3><div class="years">${paras(e.years, `era-${e.id}/y`)}</div>${paras(e.text, `era-${e.id}`)}</article>`).join(''));
  if (A.parts?.length) add('parts', 'بخش به بخش', 'Part by part', () => A.parts.map(part).join(''), A.parts.map((x) => ({ id: `part-${esc(x.id)}`, name: esc(x.name[l]) })));
  for (const [k, nF, nE, implied] of [['disputes', 'جاهایی که منابع با هم نمی‌خوانند، و آنچه برگزیدیم', 'Where the sources contradict each other, and what we chose'], ['known', 'چه چیزهایی از روی مدرک است', 'What rests on evidence'], ['assumed', 'چه چیزهایی حدس است', 'What is assumed', 'guess'], ['missing', 'چه چیزهایی نیست، و چرا', 'What is missing, and why', 'none']]) if (A[k]?.length) add(k, nF, nE, () => items(A[k], k, implied));

  // the numbered list, in the order of first citation. What a source is called stays in its own language where the text gives no other
  const say = (v, q = l) => { const t = String(one(v, q) || one(v, q === 'fa' ? 'en' : 'fa')); return `<bdi${own(t)}>${md(t)}</bdi>`; };
  const uses = (key) => {
    const B = back.get(key); if (!B.length) return ''; const by = new Map(); for (const b of B) { if (!by.has(b.here.id)) by.set(b.here.id, [b.here, []]); by.get(b.here.id)[1].push(b); } let i = 0;
    return `<details class="uses"><summary>${w(`${dig(B.length)} بار در متن`, B.length === 1 ? 'cited once' : `cited ${B.length} times`)}</summary><ul>${[...by.values()].map(([h, L]) => `<li><span>${h.name}</span> ${L.map((b) => { i++; return `<a href="#${b.id}" aria-label="${w(`جای ${dig(i)} در متن`, `place ${i} in the text`)}">${dig(i)}</a>`; }).join(' ')}</li>`).join('')}</ul></details>`;
  };
  const entry = (key) => {
    const r = refs.get(key), n = num.get(key), foreign = !!own(String(one(r.title, l) || one(r.title, w('en', 'fa')))), k = (KINDS[r.kind] || ['', ''])[w(0, 1)], rd = READ[r.read]?.[w(0, 1)] ?? (typeof r.read === 'object' && r.read ? r.read[l] : r.read ? w(`خوانده شده: ${atFa(r.read)}`, `read: ${r.read}`) : '');
    const q = foreign ? w('en', 'fa') : l, bits = [r.author && `<b>${say(r.author, q)}</b>`, `<cite>${say(r.title)}</cite>`, r.site && say(r.site, q), r.year && esc(foreign ? String(one(r.year, w('en', 'fa')) || one(r.year, l)) : dig(one(r.year, l))), r.picture && `<code>${esc(r.picture)}</code>`].filter(Boolean).join('. ');
    return `<li id="r${n}" value="${n}" data-k="r${n}" data-ref><div data-own${/ltr|rtl/.exec(own(String(one(r.title, l) || one(r.title, w('en', 'fa')))))?.[0].replace(/.+/, ' dir="$&"') || ''}>${bits}. ${r.url ? `<a class="u" href="${esc(r.url)}" rel="noopener" dir="ltr">${esc(new URL(r.url).hostname.replace(/^www\./, ''))}</a>` : ''}${r.shelf ? ` ${say(r.shelf)}` : ''}</div><div class="how">${[k + (r.kind === 'own' || !rd ? '' : `${w('؛', ';')} ${esc(rd)}`), r.opened && date(r.opened)].filter(Boolean).join(w('، ', ', '))}</div>${uses(key)}</li>`;
  };
  const cited = new Set(order.map((k) => refs.get(k).row).filter(Boolean)), rest = { photos: S.photos.filter((x) => !cited.has(x.row)), other: S.other.filter((x) => !cited.has(x.row)), lost: S.lost };
  add('refs', 'منابعی که متن به آن‌ها ارجاع می‌دهد', 'References cited in the text', () => (order.length ? `<ol class="src refs">${order.map(entry).join('')}</ol>` : `<p>${w('هنوز هیچ.', 'None yet.')}</p>`));
  add('sources', 'دیده شده، ولی در متن به آن ارجاع نشده', 'Looked at, but not cited in the text', () => looked(rest, p.id, K));

  const T = A.text || {}, link = T.commit ? `<a href="https://github.com/orapom/iran-scenes/commit/${esc(T.commit)}" dir="ltr">${esc(T.commit)}</a>` : '';
  const when = T.date ? `<p class="when">${w(`متن ${date(T.date)}${link ? `؛ صحنه را در نسخهٔ ${link} شرح می‌دهد` : ''}.`, `Text of ${date(T.date)}${link ? `; it describes the scene as of version ${link}` : ''}.`)}</p>` : '';
  const half = A.cited === true ? '' : `<p class="note">${w('این متن هنوز کامل ارجاع‌دار نشده است: جمله‌ای که نه شماره دارد و نه نشان، هنوز به منبعش بسته نشده.', 'This text is not yet cited throughout: a sentence with neither a number nor a mark has not been tied to its source yet.')}</p>`;
  const key = `<div class="key"><p>${w('هر گفته شماره‌ای دارد که به منبعش می‌برد، و نشانی که می‌گوید آن را از کجا می‌دانیم:', 'Each statement has a number that leads to its source, and a mark that says how we know it:')}</p><dl>${Object.entries(GRADES).map(([g, G]) => `<div><dt>${chip(g)} <small>${dig(count[g] || 0)}</small></dt><dd>${G.mean[l]}</dd></div>`).join('')}</dl></div>`;
  return { html: out.join(''), toc, meta: `${when}${half}${key}`, parts: (A.parts || []).map((x) => ({ id: x.id, areas: x.areas || [], states: x.states ? Object.keys(x.states) : null })) };
}
