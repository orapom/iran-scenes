// The library of a place: books, papers, reports, plans and films, listed in places/<id>/LIBRARY.md (committed). What is public and easily had is a
// `link`, what is hard to get a `file` in places/<id>/refs/library/ (git-ignored: the repo is public). Format and way of working: docs/GUIDE.md, 3.2.
// Used by tools/check-places.mjs, library-index.mjs, library-add.mjs, source-links.mjs and fetch-refs.mjs; the test is tools/test-library.mjs.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const COLUMNS = ['File', 'Work', 'Pages', 'Wanted for', 'Address or library', 'Rights', 'Checksum', 'Read', 'Kept'];
export const OLD = COLUMNS.slice(0, 8);   // lists made before 24 Dec 2026 had no "Kept": read, with a warning
export const KEPT = /^(?:link \d{4}-\d\d-\d\d(?: \(sample\))?|file: \S.*|own)$/;   // the last column of both lists
export const NOT_PASSED = /not to be passed on|National Library/i;   // files under an undertaking: never in keep.txt, never in a backup
export const POINTERS = ['Held at', 'File', 'Wanted for'];
export const SUMS = 'SHA256.txt';
const NAME = /^[a-z0-9]+(?:[-.][a-z0-9]+)*\.[a-z0-9]{2,5}$/;   // <author>-<year>-<short title>.<ext>, plain letters only

export const cells = (l, raw = false) => l.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => (raw ? c.trim() : c.trim().replace(/\\\|/g, '|')));
const same = (a, b) => a.length === b.length && a.every((x, i) => x.toLowerCase() === b[i].toLowerCase());

export const addressesOf = (t) => (String(t || '').match(/https?:\/\/[^\s<>|`"\]]+/g) || []).map((u) => u.replace(/[),.;:»]+$/, (e) => (e[0] === ')' && u.includes('(') ? ')' : '')));

// Every table row of a list, with its columns by name: [{ at: line index, line, head: [names], cells, cell(re), kept, col: index of "Kept" or -1, width }].
// { tables: true } gives the header and rule lines too (isHead, rule). Pointer tables ("Held at") are left out. Rows after a gap without a header of their
// own belong to the table before.
export function sourceRows(text, { tables = false } = {}) {
  const out = [], L = text.split('\n'), isRule = (l) => l !== undefined && /^\s*\|/.test(l) && cells(l).every((x) => /^:?-+:?$/.test(x)); let head = null, last = null, before = false;
  L.forEach((line, at) => {
    if (!/^\s*\|/.test(line)) { before = false; return; }
    const c = cells(line), rule = isRule(line), isHead = !before && isRule(L[at + 1]); before = true;
    if (isHead) head = last = c.map((x) => x.toLowerCase()); else if (!head) head = last;
    if (!head || head[0] === 'held at' || (!tables && (rule || isHead))) return;
    const col = head.indexOf('kept') < c.length ? head.indexOf('kept') : -1, h = head;
    out.push({ at, line, head: h, cells: c, rule, isHead, col, width: h.includes('kept') ? h.length - 1 : h.length, kept: col >= 0 && !rule && !isHead ? c[col] : '', cell: (re) => c[h.findIndex((x) => re.test(x))] || '' });
  });
  return out;
}
export const filesOf = (r) => (r.head[0] === 'file' ? r.cells[0].replace(/`/g, '').split(/,\s*|\s+and\s+/).map((x) => x.trim()).filter((x) => x && !path.isAbsolute(x) && !path.normalize(x).startsWith('..')) : []);

// LIBRARY.md → { rows: [{ line, file, work, pages, wanted, address, rights, sum, read, kept, link, also: [ids] }], pointers: [{ line, at, file, wanted }], faults: [text] }
export function readLibrary(text, id = '') {
  const rows = [], pointers = [], faults = []; let kind = null, seen = false, before = false, old = false, anyOld = false;
  text.split('\n').forEach((l, i) => {
    const at = `LIBRARY.md line ${i + 1}: `;
    if (/\/(?:Users|home)\/\w/.test(l)) faults.push(at + 'a machine path');
    if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(l.replace(/https?:\/\/\S+/g, ''))) faults.push(at + 'an e-mail address');
    if (!/^\s*\|/.test(l)) { before = false; kind = null; return; }
    const c = cells(l);
    if (!before) {
      before = true; old = same(c, OLD); kind = same(c, COLUMNS) || old ? 'rows' : same(c, POINTERS) ? 'pointers' : null; if (kind === 'rows') seen = true; anyOld ||= old;
      if (!kind) faults.push(at + `an unknown table; its columns must be "${COLUMNS.join(' | ')}" or "${POINTERS.join(' | ')}"`);
      return;
    }
    if (!kind || c.every((x) => /^:?-+:?$/.test(x))) return;
    const want = kind === 'rows' ? (old ? OLD : COLUMNS) : POINTERS;
    if (c.length !== want.length) { faults.push(at + `${c.length} cells instead of ${want.length} (a | inside a cell is written \\|)`); return; }
    const empty = want.filter((_, k) => !c[k]); if (empty.length) faults.push(at + `empty: ${empty.join(', ')} (write "unknown" or "no")`);
    if (kind === 'pointers') { pointers.push({ line: i + 1, at: c[0].replace(/[`*]/g, ''), file: c[1].replace(/`/g, ''), wanted: c[2] }); return; }
    const [file, work, pages, wanted, address, rights, sum, read, kept = ''] = c, r = { line: i + 1, file: file.replace(/`/g, ''), work, pages, wanted, address, rights, sum: sum.replace(/`/g, '').toLowerCase(), read, kept, link: /^link\b/.test(kept) };
    r.also = [...new Set([...wanted.matchAll(/\*\*([a-z0-9]+(?:-[a-z0-9]+)*)\*\*/g)].map((m) => m[1]))].filter((x) => x !== id);   // **place-id** in "Wanted for": it serves that place too
    if (!NAME.test(r.file)) faults.push(at + `file name "${r.file}": use <author>-<year>-<short title>.<ext> in small plain letters, digits and dashes`);
    if (!old && kept && !KEPT.test(kept)) faults.push(at + `"${kept}" under Kept: write "link YYYY-MM-DD" or "file: why"`);
    if (r.link && !addressesOf(address).length) faults.push(at + `${r.file} is marked "link" but has no address`);
    if (!(r.link && r.sum === '-') && !/^[0-9a-f]{12,64}$/.test(r.sum)) faults.push(at + `no checksum for ${r.file} (the first 12 signs of SHA-256, or more; "-" for a link never fetched)`);
    if (rows.some((x) => x.file === r.file)) faults.push(at + `${r.file} is listed twice`);
    rows.push(r);
  });
  if (!seen) faults.push('LIBRARY.md has no table of works');
  return { rows, pointers, faults, old: anyOld };
}

export const sha256 = (file) => new Promise((ok, no) => { const h = createHash('sha256'); createReadStream(file).on('data', (d) => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', no); });
export const readSums = (text) => new Map(text.split('\n').map((l) => l.match(/^([0-9a-f]{64})\s+\*?(.+)$/)).filter(Boolean).map((m) => [m[2], m[1]]));

// Every list of the repo: { id: readLibrary(...) }
export function allLibraries(root) {
  const out = {}, P = path.join(root, 'places');
  for (const id of existsSync(P) ? readdirSync(P).sort() : []) { const f = path.join(P, id, 'LIBRARY.md'); if (!id.startsWith('_') && existsSync(f)) out[id] = readLibrary(readFileSync(f, 'utf8'), id); }
  return out;
}

// Faults of one place. `held` is the clone that holds the files (by default the same tree). Where they lie (refs/library/ has SHA256.txt or a file whose row
// does not say "link") every file must have its row, and every row marked "file" its file, with the checksum that fits, and its line in refs/keep.txt. The copy
// of a link is a cache: it may be missing or newer. Where the files are not (a fresh clone, GitHub) only the list's form is checked.
export async function checkLibrary(root, id, { held = root, all = allLibraries(root) } = {}) {
  const refs = path.join(held, 'places', id, 'refs'), dir = path.join(refs, 'library'), lib = all[id], bad = [], src = path.join(root, 'places', id, 'SOURCES.md');
  const pictures = existsSync(src) ? readFileSync(src, 'utf8') : '';   // pictures keep their rows in SOURCES.md, those of a room called library too
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f !== SUMS && !f.startsWith('.') && !pictures.includes('library/' + f)) : [], links = new Set(lib?.rows.filter((r) => r.link).map((r) => r.file));
  const here = files.some((f) => !links.has(f)) || existsSync(path.join(dir, SUMS));
  if (!lib) return { held: here, faults: here ? ['refs/library/ holds files, but there is no LIBRARY.md'] : [] };
  bad.push(...lib.faults);
  for (const p of lib.pointers) if (!all[p.at]?.rows.some((r) => r.file === p.file)) bad.push(`LIBRARY.md line ${p.line}: places/${p.at}/LIBRARY.md has no ${p.file}`);
  for (const r of lib.rows) for (const [o, l] of Object.entries(all)) if (o < id) for (const x of l.rows) if (r.sum !== '-' && x.sum.slice(0, 12) === r.sum.slice(0, 12)) bad.push(`LIBRARY.md line ${r.line}: ${r.file} is held at ${o} as ${x.file}: list it once, point to it from here`);
  if (!here) return { held: false, faults: bad };
  const sums = existsSync(path.join(dir, SUMS)) ? readSums(readFileSync(path.join(dir, SUMS), 'utf8')) : null;
  if (!sums) bad.push(`refs/library/ has no ${SUMS}`);
  const rowOf = new Map(lib.rows.map((r) => [r.file, r]));
  for (const r of lib.rows) if (!r.link && !files.includes(r.file)) bad.push(`${r.file} is listed but not in refs/library/`);
  const list = path.join(refs, 'keep.txt'), keep = existsSync(list) ? new Set(readFileSync(list, 'utf8').split('\n')) : null;   // what the private backup sends
  for (const r of lib.rows) { const k = 'library/' + r.file, no = NOT_PASSED.test(r.address + r.rights); if (no && keep?.has(k)) bad.push(`${r.file} is not to be passed on: take it out of refs/keep.txt`); else if (!no && /^file\b/.test(r.kept) && !keep?.has(k)) bad.push(`${r.file} is marked "file" but not in refs/keep.txt (node tools/source-links.mjs ${id} --keep)`); }
  for (const f of files) {
    const r = rowOf.get(f); if (r?.link) continue; if (!r) bad.push(`refs/library/${f} has no row in LIBRARY.md`);
    if (sums && !sums.has(f)) bad.push(`refs/library/${f} is not in ${SUMS}`);
    if (!statSync(path.join(dir, f)).isFile()) { bad.push(`refs/library/${f} is not a file`); continue; }
    if (!r && !sums?.has(f)) continue;
    const s = await sha256(path.join(dir, f));
    if (r && !s.startsWith(r.sum)) bad.push(`${f}: the checksum in LIBRARY.md does not fit the file (${s.slice(0, 12)})`);
    if (sums?.has(f) && sums.get(f) !== s) bad.push(`${f}: the checksum in ${SUMS} does not fit the file (${s.slice(0, 12)})`);
  }
  return { held: true, faults: bad };
}

// docs/CLOSED-SOURCES.md, the owner's one list: "For the owner" first (a direct link, what to look for, the file to expect), then the rest.
export const CLOSED = { owner: ['#', 'Scene', 'Link', 'What to look for', 'File to expect', 'Tries (date: answer)'], rest: ['Scene', 'Source', 'Why it matters', 'Tries (date: answer)', 'Needs'] };
export function checkClosed(root) {
  const f = path.join(root, 'docs', 'CLOSED-SOURCES.md'); if (!existsSync(f)) return [];
  const out = []; let first = null, seen = null;
  for (const r of sourceRows(readFileSync(f, 'utf8'), { tables: true })) {
    if (r.rule) continue;
    if (r.isHead) { seen = Object.keys(CLOSED).find((k) => same(CLOSED[k], r.cells)); if (!seen) out.push(`line ${r.at + 1}: its columns must be "${CLOSED.owner.join(' | ')}" or "${CLOSED.rest.join(' | ')}"`); first ??= seen; continue; }
    if (!seen) continue;
    if (r.cells.length !== CLOSED[seen].length) out.push(`line ${r.at + 1}: ${r.cells.length} cells instead of ${CLOSED[seen].length}`);
    else if (seen === 'owner' && !addressesOf(r.cells[2]).length) out.push(`line ${r.at + 1}: no direct link for the owner`);
    else if (!/\d{1,2}(?:, \d{1,2})*(?: to \d{1,2})? [A-Z][a-z]{2}/.test(r.cell(/^tries/))) out.push(`line ${r.at + 1}: no dated try`);
  }
  if (first && first !== 'owner') out.push('the part "For the owner" must come first');
  return out;
}
