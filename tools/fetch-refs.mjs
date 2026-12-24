// Brings back the local copies of a place's sources (or of all places): the pictures of places/<id>/SOURCES.md ("Image URL") into places/<id>/refs/<file>,
// and the books, papers and plans of places/<id>/LIBRARY.md marked "link" (last address in "Address or library") into refs/library/<file>. They are a cache:
// a row marked "link" may lose its copy at any time. Rows without an address, films, and rows marked "own" are skipped; so are works marked "file" (they come from the owner's
// private backup). Files already there are kept (--force downloads again). refs/ is git-ignored: photos, books and plans are never committed.
//   node tools/fetch-refs.mjs <id|all> [--force] [--dry] [--library | --pictures]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { addressesOf, filesOf, sha256, sourceRows } from './library.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), force = args.includes('--force'), dry = args.includes('--dry'), noBooks = args.includes('--pictures'), noPics = args.includes('--library');
const which = args.find((a) => !a.startsWith('--'));
if (!which) { console.error('usage: node tools/fetch-refs.mjs <id|all> [--force] [--dry] [--library | --pictures]'); process.exit(2); }
const PL = path.join(ROOT, 'places');
const ids = which === 'all' ? readdirSync(PL).filter((d) => !d.startsWith('_') && existsSync(path.join(PL, d, 'SOURCES.md'))) : [which];

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

let got = 0, kept = 0, skipped = 0, failed = 0;
// a Flickr page known only by its number: the site itself tells where the picture lies
const flickr = async (page) => { const j = await (await fetch('https://www.flickr.com/services/oembed/?format=json&url=' + encodeURIComponent(page.replace(/photo\.gne\?id=/, 'photos/x/')), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) })).json(); if (!j.url) throw new Error('no picture named by the site'); return j.url; };
for (const id of ids) {
  const list = (f) => (existsSync(path.join(PL, id, f)) ? sourceRows(readFileSync(path.join(PL, id, f), 'utf8')) : null), pics = list('SOURCES.md');
  if (!pics) { console.error(`${id}: no places/${id}/SOURCES.md`); failed++; continue; }
  const jobs = [];
  if (!noPics) for (const r of pics) {
    if (r.head[0] !== 'file' || !r.head.some((h) => /^image/.test(h))) continue;
    const F = filesOf(r), page = addressesOf(r.cell(/^page/))[0] || '', url = addressesOf(r.cell(/^image/))[0] || (/flickr\.com\/photo\.gne\?id=\d+/.test(page) ? page : '');
    if (F.length !== 1 || !url || /^own/.test(r.kept)) { skipped++; continue; }
    jobs.push({ rel: F[0], url, page });
  }
  if (!noBooks) for (const r of list('LIBRARY.md') || []) { if (!/^link\b/.test(r.kept)) { skipped++; continue; } const U = addressesOf(r.cell(/^address/)); jobs.push({ rel: 'library/' + filesOf(r)[0], url: U.at(-1), page: U[0], sum: r.cell(/^checksum/) }); }
  for (const { rel, url, page, sum } of jobs) {
    const dest = path.join(PL, id, 'refs', rel);
    if (!force && existsSync(dest) && statSync(dest).size > 0) { kept++; continue; }
    if (dry) { console.log(`${id}: would fetch ${rel} <- ${url}`); got++; continue; }
    try {
      const at = url === page && /photo\.gne/.test(url) ? await flickr(url) : url;
      const r = await fetch(at, { headers: { 'User-Agent': UA, Referer: page || new URL(at).origin + '/' }, signal: AbortSignal.timeout(sum ? 600000 : 30000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (/text\/html/.test(r.headers.get('content-type') || '') && !/\.html?$/.test(rel)) throw new Error('a web page came instead of the file');
      const buf = Buffer.from(await r.arrayBuffer());
      mkdirSync(path.dirname(dest), { recursive: true }); writeFileSync(dest, buf); got++;
      if (sum && sum !== '-' && !(await sha256(dest)).startsWith(sum)) console.log(`${id}: ${rel} is another build than the one read (its checksum differs)`);
    } catch (e) { console.error(`${id}: ${rel}: ${e.message} (${url})`); failed++; }
  }
}
console.log(`${dry ? 'would fetch' : 'fetched'} ${got}, already there ${kept}, no URL ${skipped}, failed ${failed}`);
process.exitCode = failed && !got && !kept ? 1 : 0;
