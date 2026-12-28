// Can every claim on a scene's About page be followed to its source? (owner, 28 Dec 2026: "in all scenes it must be like an exact scientific text, one that can be checked")
//   node tools/check-about.mjs <id ...|all> [--links N|all] [--gate]
// FAULTS (with --gate, as in publish-part.sh: exit code 4 when the scene is converted, `cited: true` in its about.js; a warning until then):
//   a citation without an entry; an entry never cited; an entry without title, address (or shelf mark) or what was read of it; one whose row in SOURCES.md or LIBRARY.md is not there;
//   a paragraph with neither citation nor mark; [=doc], [=photo] or [=inferred] with no citation at that statement; Persian and English that cite, mark or number differently;
//   a built area of the site map that no part speaks of; a part that names an area the map does not have.
// WARNINGS: links that do not answer (N of them, 4 by default, drawn anew each day), text older than the scene, a claim that rests on a summary only, sentences without number or mark.
// It cannot see whether a source says what the text says: that is the writer's and the independent reader's.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { GRADES, latin, references, tokens, walk } from './about-refs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const take = (k) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; }, links = take('--links') ?? '4', gate = args.includes('--gate');
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const at = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const letters = (s) => (s.match(/\p{L}/gu) || []).length, sorted = (a) => [...a].sort().join(' ');

export async function check(id, A, { areas = null, root = path.join(ROOT, 'places') } = {}) {
  const bad = [], warn = [], refs = references(A, root, id), cited = new Set(), summary = new Set(); let loose = 0, looseAt = '';
  if (A.cited === true) for (const k of ['what', 'method', 'parts', 'missing']) if (!(Array.isArray(A[k]) ? A[k].length : A[k])) bad.push(`no "${k}"`);
  if (A.cited === true && !/^20\d\d-\d\d-\d\d$/.test(A.text?.date || '')) bad.push('text.date is not a day (YYYY-MM-DD)');
  if (A.cited === true && !A.text?.commit) bad.push('text.commit does not say which version of the scene the text describes');
  for (const w of walk(A)) {
    if (w.fa.length !== w.en.length) bad.push(`${w.where}: ${w.fa.length} Persian and ${w.en.length} English paragraphs`);
    if (w.measure && !GRADES[w.measure.grade]) bad.push(`${w.where}: grade "${w.measure.grade}"`);
    for (let i = 0; i < Math.max(w.fa.length, w.en.length); i++) {
      const seen = {}, here = `${w.where}${w.fa.length > 1 ? `#${i + 1}` : ''}`;
      for (const l of ['fa', 'en']) {
        const tk = tokens(w[l][i]), C = [], M = []; let since = [], words = 0;
        for (const x of tk) {
          if (x.t != null) words += letters(x.t);
          if (x.cites) for (const c of x.cites) { cited.add(c.key); since.push(c.key); C.push(`${c.key}(${(latin(c.at).match(/\d+/g) || []).join(',')})`); if (!c.key) bad.push(`${here} (${l}): an empty citation`); }
          if (x.mark) {
            M.push(x.mark); if (!GRADES[x.mark]) bad.push(`${here} (${l}): no such mark [=${x.mark}]`); else if (x.mark !== 'guess' && !since.length) bad.push(`${here} (${l}): [=${x.mark}] with no citation at its statement`);
            if (since.length && since.every((k) => refs.get(k).read === 'summary')) summary.add(here);
            since = []; words = 0;
          }
        }
        if (since.length && since.every((k) => refs.get(k).read === 'summary')) summary.add(here);
        if (!C.length && !M.length && !w.implied && letters(w[l][i] || '') > 0) bad.push(`${here} (${l}): neither citation nor mark: "${String(w[l][i]).slice(0, 50)}..."`);
        else if (M.length && words > 40 && !since.length && !w.implied) bad.push(`${here} (${l}): words after the last mark have none of their own`);
        // sentences that carry nothing of their own: a warning, for a sentence may lean on the next
        if (!w.implied && !w.measure) { const S = String(w[l][i] ?? '').replace(/\*\*[^*]*\*\*/g, '').split(/(?<!\b(?:no|pp?|vol|figs?|ca|ed)\.)(?<=[.؟?!»](?:\s*\[[@=][^\]]*\])*)\s+(?!\[[@=])/).filter((s) => letters(s) > 40 && !/\[[@=]/.test(s)); if (S.length && l === 'en') { loose += S.length; looseAt ||= `${here}: "${S[0].slice(0, 50)}..."`; } }
        seen[l] = [sorted(C), sorted(M)];
      }
      if (seen.fa[0] !== seen.en[0]) bad.push(`${here}: Persian cites ${seen.fa[0] || 'nothing'}, English ${seen.en[0] || 'nothing'}`);
      if (seen.fa[1] !== seen.en[1]) bad.push(`${here}: marks differ: Persian ${seen.fa[1] || 'none'}, English ${seen.en[1] || 'none'}`);
    }
  }
  for (const k of cited) bad.push(...refs.get(k).faults);
  for (const k of Object.keys(A.refs || {})) if (!cited.has(k)) bad.push(`refs has "${k}", which the text never cites`);
  if (areas) {
    const says = (A.parts || []).flatMap((p) => p.areas || []), re = says.map((s) => new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`));
    const open = areas.filter((a) => a.built !== false && !re.some((r) => r.test(a.id))).map((a) => a.id); if (open.length) bad.push(`${open.length} built area(s) of the site map that no part speaks of: ${open.slice(0, 8).join(', ')}`);
    says.forEach((s, i) => { if (!areas.some((a) => re[i].test(a.id))) bad.push(`parts name the area "${s}", which the site map does not have`); });
  }
  if (summary.size) warn.push(`${summary.size} claim(s) rest on a summary only: ${[...summary].slice(0, 3).join(', ')}`);
  if (loose) warn.push(`${loose} sentence(s) with neither number nor mark, first ${looseAt}`);
  return { bad: [...new Set(bad)], warn, cited: [...cited].map((k) => refs.get(k)) };
}
async function answers(url) {
  for (const method of ['HEAD', 'GET']) try {
    const r = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(6000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } }); r.body?.cancel();
    if (r.ok || [401, 403, 405, 406, 429, 503].includes(r.status) && method === 'GET') return null; if (method === 'GET') return r.status;
  } catch (e) { if (method === 'GET') return e.name === 'TimeoutError' ? 'no answer in 6 s' : e.cause?.code || e.message; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { PLACES } = await at('src/places.js'); let ids = args.filter((a) => !a.startsWith('--')), stop = 0;
  if (!ids.length) { console.log('usage: node tools/check-about.mjs <id ...|all> [--links N|all] [--gate]'); process.exit(2); }
  const all = ids[0] === 'all'; if (all) ids = PLACES.filter((p) => p.built).map((p) => p.id);
  for (const id of ids) {
    if (!existsSync(path.join(ROOT, `places/${id}/about.js`))) { console.log(`warn ${id}: no about.js yet (docs/GUIDE.md, "The account of each scene")`); continue; }
    let A = null, R;
    try {
      A = (await at(`places/${id}/about.js`)).about; let areas = null;
      if (existsSync(path.join(ROOT, `src/scenes/${id}/sitemap.js`))) areas = (await at(`src/scenes/${id}/sitemap.js`)).sitemap?.areas ?? null;
      R = await check(id, A, { areas });
    } catch (e) { R = { bad: [`could not be checked: ${e.message.slice(0, 160)}`], warn: [], cited: [] }; }
    const done = A?.cited === true;
    const text = +git('log', '-1', '--format=%ct', '--', `places/${id}/about.js`), scene = +git('log', '-1', '--format=%ct', '--', `src/scenes/${id}.js`, `src/scenes/${id}`);
    if (text && scene > text) R.warn.push(`the text is ${Math.max(1, Math.round((scene - text) / 3600))} h older than the last change of the scene`);
    if (A?.text?.commit && !git('cat-file', '-t', A.text.commit)) R.warn.push(`text.commit ${A.text.commit} is not in this repository`);
    if (links !== '0' && !all) {
      const U = [...new Set(R.cited.filter((r) => r.url && r.kind !== 'own').map((r) => r.url))], n = links === 'all' ? U.length : Math.min(+links || 0, U.length), day = Math.floor(Date.now() / 864e5);
      const pick = Array.from({ length: n }, (_, i) => U[(day * 7 + Math.floor(i * U.length / n)) % U.length]), dead = (await Promise.all(pick.map(async (u) => [u, await answers(u)]))).filter((x) => x[1] != null);
      if (dead.length) R.warn.push(`${dead.length} of ${n} links tried do not answer: ${dead.slice(0, 4).map(([u, w]) => `${u} (${w})`).join(', ')}`);
    }
    if (R.bad.length) { if (done) stop++; const show = done || (!all && !gate) ? R.bad.length : 2; console.log(`${done ? 'ABOUT' : 'warn'} ${id}: ${done ? '' : 'not converted yet (cited: true); '}${R.bad.length} fault(s)`); for (const b of R.bad.slice(0, Math.min(show, 40))) console.log(`     ${b}`); if (R.bad.length > show) console.log(`     ... and ${R.bad.length - show} more`); }
    for (const w of R.warn) console.log(`warn ${id}: ${w}`);
    if (!R.bad.length) console.log(`ok ${id}: ${R.cited.length} references cited`);
  }
  process.exitCode = gate && stop ? 4 : 0;
}
