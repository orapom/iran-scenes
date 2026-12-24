// check-texts.mjs: every religious text drawn in every scene, checked by machine against the Quran text.
//   sh src/lib/script/bake/fonts.sh .work/script-fonts                            once: fetches the Tanzil text (tanzil.net, CC BY 3.0) too
//   node tools/check-texts.mjs [scene ...] [--quran .work/script-fonts] [--list LIST.md] [--all] [--drawings] [--selftest]
// It reads the strings in src/scenes, src/lib and src/treasury (comments left out), finds the runs of words that stand in the Quran, and says
//   ok       the whole text, with every sign it bears, as in the Tanzil text ("Simple" or "Uthmani")
//   letters  the words are right, but it is written without signs, or with only some of them
//   SIGNS    a sign it bears is not the one in the Quran text: look at the place named
//   WORDS    most of it is Quran, but a word is missing, added, or has a letter that neither spelling of the Quran text has: look (a word of one's own between two verses also shows here)
//   other    no verse (hadith, ziyarat, names, poems): needs a named edition in the place's NOTES.md; this tool cannot prove it
// Baked texts (src/lib/script) are also compared with the `say` they were made from: each [sura, aya, words] must stand in that verse.
// Drawings (*.draw, letters drawn stroke by stroke): the strokes' names must spell the word, the words must stand in the verse named.
// Exit code 1 when SIGNS, WORDS or a wrong verse number is found. A clean run does not replace the reading back of the drawn letters.
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const R = new URL('..', import.meta.url).pathname, av = process.argv.slice(2), opt = (k) => { const i = av.indexOf(k); return i < 0 ? null : av.splice(i, 2)[1]; }, flag = (k) => { const i = av.indexOf(k); return i >= 0 && !!av.splice(i, 1); };
const main = (() => { try { return join(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: R, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), '..'); } catch { return R; } })();      // (the main clone, also from a worktree wherever it lies)
const Q = [opt('--quran'), join(R, '.work/script-fonts'), join(R, '../../script-fonts'), join(main, '.work/script-fonts')].find((d) => d && existsSync(join(d, 'quran-simple.txt'))), listTo = opt('--list'), showAll = flag('--all'), selftest = flag('--selftest'), flagDrawings = flag('--drawings'), only = av;
if (!Q) { console.error('no Quran text: run  sh src/lib/script/bake/fonts.sh .work/script-fonts'); process.exit(2); }

const SIGN = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, letters = (t) => t.replace(SIGN, '').replace(/[\u0640\u200c-\u200f]/g, '');
const skel = (t) => letters(t).replace(/[أإآٱ]/g, 'ا').replace(/[ىیئ]/g, 'ي').replace(/ک/g, 'ك').replace(/ؤ/g, 'و').replace(/[ةۀە]/g, 'ه').replace(/ء/g, '');
const loose = (t) => skel(t).replace(/ا/g, '').replace(/(?<=.)[وي](?=.)/g, '');   // السموت / السماوات, الصلوة / الصلاة
const W = [], IDX = new Map(), VERSE = {};   // all words in order: { s, k, u, v }
{
  const rd = (f) => readFileSync(join(Q, f), 'utf8').split('\n').map((l) => /^(\d+)\|(\d+)\|(.*)$/.exec(l.trim())).filter(Boolean); const S = rd('quran-simple.txt'), U = rd('quran-uthmani.txt'); if (S.length !== 6236 || U.length !== 6236) { console.error('not the whole Quran text'); process.exit(2); }
  const B = S[0][3].split(' ').length;
  const CALL = /(^| )(\u0648?\u064a\u064e\u0670\u0653?)(?=\S)/g;   // «يا أيها», «يا قوم»: two words in the simple text, one in the Uthmani; taken apart here, so that the verse's words stand opposite each other (346 verses; none loses its pairing)
  S.forEach((m, i) => { let a = m[3].split(' ').filter((w) => skel(w)), b = U[i][3].replace(CALL, '$1$2 ').split(' ').filter((w) => skel(w)); if (m[2] === '1' && m[1] !== '1' && m[1] !== '9') { a = a.slice(B); b = b.slice(B); } VERSE[`${m[1]}:${m[2]}`] = m[3];
    a.forEach((s, j) => W.push({ s, u: a.length === b.length ? b[j] : null, k: loose(s), z: skel(s), v: `${m[1]}:${m[2]}` })); });
  W.forEach((w, i) => { const a = IDX.get(w.k); if (a) a.push(i); else IDX.set(w.k, [i]); });
}
const signs = (w) => { const o = []; for (const c of w.normalize('NFC').replace(/[آ]/g, 'آ')) if (c.match(SIGN)) { if (o.length) o[o.length - 1] += c; } else o.push(''); return o; };
const NORMAL = { '\u06e1': '\u0652', '\u0657': '\u064f', '\u0656': '\u0650', '\u08f0': '\u064b', '\u08f1': '\u064c', '\u08f2': '\u064d' }, VOW = /[\u064b-\u0652]/g, vow = (x) => [...x].map((c) => NORMAL[c] || c).filter((c) => c.match(VOW)).sort().join('');
// the ways a word is spelt in the Quran: its letters in order, each as the simple text has it or as the Uthmani one has it (السماوات and السموت give السموات too; كمشكاة, كمشكوة)
const unit = (w) => { const l = letters(w.normalize('NFC')), g = signs(w); return [...l].map((c, i) => ({ c: skel(c) || 'ء', v: vow(g[i] || '') })); }, SLOT = new Map(), LONG = 'اويء';
function slots(q) {
  let r = SLOT.get(q); if (r) return r; const a = unit(q.s), b = q.u ? unit(q.u) : a, D = [];
  for (let i = 0; i <= a.length; i++) { D.push([]); for (let j = 0; j <= b.length; j++) D[i].push(!i && !j ? 0 : Math.min(i ? D[i - 1][j] + 2 : 99, j ? D[i][j - 1] + 2 : 99, i && j ? D[i - 1][j - 1] + (a[i - 1].c === b[j - 1].c ? 0 : LONG.includes(a[i - 1].c) && LONG.includes(b[j - 1].c) ? 1 : 9) : 99)); }
  r = []; for (let i = a.length, j = b.length; i || j;) { const x = a[i - 1], y = b[j - 1], same = i && j ? (x.c === y.c ? 0 : LONG.includes(x.c) && LONG.includes(y.c) ? 1 : 9) : 9; if (i && j && D[i][j] === D[i - 1][j - 1] + same) { r.unshift([x, y]); i--; j--; } else if (i && D[i][j] === D[i - 1][j] + 2) { r.unshift([x, null]); i--; } else { r.unshift([null, y]); j--; } }
  SLOT.set(q, r); return r;
}
// a word against those spellings: 0 the same signs, 1 some left out, 2 another sign, 3 another letter
function spelt(w, q) {
  const u = unit(w), S = slots(q); let at = new Map([[0, 0]]);      // letters of w used so far -> the best reading up to there
  for (const o of S) { const next = new Map(), put = (k, v) => { if (!next.has(k) || next.get(k) > v) next.set(k, v); };
    for (const [k, v] of at) for (const x of o) { if (!x || x.c === 'ء') put(k, x?.v ? Math.max(v, 1) : v); if (x && u[k]?.c === x.c) { const m = u[k].v; put(k + 1, Math.max(v, m === x.v ? 0 : [...m].every((c) => x.v.includes(c)) || (m === '\u0652' && !x.v) ? 1 : 2)); } }
    at = next; }
  return at.get(u.length) ?? 3;
}
// how a word's signs agree with the Quran's: 0 the same, 1 some left out, 2 another sign
function agree(w, q) {
  if (!q) return 2; if (w === q) return 0; if (letters(w).length !== letters(q).length) { return signs(w).some((x) => vow(x)) ? 2 : 1; }
  const a = signs(w), b = signs(q); let r = 0; for (let i = 0; i < a.length; i++) { const x = vow(a[i]), y = vow(b[i]); if (x === y) continue; if ([...x].every((c) => y.includes(c)) || (x === '\u0652' && !y)) r = Math.max(r, 1); else return 2;   // (a sukun written out where the Quran text leaves it off is a way of writing, not another reading)
    } return r;
}
// the runs of a text's words that stand in the Quran, the longest first from the left
export function runs(text) {
  const w = cutWords(text), out = []; let i = 0;
  const K = w.map(loose), Z = w.map(skel);
  while (i < w.length) {
    let best = null; for (const p of IDX.get(K[i]) || []) { let n = 0; while (i + n < w.length && W[p + n]?.k === K[i + n]) n++; let z = 0; for (let j = 0; j < n; j++) z += (W[p + j].z === Z[i + j]) + (W[p + j].s === w[i + j] ? .01 : 0); if (!best || n > best.n || (n === best.n && z > best.z)) best = { p, n, z, i }; }
    if (best && (best.n >= 3 || best.n === w.length || (best.n === 2 && (i === 0 || W[best.p - 1]?.v !== W[best.p].v) && W[best.p + 2]?.v !== W[best.p].v))) { out.push(best); i += best.n; } else { out.push({ i, n: 1, p: -1 }); i++; }
  }
  return { w, out };
}
const SAID = ['صدق الله العلي العظيم وصدق رسوله النبي الكريم وصدق علي بن ابي طالب', 'قال الله سبحانه وتعالي', 'صدق الله العلي العظيم', 'صدق الله العظيم', 'قال الله تعالي', 'قال الله تبارك وتعالي', 'قال الله تبارك و تعالي', 'بسمه تعالي'].map((s) => s.split(' ').map(loose).join(' '));
// phrases that share words with a verse and are none
const KNOWN = new Set(['الله اكبر', 'لا اله الا الله الملك الحق المبين', 'لا اله الا الله محمد رسول الله', 'محمد رسول الله', 'سبحان الله'].map((s) => s.split(' ').map(loose).join(' ')));
export function judge(text) {
  const { w, out } = runs(text), n = w.length, inQ = out.filter((r) => r.p >= 0), cover = inQ.reduce((a, r) => a + r.n, 0), refs = inQ.map((r) => { const a = W[r.p].v, b = W[r.p + r.n - 1].v; return a === b ? a : `${a}-${b.split(':')[0] === a.split(':')[0] ? b.split(':')[1] : b}`; });
  let rest = ''; { const L = out.map((r) => (r.p >= 0 ? '|' : loose(w[r.i]))).join(' '); rest = SAID.reduce((s, q) => s.replace(q, '|'), L).replace(/[| ]+/g, ' ').trim(); }
  if (KNOWN.has(w.map(loose).join(' ')) || !cover || cover < Math.max(2, n * 0.55)) return { k: 'other', refs, n };
  if (rest) return { k: 'WORDS', refs, n, note: out.filter((r) => r.p < 0).map((r) => w[r.i]).join(' ') };
  // two runs side by side must each be whole at the seam: else words were left out, or two verses run into each other
  for (let i = 1; i < inQ.length; i++) { const a = inQ[i - 1], b = inQ[i], end = W[a.p + a.n]?.v !== W[a.p + a.n - 1].v, start = W[b.p - 1]?.v !== W[b.p].v; if (a.i + a.n === b.i && !end && !start) return { k: 'WORDS', refs, n, note: `words left out between «${w[b.i - 1]}» and «${w[b.i]}»` }; }
  let worst = 0; const bad = [], odd = [];
  for (const r of inQ) for (let j = 0; j < r.n; j++) { const q = W[r.p + j], sp = spelt(w[r.i + j], q), a = Math.min(agree(w[r.i + j], q.s), agree(w[r.i + j], q.u), sp); if (sp === 3) odd.push(`${w[r.i + j]} (${q.v}: ${q.s})`); if (a > worst) worst = a; if (a === 2) bad.push(`${w[r.i + j]} (${q.v}: ${q.s})`); }
  if (odd.length) return { k: 'WORDS', refs, n, note: `another letter: ${odd.join(', ')}` };
  const signed = (text.match(VOW) || []).length > letters(text).replace(/\s/g, '').length * 0.25;
  return { k: worst === 2 ? 'SIGNS' : worst === 1 || !signed ? 'letters' : 'ok', refs, n, note: bad.join(', ') };
}

// do these words stand in this verse, begun anywhere in it, in either spelling of the Quran text? Asked of the verse named, not of the first place where they stand: «والحمد لله رب العالمين» is 6:45 and 37:182
const cutWords = (text) => text.split(/[\s‧۝،؛:.()«»*|\d٠-٩۰-۹]+/).filter((x) => skel(x));
export function standsIn(text, ref) {
  const w = cutWords(text), K = w.map(loose);
  return !!w.length && (IDX.get(K[0]) || []).some((p) => W[p].v === ref && w.every((x, j) => { const q = W[p + j]; return q?.k === K[j] && Math.min(agree(x, q.s), agree(x, q.u)) < 2 || (q?.k === K[j] && spelt(x, q) < 2); }));
}

const walk = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (/^(refs|node_modules)$/.test(f) ? [] : walk(p)) : /\.(m?js|py)$/.test(f) ? [p] : []; }) : []);
// strings of a source, its comments left out
function strings(src, py) {
  const out = []; let i = 0, line = 1; const n = src.length;
  while (i < n) {
    const c = src[i]; if (c === '\n') line++;
    if (py ? c === '#' : c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2), z = e < 0 ? n : e + 2; line += src.slice(i, z).split('\n').length - 1; i = z; continue; }
    if (c === "'" || c === '"' || c === '`') { let j = i + 1, s = ''; while (j < n && src[j] !== c && (c === '`' || src[j] !== '\n')) { if (src[j] === '\\') { s += src[j + 1] === 'n' ? ' ' : src[j + 1] ?? ''; j += 2; } else s += src[j++]; } if (/[\u0621-\u06cc]/.test(s)) out.push([line, s]); line += src.slice(i, j).split('\n').length - 1; i = j + 1; continue; }
    i++;
  }
  return out;
}
const HOLY = /الله|اللّه|السلام علي|السّلام علي|الرحمن|رسول|يا علي|یا علی|یا حسین|يا حسين|محمد|القرآن|الزهراء|المهدی|امیرالمؤمنین/;
const LABEL = /sitemap|context|parts?\.js$|plan|meta/i;
const scene = (f) => { const p = relative(join(R, 'src'), f).split('/'); return p[0] === 'scenes' ? p[1].replace(/\.m?js$/, '') : `lib/${p[1]}`; };
const S = {}; let bad = 0;
for (const f of [...walk(join(R, 'src/scenes')), ...walk(join(R, 'src/lib')), ...walk(join(R, 'src/treasury'))]) {
  const id = scene(f); if (only.length && !only.includes(id)) continue; const src = readFileSync(f, 'utf8'); if (!/[\u0621-\u06cc]/.test(src)) continue;
  for (const [line, s] of strings(src, f.endsWith('.py'))) {
    const t = s.replace(/\s+/g, ' ').trim(), j = judge(t), lines = src.split('\n')[line - 1] || '', label = /\bfa:|name:|about:|title|label|aria/.test(lines) && !/\bt:|"t":|text/i.test(lines);
    const holy = (j.k !== 'other' && j.n >= 3) || (HOLY.test(letters(t)) && !label && !LABEL.test(f)); if (!holy || (label && j.k !== 'ok')) continue;
    const L = S[id] ||= new Map(), was = L.get(t); if (was) { was.at.add(relative(R, f)); continue; }
    L.set(t, { ...j, at: new Set([`${relative(R, f)}:${line}`]) });
  }
}
// baked texts against the verses they name
const wrong = [], crooked = [], asked = [];
for (const f of walk(join(R, 'src')).filter((p) => /texts\.mjs$/.test(p))) {
  if (only.length && !only.includes(scene(f))) continue; let M; try { M = await import(pathToFileURL(f)); } catch (e) { console.error(`cannot read ${relative(R, f)}: ${e.message}`); bad++; continue; }
  if (!M.TEXTS) continue; const lf = Object.values(M.TEXTS).length && [join(f, '../lines.js'), join(f, '../letters.js')].find(existsSync), L = lf ? (await import(pathToFileURL(lf))).LINES : null;
  for (const [k, t] of Object.entries(M.TEXTS)) {
    if (!t.say) continue; const said = t.say.map((p) => p.at(-1)).join(' ');
    for (const p of t.say) if (p[0] !== 'said' && !t.spelling) { const v = VERSE[`${p[0]}:${p[1]}`]?.normalize('NFC'); if (!v || !` ${v} `.includes(` ${p.at(-1).normalize('NFC')} `)) wrong.push(`${relative(R, f)} ${k}: ${p[0]}:${p[1]} does not hold «${p.at(-1)}»`); }
    for (const p of t.say) if (p[0] !== 'said' && t.spelling) { if (!standsIn(p.at(-1), `${p[0]}:${p[1]}`)) wrong.push(`${relative(R, f)} ${k}: ${p[0]}:${p[1]} is not «${p.at(-1)}», even in another spelling`); }
    if (L && L[k]?.t !== said) wrong.push(`${relative(R, f)} ${k}: baked from other words, run bake.py again`);
  }
}
// letters drawn stroke by stroke (*.draw, bake/draw.py): the letters named on a word's strokes must spell that word, and the words must stand side by side in the verse named, forwards
// or (a drawing listed from left to right) backwards. "…" before a word: the picture cuts it, some letters may be missing. "~": a further stroke of the same letter. "(...)" is a note.
export function drawnFaults(text) {
  const w = [], out = []; for (const l of text.split('\n')) { if (l[0] === '=') { const [ref, ...r] = l.slice(1).trim().split(' '); w.push({ ref, word: r.join(' '), has: '' }); } else if (l.includes('|') && l[0] !== '#' && w.length) { const n = l.split('|')[0].trim().replace(/\(.*/, ''); if (/^[\u0600-\u06ff]+$/.test(n)) w.at(-1).has += n; } }
  const sort = (t) => [...skel(t)].sort().join('');
  for (const { ref, word, has } of w) { if (!/\p{Script=Arabic}/u.test(word)) continue; const cut = word[0] === '…', a = sort(word.replace('…', '')), b = sort(has); if (cut ? [...b].some((c) => b.split(c).length > a.split(c).length) : a !== b) out.push(`${ref} ${word}: its strokes are named ${has}`); }
  for (const v of new Set(w.map((x) => x.ref).filter((r) => /^\d+:\d+$/.test(r)))) { const L = w.filter((x) => x.ref === v).map((x) => x.word.replace('…', '')), V = VERSE[v]?.split(' ').filter((x) => skel(x)) ?? [], q = W.filter((x) => x.v === v), at = (M) => q.some((_, i) => M.every((m, j) => q[i + j] && spelt(m, q[i + j]) < 2)); if (!V.length || !(at(L) || at([...L].reverse()))) out.push(`${v} does not hold, side by side: ${L.join(' ')}`); }
  return out;
}
// what the names cannot show (from the east minaret, 24 Dec 2026: a ra that ran into the heh, a shadda over the wrong letter): the drawing itself. For each word of a verse
// a fault: a shadda not over the breadth of the letter that bears it in the Quran text
// only asked (--drawings lists them): د ذ ر ز و running into the letter after them; dots, shaddas, dammas, fathas and kasras in another number than the Quran's word has. Tiles tie letters, leave dots
// out and put some in, so each is looked up on the photo. What no machine sees here (a dot between two words, a letter of a wrong shape) only a strict blind reader finds: README, "Check"
// A line `# as the original 94:7 فَارْغَبْ: why` anywhere in the drawing says that the tile itself has it so: that word is not asked.
const DOTS = { ب: -1, ت: 2, ث: 3, ج: -1, خ: 1, ذ: 1, ز: 1, ش: 3, ض: 1, ظ: 1, غ: 1, ف: 1, ق: 2, ن: 1, ي: -2, ة: 2, پ: -3, چ: -3, ژ: 3 }, BREAKS = 'اأإآٱدذرزو';
export function drawnShape(text) {
  const w = [], out = [], look = [], asis = new Set([...text.matchAll(/^# as the original (\S+) ([^:\s]+)/gm)].map((m) => `${m[1]} ${m[2]}`));
  for (const l of text.split('\n')) { if (l[0] === '=') { const [ref, ...r] = l.slice(1).trim().split(' '); w.push({ ref, word: r.join(' '), S: [] }); } else if (l.includes('|') && l[0] !== '#' && w.length) { const [n, pts, opt = ''] = l.split('|').map((x) => x.trim()); if (/pen=/.test(opt)) continue; w.at(-1).S.push({ n, k: n.replace(/[(~].*/, ''), parts: pts.split('/').map((q) => q.trim().split(/\s+/).map((v) => v.split(',').map(Number))) }); } }
  const P = (s) => s.parts.flat(), span = (L) => { const x = L.flatMap(P).map((q) => q[0]); return [Math.min(...x), Math.max(...x)]; };
  const fine = (s) => s.parts.flatMap((p) => p.slice(1).flatMap((b, i) => { const a = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); return Array.from({ length: n + 1 }, (_, j) => [0, 1, 2].map((c) => (a[c] ?? 28) + ((b[c] ?? 28) - (a[c] ?? 28)) * j / n)); }));
  for (const { ref, word, S } of w) {
    if (!/^\d+:\d+$/.test(ref) || word.includes('…') || asis.has(`${ref} ${word}`)) continue; const say = (m) => out.push(`${ref} ${word}: ${m}`), ask = (m) => look.push(`${ref} ${word}: ${m}`), L = [...letters(word.normalize('NFC'))], G = signs(word.normalize('NFC'));
    const need = L.reduce((n, c, i) => n + (c === 'ي' && i === L.length - 1 ? 0 : Math.abs(DOTS[c] ?? 0)), 0), yeh = L.at(-1) === 'ي' ? 2 : 0, dots = S.filter((s) => /^dots?$/.test(s.k)).flatMap((s) => (s.parts.some((p) => p.length) ? P(s) : [])); if (dots.length !== need && dots.length !== need + yeh) ask(`${dots.length} dots drawn, its letters bear ${need}`);
    // the strokes of each letter, in the order of the word: the strokes with its name, the n-th for its n-th coming (from the right)
    const base = S.filter((s) => /^[\u0620-\u064a\u0671-\u06d3]+/.test(s.k)).map((s) => ({ ...s, c: skel(s.k.replace(/[^\u0620-\u064a\u0671-\u06d3]/g, '')), sp: span([s]) })), own = [], used = new Set();
    if (base.some((s) => s.c.length > 1)) continue;                       // letters drawn together under one name: nothing can be said of their places
    const kin = (c) => skel(c) || c; const more = base.filter((s) => s.n.includes('~')), main = base.filter((s) => !s.n.includes('~')).map((s, _, A) => { const q = more.filter((m) => m.c === s.c), one = A.filter((o) => o.c === s.c); const mine = q.filter((m) => one.every((o) => o === s || Math.abs(o.sp[0] - m.sp[1]) >= Math.abs(s.sp[0] - m.sp[1]))); const all = { ...s, parts: [...s.parts, ...mine.flatMap((m) => m.parts)] }; return { ...all, sp: 'درزو'.includes(s.c) || /[ذ]/.test(s.k) ? s.sp : span([all]) }; }), by = {};   // a letter with its further strokes
     for (const s of main) (by[s.c] ??= []).push(s);
    const count = {}; for (const c of L) count[kin(c)] = (count[kin(c)] || 0) + 1; for (const k in by) { const lam = k === 'ل' || k === 'ا'; by[k].sort((a, b) => (/\((\d)\)/.test(a.n) && /\((\d)\)/.test(b.n) ? +/\((\d)\)/.exec(a.n)[1] - +/\((\d)\)/.exec(b.n)[1] : 0) || (lam ? Math.max(...P(b).map((q) => q[0])) - Math.max(...P(a).map((q) => q[0])) : b.sp[1] - a.sp[1])); }
    if (Object.keys(count).every((k) => (by[k]?.length || 0) === count[k])) {
      const nth = {}; for (const c of L) { const k = kin(c); nth[k] = (nth[k] ?? -1) + 1; own.push(by[k][nth[k]]); }
      L.forEach((c, i) => {
        if (G[i].includes('\u0651')) { const m = S.filter((s) => s.k === 'shadda'); if (m.length && !(i && L[i - 1] === 'ل' && c === 'ل')) { const [a, b] = own[i].sp; if (!m.some((s) => { const [x, y] = span([s]); return (x + y) / 2 > a - 45 && (x + y) / 2 < b + 45; })) say(`no shadda over its ${c}, but at x ${m.map((s) => Math.round(span([s])[0])).join(', ')}`); } }
        if (BREAKS.includes(c) && i + 1 < L.length && count[kin(c)] === 1 && count[kin(L[i + 1])] === 1) {
          const A = fine(own[i]), B = fine(own[i + 1]); let near = 1e9, at; for (const a of A) for (const b of B) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]) - (a[2] + b[2]) / 2; if (d < near) { near = d; at = a; } } if (near < -2 && !'اأإآٱل'.includes(L[i + 1]) && !'اأإآٱ'.includes(c)) ask(`its ${c} runs into the ${L[i + 1]} at x ${Math.round(at[0])}, y ${Math.round(at[1])}`);
        }
      });
    }
    const q = VERSE[ref]?.split(' ').find((v) => skel(v) === skel(word)) || word, bears = (re) => (q.normalize('NFC').match(re) || []).length, drawnN = (k) => S.filter((s) => s.k === k).length;
    if (drawnN('shadda') > bears(/\u0651/g)) ask(`${drawnN('shadda')} shaddas drawn, the Quran's word has ${bears(/\u0651/g)}`);
    if (drawnN('damma') > bears(/\u064f/g) + 2 * bears(/\u064c/g)) ask(`${drawnN('damma')} dammas drawn, the Quran's word has ${bears(/\u064f/g)}`);
    const slant = drawnN('fatha') + drawnN('kasra'), may = bears(/[\u064e\u0650]/g) + 2 * bears(/[\u064b\u064d]/g) + bears(/[آإ]/g); if (slant > may) ask(`${slant} fathas and kasras drawn, the Quran's word has ${may}`);
  }
  return { faults: out, look };
}
const drawings = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'refs' ? [] : drawings(p)) : f.endsWith('.draw') ? [p] : []; }) : []);
for (const f of [...drawings(join(R, 'src/scenes')), ...drawings(join(R, 'src/lib'))]) { const s = readFileSync(f, 'utf8'); for (const x of drawnFaults(s)) wrong.push(`${relative(R, f)} ${x}`); const q = drawnShape(s); for (const x of q.faults) crooked.push(`${relative(R, f)} ${x}`); for (const x of q.look) asked.push(`${relative(R, f)} ${x}`); }
if (selftest) {   // the check must catch these
  const T = [['ok', 'قُلْ هُوَ اللَّهُ أَحَدٌ'], ['SIGNS', 'قُلْ هُوَ اللَّهِ أَحَدٌ'], ['WORDS', 'إن الله وملائكته يصلون على يا أيها الذين آمنوا صلوا عليه وسلموا تسليما'], ['WORDS', 'مثل نوره كمشكاة فيها مصباح المصباح في زجاجة كأنها كوكب دري'], ['letters', 'مثل نوره كمشكاة فيها مصباح المصباح في زجاجة الزجاجة كأنها كوكب دري'], ['WORDS', 'وما أدراك ما ليلة القدر ليلة القدر خير من ألف عام'], ['other', 'السلام عليك يا أبا عبد الله'],
    // the Quran's own spellings are no fault ...
    ['ok', 'اللَّهُ نُورُ السَّمَوَاتِ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَوةٍ فِيهَا مِصْبَاحٌ'], ['ok', 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ'], ['letters', 'الله نور السموت والارض مثل نوره كمشكوة فيها مصباح'],
    // ... but another letter or sign in them is
    ['WORDS', 'إِذَا نُودِيَ لِلصَّلَيةِ مِن يَوْمِ الْجُمُعَةِ'], ['WORDS', 'اللَّهُ نُورُ السَّمَوَاتِ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَيةٍ فِيهَا مِصْبَاحٌ'], ['WORDS', 'اللَّهُ نُورُ السَّمَوَانِ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَوةٍ فِيهَا مِصْبَاحٌ'], ['WORDS', 'اللَّهُ نُورُ السَّمَوَاتِ وَالْأَرْضِ مَثَلُ نُورِيهِ كَمِشْكَوةٍ فِيهَا مِصْبَاحٌ'], ['SIGNS', 'اللَّهُ نُورُ السَّمَوَاتُ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَوةٍ فِيهَا مِصْبَاحٌ'], ['SIGNS', 'اللَّهُ نُورُ السَّمُوَاتِ وَالْأَرْضِ مَثَلُ نُورِهِ كَمِشْكَوةٍ فِيهَا مِصْبَاحٌ']];
  { let n = 0; for (const [at, v] of Object.entries(VERSE)) { if (/:1$/.test(at) && at !== '1:1') continue; const j = judge(v); if (j.k === 'WORDS' || j.k === 'SIGNS') { if (!n++) console.log('FAIL', j.k, j.refs.join(), v.slice(0, 90), j.note); bad++; } } console.log(n ? `FAIL ${n} verses of the Quran text itself` : 'pass every verse of the Quran text itself (but the first ones, which carry the basmala)'); }
  const E1 = '= 99:4 تُحَدِّثُ\nت | 400,100 390,150\nح | 330,160 380,170\nد | 250,100 270,200 300,210\nد~(tail) | 265,180 200,240\nث | 180,100 100,150\nshadda | 260,60\ndots | 400,60 380,60 150,60 140,40 130,60\n';
  for (const [k, a, t] of [[0, 0, E1], [1, 0, E1.replace('shadda | 260', 'shadda | 60')], [0, 1, E1.replace('200,240', '178,104')], [0, 1, E1.replace(' 130,60', '')], [0, 0, `# as the original 99:4 تُحَدِّثُ: so on the tile\n${E1.replace('shadda | 260', 'shadda | 60')}`]]) { const q = drawnShape(t), ok = q.faults.length === k && q.look.length === a; console.log(ok ? 'pass' : 'FAIL', 'the drawing itself', q.faults.join(), q.look.join()); if (!ok) bad++; }
  const dr = (t) => drawnFaults(t).length, D1 = '= 99:4 يَوْمَئِذٍ\nي | 1,1\nو | 1,1\nم | 1,1\nئ | 1,1\nذ | 1,1\ndot | 1,1\n= 99:4 تُحَدِّثُ\nت | 1,1\nحد(low) | 1,1\nد~ | 1,1\nث | 1,1\n';
  for (const [k, t] of [[0, D1], [1, D1.replace('ث | 1,1', 'ب | 1,1')], [1, D1.replaceAll('99:4', '99:5')], [1, D1.replace('و | 1,1\n', '')], [0, D1.replace('تُحَدِّثُ', '…تُحَدِّثُ').replace('ت | 1,1\n', '')]]) { const n = dr(t); console.log(n === k ? 'pass' : 'FAIL', 'drawing', n); if (n !== k) bad++; }
  for (const [k, ref, t] of [[true, '6:45', 'والحمد لله رب العلمين'], [true, '37:182', 'والحمد لله رب العلمين'], [true, '37:182', 'وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ'], [true, '1:2', 'الحمد لله رب العالمين'],   // the same words in two verses: each is right, a third is not
    [true, '62:9', 'إِذَا نُودِيَ لِلصَّلَوٰةِ مِن يَوْمِ الْجُمُعَةِ'], [false, '62:9', 'إِذَا نُودِيَ لِلضَّلَوٰةِ مِن يَوْمِ الْجُمُعَةِ'], [false, '62:9', 'إِذَا نُودِيَ لِلصَّلِوٰةِ مِن يَوْمِ الْجُمُعَةِ'],   // a verse with «يا أيها», one word in the Uthmani text
    [false, '37:181', 'والحمد لله رب العلمين'], [false, '1:2', 'والحمد لله رب العالمين'], [false, '37:182', 'والحمد لله رب المرسلين'], [false, '37:182', 'وَالْحَمْدِ لِلَّهِ رَبِّ الْعَالَمِينَ'], [false, '37:182', 'والحمد رب العالمين']]) { const s = standsIn(t, ref); console.log(s === k ? 'pass' : 'FAIL', 'verse', ref, s, t); if (s !== k) bad++; }
  for (const [k, t] of T) { const j = judge(t); console.log(j.k === k ? 'pass' : 'FAIL', k, j.k, t, j.note || ''); if (j.k !== k) bad++; }
}
const seen = { ok: 0, letters: 0, SIGNS: 0, WORDS: 0, other: 0 };
for (const [id, L] of Object.entries(S).sort()) for (const [t, j] of L) { seen[j.k]++; if (j.k === 'SIGNS' || j.k === 'WORDS') { bad++; console.log(`${j.k}  ${id}  ${j.refs.join(', ')}  ${[...j.at][0]}\n    ${t.slice(0, 160)}\n    look at: ${j.note}`); } else if (showAll) console.log(`${j.k}  ${id}  ${j.refs.join(', ')}  ${t.slice(0, 110)}`); }
for (const w of wrong) console.log('WRONG VERSE ', w); bad += wrong.length;
for (const w of crooked) console.log('DRAWING  ', w); bad += crooked.length;
if (flagDrawings) for (const w of asked) console.log('LOOK     ', w); else if (asked.length) console.log(`${asked.length} words of drawings have other dots or signs than the Quran's, or letters that touch: often the original's own way; node tools/check-texts.mjs --drawings names them, look at each beside the photo`);
console.log(`${Object.keys(S).length} scenes and libraries; ${seen.ok} right with their signs, ${seen.letters} right without (all) signs, ${seen.SIGNS} with another sign, ${seen.WORDS} with other words, ${seen.other} that are no verse (need a named edition)`);

if (listTo) {
  const HANDS = [[/lib\/script|bake\.py/, 'the shared hands (src/lib/script)'], [/shrine\/naskh|naskh\.js/, 'Amiri Bold, a naskh'], [/fillText|FontFace/, 'a font on a canvas'], [/letters\/|paths\.js/, 'baked outlines of the scene\'s own']];
  let md = `# Religious texts, scene by scene\nMade by \`node tools/check-texts.mjs --list\`. State: ok = Quran, right with its signs; letters = right words, no or few signs; SIGNS / WORDS = to look at; other = no verse, needs a named edition.\n"Drawn with" is read off the scene's code; the real hand and layout are what its NOTES.md says.\n`;
  const ids = [...new Set([...Object.keys(S), ...readdirSync(join(R, 'places')).filter((d) => d !== '_template')])].sort();
  for (const id of ids) {
    const L = S[id], np = join(R, 'places', id, 'NOTES.md'), notes = existsSync(np) ? [np, ...(existsSync(join(R, 'places', id, 'notes')) ? readdirSync(join(R, 'places', id, 'notes')).filter((f) => f.endsWith('.md')).map((f) => join(R, 'places', id, 'notes', f)) : [])] : [];
    const N = notes.flatMap((f) => readFileSync(f, 'utf8').split('\n').map((l, i) => [l, `${relative(R, f)}:${i + 1}`])), plain = N.filter(([l]) => /(inscri|text|writing|band|letters|panel|kufic|thuluth|verse)/i.test(l) && /(plain (band|ornament|strokes|scroll)|not legible|not read|illegible|unread|left plain|left as ornament|stays? (plain|ornament)|no published text)/i.test(l)), real = N.filter(([l]) => /thuluth|kufic|nasta.?l|naskh|muhaqqaq|banna/i.test(l));
    if (!L && !plain.length && !real.length) continue; md += `\n## ${id}\n`;
    if (L) { const files = new Set([...L.values()].flatMap((j) => [...j.at].map((a) => a.split(':')[0]))), src = [...files].map((f) => readFileSync(join(R, f), 'utf8')).join('\n') + walk(join(R, 'src/scenes', id)).map((f) => readFileSync(f, 'utf8')).filter((s) => /script|letters|fillText/.test(s)).join('\n'); md += `Drawn with: ${HANDS.filter(([r]) => r.test(src)).map((h) => h[1]).join('; ') || 'not seen in the code'}\n\n| Text | Verse | State | Where |\n|---|---|---|---|\n`; for (const [t, j] of L) md += `| ${t.length > 150 ? `${t.slice(0, 147)}...` : t} | ${j.refs.join(', ')} | ${j.k}${j.note ? `: ${j.note.slice(0, 120)}` : ''} | ${[...j.at][0]} |\n`.replace(/\n(?=.)/g, ' '); }
    const cutTo = (l) => l.replace(/^\s*[|\-*]\s*/, '').slice(0, 260).replace(/\s+\S*$/, '');
    if (real.length) md += `\nThe real hand, as the notes have it:\n${real.slice(0, 14).map(([l, at]) => `- ${cutTo(l)} (${at})`).join('\n')}\n`;
    if (plain.length) md += `\nStill a plain band or ornament:\n${plain.map(([l, at]) => `- ${cutTo(l)} (${at})`).join('\n')}\n`;
  }
  writeFileSync(listTo, md); console.log('written:', listTo);
}
process.exit(bad ? 1 : 0);
