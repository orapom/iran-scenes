// Opens /rust/?auto=1 of a served build in Chrome on this computer, waits for its four runs and writes the figures down (author's tool; a real phone: tools/phone-run.mjs rust).
//   node tools/serve.mjs 8207 dist-rust --gzip &   node tools/rust/measure.mjs http://localhost:8207 .work/run.json [--mobile] [--slow 4] [--plan workers] [--headed]
import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs'; import { loadavg } from 'node:os';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), has = (k) => A.includes(k), slow = +val('--slow', 1), plan = val('--plan', ''), [base, out] = A, before = loadavg();
const br = await chromium.launch({ channel: 'chrome', headless: !has('--headed'), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await br.newPage(has('--mobile') ? { viewport: { width: 393, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
page.on('console', (m) => { if (m.type() === 'error' || /WebGL|GL_/.test(m.text())) console.log('page:', m.text().slice(0, 300)); }); page.on('pageerror', (e) => console.log('page error:', e.message));
try {
  await page.goto(`${base}/rust/`); if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow }); await page.goto(`${base}/rust/?auto=1${plan ? `&plan=${plan}` : ''}`);
  await page.waitForFunction(() => window.__measuring?.done, null, { timeout: 1200000, polling: 1000 }); const r = await page.evaluate(() => window.__numbers); r.load = [before, loadavg()]; r.how = { slow, mobile: has('--mobile') }; writeFileSync(out, JSON.stringify(r, null, 1)); console.log(r.text, '\nload', before.map((v) => v.toFixed(1)).join(' '), '->', r.load[1].map((v) => v.toFixed(1)).join(' '));
} finally { await br.close(); }
