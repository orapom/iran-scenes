// Checks site/fresh.js: a lazy chunk that is gone after the page loaded (a deploy) makes the page reload once, never in a
// loop, never while exploring, and never when only the network is down.
//   OUT=dist-fresh node tools/build.mjs && node tools/check-fresh.mjs dist-fresh [port]
// Needs Playwright and Chrome (npm i --no-save playwright). It takes files out of the build and puts them back.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readdirSync, renameSync } from 'node:fs';
const D = process.argv[2] || 'dist', port = Number(process.argv[3]) || 8255, B = `http://localhost:${port}/`, C = `${D}/assets/chunks/`;
const srv = spawn('node', ['tools/serve.mjs', port, D]); await new Promise((r) => { srv.stdout.once('data', r); srv.once('exit', () => { console.error('port ' + port + ' is taken'); process.exit(2); }); });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const off = new Set(), take = (re) => { for (const f of readdirSync(C)) if (re.test(f)) { renameSync(C + f, C + f + '.gone'); off.add(f); } if (!off.size) throw new Error('no chunk ' + re); };
const back = () => { for (const f of off) renameSync(C + f + '.gone', C + f); off.clear(); };
let bad = 0;
async function test(name, url, ready, act, want, o = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); let loads = 0; page.on('load', () => loads++);
  try {
    if (o.before) take(o.before);
    await page.goto(B + url); if (ready) await page.waitForFunction(ready, null, { timeout: 120000 });
    if (o.during) await o.during(page);
    if (o.gone) take(o.gone); if (o.offline) await page.route('**/chunks/**', (r) => r.abort());
    if (act) await act(page);
    await page.waitForTimeout(o.wait || 6000);
    if (o.again) { if (ready) await page.waitForFunction(ready, null, { timeout: 120000 }); await act(page); await page.waitForTimeout(6000); }
    const got = { loads, note: await page.evaluate(() => document.querySelector('.fresh')?.tagName || null) };
    if (o.click) { back(); await page.click('.fresh'); await page.waitForTimeout(5000); got.loads = loads; got.note = await page.evaluate(() => document.querySelector('.fresh')?.tagName || null); }
    const ok = got.loads === want.loads && got.note === want.note; if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'BAD ', name, JSON.stringify(got), ok ? '' : 'wanted ' + JSON.stringify(want));
  } catch (e) { bad++; console.log('BAD ', name, e.message.split('\n')[0]); } finally { back(); await page.close(); }
}
const S = 'falak-ol-aflak/?debug=1&theme=day', mapUp = () => window.__sitemap, openMap = (p) => p.keyboard.press('m'), deep = /^view3d-/;
const part = (p) => p.evaluate(() => document.querySelector('#groups a[data-id="tomb-of-ferdowsi/chandelier"]').click());
await test('scene page, site map chunk gone', S, mapUp, openMap, { loads: 2, note: null }, { gone: deep });
await test('the same, still missing after the reload', S, mapUp, openMap, { loads: 2, note: null }, { gone: deep, again: true });
await test('while exploring: a button', S, mapUp, openMap, { loads: 1, note: 'BUTTON' }, { gone: deep, during: (p) => p.evaluate(() => window.__view.explore.enter()) });
await test('the button reloads', S, mapUp, openMap, { loads: 2, note: null }, { gone: deep, click: true, during: (p) => p.evaluate(() => window.__view.explore.enter()) });
await test('network down: nothing', S, mapUp, openMap, { loads: 1, note: null }, { offline: true });
await test('scene chunk never there', S, null, null, { loads: 2, note: null }, { before: /^falak-ol-aflak-/, wait: 15000 });
await test('map page, 3D map chunk gone', 'dev/', () => document.querySelector('svg .isl'), (p) => p.evaluate(() => document.querySelector('[data-m="3d"], [data-mode="3d"]').click()), { loads: 2, note: null }, { gone: /^map3d-/ });
await test('part viewer, a part gone', 'parts/', () => document.querySelector('#groups a[data-id]'), part, { loads: 2, note: null }, { gone: /^chandelier-/, wait: 9000 });
await browser.close(); srv.kill(); console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
