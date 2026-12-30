// What ordinary visits said (src/visits.js, cloudflare/README.md): for each version of the site, scene and kind of device how many visits, and of each figure the middle one and the worst tenth
// (for pictures a second: the tenth that has least), beside the version before.
//   node tools/visits.mjs [--days 14] [--scene <id>] [--versions 2] [--least 5] [--cards]
// Reads with CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN from the environment (never printed). Nobody needs them by hand: `gh workflow run visits.yml` does it at GitHub, the table is in the run's page.
//   --file rows.json: rows from a file instead. --least: groups of fewer visits are only counted. --cards: also by graphics card (at home only: that page is public)
import { readFileSync } from 'node:fs'; import { NUMBERS, WORDS } from '../src/visits/form.js';
const A = process.argv.slice(2), val = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : A.splice(i, 2)[1]; }, days = Math.max(1, Math.min(92, Math.round(+val('--days', 14)) || 14)), scene = val('--scene', ''), many = +val('--versions', 2), least = +val('--least', 5), file = val('--file', ''), cards = A.includes('--cards');
if (scene && !/^[a-z0-9-]{1,40}$/.test(scene)) { console.error('no such scene'); process.exit(2); }
const col = (n) => (WORDS.includes(n) ? `blob${WORDS.indexOf(n) + 1}` : `double${NUMBERS.indexOf(n) + 1}`), all = [...WORDS, ...NUMBERS], LIMIT = 100000; let rows;
if (file) rows = JSON.parse(readFileSync(file, 'utf8')); else {
  const { CLOUDFLARE_ACCOUNT_ID: id, CLOUDFLARE_API_TOKEN: token } = process.env; if (!id || !token) { console.log('no key for the figures here (CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN): cloudflare/OWNER.md'); process.exit(0); }
  const sql = `SELECT timestamp, _sample_interval AS times, ${all.map(col).join(', ')} FROM iran_scenes_visits WHERE timestamp > NOW() - INTERVAL '${days}' DAY${scene ? ` AND index1 = '${scene}'` : ''} ORDER BY timestamp DESC LIMIT ${LIMIT} FORMAT JSON`;
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(id)}/analytics_engine/sql`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: sql }), t = await r.text();
  if (!r.ok) { console.error(/unable to find type|unknown table|does not exist/i.test(t) ? 'no visits yet: the store is made with the first one' : `refused: ${r.status} ${t.slice(0, 300)}`); process.exit(1); } rows = JSON.parse(t).data.map((r) => ({ timestamp: r.timestamp, times: r.times, ...Object.fromEntries(all.map((n) => [n, r[col(n)]])) }));
}
rows = rows.filter((r) => r.site !== 'test').map((r) => { const o = { ...r, times: +r.times || 1 }; for (const n of NUMBERS) o[n] = +r[n]; return o; }); if (rows.length >= LIMIT) console.log(`only the newest ${LIMIT} visits are read`);
const count = (R) => R.reduce((s, r) => s + r.times, 0);
if (!rows.length) { console.log(`no visits in ${days} days`); process.exit(0); }
// versions, the newest first (by the first visit each had)
const born = new Map(); for (const r of rows) { const t = r.timestamp; if (!born.has(r.version) || t < born.get(r.version)) born.set(r.version, t); } const V = [...born].sort((a, b) => (a[1] < b[1] ? 1 : -1)).map(([v]) => v);
const quant = (R, get, q) => { const L = R.map((r) => [get(r), r.times]).filter(([x]) => x != null && x >= 0).sort((a, b) => a[0] - b[0]), n = L.reduce((s, x) => s + x[1], 0); let k = 0; for (const [x, w] of L) { k += w; if (k >= q * n) return x; } return null; };
const s = (x) => (x == null ? '-' : (x / 1000).toFixed(1)), n0 = (x) => (x == null ? '-' : String(Math.round(x))), fresh = (r) => !r.again, F = [   // name, which value, how written, is less better?
  ['opening s', (r) => (fresh(r) ? r.opening : null), s, true], ['scripts', (r) => (fresh(r) ? r.scripts : null), s, true], ['build', (r) => (fresh(r) ? r.build : null), s, true], ['first picture', (r) => (fresh(r) ? r.first : null), s, true],
  ['pictures/s', (r) => (r.seconds >= 5 ? r.fps : null), n0, false], ['longest stop s', (r) => (r.seconds >= 5 ? r.stop : null), s, true], ['jump s', (r) => (r.jumps > 0 && r.jump > 0 ? r.jump : null), s, true], ['change s', (r) => (r.changes > 0 && r.change > 0 ? r.change : null), s, true], ['MB', (r) => r.kb / 1024, (x) => (x == null ? '-' : x.toFixed(1)), true]];
const group = (R, k) => { const m = new Map(); for (const r of R) { const g = k(r); if (!m.has(g)) m.set(g, []); m.get(g).push(r); } return m; };
console.log(`${count(rows)} visits in ${days} days, ${V.length} versions. Each figure: middle / worst tenth; in brackets the middle of the version before.\n`);
for (const v of V.slice(0, many)) {
  const mine = rows.filter((r) => r.version === v), was = V[V.indexOf(v) + 1], old = was ? rows.filter((r) => r.version === was) : []; console.log(`## ${v}, from ${born.get(v)}: ${count(mine)} visits${was ? `, against ${was}: ${count(old)}` : ''}\n`);
  console.log(`| scene | device | visits | ${F.map((f) => f[0]).join(' | ')} | left while loading | card let go | with errors |\n|${'---|'.repeat(F.length + 6)}`);
  const key = (r) => [r.scene, r.kind, ...(cards ? [r.card] : [])].join(' | '), O = group(old, key), few = [];
  for (const [k, R] of [...group(mine, key)].sort((a, b) => count(b[1]) - count(a[1]))) {
    if (count(R) < least) { few.push(`${k.replace(' | ', ', ')} ${count(R)}`); continue; } const P = O.get(k) || [], enough = count(P) >= least, part = (f) => { const x = count(R.filter(f)) / count(R); return x ? `${Math.round(x * 100)} %` : '0'; };
    console.log(`| ${k} | ${count(R)} | ${F.map(([, get, w, low]) => { const m = quant(R, get, 0.5), p = enough ? quant(P, get, 0.5) : null; return m == null ? '-' : `${w(m)} / ${w(quant(R, get, low ? 0.9 : 0.1))}${p == null ? '' : ` (${w(p)})`}`; }).join(' | ')} | ${part((r) => r.opening < 0)} | ${part((r) => r.lost > 0)} | ${part((r) => r.errors > 0)} |`);
  }
  if (few.length) console.log(`\nfewer than ${least} visits: ${few.join('; ')}`);
  const top = (get, n) => [...group(mine.filter(get), get)].sort((a, b) => count(b[1]) - count(a[1])).slice(0, n).map(([k, R]) => `${k} (${count(R)})`).join('; '), stops = top((r) => (r.stop >= 1000 && r.stopWhere ? `${r.scene} ${r.stopWhere.split(' ').slice(0, 3).join(' ')}` : ''), 8), errs = top((r) => (r.error ? `${r.scene} ${r.error}` : ''), 8);
  if (stops) console.log(`\nstops of a second and more, where (metres of the scene): ${stops}`); if (errs) console.log(`\nerrors, the first of each visit: ${errs}`); console.log('');
}
