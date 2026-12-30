// The first minute (owner, 30 Dec 2026: "really laggy and slow from start to end"; the counts of measure.mjs are taken when all has arrived and never saw it): a scene as it goes live, on a phone four times slower than this computer,
// from the opened page into explore mode and on foot for thirty seconds, a quarter turn every five. Always the same way, dice and clock, so that two versions can be set side by side.
//   const a = await first(tree, id)   ->   { load, fps, stop, late, by, ... }: seconds until the scene shows, pictures a second, longest stop (ms), late work (ms: what pictures took beyond a usual one, where one takes more than 50 ms and twice the usual), who did it
//   node tools/guard/first.mjs <id> [<id> ...|all] [--tree <worktree>] [--desk] [--out table.csv] [--more 'behind=0'] [--dist <a folder with a whole build>] [--dusk]     one line each, one after another; --dusk: afterwards the first change to night, and its longest stop
// Seconds hang on what else the computer does: judge only by two versions measured in turn (tools/guard.mjs does), never by one run against an old one.
import { createServer } from 'node:http'; import { execFileSync } from 'node:child_process'; import { readFileSync, rmSync, mkdtempSync, realpathSync, appendFileSync, existsSync, writeFileSync } from 'node:fs'; import { extname, join, relative } from 'node:path'; import { tmpdir, loadavg } from 'node:os';
import { build } from 'esbuild'; import { chromium } from 'playwright'; import { FLAGS, PHONE } from '../as-phone.mjs'; import { FIRST } from './limits.js';
const HERE = new URL('.', import.meta.url).pathname, TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }, SLOWER = 4, FOR = 30000;

// builds a tree for one scene; { dist, end() }
export function made(tree, id) {
  const dist = realpathSync(mkdtempSync(join(tmpdir(), 'guard-first-'))), end = () => rmSync(dist, { recursive: true, force: true }); process.once('exit', end);
  execFileSync('node', ['tools/build.mjs', id], { cwd: tree, env: { ...process.env, BORN: '', PLAIN: '', OUT: relative(realpathSync(tree), dist) }, timeout: 300000, stdio: ['ignore', 'ignore', 'pipe'] }); return { dist, end };
}

export async function first(dist, id, { desk = false, more = '', most = 200000, night = false, dusk = false, browser = null } = {}) {
  const server = createServer((q, r) => { let f = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); let b, c, stop;
  try {
    const meter = (await build({ stdin: { contents: "import { meter } from './meter.js'; window.__m = meter();", resolveDir: join(HERE, '../../src/numbers') }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
    b = browser || await chromium.launch(FLAGS); c = await b.newContext(desk ? { viewport: { width: 1512, height: 860 }, deviceScaleFactor: 2 } : PHONE); stop = setTimeout(() => c.close().catch(() => {}), most); const p = await c.newPage(), errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    await p.addInitScript(() => { let s = 0x2f6e2b1; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }); await p.addInitScript(meter);
    if (!desk) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: SLOWER });
    const load = loadavg()[0]; await p.goto(`http://localhost:${server.address().port}/${id}/?debug=1&shaders=0&cook=0&date=2026-12-22&time=${night ? '20:00' : '12:00'}${more && `&${more}`}`);   // (shaders=0: as a visitor; debug alone asks each shader for its errors and waits. cook=0: what stands ready made on another server is not this version's)
    await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: most - 5000, polling: 100 });
    const o = await p.evaluate(async ([FOR, dusk]) => {
      const v = window.__view, M = window.__m, x = v.explore, t0 = performance.now(), wait = (ms) => new Promise((f) => setTimeout(f, ms)), key = (k) => dispatchEvent(new KeyboardEvent(k, { code: 'KeyW', key: 'w', bubbles: true }));
      let step = 0; await wait(2000); if (x) { const a = performance.now(); await x.start(); step = performance.now() - a; key('keydown'); } const t1 = performance.now(); let i = 0;
      while (performance.now() - t1 < FOR) { await wait(Math.min(5000, FOR - (performance.now() - t1))); if (x) x.look((x.info().yaw || 0) + Math.PI / 2, 0); i++; } if (x) key('keyup');
      const t2 = performance.now(), F = M.frames.filter((f) => f[0] >= t0 && f[0] < t2), ms = F.map((f) => f[1]).sort((a, b) => a - b), usual = ms[ms.length >> 2] || 0, long = F.filter((f) => f[1] > Math.max(50, 2 * usual)), w = M.worst(3, t0, t2), by = {};
      for (const q of M.worst(400, t0, t2)) for (const [k, n] of q.by) { const kk = String(k).replace(/ patch .*/, ''); by[kk] = (by[kk] || 0) + n; }
      by['scene update'] = Math.max(0, (by['scene update'] || 0) - Object.entries(by).reduce((s, [k, n]) => s + (/^(scene update|shader|upload|read|draw|fit)$/.test(k) ? 0 : n), 0)); if (by['scene update'] < 50) delete by['scene update'];   // (what named itself inside it stands by itself)
      let toNight = null; if (dusk) { const t3 = performance.now(); if (window.__clock?.jump) window.__clock.jump('night', true); else v.setTheme('night'); await wait(8000); toNight = Math.round(Math.max(0, ...M.frames.filter((f) => f[0] >= t3).map((f) => f[1]))); }
      return { dusk: toNight, load: t0 / 1000, step: step / 1000, fps: F.length / ((t2 - t0) / 1000), usual, stop: Math.max(0, ...ms), late: long.reduce((s, f) => s + f[1] - usual, 0), by: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => [k, Math.round(n)]), top: w.map((q) => [Math.round((q.t - t0) / 100) / 10, Math.round(q.ms)]), left: v.pending?.().length ?? 0, walked: !!x };
    }, [FOR, dusk]);
    return { ...o, errors, busy: Math.round(load) };
  } finally { clearTimeout(stop); await c?.close().catch(() => {}); if (!browser) await b?.close().catch(() => {}); server.close(); }
}
export const open = () => chromium.launch(FLAGS);   // (one browser for several runs: each has to wait for its place on a shared computer)
export const line = (o) => `${o.fps.toFixed(0)} pictures a second, longest stop ${Math.round(o.stop)} ms, late work ${(o.late / 1000).toFixed(1)} s, loading ${o.load.toFixed(1)} s, first step ${o.step.toFixed(1)} s`;

// the table of all scenes in docs/PERFORMANCE.md, from what --out kept (the last run of each scene): node tools/guard/first.mjs --table table.csv
export function table(csv, doc = 'docs/PERFORMANCE.md') {
  const [head, ...L] = readFileSync(csv, 'utf8').trim().split('\n').map((l) => l.split(',')), M = new Map(); for (const l of L) { const r = Object.fromEntries(head.map((k, i) => [k, l[i]])); if (r.kind === 'phone') M.set(r.id, r); }
  const bad = (r) => [+r.fps < FIRST.fps[2] && 'pictures', +r.stop_ms > FIRST.stop[2] && 'stop', +r.late_ms > FIRST.late[2] && 'late work'].filter(Boolean), W = { 'way in: floors': 'floor', 'floor g': 'floor', 'floor g solids': 'floor', shader: 'shaders', 'scene update': 'building', upload: 'sending', read: 'reading', fit: 'fit' };
  const rows = [...M.values()].sort((a, b) => bad(a).length - bad(b).length || a.late_ms - b.late_ms).map((r) => `| ${r.id} | ${r.load_s} | ${r.step_s} | ${Math.round(r.fps)} | ${r.stop_ms} | ${(r.late_ms / 1000).toFixed(1)} | ${r.night_stop_ms ?? ''} | ${bad(r).length ? [...new Set((r.by || '').split(';').filter(Boolean).map((q) => W[q.replace(/ \d+$/, '')] || q.replace(/ \d+$/, '')))].slice(0, 2).join(', ') || '?' : 'smooth'} |`);
  const a = '<!-- first minute: tools/guard/first.mjs --table -->', z = '<!-- end of first minute -->', s = readFileSync(doc, 'utf8'), i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error(`no place for the table in ${doc}`);
  writeFileSync(doc, `${s.slice(0, i)}${a}\n| Scene | Loading s | First step s | Pictures a second | Longest stop ms | Late work s | First night: stop ms | Mostly by |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n${s.slice(j)}`); return M.size;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(new URL(import.meta.url).pathname)) {
  const argv = process.argv.slice(2), val = (k) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : ''), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1), tree = val('--tree') || '.', out = val('--out'), more = val('--more'), desk = flag('--desk'), dusk = flag('--dusk'), whole = val('--dist'), night = flag('--night');
  const tab = val('--table'); if (tab) { console.log(table(tab), 'scenes'); process.exit(0); }
  const ids = argv[0] === 'all' ? (await import('../../src/places.js')).PLACES.filter((p) => p.built).map((p) => p.id) : argv;
  if (out && !existsSync(out)) writeFileSync(out, 'id,kind,more,load_s,step_s,fps,usual_ms,stop_ms,late_ms,left,busy,by,errors,night_stop_ms\n');
  let b = null, n = 0; for (const id of ids) { let m; try { if (n++ % 8 === 0) { await b?.close(); b = null; } m = whole ? { dist: realpathSync(whole), end() {} } : made(tree, id); b ||= await open(); const o = await first(m.dist, id, { desk, more, night, dusk, browser: b }); console.log(id, line(o), `| usual ${Math.round(o.usual)} ms | ${o.by.map((q) => q.join(' ')).join(', ')} | stops at ${o.top.map((q) => `${q[0]} s: ${q[1]}`).join(', ')} ${dusk ? ` | first night ${o.dusk} ms` : ''} | busy ${o.busy}`, o.errors.slice(0, 2).join(' | '));
    if (out) appendFileSync(out, [id, desk ? 'desk' : 'phone', more, o.load.toFixed(1), o.step.toFixed(1), o.fps.toFixed(1), Math.round(o.usual), Math.round(o.stop), Math.round(o.late), o.left, o.busy, o.by.map((q) => q.join(' ')).join(';').replace(/,/g, ' '), o.errors.length, o.dusk ?? ''].join(',') + '\n'); } catch (e) { console.log(id, 'NOT MEASURED', String(e.message || e).slice(0, 200)); } finally { m?.end(); } }
  await b?.close(); process.exit(0);
}
