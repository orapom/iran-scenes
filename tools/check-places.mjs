// Checks the places/ folder standard (see places/README.md):
//   node tools/check-places.mjs [id ...]          every place (or the ids given)
// A built place (built: true in src/places.js) fails when places/<id>/ lacks README.md, SOURCES.md, NOTES.md,
// CHANGELOG.md, refs/README.md, reviews/ or briefs/, or when its newest CHANGELOG entry (## YYYY-MM-DD) is older than
// the last commit that changed src/scenes/<id>.js or src/scenes/<id>/. A place being built (a folder but not built)
// gets the same checks as warnings. Template text left in place is a warning. Exit code 1 when anything fails.
// Sources, link or file (docs/GUIDE.md 3.2): every row of SOURCES.md and LIBRARY.md says under "Kept" whether it is a link or a file (a missing mark is a
// warning). LIBRARY.md: the list's form is checked everywhere; where the files lie (places/<id>/refs/library/, only on the computer that keeps them) every file
// must have its row and every row marked "file" its file, the checksum that fits and its line in refs/keep.txt. docs/CLOSED-SOURCES.md: its columns (a warning). From a worktree, `--held <main clone>` checks the worktree's lists against the files in that clone. Test: tools/test-library.mjs.
// Needs the git history (in CI: actions/checkout with fetch-depth: 0).
//
// Given border files instead, it runs the map pin check (tools/check-pins.mjs):
//   node tools/check-places.mjs <ne_10m_admin_1.geojson> <ne_10m_ocean.geojson> [admin_0.geojson] [counties.geojson] [old-places.json]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2), heldAt = args.indexOf('--held'), held = heldAt < 0 ? null : path.resolve(args.splice(heldAt, 2)[1] || '.');
if (args.some((a) => a === '-' || /\.geojson$|\.json$/.test(a))) {
  await import('./check-pins.mjs');
} else {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { PLACES } = await import(path.join(ROOT, 'src/places.js'));
  const { KEPT, allLibraries, checkLibrary, checkClosed, sourceRows } = await import('./library.mjs'), { indexText } = await import('./library-index.mjs');
  const libs = allLibraries(ROOT); let works = 0, heldN = 0;
  const P = (id, f = '') => path.join(ROOT, 'places', id, f);
  const ids = new Set(PLACES.filter((p) => p.built).map((p) => p.id));
  if (existsSync(path.join(ROOT, 'places'))) for (const d of readdirSync(path.join(ROOT, 'places'))) if (!d.startsWith('_') && statSync(P(d)).isDirectory()) ids.add(d);
  const only = args.length ? new Set(args) : null;
  const known = new Set(PLACES.map((p) => p.id));
  const builtSet = new Set(PLACES.filter((p) => p.built).map((p) => p.id));
  const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
  const shallow = git('rev-parse', '--is-shallow-repository') === 'true';
  const REQ_FILES = ['README.md', 'SOURCES.md', 'NOTES.md', 'CHANGELOG.md', 'refs/README.md'];
  const REQ_DIRS = ['reviews', 'briefs'];
  let fails = 0, warns = 0, n = 0; const out = [];
  for (const id of [...ids].sort()) {
    if (only && !only.has(id)) continue;
    n++;
    const built = builtSet.has(id), bad = [], warn = [];
    const flag = (msg) => (built ? bad : warn).push(msg);
    if (!known.has(id)) warn.push('not in src/places.js');
    if (!existsSync(P(id))) { flag('no places/' + id + '/ folder'); }
    else {
      for (const f of REQ_FILES) if (!existsSync(P(id, f))) flag('missing ' + f);
      for (const d of REQ_DIRS) if (!existsSync(P(id, d)) || !statSync(P(id, d)).isDirectory()) flag('missing ' + d + '/');
      const paths = git('grep', '-lIE', '/(Users|home)/[a-z][a-z0-9_-]*/(p|Desktop|Documents|Downloads|Library|\\.)', '--', 'places/' + id); if (paths) warn.push('a path of somebody\'s machine in ' + paths.split('\n').slice(0, 3).join(', '));
      // newest changelog entry vs. last committed code change
      const ch = existsSync(P(id, 'CHANGELOG.md')) ? readFileSync(P(id, 'CHANGELOG.md'), 'utf8') : '';
      const dates = [...ch.matchAll(/^##\s+(\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]).sort();
      const newest = dates.at(-1) || '';
      const code = ['src/scenes/' + id + '.js', 'src/scenes/' + id].filter((f) => existsSync(path.join(ROOT, f)));
      const last = code.length && !shallow ? git('log', '-1', '--format=%cs', '--', ...code) : '';
      if (existsSync(P(id, 'CHANGELOG.md')) && !newest) flag('CHANGELOG.md has no dated entry (## YYYY-MM-DD)');
      else if (last && newest && newest < last) flag(`CHANGELOG.md newest entry ${newest} is older than the last code change ${last}`);
      // template text left over
      for (const f of ['README.md', 'CHANGELOG.md']) {
        const t = existsSync(P(id, f)) ? readFileSync(P(id, f), 'utf8') : '';
        if (/«نام فارسی»|YYYY-MM-DD: short title|Copy this folder to places/.test(t)) warn.push(f + ' still has template text');
      }
      const S = existsSync(P(id, 'SOURCES.md')) ? sourceRows(readFileSync(P(id, 'SOURCES.md'), 'utf8')) : [], none = S.filter((r) => !r.kept).length, odd = S.filter((r) => r.kept && !KEPT.test(r.kept));
      if (none) warn.push(`${none} of ${S.length} rows of SOURCES.md without "link" or "file" (node tools/source-links.mjs ${id} --write)`);
      if (odd.length) warn.push(`SOURCES.md line ${odd[0].at + 1}: "${odd[0].kept}" under Kept is neither "link YYYY-MM-DD" nor "file: why"`);
      // the library: always the list's form; the files where they are
      const lib = await checkLibrary(ROOT, id, { held: held || ROOT, all: libs });
      bad.push(...lib.faults); if (libs[id]?.old) warn.push('LIBRARY.md has no column "Kept" (node tools/source-links.mjs ' + id + ' --write)'); works += libs[id]?.rows.length || 0; if (lib.held) heldN++;
    }
    fails += bad.length; warns += warn.length;
    if (bad.length || warn.length) out.push(`${bad.length ? 'FAIL' : 'warn'} ${id}${built ? '' : ' (not built)'}: ${[...bad, ...warn].join('; ')}`);
  }
  for (const l of out) console.log(l);
  const idx = path.join(ROOT, 'docs/LIBRARY.md');
  if (Object.keys(libs).length && (!existsSync(idx) || readFileSync(idx, 'utf8') !== indexText(libs))) { warns++; console.log('warn docs/LIBRARY.md is out of date: node tools/library-index.mjs'); }
  if (!only) for (const m of checkClosed(ROOT)) { warns++; console.log('warn docs/CLOSED-SOURCES.md ' + m); }
  if (works) console.log(`library: ${works} works listed; files compared at ${heldN} place${heldN === 1 ? "" : "s"}${heldN ? '' : ' (they are not on this computer: only the lists were checked)'}`);
  if (shallow) console.log('note: shallow clone, changelog dates not compared with code changes (fetch the full history)');
  console.log(`${n} places checked: ${fails} failures, ${warns} warnings`);
  process.exitCode = fails ? 1 : 0;
}
