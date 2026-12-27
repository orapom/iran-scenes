// Are a scene's sources written down, all of them and honestly? (owner, 28 Dec 2026: "make sure sources are always automatically and honestly updated without me asking")
//   node tools/check-sources.mjs <id ...|all> [--range A..B] [--refs <main clone>] [--gate]
// Looks at what the commits A..B (default HEAD^..HEAD) added for the scene, and at its lists as they stand in B.
// FAULTS (exit code 1 with --gate; publish-part.sh runs it so before every push):
//   - an address newly written into NOTES.md, README.md, CHANGELOG.md or the scene's code that is in none of SOURCES.md, LIBRARY.md, docs/CLOSED-SOURCES.md;
//   - the scene changed with a new CHANGELOG entry that has no "Sources" line. It says what is true, also when that is "nothing new, not searched";
//   - that line says "N new rows" and SOURCES.md and LIBRARY.md did not gain N rows;
//   - a new row without an address (say "own" or "unknown: <how it came here>") or without the day it was found.
// WARNINGS (never stop a publish): pictures in refs/ without a row, rows whose page is "unknown", no new row for 3 days while the scene changed.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), take = (k) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const range = take('--range') || 'HEAD^..HEAD', refsAt = path.resolve(take('--refs') || ROOT);
const gate = args.includes('--gate'), [A, B] = range.split('..');
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const NOT_A_SOURCE = /^(www\.w3\.org|github\.com|orapom\.github\.io|localhost|127\.0\.0\.1|threejs\.org|claude\.ai|creativecommons\.org|example\.)/;
const plain = (u) => { try { u = decodeURI(u); } catch { /* as it is */ } return u.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[?&]utm_[^&\s|]*/g, '').replace(/[.,;:!*_)\]]+$/, '').replace(/\/$/, '').toLowerCase(); };
const urls = (t) => [...t.matchAll(/https?:\/\/[^\s|<>"'`\]\\)]+/g)].map((m) => m[0]).filter((u) => !/[${}]/.test(u) && !NOT_A_SOURCE.test(u.replace(/^https?:\/\//, '')));
const rowsOf = (t) => t.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*:?-{2}/.test(l) && !/^\|\s*(File|Source|Work|Title)\s*\|/i.test(l));
const added = (files) => git('diff', '--unified=0', '--no-renames', A, B, '--', ...files).split('\n').filter((l) => /^\+(?!\+\+)/.test(l)).map((l) => l.slice(1));
const walk = (d) => (existsSync(d) ? readdirSync(d) : []).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

let ids = args.filter((a) => !a.startsWith('--')), faults = 0;
if (ids[0] === 'all') ids = git('ls-tree', '--name-only', B, 'places/').split('\n').map((l) => l.slice(7)).filter((d) => /^[a-z0-9-]+$/.test(d));
if (!ids.length) { console.log('usage: node tools/check-sources.mjs <id ...|all> [--range A..B] [--refs <main clone>] [--gate]'); process.exit(2); }
for (const id of ids) {
  const P = `places/${id}/`, code = [`src/scenes/${id}.js`, `src/scenes/${id}`], show = (f) => git('show', `${B}:${f}`);
  const lists = show(P + 'SOURCES.md') + '\n' + show(P + 'LIBRARY.md'), known = plainText(lists + '\n' + show('docs/CLOSED-SOURCES.md')), bad = [], warn = [];
  const newUrls = [...new Set(urls(added([P + 'NOTES.md', P + 'README.md', P + 'CHANGELOG.md', ...code]).join('\n')))].filter((u) => !known.includes(plain(u)));
  if (newUrls.length) bad.push(`${newUrls.length} address(es) used but in no list of sources: ${newUrls.slice(0, 4).join('  ')}`);
  // new rows: those whose text was not in the lists before (a mark added to an old row is no new row)
  const before = plainText(git('show', `${A}:${P}SOURCES.md`) + git('show', `${A}:${P}LIBRARY.md`)), first = (r) => r.split('|')[1].trim();
  const was = new Set(rowsOf(git('show', `${A}:${P}SOURCES.md`) + '\n' + git('show', `${A}:${P}LIBRARY.md`)).map(first));
  const fresh = rowsOf(lists).filter((r) => !was.has(first(r)) && !(urls(r).length && urls(r).every((u) => before.includes(plain(u)))));
  const srcFresh = rowsOf(show(P + 'SOURCES.md')).filter((r) => fresh.includes(r)), noUrl = srcFresh.filter((r) => !/https?:\/\/|\bown\b|unknown: ?\S|\bISBN\b|\bdoi\b/i.test(r)), noDay = srcFresh.filter((r) => !/20\d\d-\d\d(-\d\d)?|\d{1,2} (Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov)/.test(r));
  if (noUrl.length) bad.push(`${noUrl.length} new row(s) without an address: ${first(noUrl[0]).slice(0, 80)}`);
  if (noDay.length) bad.push(`${noDay.length} new row(s) without the day they were found: ${first(noDay[0]).slice(0, 80)}`);
  // the newest entry of the changelog says it
  const drawn = git('diff', '--name-only', A, B, '--', ...code).trim(), heads = added([P + 'CHANGELOG.md']).filter((l) => /^##\s+\d{4}/.test(l));
  if (drawn && heads.length) for (const h of heads) {
    const all = show(P + 'CHANGELOG.md'), at = all.indexOf(h), next = all.indexOf('\n## ', at + 3), entry = all.slice(at, next < 0 ? undefined : next);
    const line = entry.split('\n').find((l) => /^\s*[-*]\s*\**\s*Sources?\b/i.test(l));
    if (!line) bad.push(`"${h.slice(3, 70)}" has no "- **Sources:** ..." line`);
    else { const n = line.match(/(\d+) new rows?/i); if (n && +n[1] !== fresh.length) bad.push(`the entry says ${n[1]} new rows, the lists gained ${fresh.length}`); }
  }
  const pics = walk(path.join(refsAt, P, 'refs')).filter((f) => /\.(jpe?g|png|webp|gif|avif|pdf)$/i.test(f)), text = lists.toLowerCase(), loose = pics.filter((f) => !text.includes(path.basename(f).toLowerCase()) && !text.includes(path.basename(f).replace(/\.\w+$/, '').toLowerCase()));
  if (loose.length) warn.push(`${loose.length} of ${pics.length} files in refs/ have no row (${loose.slice(0, 3).map((f) => path.relative(path.join(refsAt, P, 'refs'), f)).join(', ')})`);
  const unk = rowsOf(show(P + 'SOURCES.md')).filter((r) => /\|\s*unknown\s*\|/i.test(r)).length; if (unk) warn.push(`${unk} rows with something "unknown"`);
  const day = (f) => +git('log', '-1', '--format=%ct', B, '--', ...[].concat(f)).trim(), s = day(P + 'SOURCES.md'), c = day(code); if (s && c - s > 3 * 86400) warn.push(`no change to SOURCES.md for ${Math.round((c - s) / 86400)} days while the scene changed`);
  faults += bad.length;
  if (bad.length) console.log(`${gate ? 'SOURCES' : 'fault'} ${id}: ${bad.join('; ')}`); if (warn.length) console.log(`warn ${id}: ${warn.join('; ')}`);
  if (!bad.length && !warn.length) console.log(`ok ${id}`); if (fresh.length) console.log(`     ${id}: ${fresh.length} new row(s)`);
}
function plainText(t) { return t.replace(/https?:\/\/[^\s|<>"'`\]]+/g, (u) => plain(u)); }
process.exitCode = gate && faults ? 1 : 0;
