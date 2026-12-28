// Does the change log say what was done, and exactly why? (owner, 28 Dec 2026: "in the change log of every scene, and of the shared work too, you must say exactly why you do what you do; it must have detail")
//   node tools/check-changelog.mjs <id ...|shared> [--range A..B] [--gate]
// Looks at what the commits A..B (default HEAD^..HEAD) changed: a scene (src/scenes/<id>*, its about.js) against places/<id>/CHANGELOG.md; `shared` (src/ outside scenes, tools, site, rules) against docs/CHANGELOG.md.
// FAULTS (exit code 1 with --gate; publish-part.sh runs it): something changed and the log gained nothing; a new entry lacks Why, Changed, Checked (or Reviewed by) or Left; a Why under 60 letters or one that says
// only that something should be better. Whether the reason is true, no program can see: that is yours.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const at = args.indexOf('--range'), [A, B] = (at < 0 ? 'HEAD^..HEAD' : args.splice(at, 2)[1]).split('..'), gate = args.includes('--gate'), ids = args.filter((a) => !a.startsWith('--'));
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const NEED = [['Why', /^\s*[-*]\s*\**\s*Why\b/i], ['Changed', /^\s*[-*]\s*\**\s*(Changed|Built|Added|Mended|Removed|New)\b/i], ['Checked', /^\s*[-*]\s*\**\s*(Checked|Reviewed|Measured)\b/i], ['Left', /^\s*[-*]\s*\**\s*Left\b/i]];
const EMPTY = /^(to (make|get) (it|this|the scene) (better|nicer|more (real|accurate|realistic))|better|improvement|quality|realism|as asked|the owner asked)[ .]*$/i;
if (!ids.length) { console.log('usage: node tools/check-changelog.mjs <id ...|shared> [--range A..B] [--gate]'); process.exit(2); }
let faults = 0;
for (const id of ids) {
  const shared = id === 'shared', log = shared ? 'docs/CHANGELOG.md' : `places/${id}/CHANGELOG.md`, bad = [];
  const files = git('diff', '--name-only', A, B, '--', ...(shared ? ['src', 'tools', 'site', 'CLAUDE.md', 'docs/GUIDE.md', 'docs/PERFORMANCE.md', '.github'] : [`src/scenes/${id}.js`, `src/scenes/${id}`, `places/${id}/about.js`])).split('\n')
    // written by machines, or a scene's own: not shared work. A scene's name and loader come in with the scene.
    .filter((f) => f && !(shared && /^(src\/scenes\/(?!README)|src\/(places|view)\.js$|src\/treasury\/|site\/(treasury|terrain)\/)/.test(f)));
  if (!files.length) { console.log(`ok ${id}: nothing changed that needs an entry`); continue; }
  const gained = git('diff', '--unified=0', A, B, '--', log).split('\n').filter((l) => /^\+(?!\+\+)/.test(l)).map((l) => l.slice(1)), heads = gained.filter((l) => /^##\s+\d{4}-\d\d-\d\d/.test(l));
  if (!gained.some((l) => l.trim())) bad.push(`${files.length} file(s) changed (${files.slice(0, 3).join(', ')}) and ${log} says nothing about it`);
  const all = git('show', `${B}:${log}`);
  for (const h of heads) {
    const i = all.indexOf(h), n = all.indexOf('\n## ', i + 3), lines = all.slice(i, n < 0 ? undefined : n).split('\n'), miss = NEED.filter(([, r]) => !lines.some((l) => r.test(l))).map(([k]) => k), name = h.slice(3, 80);
    if (miss.length) bad.push(`"${name}" lacks: ${miss.join(', ')}`);
    const w = lines.findIndex((l) => NEED[0][1].test(l));
    if (w >= 0) { let t = lines[w].replace(/^\s*[-*]\s*\**\s*Why\**\s*:?\**\s*/i, ''); for (let k = w + 1; k < lines.length && /^\s{2,}\S/.test(lines[k]); k++) t += ' ' + lines[k].trim(); t = t.trim(); if (t.length < 60 || EMPTY.test(t)) bad.push(`"${name}": the Why is too thin ("${t.slice(0, 60)}"): what was wrong or asked, where seen, and why this way`); }
  }
  faults += bad.length; console.log(bad.length ? `${gate ? 'CHANGELOG' : 'fault'} ${id}: ${bad.join('; ')}` : `ok ${id}: ${heads.length} new entr${heads.length === 1 ? 'y' : 'ies'}`);
}
process.exitCode = gate && faults ? 1 : 0;
