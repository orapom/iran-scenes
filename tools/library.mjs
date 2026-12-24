// The library of a place: books, papers, reports, plans and films held as files in places/<id>/refs/library/ (git-ignored:
// the repo is public) and listed in places/<id>/LIBRARY.md (committed). Format and way of working: docs/GUIDE.md, 3.2.1.
// Used by tools/check-places.mjs, tools/library-index.mjs and tools/library-add.mjs; the test is tools/test-library.mjs.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const COLUMNS = ['File', 'Work', 'Pages', 'Wanted for', 'Address or library', 'Rights', 'Checksum', 'Read'];
export const POINTERS = ['Held at', 'File', 'Wanted for'];
export const SUMS = 'SHA256.txt';
const NAME = /^[a-z0-9]+(?:[-.][a-z0-9]+)*\.[a-z0-9]{2,5}$/;   // <author>-<year>-<short title>.<ext>, plain letters only

export const cells = (l) => l.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const same = (a, b) => a.length === b.length && a.every((x, i) => x.toLowerCase() === b[i].toLowerCase());

// LIBRARY.md → { rows: [{ line, file, work, pages, wanted, address, rights, sum, read, also: [ids] }], pointers: [{ line, at, file, wanted }], faults: [text] }
export function readLibrary(text, id = '') {
  const rows = [], pointers = [], faults = []; let kind = null, seen = false, before = false;
  text.split('\n').forEach((l, i) => {
    const at = `LIBRARY.md line ${i + 1}: `;
    if (/\/(?:Users|home)\/\w/.test(l)) faults.push(at + 'a machine path');
    if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(l.replace(/https?:\/\/\S+/g, ''))) faults.push(at + 'an e-mail address');
    if (!/^\s*\|/.test(l)) { before = false; kind = null; return; }
    const c = cells(l);
    if (!before) {
      before = true; kind = same(c, COLUMNS) ? 'rows' : same(c, POINTERS) ? 'pointers' : null; if (kind === 'rows') seen = true;
      if (!kind) faults.push(at + `an unknown table; its columns must be "${COLUMNS.join(' | ')}" or "${POINTERS.join(' | ')}"`);
      return;
    }
    if (!kind || c.every((x) => /^:?-+:?$/.test(x))) return;
    const want = kind === 'rows' ? COLUMNS : POINTERS;
    if (c.length !== want.length) { faults.push(at + `${c.length} cells instead of ${want.length} (a | inside a cell is written \\|)`); return; }
    const empty = want.filter((_, k) => !c[k]); if (empty.length) faults.push(at + `empty: ${empty.join(', ')} (write "unknown" or "no")`);
    if (kind === 'pointers') { pointers.push({ line: i + 1, at: c[0].replace(/[`*]/g, ''), file: c[1].replace(/`/g, ''), wanted: c[2] }); return; }
    const [file, work, pages, wanted, address, rights, sum, read] = c, r = { line: i + 1, file: file.replace(/`/g, ''), work, pages, wanted, address, rights, sum: sum.replace(/`/g, '').toLowerCase(), read };
    r.also = [...new Set([...wanted.matchAll(/\*\*([a-z0-9]+(?:-[a-z0-9]+)*)\*\*/g)].map((m) => m[1]))].filter((x) => x !== id);   // **place-id** in "Wanted for": it serves that place too
    if (!NAME.test(r.file)) faults.push(at + `file name "${r.file}": use <author>-<year>-<short title>.<ext> in small plain letters, digits and dashes`);
    if (!/^[0-9a-f]{12,64}$/.test(r.sum)) faults.push(at + `no checksum for ${r.file} (the first 12 signs of SHA-256, or more)`);
    if (rows.some((x) => x.file === r.file)) faults.push(at + `${r.file} is listed twice`);
    rows.push(r);
  });
  if (!seen) faults.push('LIBRARY.md has no table of works');
  return { rows, pointers, faults };
}

export const sha256 = (file) => new Promise((ok, no) => { const h = createHash('sha256'); createReadStream(file).on('data', (d) => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', no); });
export const readSums = (text) => new Map(text.split('\n').map((l) => l.match(/^([0-9a-f]{64})\s+\*?(.+)$/)).filter(Boolean).map((m) => [m[2], m[1]]));

// Every list of the repo: { id: readLibrary(...) }
export function allLibraries(root) {
  const out = {}, P = path.join(root, 'places');
  for (const id of existsSync(P) ? readdirSync(P).sort() : []) { const f = path.join(P, id, 'LIBRARY.md'); if (!id.startsWith('_') && existsSync(f)) out[id] = readLibrary(readFileSync(f, 'utf8'), id); }
  return out;
}

// Faults of one place. `held` is the clone that holds the files (by default the same tree). Where <held>/places/<id>/refs/library/ exists, every
// file must have its row and every row its file, with the checksum that fits; where it does not (a fresh clone, GitHub) only the list's form is checked.
export async function checkLibrary(root, id, { held = root, all = allLibraries(root) } = {}) {
  const dir = path.join(held, 'places', id, 'refs', 'library'), lib = all[id], bad = [], src = path.join(root, 'places', id, 'SOURCES.md');
  const pictures = existsSync(src) ? readFileSync(src, 'utf8') : '';   // pictures keep their rows in SOURCES.md, those of a room called library too
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f !== SUMS && !f.startsWith('.') && !pictures.includes('library/' + f)) : [];
  const here = files.length > 0 || existsSync(path.join(dir, SUMS));
  if (!lib) return { held: here, faults: here ? ['refs/library/ holds files, but there is no LIBRARY.md'] : [] };
  bad.push(...lib.faults);
  for (const p of lib.pointers) if (!all[p.at]?.rows.some((r) => r.file === p.file)) bad.push(`LIBRARY.md line ${p.line}: places/${p.at}/LIBRARY.md has no ${p.file}`);
  for (const r of lib.rows) for (const [o, l] of Object.entries(all)) if (o < id) for (const x of l.rows) if (x.sum.slice(0, 12) === r.sum.slice(0, 12)) bad.push(`LIBRARY.md line ${r.line}: ${r.file} is held at ${o} as ${x.file}: list it once, point to it from here`);
  if (!here) return { held: false, faults: bad };
  const sums = existsSync(path.join(dir, SUMS)) ? readSums(readFileSync(path.join(dir, SUMS), 'utf8')) : null;
  if (!sums) bad.push(`refs/library/ has no ${SUMS}`);
  const rowOf = new Map(lib.rows.map((r) => [r.file, r]));
  for (const r of lib.rows) if (!files.includes(r.file)) bad.push(`${r.file} is listed but not in refs/library/`);
  for (const f of files) {
    const r = rowOf.get(f); if (!r) bad.push(`refs/library/${f} has no row in LIBRARY.md`);
    if (sums && !sums.has(f)) bad.push(`refs/library/${f} is not in ${SUMS}`);
    if (!statSync(path.join(dir, f)).isFile()) { bad.push(`refs/library/${f} is not a file`); continue; }
    if (!r && !sums?.has(f)) continue;
    const s = await sha256(path.join(dir, f));
    if (r && !s.startsWith(r.sum)) bad.push(`${f}: the checksum in LIBRARY.md does not fit the file (${s.slice(0, 12)})`);
    if (sums?.has(f) && sums.get(f) !== s) bad.push(`${f}: the checksum in ${SUMS} does not fit the file (${s.slice(0, 12)})`);
  }
  return { held: true, faults: bad };
}
