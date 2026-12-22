// Re-downloads the reference images of a place (or of all places) from the "Image URL" column of
// places/<id>/SOURCES.md into places/<id>/refs/<file>. Rows without a URL ("unknown", empty) are skipped, files that
// are already there are kept (add --force to download again). refs/ is git-ignored: photos are never committed.
//   node tools/fetch-refs.mjs <id|all> [--force] [--dry]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), force = args.includes('--force'), dry = args.includes('--dry');
const which = args.find((a) => !a.startsWith('--'));
if (!which) { console.error('usage: node tools/fetch-refs.mjs <id|all> [--force] [--dry]'); process.exit(2); }
const PL = path.join(ROOT, 'places');
const ids = which === 'all' ? readdirSync(PL).filter((d) => !d.startsWith('_') && existsSync(path.join(PL, d, 'SOURCES.md'))) : [which];

// a table row: | file | page URL | image URL | author/licence | what | date |   (\| is a literal pipe)
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

let got = 0, kept = 0, skipped = 0, failed = 0;
for (const id of ids) {
  const src = path.join(PL, id, 'SOURCES.md');
  if (!existsSync(src)) { console.error(`${id}: no places/${id}/SOURCES.md`); failed++; continue; }
  let col = { file: 0, page: 1, img: 2 }, inTable = false;
  for (const line of readFileSync(src, 'utf8').split('\n')) {
    if (!line.trim().startsWith('|')) { inTable = false; continue; }
    const c = cells(line);
    if (/^-+$/.test(c[0].replace(/:/g, ''))) continue;
    if (/^file$/i.test(c[0])) { // header: find the columns
      inTable = true; const h = c.map((x) => x.toLowerCase());
      col = { file: 0, page: h.findIndex((x) => x.startsWith('page')), img: h.findIndex((x) => x.startsWith('image')) };
      continue;
    }
    if (!inTable || col.img < 0) continue;
    const file = c[col.file], url = c[col.img];
    if (!file || !/^https?:\/\//.test(url || '')) { skipped++; continue; }
    const rel = path.normalize(file); if (rel.startsWith('..') || path.isAbsolute(rel)) { skipped++; continue; }
    const dest = path.join(PL, id, 'refs', rel);
    if (!force && existsSync(dest) && statSync(dest).size > 0) { kept++; continue; }
    if (dry) { console.log(`${id}: would fetch ${rel} <- ${url}`); got++; continue; }
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Referer: /^https?:/.test(c[col.page] || '') ? c[col.page] : new URL(url).origin + '/' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      mkdirSync(path.dirname(dest), { recursive: true }); writeFileSync(dest, buf); got++;
    } catch (e) { console.error(`${id}: ${rel}: ${e.message} (${url})`); failed++; }
  }
}
console.log(`${dry ? 'would fetch' : 'fetched'} ${got}, already there ${kept}, no URL ${skipped}, failed ${failed}`);
process.exitCode = failed && !got && !kept ? 1 : 0;
