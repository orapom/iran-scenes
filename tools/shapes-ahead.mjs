// What each scene asks of the shared libraries while it opens (figures, birds, cars, cloth), written into src/shapes-ahead/<id>.js, so that workers can make it beforehand (src/shapes-ahead.js).
//   node tools/shapes-ahead.mjs <a folder with a whole build> [<id> ...|all]            opens each scene in all its states, as a phone and as a computer, at noon and at night, and writes its file anew
//   node tools/shapes-ahead.mjs <dist> <id> ... --check                                 writes nothing: how much of what a scene asks for the list has, and what it names in vain
// A list that is out of date does no harm (the page makes what is missing), so it need not be renewed at every change: run it when a scene got other people, birds, cars or flags.
import { createServer } from 'node:http'; import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { extname, join } from 'node:path'; import { chromium } from 'playwright'; import { FLAGS, PHONE } from './as-phone.mjs'; import { PLACES } from '../src/places.js';
import { OUTFITS } from '../src/lib/people/outfits.js'; import { POSES } from '../src/lib/people/pose.js'; import '../src/lib/people/pose-more.js'; import { BODIES } from '../src/lib/people/body.js';
const known = (o) => o.k !== 'figure' || !!(BODIES[o.a[0]] && OUTFITS[o.a[1]] && POSES[o.a[2]]);   // (a dress or a pose of the scene's own: no worker knows it, the page makes that figure)
const argv = process.argv.slice(2), check = argv.includes('--check') && !!argv.splice(argv.indexOf('--check'), 1), [dist, ...which] = argv, ids = !which.length || which[0] === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : which, LEAST = 0.5, WORTH = 72;   // ms on this computer: from which a shape is worth a message to a worker and back; from which in all a scene gains (bringing the workers in takes the page some 50: Naqsh-e Rostam with 71 ms gained nothing)
if (!dist) { console.log('node tools/shapes-ahead.mjs <dist> [<id> ...|all] [--check]'); process.exit(2); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((q, r) => { let f = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
let b = null, n = 0; const open = async () => { if (n++ % 10 === 0) { await b?.close(); b = await chromium.launch(FLAGS); } return b; };
async function asked(id, era, phone, time) {
  const c = await (await open()).newContext(phone ? PHONE : { viewport: { width: 1280, height: 800 } }), p = await c.newPage();
  try {
    await p.goto(`http://localhost:${server.address().port}/${id}/?debug=1&shapes=0&floors=0&date=2026-12-22&time=${time}${era ? `&era=${era}` : ''}`); await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: 240000, polling: 200 });
    return await p.evaluate(async () => { await Promise.race([window.__view.ready, new Promise((f) => setTimeout(f, 20000))]); return { eras: window.__view.eras, asked: window.__shapes.asked.map(([k, a, ms]) => [k, a, ms]) }; });
  } finally { await c.close(); }
}
const file = (id) => new URL(`../src/shapes-ahead/${id}.js`, import.meta.url), first = 'opening';
const save = (id, L) => { if (!Object.values(L).some((r) => Object.keys(r).length)) { rmSync(file(id), { force: true }); return; } writeFileSync(file(id), `// Written by tools/shapes-ahead.mjs: the shapes this scene asks of the shared libraries while it opens (\`opening\`, then its further states), the dearest (over 8 ms) first, then as they are asked for. src/shapes-ahead.js hands them to workers.\nexport default {\n${Object.entries(L).map(([t, row]) => `  '${t}': {\n${Object.entries(row).map(([k, A]) => `    ${k}: [\n${A.map((x) => `      ${JSON.stringify(x)},`).join('\n')}\n    ],`).join('\n')}\n  },`).join('\n')}\n};\n`); };
for (const id of ids) try {
  const LIST = check && existsSync(file(id)) ? (await import(file(id).href)).default : {};
  let eras = [undefined]; for (let e = 0; e < eras.length; e++) {
    const t = e ? eras[e] : first, M = new Map(); for (const [phone, time] of [[true, '12:00'], [false, '12:00'], [true, '21:00']]) { const r = await asked(id, eras[e], phone, time); if (!e && r.eras?.length) eras = r.eras; for (const [k, a, ms] of r.asked) { const key = JSON.stringify([k, a]), o = M.get(key) || { k, a, ms: 0 }; o.ms = Math.max(o.ms, ms); M.set(key, o); } }
    const all = [...M.values()], sum = {}; for (const o of all) sum[o.k] = (sum[o.k] || 0) + o.ms; const say = Object.entries(sum).map(([k, v]) => `${k} ${all.filter((o) => o.k === k).length} in ${Math.round(v)} ms`).join(', ') || 'nothing';
    const good = all.filter((o) => o.ms >= LEAST && known(o)); good.sort((x, y) => (y.ms > 8) - (x.ms > 8)); if (good.reduce((x, o) => x + o.ms, 0) < WORTH) good.length = 0; const row = {}; for (const o of good) (row[o.k] ||= []).push(o.a);
    if (check) { const had = new Set(Object.entries(LIST[t] || {}).flatMap(([k, A]) => A.map((a) => JSON.stringify([k, a])))), lack = good.filter((o) => !had.has(JSON.stringify([o.k, o.a]))); console.log(`${id} ${t}: ${say}; the list lacks ${lack.length} (${Math.round(lack.reduce((s, o) => s + o.ms, 0))} ms) and names ${[...had].filter((k) => !M.has(k)).length} in vain`); continue; }
    if (good.length || e) LIST[t] = row; console.log(`${id} ${t}: ${say}; ${good.length} in the list`);
  }
  if (!check) save(id, LIST);
} catch (e) { console.log(id, 'ERROR', String(e).slice(0, 300)); }
await b?.close(); server.close(); process.exit(0);
