// Do the figures of ordinary visits work, from both addresses, and does nothing go out that should not? (src/visits.js, cloudflare/worker.js)
//   VISITS=http://localhost:8787/visit OUT=dist-cf node tools/build.mjs; a copy of it served as GitHub Pages does, one made ready (cloudflare/ready.mjs) served by
//   wrangler dev --port 8787 --var TELL:1 --var ALSO:<origin of the first>        (cloudflare/README.md, "Trying it here")
//   node tools/check-visit-figures.mjs <address as GitHub's>,<address as Cloudflare's> [scene = masuleh] [folder for pictures]
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'; import { fits, lie, NUMBERS, WORDS } from '../src/visits/form.js';
const [bases, id = 'masuleh', shots] = process.argv.slice(2); if (!bases) { console.log('node tools/check-visit-figures.mjs <github base>,<cloudflare base> [scene] [folder]'); process.exit(2); } if (shots) mkdirSync(shots, { recursive: true });
let bad = 0; const ok = (b, t) => { console.log(`${b ? 'ok  ' : 'BAD '} ${t}`); if (!b) bad++; }, [gh, cf] = bases.split(','), to = `${new URL(cf).origin}/visit`;

// ---- the receiver alone
const M = { v: 1, b: '2473edf9', p: 'masuleh', e: '', k: 'phone', a: '', o: [900, 2100, 800, 3800], f: [60, 58, 21, 140, 3], w: ['walk', 10, -25, 12], j: [2, 1500, 1900], c: [0, 0], n: 3100, l: 0, x: 0, y: '', g: 'Mali-G78', h: 8, m: 8, s: '410x920@2.6', t: '4g/cellular' };
const put = (m, h = {}, o = {}) => fetch(to, { method: 'POST', body: typeof m === 'string' ? m : JSON.stringify(m), headers: { origin: new URL(cf).origin, ...h }, ...o }).then(async (r) => [r.status, await r.text()]);
ok(fits(M), 'the sample fits the form'); { const p = lie(M, 'x'); ok(p.blobs.length === WORDS.length && p.doubles.length === NUMBERS.length && p.blobs.length <= 20 && p.doubles.length <= 20, `it lies in ${p.blobs.length} words and ${p.doubles.length} numbers`); }
{ const [s, t] = await put(M); ok(s === 200 && JSON.parse(t).blobs[2] === 'cloudflare', `taken from its own address (${s})`); }
{ const [s, t] = await put(M, { origin: new URL(gh).origin }); ok(s === 200 && /test|github/.test(JSON.parse(t).blobs[2]), `taken from the other address (${s})`); }
for (const [what, m, h, want] of [['a stranger\'s page', M, { origin: 'https://example.org' }, 403], ['no origin', M, { origin: '' }, 403], ['not JSON', 'hello', {}, 400], ['a field too many', { ...M, mail: 'x' }, {}, 400], ['a field too few', { ...M, g: undefined }, {}, 400], ['a scene we have not', { ...M, p: 'atlantis' }, {}, 400],
  ['words in the error', { ...M, y: 'my secret text' }, {}, 400], ['a number too large', { ...M, n: 1e12 }, {}, 400], ['a list where a number belongs', { ...M, h: [8] }, {}, 400], ['5 KB', { ...M, g: 'a'.repeat(5000) }, {}, 413], ['Do Not Track', M, { dnt: '1' }, 204], ['Global Privacy Control', M, { 'sec-gpc': '1' }, 204]]) { const [s] = await put(m, h); ok(s === want, `${what}: ${s}`); }

// ---- the pages
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const PHONE = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }, DESK = { viewport: { width: 1280, height: 800 } };
async function visit(name, base, size, { init, act, q = '' } = {}) {
  const c = await b.newContext(size), wrong = [];
  // (what is sent while a page goes is not seen by the tool: the page's own call is noted in its storage and read from another page of the same site afterwards)
  await c.addInitScript(() => { const was = navigator.sendBeacon, put = Storage.prototype.setItem; navigator.sendBeacon = function (u, s) { const r = was.call(this, u, s); put.call(localStorage, '__sent', JSON.stringify([...JSON.parse(localStorage.getItem('__sent') || '[]'), [String(u), String(s), r]])); return r; }; });
  if (init) await c.addInitScript(init);
  const p = await c.newPage(); p.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon.ico$/.test(m.location().url) || /visits:/.test(m.text())) wrong.push(`${m.text().slice(0, 200)} ${m.location().url}`); });
  await p.goto(`${base}/${id}/?visits=1&date=2026-12-22&time=12:00${q}`); await p.waitForFunction(() => window.__ld?.stage === 'done' && !document.getElementById('ld'), null, { timeout: 240000 });
  const more = act ? await act(p) : null; await p.waitForTimeout(1500); await p.goto(`${base}/treasury/pictures.html`); await p.waitForTimeout(300); const got = await p.evaluate(() => JSON.parse(localStorage.getItem('__sent') || '[]')); await c.close(); return { name, got, wrong, more };
}
try {
  for (const [name, base, size, q] of [['GitHub, computer', gh, DESK], ['GitHub, phone', gh, PHONE, '&fit=1'], ['Cloudflare, computer', cf, DESK], ['Cloudflare, phone', cf, PHONE, '&fit=1']]) {
    const r = await visit(name, base, size, { q, act: async (p) => {
      const iso = await p.evaluate(() => crossOriginIsolated), go = p.locator('.xp-go');
      if (await go.count()) { await go.click(); await p.waitForFunction(() => document.querySelector('.xp-go')?.getAttribute('aria-pressed') === 'true', null, { timeout: 60000 }); await p.waitForTimeout(3000); }
      await p.locator('.wxb').click(); const line = p.locator('.wxp .visits'); await line.scrollIntoViewIfNeeded(); const seen = await line.isVisible(); if (shots) await p.screenshot({ path: `${shots}/${name.replace(/\W+/g, '-')}-line.png` }); return { iso, seen };
    } });
    ok(!r.wrong.length, `${name}: no errors ${r.wrong.join(' | ')}`); ok(r.more.iso === (base === cf), `${name}: shared memory ${r.more.iso ? 'is' : 'is not'} allowed`); ok(r.more.seen, `${name}: the line stands beside the settings`);
    ok(r.got.length === 1 && r.got[0][0] === to && r.got[0][2], `${name}: one message (${r.got.length})`); if (r.got[0]) { const m = JSON.parse(r.got[0][1]); ok(fits(m), `${name}: it fits, ${r.got[0][1].length} bytes: ${r.got[0][1]}`); }
  }
  for (const [name, o] of [['turned off before', { init: () => localStorage.setItem('iran-scenes.visits', 'off') }], ['Do Not Track', { init: () => Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' }) }], ['Global Privacy Control', { init: () => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }) }], ['embedded', { q: '&embed=1' }],
    ['no storage', { init: () => { Storage.prototype.setItem = () => { throw new Error('no'); }; } }], ['turned off by its switch', { act: async (p) => { await p.locator('.wxb').click(); await p.locator('.visits button').click(); return p.locator('.visits button').getAttribute('aria-checked'); } }]]) {
    const r = await visit(name, gh, DESK, o); ok(!r.got.length, `${name}: nothing sent`); if (r.more) ok(r.more === 'false', `${name}: the switch shows it`);
  }
  // the main page
  for (const [n, size] of [['computer', DESK], ['phone', PHONE]]) { const c = await b.newContext(size), p = await c.newPage(); await p.goto(`${gh}/`); await p.waitForTimeout(2500); const l = p.locator('footer .visits'); ok(await l.count() === 1, `main page, ${n}: the line is there`);
    if (shots) { await p.screenshot({ path: `${shots}/home-${n}-top.png` }); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: `${shots}/home-${n}-line.png` }); }
    await l.locator('button').click(); ok(await p.evaluate(() => localStorage.getItem('iran-scenes.visits')) === 'off', `main page, ${n}: the switch is kept`); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `main page, ${n}: nothing wider than the page`); await c.close(); }
} finally { await b.close(); }
console.log(bad ? `${bad} BAD` : 'all as it should be'); process.exit(bad ? 1 : 0);
