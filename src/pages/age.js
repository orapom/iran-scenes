// How old a place is, in words, from its `age` in src/places.js. Used by the map and by each scene page.
//   age: { from, to?, approx?, ma?, kind: 'built' | 'natural' | 'living' | 'imaginary', era: { fa, en }, note?: { fa, en },
//          end?: { year, fa, en } (e.g. the year a ship sank), first?: { year, approx? } (the first building on the spot,
//          when the standing one is later), completeYear? }  kind 'used': a cemetery, in use since `from`.
// Years are astronomical (515 BC = -514, no year 0); `ma` is millions of years ago (a number, or [older, younger]) for
// rocks and volcanoes. "How long ago" is worked out from the current year, as loosely as the date itself is known.
const FA = '۰۱۲۳۴۵۶۷۸۹';
export const faNum = (s) => String(s).replace(/\d/g, (d) => FA[d]).replace(/,/g, '٬').replace(/\./g, '٫');
const sep = (n, lang) => (n >= (lang === 'fa' ? 10000 : 1000) ? n.toLocaleString('en-US') : String(n));
const year = (y) => (y <= 0 ? { n: 1 - y, bc: true } : { n: y, bc: false });

// how precisely a year is known: a round "about" date (1200) is known to its hundred, an exact one to the year
function precision(a) {
  if (a.prec) return a.prec;
  if (!a.approx && a.to == null) return 1;
  const n = year(a.from).n;
  let p = [1000, 500, 100, 50, 10].find((q) => n % q === 0) || 5;
  if (a.to != null) p = Math.max(p, Math.abs(a.to - a.from) / 2);
  return Math.max(a.approx ? 10 : 1, p);
}
const roundTo = (v, p) => { const q = [1, 5, 10, 50, 100, 200, 500, 1000, 5000].find((x) => x >= p) || p; return Math.max(q, Math.round(v / q) * q); };

function yearText(a, lang) {
  const f = year(a.from), t = a.to != null ? year(a.to) : null;
  const ab = a.approx ? (lang === 'fa' ? 'حدود ' : 'about ') : '';
  if (lang === 'fa') {
    const one = (y) => faNum(y.n) + (y.bc ? ' پیش از میلاد' : ' میلادی');
    if (!t) return ab + one(f);
    return ab + (f.bc === t.bc ? `${faNum(f.n)} تا ${one(t)}` : `${one(f)} تا ${one(t)}`);
  }
  const one = (y) => (y.bc ? `${y.n} BC` : `${y.n}`);
  if (!t) return ab + one(f);
  if (f.bc === t.bc) return ab + `${f.n}–${one(t)}`;
  return ab + `${f.n} BC – AD ${t.n}`;
}
function agoText(a, lang, now) {
  const span = now - a.from, p = precision(a);
  const v = roundTo(span, p), loose = a.approx || p > 1;
  if (lang === 'fa') return `${loose ? 'حدود ' : ''}${faNum(sep(v, 'fa'))} سال پیش`;
  return `${loose ? 'about ' : ''}${sep(v, 'en')} years ago`;
}
function maText(ma, lang) {
  const [o, y] = Array.isArray(ma) ? ma : [ma, null];
  const one = (m) => (m >= 1 ? { v: +m.toFixed(m < 10 ? 1 : 0), u: lang === 'fa' ? 'میلیون' : 'million' } : { v: Math.round(m * 1000), u: lang === 'fa' ? 'هزار' : 'thousand' });
  const a = one(o), b = y != null ? one(y) : null;
  if (lang === 'fa') {
    const s = b ? (a.u === b.u ? `${faNum(b.v)} تا ${faNum(a.v)} ${a.u}` : `${faNum(b.v)} ${b.u} تا ${faNum(a.v)} ${a.u}`) : `حدود ${faNum(a.v)} ${a.u}`;
    return `${s} سال پیش`;
  }
  const s = b ? (a.u === b.u ? `${b.v}–${a.v} ${a.u}` : `${b.v} ${b.u} – ${a.v} ${a.u}`) : `about ${a.v} ${a.u}`;
  return `${s} years ago`;
}

// The parts of the line, in one language: [when it was made, era, how long ago] (empty ones left out).
export function ageParts(age, lang, now) { return ageTagged(age, lang, now).map((x) => x.t); }
// The same, each part tagged: { t, k: 'made' | 'end' | 'era' | 'ago' } (so a narrow page can drop the era).
export function ageTagged(age, lang, now = new Date().getFullYear()) {
  const tag = (list, kinds) => list.map((t, i) => t && { t, k: kinds[i] }).filter(Boolean);
  if (!age) return [];
  const fa = lang === 'fa', era = age.era ? (fa ? (/^(دوره|دوران|عصر|سده)/.test(age.era.fa) ? age.era.fa : 'دورهٔ ' + age.era.fa) : age.era.en) : '';
  if (age.kind === 'imaginary') return tag([fa ? 'خیالی' : 'Imaginary'], ['made']);
  if (age.kind === 'natural') {
    const ge = fa ? age.era?.fa : age.era?.en;
    if (age.ma != null) return tag([(fa ? 'پیدایش: ' : 'Formed ') + maText(age.ma, lang), ge], ['made', 'era']);
    if (age.from != null) return tag([(fa ? 'پیدایش: ' : 'Formed ') + yearText(age, lang), ge, agoText(age, lang, now)], ['made', 'era', 'ago']);
    return tag([fa ? 'پدیدهٔ طبیعی' : 'Natural', ge], ['made', 'era']);
  }
  if (age.from == null) return tag([era], ['era']);
  const lead = age.kind === 'living' ? (fa ? 'سکونت از ' : 'Lived in since ') : age.kind === 'used' ? (fa ? 'در کاربرد از ' : 'In use since ') : (fa ? 'ساخت: ' : 'Built ');
  // the first building on the spot, when the one standing is later: "First built 786"
  const first = age.first ? (fa ? 'نخستین بنا: ' : 'First built ') + yearText({ from: age.first.year, approx: age.first.approx }, lang) : '';
  // an end, such as the year a ship sank: "Sank 1983"
  const end = age.end ? (fa ? `${age.end.fa}: ${yearText({ from: age.end.year }, lang)}` : `${age.end.en} ${yearText({ from: age.end.year }, lang)}`) : '';
  return tag([lead + yearText(age, lang), first, end, era, agoText(age, lang, now)], ['made', 'first', 'end', 'era', 'ago']);
}
export const ageLine = (age, lang, now) => ageParts(age, lang, now).join(' · ');
export const ageNote = (age, lang) => (age?.note ? age.note[lang] : '');

// The caption shown with the `complete` state: it is a reconstruction, and of which date.
export function reconstructionText(age, lang) {
  const y = age?.completeYear;
  const when = y == null ? '' : yearText({ from: y, approx: true }, lang);
  if (lang === 'fa') return 'بازسازی' + (when ? ` ${when}` : '') + '، جزئیات حدسی است';
  return 'Reconstruction' + (when ? `, as in ${when}` : '') + '; details are guesses';
}
