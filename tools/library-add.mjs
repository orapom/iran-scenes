// Takes a book, paper, report, plan or film into a place's library: copies it into places/<id>/refs/library/ of the main clone (never moves or
// deletes the original), writes its checksum into SHA256.txt, reads the copy back, and prints the row for places/<id>/LIBRARY.md.
//   node tools/library-add.mjs <id> <file> <author>-<year>-<short-title>.<ext> [--to <clone>]
// From a worktree it finds the main clone by itself. With less than 12 GB free it makes a hard link instead of a copy and says so. A file that is
// already held, at this place or another, is not taken again: it says where it lies, to be pointed to ("Held at another place" in LIBRARY.md).
import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, statSync, statfsSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SUMS, readSums, sha256 } from './library.mjs';

const a = process.argv.slice(2), k = a.indexOf('--to'), to = k < 0 ? null : a.splice(k, 2)[1], [id, file, name] = a, die = (m) => { console.error(m); process.exit(1); };
if (!name || !/^[a-z0-9-]+$/.test(id)) die('usage: node tools/library-add.mjs <id> <file> <author>-<year>-<short-title>.<ext> [--to <clone>]');
if (!/^[a-z0-9]+(?:[-.][a-z0-9]+)*\.[a-z0-9]{2,5}$/.test(name)) die('the name: small plain letters, digits and dashes, then the ending');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = to || path.dirname(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: HERE, encoding: 'utf8' }).trim());
if (!existsSync(path.join(ROOT, 'places', id))) die(`no places/${id}/ in the clone`);
const size = statSync(file).size; if (!size) die('the file is empty');
const sum = await sha256(file);
for (const p of readdirSync(path.join(ROOT, 'places'))) { const s = path.join(ROOT, 'places', p, 'refs/library', SUMS); if (existsSync(s)) for (const [f, x] of readSums(readFileSync(s, 'utf8'))) if (x === sum) { console.log(`already held: places/${p}/refs/library/${f}`); process.exit(0); } }
const dir = path.join(ROOT, 'places', id, 'refs/library'), dest = path.join(dir, name); mkdirSync(dir, { recursive: true });
if (existsSync(dest)) die(`another file already has the name ${name}`);
const fs = statfsSync(dir), low = fs.bavail * fs.bsize - size < 12e9;
if (low) linkSync(file, dest); else copyFileSync(file, dest, constants.COPYFILE_EXCL);
if (await sha256(dest) !== sum) { unlinkSync(dest); die('the copy does not match the original; nothing taken in'); }
const list = path.join(dir, SUMS), sums = existsSync(list) ? readSums(readFileSync(list, 'utf8')) : new Map(); sums.set(name, sum);
writeFileSync(list, [...sums].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([f, s]) => `${s}  ${f}\n`).join(''));
console.log(`${low ? 'LINKED (under 12 GB free; do not write into the original)' : 'copied'} ${(size / 1e6).toFixed(1)} MB\n| ${name} | TITLE | PAGES | WANTED FOR | ADDRESS OR LIBRARY | RIGHTS | ${sum.slice(0, 12)} | no |`);
