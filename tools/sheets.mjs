// Which of a scene's sheets should come ready made? Opens the scene once as a phone does, not slowed, takes the time from one call on a sheet's canvas to the next (tools/guard/page.js), then the rule (tools/cook/rule.mjs).
//   node tools/sheets.mjs <id> [--all] [--json out.json]        An estimate: it says whether a scene is worth cooking; which sheets are cooked is decided by tools/cook.mjs --rule with the scene's own times
import { createServer } from 'node:http'; import { execFileSync } from 'node:child_process'; import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'; import { extname, join, relative } from 'node:path'; import { tmpdir } from 'node:os';
import { chromium } from 'playwright'; import { FLAGS, PHONE as PAGE, noAsking } from './as-phone.mjs'; import { rule, kb, CHEAP, ROOM } from './cook/rule.mjs';
const HERE = new URL('.', import.meta.url).pathname, TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const HELP = /^(paint|toTex|canvas|cv|make)$/;
export async function sheets(id, tree = '.') {
  const dist = realpathSync(mkdtempSync(join(tmpdir(), 'sheets-'))); let b, server, stop;
  process.once('exit', () => rmSync(dist, { recursive: true, force: true })); try {
    execFileSync('node', ['tools/build.mjs', id], { cwd: tree, env: { ...process.env, BORN: '1', PLAIN: '1', OUT: relative(realpathSync(tree), dist) }, timeout: 300000, stdio: ['ignore', 'ignore', 'pipe'] });
    server = createServer((q, r) => { let f = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; try { const x = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(x); } catch { r.writeHead(404); r.end(); } }); await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    b = await chromium.launch(FLAGS); stop = setTimeout(() => b.close().catch(() => {}), 240000); const p = await b.newPage(PAGE); await noAsking(p); await p.addInitScript(() => { window.__timing = true; }); await p.addInitScript(readFileSync(join(HERE, 'guard/page.js'), 'utf8')); 
    await p.goto(`http://localhost:${server.address().port}/${id}/?debug=1&shaders=0&cook=0&keep=0&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: 120000, polling: 200 }); await p.evaluate(() => window.__view.explore?.start()); await p.waitForTimeout(12000);
    return tell(await p.evaluate(() => { window.__guard.settle(); return window.__guard.born(); }), dist);
  } finally { clearTimeout(stop); await b?.close().catch(() => {}); server?.close(); rmSync(dist, { recursive: true, force: true }); }
}
function tell(T, dist) {
  const cut = new Map(), where = (url, l) => { let m = cut.get(url); if (!m) { m = []; try { readFileSync(join(dist, url), 'utf8').split('\n').forEach((x, i) => { const y = /^\s*\/\/ (?:\.\.\/)*((?:src|node_modules)\/\S+)$/.exec(x); if (y) m.push([i + 1, y[1]]); }); } catch { /* */ } cut.set(url, m); } return m.findLast((y) => y[0] <= l)?.[1] || '?'; };
  const seen = new Set(), R = []; for (const t of T.sort((a, b) => a.at - b.at)) { const F = [...String(t.from).matchAll(/at (?:(.+?) \()?https?:\/\/[^/]+\/(\S+?\.js):(\d+):\d+/g)].map((m) => ({ at: m[3], f: (m[1] || '').replace(/ \[as .*/, '').replace(/^.*[. ]/, ''), file: where(m[2], +m[3]) })).filter((x) => /^src\/(scenes|lib)\//.test(x.file)); if (!F.length || seen.has(t.image)) continue; seen.add(t.image);   // (the engine's own are none of the scene's; one canvas in two textures counts once)
    const me = F.find((x) => x.file.startsWith('src/scenes/')) || F[0], k = Math.max(0, F.findIndex((x) => x.f && !HELP.test(x.f))), way = F[k].f + F[k].file + F.slice(k + 1).map((x) => x.f + x.file + x.at).join(), was = R.at(-1);
    // the colours, bumps and shine of one drawing go together: one function, called from the same line
    if (was && was.way === way && was.w === t.w && was.h === t.h && was.set < 4) { was.set++; was.ms = +(was.ms + (t.ms || 0)).toFixed(1); was.kb += kb(t.w, t.h, t.one); was.unknown &&= t.ms === undefined; continue; }
    R.push({ way, set: 1, kb: kb(t.w, t.h, t.one), name: t.name || F.find((x) => x.f && !HELP.test(x.f))?.f || '?', file: me.file.replace(/^src\/(scenes\/)?/, ''), ms: +(t.ms || 0).toFixed(1), unknown: t.ms === undefined, w: t.w, h: t.h, one: t.one }); }
  for (const q of R) delete q.way; return { sheets: R, missed: R.filter((q) => q.unknown).length };
}
export const words = (R) => { const of = (s) => R.filter((q) => q.say === s), S = (L, k) => L.reduce((a, q) => a + q[k], 0), y = of('ready'); return `${R.length} sheets, some ${(S(R, 'phone') / 1000).toFixed(1)} s of drawing on a phone: ${of('cheap').length} cheap (under ${CHEAP} ms), ${y.length} better ready made (${(S(y, 'phone') / 1000).toFixed(1)} s for ${(S(y, 'kb') / 1024).toFixed(1)} of ${ROOM / 1024} MB)${of('full').length ? `, ${of('full').length} over the budget` : ''}`; };
if (process.argv[1]?.endsWith('tools/sheets.mjs')) {
  const A = process.argv.slice(2), all = A.includes('--all'), j = A.includes('--json') ? A[A.indexOf('--json') + 1] : '', id = A[0]; const { sheets: L, missed } = await sheets(id), R = rule(L).sort((a, b) => b.phone - a.phone);
  console.log(`SHEETS ${id}: ${words(R)}${missed ? `; ${missed} without a time (made of numbers elsewhere, or by a worker: not judged)` : ''}`); for (const q of R.slice(0, all ? 1e9 : 15)) console.log(`  ${q.say.padEnd(6)} ${String(Math.round(q.phone)).padStart(5)} ms ${String(Math.round(q.kb)).padStart(6)} KB ${q.w}x${q.h} ${q.name} (${q.file})`); if (j) writeFileSync(j, JSON.stringify(R)); process.exit(0);
}
