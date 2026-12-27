// What the last measuring of a scene on an emulated phone said against the budget (src/numbers/budget.js), in one line; a warning, never a refusal.
//   node tools/check-phone.mjs [ids, comma separated]      (tools/work/publish-part.sh prints it at every publish)
// The figures are in docs/phone-weight.csv, the last row of a scene counts. After a change that adds or saves weight measure again (about a minute):
//   node tools/phone-weight.mjs <base url> <id> --csv docs/phone-weight.csv
import { readFileSync, existsSync } from 'node:fs'; import { BUDGET as B } from '../src/numbers/budget.js';
const F = 'docs/phone-weight.csv', only = process.argv[2]?.split(','); if (!existsSync(F)) process.exit(0);
const [head, ...rows] = readFileSync(F, 'utf8').trim().split('\n').map((l) => l.split(',')), last = new Map(); for (const r of rows) last.set(r[0], Object.fromEntries(head.map((h, i) => [h, r[i]])));
const LOOK = [['textures', 'texmax_mb', B.tex, ' MB'], ['shapes', 'bufmax_mb', B.buf, ' MB'], ['heap', 'heapmax_mb', B.heapMax, ' MB'], ['shaders', 'programs', B.prog, ''], ['draws', 'walk_draws', B.draws, ''], ['triangles', 'walk_ktris', B.tris, 'k'], ['first picture', 'first_s', B.first / 1000, ' s'], ['longest stop', 'stop_ms', B.stop, ' ms']];
for (const id of only || last.keys()) {
  const r = last.get(id); if (!r) { console.log(`PHONE ${id}: never measured (node tools/phone-weight.mjs <base url> ${id} --csv ${F})`); continue; }
  const over = LOOK.filter(([, k, most]) => +r[k] > most).map(([n, k, most, u]) => `${n} ${r[k]}${u} (${most})`); if (over.length || only) console.log(`PHONE ${id}, measured ${r.when.slice(0, 10)}: ${over.length ? 'over the budget: ' + over.join('; ') : 'within the budget'}`);
}
// how old the scene's row in the table of the loading page is (site/load-times.json): each device mends it for itself after a visit, a first visitor has only this
{ const T = existsSync('site/load-times.json') ? JSON.parse(readFileSync('site/load-times.json', 'utf8')) : {}; for (const id of only || []) { const d = T[id]?.when ? Math.floor((Date.now() - new Date(T[id].when)) / 864e5) : null;
  if (d == null || d > 7) console.log(`LOADING ${id}: opening times ${d == null ? 'never measured' : `${d} days old`} (a build served with --gzip --cache, then: node tools/load-times.mjs <base url> ${id})`); } }
