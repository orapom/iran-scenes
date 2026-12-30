// One quick measuring of a scene for tools/guard.mjs: builds it with its births told (born.mjs), opens it as a phone does and counts, at the same places with the same dice and the same clock:
// shaders until the first picture and in all, triangles and draws (each place: the largest of four directions), the same from 40, 120, 300 m and the ceiling, sheets and shapes on the card, readings while walking.
// Seconds are written down too (the processor slowed twice), but nothing is ever decided by them.
import { createServer } from 'node:http'; import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { readFileSync, rmSync, mkdtempSync, realpathSync } from 'node:fs'; import { extname, join, relative } from 'node:path'; import { tmpdir, loadavg } from 'node:os';
import { build } from 'esbuild'; import { chromium } from 'playwright'; import { FLAGS, PHONE, noAsking } from '../as-phone.mjs';
const HERE = new URL('.', import.meta.url).pathname, TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

export async function measure(tree, id, { spots = null, era = '', keep = null, most = 150000 } = {}) {
  const t0 = Date.now(), dist = keep || realpathSync(mkdtempSync(join(tmpdir(), 'guard-'))), env = { ...process.env, BORN: '1', PLAIN: '1', OUT: relative(realpathSync(tree), dist) };   // (the build knows its files only by a path from where it stands)
  if (!keep) process.once('exit', () => rmSync(dist, { recursive: true, force: true }));   // (stopped by hand as well)
  // (this tool's own build script reads the tree it stands in: another tree has to have it too)
  execFileSync('node', ['tools/build.mjs', id], { cwd: tree, env, timeout: 300000, stdio: ['ignore', 'ignore', 'pipe'] }); const built = Date.now() - t0;
  const server = createServer((q, r) => { let f = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const base = `http://localhost:${server.address().port}`; let b, stop;
  try {
    const meter = (await build({ stdin: { contents: "import { meter } from './meter.js'; window.__m = meter();", resolveDir: join(HERE, '../../src/numbers') }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
    b = await chromium.launch(FLAGS); stop = setTimeout(() => b.close().catch(() => {}), most); const p = await b.newPage(PHONE), errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    await noAsking(p); await p.addInitScript(meter); await p.addInitScript(readFileSync(join(HERE, 'page.js'), 'utf8')); await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 2 });
    const load = loadavg()[0], t1 = Date.now(); await p.goto(`${base}/${id}/?debug=1&shaders=0&cook=0&behind=0&date=2026-12-22&time=12:00${era && `&era=${era}`}`);
    await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: most - 5000, polling: 100 });
    const o = await p.evaluate(async (asked) => {
      const v = window.__view, G = window.__guard, M = window.__m, N = M.N, first = performance.now(), wait = (ms) => new Promise((f) => setTimeout(f, ms)); G.hook(v); G.first(v);
      const R = { first: Math.round(first), early: N.linked, places: [], high: [], calm: true }, x = v.explore, put = (L, at, D) => L.push({ at, mirror: D.mirror, tris: D.tris, draws: D.draws, shadow: D.shadow, by: G.told(v, D) }), calm = async (ms) => { if (!await G.calm(v, ms)) R.calm = false; };
      await calm(10000); put(R.places, 'opening', await G.look());
      if (x) {
        await x.start(); await calm(6000); G.watch(true); const a = performance.now(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true })); await wait(3500); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true })); R.reads = [...G.reads]; G.watch(false); R.walk = M.between(a, performance.now());
        const S = window.__sitemap, A = ((S?.data || S?.M)?.areas || []).filter((q) => q.built && q.go?.pos && !q.go.fly); R.areas = A.map((q) => q.id);
        // the same three places as last time, and one that was never measured (once); else the first, the middle and the last of the map
        let want = asked?.spots?.filter((k) => A.some((q) => q.id === k)).slice(0, 3) || []; if (want.length < 3) want = [...new Set([...want, ...[0, A.length >> 1, A.length - 1].map((k) => A[k]?.id)].filter(Boolean))].slice(0, 3); R.spots = [...want]; const fresh = asked?.also || (asked?.areas && A.filter((q) => !asked.areas.includes(q.id) && !want.includes(q.id)).at(-1)?.id); if (fresh && A.some((q) => q.id === fresh)) want.push(R.fresh = fresh);
        for (const k of want) { const { go } = A.find((q) => q.id === k); x.goto(go.pos, go.yaw || 0, 0, { level: go.level }); await wait(400); await calm(7000); let best = null; for (let i = 0; i < 4; i++) { x.look((go.yaw || 0) + i * Math.PI / 2, 0); await wait(120); const D = await G.look(3); if (!best || D.tris > best.tris) best = D; } put(R.places, k, best); }
        const i0 = x.info(), base = [i0.floor, i0.pos[1] - 1.6].find(Number.isFinite), go = A.filter((q) => R.spots.includes(q.id)).map((q) => q.go.pos), mid = R.mid = asked?.mid || (go.length ? [0, 2].map((k) => go.reduce((s, q) => s + q[k], 0) / go.length) : [i0.pos[0], i0.pos[2]]).map(Math.round); let was = 0;
        for (const h of [40, 120, 300, 1000]) { x.goto([mid[0], base + h, mid[1]], 0, -0.75, { fly: true }); let y = -1e9, t = performance.now(); const from = t; while (performance.now() - from < 6000) { await wait(100); const q = x.info(); if (Math.abs(q.pos[1] - y) > 0.3 || !q.fly) { y = q.pos[1]; t = performance.now(); } else if (performance.now() - t > 600) break; }
          await calm(3000); const top = x.info().pos[1] - base; if (top < was * 1.2) break; was = top; let best = null; for (let i = 0; i < 4; i++) { x.look(i * Math.PI / 2, -0.75); await wait(120); const D = await G.look(3); if (!best || D.tris > best.tris) best = D; } put(R.high, top > h * 0.95 && h < 1000 ? `${h} m` : 'ceiling', best); if (top < h * 0.9) break; }
      }
      R.shaders = N.linked; R.list = G.shaders(v); R.sheets = G.sheets(v); R.tex = N.texMax / 1048576; R.buf = N.bufMax / 1048576; R.stop = M.worst(3, first).map((w) => ({ ms: Math.round(w.ms), by: w.by })); R.screen = v.canvas.width * v.canvas.height; return R;
    }, spots);
    await b.close(); return tell({ ...o, errors, load: Math.round(load), took: { build: Math.round(built / 1000), run: Math.round((Date.now() - t1) / 1000) } }, dist, id);
  } finally { clearTimeout(stop); await b?.close().catch(() => {}); server.close(); if (!keep) rmSync(dist, { recursive: true, force: true }); }
}

// from the stacks to our own files: the build keeps "// src/..." above each module
function tell(o, dist, id) {
  const files = new Map(), mods = (f) => { let m = files.get(f); if (!m) { m = []; try { readFileSync(join(dist, f), 'utf8').split('\n').forEach((l, i) => { const x = /^\s*\/\/ (?:\.\.\/)*((?:src|node_modules|site)\/\S+)$/.exec(l); if (x) m.push([i + 1, x[1]]); }); } catch { /* */ } files.set(f, m); } return m; };
  const at = (stack) => { const L = []; for (const [, f, n] of String(stack || '').matchAll(/https?:\/\/[^/]+\/(\S+?\.js):(\d+):\d+/g)) { const m = mods(f).findLast((x) => x[0] <= +n)?.[1]; if (m && !m.startsWith('node_modules') && L.at(-1) !== m) L.push(m); }
    const own = L.filter((m) => m.startsWith('src/scenes/')); if (own.length) { const main = own.filter((m) => !m.endsWith(`/${id}.js`)); return (main.length ? main : own).slice(0, 1).concat((main[1] && main[1] !== main[0]) ? main[1] : []).map((m) => m.replace('src/scenes/', '')).join(' < '); } return (L.find((m) => m.startsWith('src/lib/')) || L[0] || '?').replace(/^src\//, ''); };
  const sum = (L, k) => { const r = {}; for (const x of L) { const f = at(x.from); r[f] = (r[f] || 0) + x[k]; } return Object.fromEntries(Object.entries(r).sort((a, b) => b[1] - a[1])); };
  // too fine from afar: things with more than one triangle for every four points of the screen they can fill
  const fine = (h) => sum(h.by.filter((x) => x.tris > 20000 && x.points / x.tris < 4), 'tris');
  for (const p of o.places) p.files = sum(p.by, 'tris'); for (const h of o.high) { h.files = sum(h.by, 'tris'); h.fine = fine(h); } for (const p of [...o.places, ...o.high]) delete p.by;
  // shaders whose texts are the same but for the numbers in them: a number belongs into a uniform (the lamps' count and loop lengths stand in #define lines and unrolled loops: not these)
  const like = new Map(); for (const q of o.list) { const k = q.text.replace(/(?<![\w.#])\d*\.\d+(e-?\d+)?/g, '0.'); if (!like.has(k)) like.set(k, []); like.get(k).push(q); }
  o.like = [...like.values()].filter((L) => L.length > 1).map((L) => ({ n: L.length, names: [...new Set(L.map((q) => q.users[0]?.name).filter(Boolean))].slice(0, 4), file: at(L[0].users[0]?.from) })).sort((a, b) => b.n - a.n);
  o.list = o.list.map((q) => ({ mark: createHash('sha256').update(q.text).digest('hex').slice(0, 8), early: q.early, name: [...new Set(q.users.map((u) => u.name))].slice(0, 2).join(', '), file: at(q.users[0]?.from) }));
  o.sheetsBy = sum(o.sheets, 'mb'); o.kept = sum(o.sheets.filter((t) => t.kept), 'mb'); delete o.sheets; const R = {}; for (const [w, n] of o.reads || []) { const f = at(w); R[f] = (R[f] || 0) + n; } o.reads = R; return o;
}
