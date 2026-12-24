// Writes docs/LIBRARY.md: every book, paper, report, plan and film of any place, linked or held as a file, in one table, from all places/<id>/LIBRARY.md.
//   node tools/library-index.mjs            write it (tools/work/publish-part.sh does it at every publish)
//   node tools/library-index.mjs --check    exit code 1 when it is out of date
// ★ marks a work that serves several places: a place id in bold (**pasargadae**) in "Wanted for", or a pointer from another place's list.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { allLibraries } from './library.mjs';

export function indexText(all) {
  const esc = (s) => s.replace(/\|/g, '\\|'), pointed = new Map();
  for (const [id, l] of Object.entries(all)) for (const p of l.pointers) { const k = p.at + '/' + p.file; pointed.set(k, [...(pointed.get(k) || []), id]); }
  const rows = Object.entries(all).flatMap(([id, l]) => l.rows.map((r) => ({ id, ...r, also: [...new Set([...r.also, ...(pointed.get(id + '/' + r.file) || [])])].filter((x) => x !== id).sort() })));
  const several = rows.filter((r) => r.also.length).length, n = new Set(rows.map((r) => r.id)).size;
  return `# Library: every work, for all places

Made by \`node tools/library-index.mjs\` from the lists \`places/<id>/LIBRARY.md\`: change those, never this file. **Kept** says \`link\`: it opens for anyone, on the day named; or
\`file\`: hard to get, kept in \`places/<id>/refs/library/\` on the owner's computer, never in this repo. How it works: docs/GUIDE.md, 3.2. Works nobody could get yet: docs/CLOSED-SOURCES.md.

${rows.length} works, ${n} place${n === 1 ? '' : 's'}. ★ ${several} serve${several === 1 ? 's' : ''} several places. ${rows.filter((r) => r.link).length} links, ${rows.filter((r) => !r.link).length} files.

| | Work | Listed at | Serves also | Wanted for | File | Pages | Address or library | Rights | Read | Kept |
|---|---|---|---|---|---|---|---|---|---|---|
${rows.map((r) => `| ${[r.also.length ? '★' : '', r.work, `[${r.id}](../places/${r.id}/LIBRARY.md)`, r.also.join(', '), r.wanted, r.file, r.pages, r.address, r.rights, r.read, r.kept || 'file'].map(esc).join(' | ')} |\n`).join('')}`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(ROOT, 'docs/LIBRARY.md'), t = indexText(allLibraries(ROOT));
  const now = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (process.argv.includes('--check')) { if (now !== t) { console.log('docs/LIBRARY.md is out of date: run node tools/library-index.mjs'); process.exitCode = 1; } } else { if (now !== t) writeFileSync(out, t); console.log(t.match(/^\d+ works.*$/m)[0]); }
}
