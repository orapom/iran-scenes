// The first and the later visits of one device, as a phone (412 x 915, touch, the processor slowed): when the first picture stands, the longest stop while loading, what was made
// beside the page and what came from the device's store (src/beside.js, src/keep.js). The slowing reaches the page only: workers run at this computer's speed; `busy` says how long they worked.
//   node tools/check-visits.mjs <base url>[,<base url of an older build>] <ids> [--cpu 4] [--rounds 2] [--visits 3] [--desk] [--query beside=0]
import { chromium } from 'playwright'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const desk = flag('--desk'), cpu = +val('--cpu', desk ? 1 : 4), rounds = +val('--rounds', 2), visits = +val('--visits', 3), more = val('--query', ''), [bases, ids] = argv, all = {};
for (const id of ids.split(',')) for (let r = 0; r < rounds; r++) for (const base of bases.split(',')) {
  const dir = mkdtempSync(join(tmpdir(), 'visits-'));
  const c = await chromium.launchPersistentContext(dir, { channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], ...(desk ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }) });
  try {
    for (let v = 1; v <= visits; v++) {
      const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && console.log('ERROR', m.text().slice(0, 200)));
      await p.addInitScript(() => { window.__stops = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__stops.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); });
      if (cpu > 1) await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-22&time=12:00${more && `&${more}`}`); await p.waitForFunction(() => window.__loadTimes, null, { timeout: 240000, polling: 100 });
      const x = await p.evaluate(() => { const L = window.__loadTimes, end = L.dl + L.build + L.first, S = window.__stops.filter(([t]) => t < end + 200), m = S.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); return { ...L, first: end, shaders: L.first, stop: m[1], at: m[0], over500: S.filter((s) => s[1] > 500).length, beside: window.__beside && { ...window.__beside } }; });
      await p.waitForTimeout(4000); const kept = await p.evaluate(() => navigator.storage?.estimate?.().then((e) => Math.round(e.usage / 1048576))).catch(() => '?');
      (all[`${id} ${base} visit ${v}`] ||= []).push(x); const b = x.beside; console.log(`${id} ${base.replace(/.*:/, ':')} visit ${v}: first picture ${(x.first / 1000).toFixed(1)} s (build ${x.build}, opening ${x.shaders}), longest stop ${x.stop} ms at ${(x.at / 1000).toFixed(1)}, over 0.5 s: ${x.over500}${b ? `; beside: ${b.jobs} jobs, ${b.kept} kept, busy ${Math.round(b.busy)}, page ${Math.round(b.page)} ms` : ''}; store ${kept} MB`); await p.close();
    }
  } finally { await c.close(); rmSync(dir, { recursive: true, force: true }); }
}
