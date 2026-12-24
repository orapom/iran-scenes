// Test of the library check in tools/check-places.mjs, both where the files are and where they are not (GitHub, a fresh clone), run on a
// small made-up repo in the system's temporary folder:   node tools/test-library.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const TOOLS = path.dirname(fileURLToPath(import.meta.url)), T = mkdtempSync(path.join(tmpdir(), 'library-')), f = (...p) => path.join(T, ...p);
const put = (p, t) => { mkdirSync(path.dirname(f(p)), { recursive: true }); writeFileSync(f(p), t); }, sha = (t) => createHash('sha256').update(t).digest('hex');
const run = (tool, ...a) => { const r = spawnSync('node', [f('tools', tool), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const HEAD = '# Library\n\n| File | Work | Pages | Wanted for | Address or library | Rights | Checksum | Read |\n|---|---|---|---|---|---|---|---|\n';
const row = (file, sum, wanted = 'plan') => `| ${file} | A work | 10 | ${wanted} | https://example.org/a | free to read | ${sum} | no |\n`;
let n = 0; const check = (what, r, code, re) => { assert.equal(r.code, code, `${what}: exit ${r.code}\n${r.out}`); if (re) assert.match(r.out, re, what); console.log('ok   ' + what); n++; };

try {
  for (const t of ['check-places.mjs', 'library.mjs', 'library-index.mjs', 'library-add.mjs']) cpSync(path.join(TOOLS, t), f('tools', t));
  put('package.json', '{"type":"module"}');
  put('src/places.js', "export const PLACES = [{ id: 'one', built: true }, { id: 'two', built: true }];\n");
  for (const id of ['one', 'two']) { for (const x of ['README.md', 'SOURCES.md', 'NOTES.md', 'refs/README.md', 'reviews/README.md', 'briefs/README.md']) put(`places/${id}/${x}`, 'x\n'); put(`places/${id}/CHANGELOG.md`, '## 2026-12-24: made\n'); }
  const A = 'first book', LIST = 'places/one/LIBRARY.md', DIR = 'places/one/refs/library/', good = HEAD + row('a-1900-first.pdf', sha(A).slice(0, 12), 'plan; for **two**');

  // the files are not here: only the list's form counts
  check('no library at all', run('check-places.mjs'), 0);
  put(LIST, good); check('list without files: passes', run('check-places.mjs'), 0, /only the lists were checked/);
  check('an index out of date is only a warning', run('check-places.mjs'), 0, /LIBRARY\.md is out of date/);
  put('docs/x', ''); check('index written', run('library-index.mjs'), 0, /1 works, 1 place\. ★ 1/);
  assert.match(readFileSync(f('docs/LIBRARY.md'), 'utf8'), /\| ★ \| A work \| \[one\]\S+ \| two \|/); check('index in date', run('library-index.mjs', '--check'), 0);
  put(LIST, HEAD + '| a.pdf | short row |\n'); check('list without files: a broken row fails', run('check-places.mjs'), 1, /2 cells instead of 8/);
  put(LIST, HEAD + row('a-1900-first.pdf', 'none')); check('list without files: a missing checksum fails', run('check-places.mjs'), 1, /no checksum/);
  put(LIST, good); put('places/two/LIBRARY.md', HEAD + row('b-1900-same.pdf', sha(A).slice(0, 12))); check('the same work listed at two places fails', run('check-places.mjs'), 1, /list it once/);
  const POINT = '\n## Held at another place\n\n| Held at | File | Wanted for |\n|---|---|---|\n';
  put('places/two/LIBRARY.md', HEAD + POINT + '| one | a-1900-first.pdf | plan |\n'); check('a pointer to a held work passes', run('check-places.mjs'), 0);
  put('places/two/LIBRARY.md', HEAD + POINT + '| one | nothing.pdf | plan |\n'); check('a pointer to nothing fails', run('check-places.mjs'), 1, /has no nothing\.pdf/);
  rmSync(f('places/two/LIBRARY.md'));

  // the files are here
  put(DIR + 'a-1900-first.pdf', A); check('files without SHA256.txt fail', run('check-places.mjs'), 1, /has no SHA256\.txt/);
  put(DIR + 'SHA256.txt', `${sha(A)}  a-1900-first.pdf\n`); check('file, row and checksum fit', run('check-places.mjs'), 0, /files compared at 1 place/);
  put(DIR + 'a-1900-first.pdf', A + ' damaged'); check('a changed file fails', run('check-places.mjs'), 1, /does not fit the file/);
  put(DIR + 'a-1900-first.pdf', A); put(DIR + 'b-1901-second.pdf', 'b'); check('a file without a row fails', run('check-places.mjs'), 1, /b-1901-second\.pdf has no row/);
  rmSync(f(DIR + 'b-1901-second.pdf')); rmSync(f(DIR + 'a-1900-first.pdf')); check('a listed file that is gone fails', run('check-places.mjs'), 1, /listed but not in/);
  put(DIR + 'a-1900-first.pdf', A); rmSync(f(LIST)); check('files without a list fail', run('check-places.mjs'), 1, /there is no LIBRARY\.md/);
  rmSync(f(DIR), { recursive: true }); put(LIST, good); put('places/two/refs/library/room-1.jpg', 'j'); put('places/two/SOURCES.md', '| library/room-1.jpg | a page |\n'); check('a picture listed in SOURCES.md is no book', run('check-places.mjs'), 0, /only the lists were checked/);
  put(DIR + 'a-1900-first.pdf', A); put(DIR + 'SHA256.txt', `${sha(A)}  a-1900-first.pdf\n`);

  // taking a file in
  put(LIST, good); put('found.pdf', 'second book'); check('add copies and prints the row', run('library-add.mjs', 'one', f('found.pdf'), 'b-1901-second.pdf', '--to', T), 0, new RegExp(`\\| b-1901-second\\.pdf .*${sha('second book').slice(0, 12)}`));
  put(LIST, good + row('b-1901-second.pdf', sha('second book').slice(0, 12))); check('what was added passes', run('check-places.mjs'), 0);
  check('add refuses a double, at another place too', run('library-add.mjs', 'two', f('found.pdf'), 'c-1902.pdf', '--to', T), 0, /already held: places\/one/);
  assert.equal(readFileSync(f('found.pdf'), 'utf8'), 'second book');
  console.log(`${n} checks passed`);
} finally { rmSync(T, { recursive: true, force: true }); }
