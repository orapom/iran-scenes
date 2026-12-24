// Link or file? (owner, 24 Dec 2026; docs/GUIDE.md 3.2) Tests the addresses in places/<id>/SOURCES.md and LIBRARY.md and marks every row in its "Kept" column:
//   link 2026-12-24            opens for anyone by a plain request on that day: only the address is kept, the local copy is a cache
//   link 2026-12-24 (sample)   the same, judged by a sample of its site
//   file: <why>                closed, paid, in a channel, only in the web archive, a film's frame, failed once, or no address: the file is kept and backed up
//   own                        made by our own work (contact sheets, crops): neither
//
//   node tools/source-links.mjs <id ...|all> [--write] [--all] [--each 3] [--most 400] [--cache <file>]
//       tests the rows that have no mark yet (--all: every row again) and prints the count; --write puts the marks into the lists. A row marked "file"
//       stays so: a source that failed once is kept, also when it opens again. No more than --each pictures of one site (Commons: all, 50 names a request),
//       every book, paper, plan and data page, a pause between two requests to one site, at most --most requests; what was not reached stays unmarked. --cache keeps the answers between runs.
//   node tools/source-links.mjs <id ...|all> --keep [--held <main clone>]
//       writes places/<id>/refs/keep.txt of the main clone: the files of the rows marked "file" and all of refs/found/, one path a line. The private backup sends
//       exactly these. Works that must not be passed on (scans of the National Library) are never in it; lines a session added itself stay.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { NOT_PASSED, addressesOf, cells, filesOf, sourceRows } from './library.mjs';

const a = process.argv.slice(2), opt = (n, d) => { const k = a.indexOf(n); return k < 0 ? d : a.splice(k, 2)[1]; }, has = (n) => { const k = a.indexOf(n); if (k >= 0) a.splice(k, 1); return k >= 0; };
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const EACH = +opt('--each', 3), MOST = +opt('--most', 400), CACHE = opt('--cache', null), HELD = opt('--held', null), WRITE = has('--write'), ALL = has('--all'), KEEP = has('--keep');
const places = readdirSync(path.join(ROOT, 'places')).filter((d) => !d.startsWith('_') && existsSync(path.join(ROOT, 'places', d, 'SOURCES.md'))).sort();
const ids = a.includes('all') ? places : a; if (!ids.length || ids.some((i) => !places.includes(i))) { console.error('usage: node tools/source-links.mjs <id ...|all> [--write] [--all] [--each 3] [--most 400] [--cache <file>] | --keep [--held <main clone>]'); process.exit(2); }
const LISTS = ['SOURCES.md', 'LIBRARY.md'], today = new Date().toLocaleDateString('sv');

if (KEEP) {
  const main = HELD || path.dirname(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: HERE, encoding: 'utf8' }).trim());
  for (const id of ids) {
    const refs = path.join(main, 'places', id, 'refs'), out = path.join(refs, 'keep.txt'); if (!existsSync(refs)) continue;
    const keep = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((f) => f && existsSync(path.join(refs, f))) : []), never = new Set(), link = new Set();
    for (const f of LISTS) { const p = path.join(ROOT, 'places', id, f); if (existsSync(p)) for (const r of sourceRows(readFileSync(p, 'utf8'))) {
      const at = filesOf(r).map((x) => (f === 'LIBRARY.md' ? 'library/' + x : x)).filter((x) => existsSync(path.join(refs, x)) && statSync(path.join(refs, x)).isFile());
      for (const x of at) if (NOT_PASSED.test(r.line)) never.add(x); else if (/^file\b/.test(r.kept)) keep.add(x); else if (/^(link|own)\b/.test(r.kept)) link.add(x);
    } }
    const walk = (d) => { for (const e of readdirSync(path.join(refs, d), { withFileTypes: true })) { const x = d + '/' + e.name; if (e.isDirectory()) walk(x); else if (e.name !== '.DS_Store') keep.add(x); } };
    if (existsSync(path.join(refs, 'found'))) walk('found');
    const L = [...keep].filter((x) => !never.has(x) && !link.has(x)).sort(); if (L.length || existsSync(out)) writeFileSync(out, L.map((x) => x + '\n').join(''));
    console.log(`${id}: ${L.length} files to keep${never.size ? `, ${never.size} never sent (not to be passed on)` : ''}`);
  }
  process.exit(0);
}

// ---- what the row itself says
const FILM = /(^|\.)(aparat\.com|youtube\.com|youtu\.be|vimeo\.com|telewebion\.\w+|namasha\.com)$/, CHANNEL = /(^|\.)(t\.me|telegram\.\w+|instagram\.com|cdninstagram\.com|eitaa\.com|ble\.ir|rubika\.ir|facebook\.com|x\.com|twitter\.com)$/;
const ARCHIVE = /(^|\.)(web\.archive\.org|webarchive\.[\w.]+)$/;
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
// sites and addresses that failed before: docs/CLOSED-SOURCES.md, every address in its "Source" column (an open copy named beside it is in another column)
const CLOSED = (() => { const f = path.join(ROOT, 'docs/CLOSED-SOURCES.md'), s = new Set(); if (existsSync(f)) for (const r of sourceRows(readFileSync(f, 'utf8'))) for (const u of addressesOf(r.cell(/^(source|link)/))) s.add(u.replace(/\/$/, '')); return s; })();
const WHOLE = new Set([...CLOSED].filter((u) => /^https?:\/\/[^/]+$/.test(u)).map(hostOf));   // a bare site in that list: the whole site is closed
const FORMER = new Set(['si.edu', 'asia-archive.si.edu', 'sirismm.si.edu', 'archnet.org', 'emamzadegan.ir', 'iris.unisalento.it', 'airus.unisalento.it', 'zenon.dainst.org', 'arachne.dainst.org', 'qdl.qa', 'loc.gov', 'academia.edu', 'jstor.org', 'britishmuseum.org', 'opendigi.ub.uni-tuebingen.de', 'achemenet.com', 'halshs.archives-ouvertes.fr', 'hal-normandie-univ.archives-ouvertes.fr', 'gph.gov.sa', 'iranicaonline.org', 'seeiran.ir', 'doaj.org', 'alaeddinhosein.ir']);   // refused programs, or were down, when a session needed them
function byRow(r) {   // → { mark } decided without a request, or { test: [address, ...] }: the picture or file first, else the page
  if (/contact sheet|made by the worker from|our own (?:drawing|sheet|crop)/i.test(r.line)) return { mark: 'own' };
  const picture = r.head.some((h) => /^image/.test(h)), img = addressesOf(r.cell(/^image/)), page = addressesOf(r.cell(/^(page|url|address|link)/)), rest = addressesOf(r.line);
  const U = img.length ? img : page.length ? page : rest;
  if (!U.length) return { mark: picture || r.head[0] === 'file' ? 'file: no address' : 'file: no address, a library' };
  const H = U.map(hostOf);
  if (H.some((h) => CHANNEL.test(h))) return { mark: 'file: in a channel' };
  if (H.every((h) => ARCHIVE.test(h)) || (img.length && H.some((h) => ARCHIVE.test(h)))) return { mark: 'file: web archive only' };
  if (picture && H.some((h) => FILM.test(h))) return { mark: "file: a film's frame" };
  if (U.some((u) => CLOSED.has(u.replace(/\/$/, '')) || /^https?:\/\/whc\.unesco\.org\/(?!uploads\/)/.test(u)) || /^\W*(?:no\b|refuse|closed|40\d|50\d|time|connection)/i.test(r.cell(/^opened/)) || H.some((h) => WHOLE.has(h) || FORMER.has(h) )) return { mark: 'file: failed before' };
  return { test: [r.head[0] === 'file' && !picture ? U.at(-1) : U[0]] };
}

// ---- the requests
const UA = 'Mozilla/5.0 (compatible; link-check/1.0)', wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), seen = CACHE && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
let asked = 0; const save = () => CACHE && writeFileSync(CACHE, JSON.stringify(seen, null, 0));
async function ask(u) {   // → { ok, why, host: true when the site itself refuses }
  if (seen[u]) return seen[u]; asked++;
  let v; try {
    const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(25000) }), type = r.headers.get('content-type') || '', rd = r.body?.getReader(); let n = 0, head = '';
    while (rd && n < 6000) { const { done, value } = await rd.read(); if (done) break; n += value.length; head += Buffer.from(value.slice(0, 3000)).toString('latin1'); } rd?.cancel().catch(() => {});
    const wantsFile = /\.(jpe?g|png|webp|gif|tiff?|pdf|mp4)(\?|$)/i.test(new URL(u).pathname + new URL(u).search), human = /<title>[^<]*(?:just a moment|not a bot|captcha|verification|access denied|attention required)|cf-chl-/i.test(head);
    v = !r.ok ? { ok: false, why: 'HTTP ' + r.status, host: [401, 403, 429, 503].includes(r.status) } : human ? { ok: false, why: 'a check for humans', host: true } : !n ? { ok: false, why: 'empty' } : wantsFile && /text\/html/.test(type) ? { ok: false, why: 'a page instead of the file' } : { ok: true };
  } catch (e) { v = { ok: false, why: /timeout|aborted/i.test(e.name + e.message) ? 'no answer' : 'no connection', host: true }; }
  return (seen[u] = v);
}
const commons = (u) => { const h = hostOf(u); if (!/wikimedia\.org$/.test(h)) return null; let m = u.match(/\/wiki\/(?:Special:FilePath\/|File:)([^?#]+)/) || u.match(/\/wikipedia\/commons\/(?:thumb\/|archive\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/); if (!m) return null; try { return decodeURIComponent(m[1]).replace(/_/g, ' '); } catch { return m[1].replace(/_/g, ' '); } };
async function askCommons(list) {   // file names on Commons, 50 a request: one that exists there opens for anyone
  let late = 0; for (let k = 0; k < list.length; k += 50) {
    const part = list.slice(k, k + 50), body = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: part.map(([n]) => 'File:' + n).join('|') }); asked++;
    try { const r = await fetch('https://commons.wikimedia.org/w/api.php', { method: 'POST', body, headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(40000) });
      if (r.status === 429 || r.status === 503) { if (late++ > 5) { console.error('Commons asks for a pause: run again later'); return; } await wait(1000 * Math.max(30, +r.headers.get('retry-after') || 0)); k -= 50; continue; }
      const j = await r.json();
      const gone = new Set((j.query.pages || []).filter((p) => p.missing || p.invalid).map((p) => p.title)), to = new Map([...(j.query.normalized || []), ...(j.query.redirects || [])].map((x) => [x.from, x.to]));
      for (const [n, us] of part) { let t = 'File:' + n; for (let i = 0; i < 3 && to.has(t); i++) t = to.get(t); for (const u of us) seen[u] = gone.has(t) ? { ok: false, why: 'gone from Commons' } : { ok: true }; }
    } catch (e) { console.error('Commons: ' + e.message); }
    save(); await wait(4000);
  }
}

const rows = []; for (const id of ids) for (const f of LISTS) { const p = path.join(ROOT, 'places', id, f); if (existsSync(p)) for (const r of sourceRows(readFileSync(p, 'utf8'))) if (!r.kept || (ALL && !/^(file|own)\b/.test(r.kept))) rows.push({ id, f, r, ...byRow(r) }); }
const single = new Set(rows.filter((x) => x.test && (x.f === 'LIBRARY.md' || x.r.head[0] !== 'file')).map((x) => x.test[0]));   // books, papers, plans, data: each tested, never by sample
const byHost = new Map(), names = new Map();
for (const x of rows) for (const u of x.test || []) { const n = commons(u); if (n) { if (!seen[u]) names.set(n, [...(names.get(n) || []), u]); } else { const h = hostOf(u); if (!byHost.has(h)) byHost.set(h, new Set()); byHost.get(h).add(u); } }
await askCommons([...names]);
const site = new Map();   // host → { ok, bad, refuses }
const queue = [...byHost].sort((x, y) => y[1].size - x[1].size); let room = MOST;
await Promise.all(Array.from({ length: 24 }, async () => {
  for (let q; (q = queue.shift());) {
    const [h, set] = q, L = [...set], must = L.filter((u) => single.has(u)), s = { ok: 0, bad: 0, refuses: 0 }; site.set(h, s);
    const pick = L.length <= EACH ? L : [...new Set([...Array.from({ length: EACH }, (_, k) => L[Math.floor((k + 0.5) * L.length / EACH)]), ...must])];
    const one = async (u) => { if (!seen[u] && room-- <= 0) return; const known = seen[u], v = await ask(u); v.ok ? s.ok++ : (s.bad++, v.host && s.refuses++); if (!known) { save(); await wait(1500); } };
    for (const u of pick) await one(u);
    if (s.bad && s.bad < s.ok + s.bad && !s.refuses) for (const u of L.filter((u) => !pick.includes(u)).slice(0, 2 * EACH)) await one(u);   // some pictures gone: look at more of them
  }
})); save();
for (const x of rows) if (x.test) {
  const u = x.test[0], v = seen[u], s = site.get(hostOf(u));
  if (v) x.mark = v.ok ? `link ${today}` : `file: ${v.why} ${today}`;
  else if (s && s.ok + s.bad) x.mark = s.refuses ? `file: its site refused ${today}` : s.bad > s.ok / 3 ? `file: its site has gaps ${today}` : `link ${today} (sample)`;
}
const sum = {}; for (const x of rows) { const k = (x.mark || 'not reached').replace(/ ?\d{4}-\d\d-\d\d/, ''); sum[k] = (sum[k] || 0) + 1; }
console.log(`${rows.length} rows, ${asked} requests, ${byHost.size} sites:`, sum);

if (WRITE) for (const id of ids) for (const f of LISTS) {
  const p = path.join(ROOT, 'places', id, f); if (!existsSync(p)) continue;
  const L = readFileSync(p, 'utf8').split('\n'), mark = new Map(rows.filter((x) => x.id === id && x.f === f).map((x) => [x.r.at, x.mark || '']));
  for (const r of sourceRows(L.join('\n'), { tables: true })) {   // a table without the column gets it at the end
    const m = mark.has(r.at) ? mark.get(r.at) : r.kept, c = cells(L[r.at], true);
    if (r.col >= 0) { if (m) { c[r.col] = m; L[r.at] = `| ${c.join(' | ')} |`; } } else { while (c.length < r.width) c.push(''); L[r.at] = `| ${[...c, r.rule ? '---' : r.isHead ? 'Kept' : m].join(' | ')} |`; }
    if (r.rule) L[r.at] = L[r.at].replace(/ /g, '');
  }
  const t = L.join('\n'); if (t !== readFileSync(p, 'utf8')) writeFileSync(p, t);
}
