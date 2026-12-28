// The account pages with real clicks, in a browser (needs Playwright and Chrome, and a served build: node tools/serve.mjs 8167 <dist> --gzip).
//   node tools/check-about-clicks.mjs http://localhost:8167 <id ...>       every step in Persian and in English; exit code 1 when one fails
// number -> its reference -> the button -> exactly that number (also with the browser's Back) · the button gone for good after scrolling · a click on the map -> the part that speaks of it · scrolling through
// all parts -> each time its areas marked, in its state, and nothing marked elsewhere · still when nothing moves · the other language at the same paragraph · the text's first picture on a phone, console clean
let chromium; try { ({ chromium } = await import('playwright')); } catch { console.error('needs Playwright: npm i --no-save playwright'); process.exit(2); }
const [base, ...ids] = process.argv.slice(2); if (!ids.length) { console.error('usage: node tools/check-about-clicks.mjs <base url> <id ...>'); process.exit(2); }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const still = async (p) => { await p.waitForTimeout(120); await p.waitForFunction(() => !window.__about?.jumping, null, { timeout: 8000 }); await p.waitForTimeout(80); };
for (const id of ids) for (const l of ['fa', 'en']) {
  console.log(`${id} ${l}`); const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), err = []; p.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); }); p.on('pageerror', (e) => err.push(String(e)));
  await p.goto(`${base}/${id}/about/${l === 'en' ? 'en/' : ''}?debug`); await p.waitForFunction(() => window.__about && (window.__about.map || document.body.classList.contains('nomap')), null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const top = (s) => p.evaluate((q) => document.querySelector(q)?.getBoundingClientRect().top ?? null, s), cites = await p.$$eval('.c', (A) => A.map((a) => a.id)), hasMap = await p.evaluate(() => !!window.__about.map);
  // ---- to a reference and back
  let n = 0, m = 0; const pick = cites.length ? [0.1, 0.35, 0.5, 0.75, 0.93].map((q) => cites[Math.floor(q * cites.length)]) : [];
  for (const [k, cid] of pick.entries()) {
    await p.evaluate((q) => { document.getElementById(q).scrollIntoView({ block: 'center' }); scrollBy(0, 37); }, cid); await p.waitForTimeout(150); const t0 = await top(`#${cid}`); await p.click(`#${cid}`); await still(p);
    const at = await p.evaluate(() => { const r = document.querySelector('.ret'); return r && { li: r.parentElement.id, y: r.getBoundingClientRect().top, w: r.offsetWidth, n: document.querySelectorAll('.ret').length }; });
    if (at?.li === `r${cid.slice(1).split('-')[0]}` && at.y > 50 && at.y < 850 && at.w >= 40 && at.n === 1) n++; if (k % 2) await p.goBack(); else await p.click('.ret'); await still(p); await p.waitForTimeout(150);
    const t1 = await top(`#${cid}`), left = await p.$('.ret'), f = await p.evaluate(() => document.activeElement?.id); if (Math.abs(t1 - t0) < 3 && !left && f === cid) m++; else console.log(`       ${cid}: ${t0} -> ${t1}, button ${left ? 'still there' : 'gone'}, focus ${f}`);
  }
  if (pick.length) {
    say(n === 5, `${n} of 5 numbers led to their reference, with the button in sight`); say(m === 5, `${m} of 5 came back to exactly the same number (button and Back in turn)`);
    await p.evaluate((q) => document.getElementById(q).scrollIntoView({ block: 'center' }), pick[2]); await p.waitForTimeout(100); await p.click(`#${pick[2]}`); await still(p); await p.mouse.move(l === 'fa' ? 1000 : 400, 450); await p.mouse.wheel(0, 1500); await p.waitForTimeout(400); const g1 = !(await p.$('.ret')); await p.mouse.wheel(0, -1500); await p.waitForTimeout(400); say(g1 && !(await p.$('.ret')), 'the button is gone after scrolling, and stays gone');
  }
  if (await p.$('main .sec p .g')) { await p.evaluate(() => document.querySelector('main .sec p .g').scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); await p.hover('main .sec p .g'); say(await p.evaluate(() => { const s = document.querySelector('.say'), g = document.querySelector('main .sec p .g'); return !!s && s.textContent.startsWith(g.textContent) && s.textContent.length > g.textContent.length + 10; }), 'a mark says its word and what it means'); await p.mouse.move(2, 2); }
  // ---- the map
  if (hasMap) {
    const parts = await p.$$eval('main [data-part]', (A) => A.filter((e) => !e.querySelector('.state')).map((e) => ({ id: e.id, part: e.dataset.part, era: e.dataset.era || null }))), D = await p.evaluate(() => JSON.parse(document.getElementById('about-data').textContent)); let ok = 0;
    for (const s of parts) {
      await p.evaluate((q) => scrollBy(0, document.getElementById(q).getBoundingClientRect().top - 120), s.id); await p.waitForTimeout(700); await p.waitForFunction((q) => window.__about.map.key.startsWith(q), `${s.part}|`, { timeout: 4000 }).catch(() => 0); await p.waitForTimeout(250);
      const r = await p.evaluate(() => ({ cur: window.__about.cur, key: window.__about.map.key, shown: window.__about.map.panel.shown, all: window.__about.map.panel.data.areas.map((a) => a.id) })), P = D.parts.find((q) => q.id === s.part), re = P.areas.map((a) => new RegExp(`^${a.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)), want = r.all.filter((a) => re.some((x) => x.test(a)));
      if (r.cur === s.id && r.key === `${s.part}|${s.era || (r.key.split('|')[1])}` && want.join() === r.shown.join()) ok++; else console.log(`       ${s.id}: reads ${r.cur}, map ${r.key}, ${r.shown.length} of ${want.length} marked`);
    }
    if (parts.length) say(ok === parts.length, `${ok} of ${parts.length} parts and states: the map marks their areas in their state`);
    await p.evaluate(() => { const e = document.getElementById('missing') || document.getElementById('sources'); scrollBy(0, e.getBoundingClientRect().top - 120); }); await p.waitForTimeout(1600); say(await p.evaluate(() => window.__about.map.panel.shown.length === 0 && window.__about.map.key.startsWith('|')), 'elsewhere the whole map, nothing marked');
    await p.waitForTimeout(900); say(!(await p.evaluate(() => window.__about.map.panel.running)), 'the map is still when nothing moves');
    // clicks on the flat plan and on the 3D map: the area under the pointer, asked of the map itself
    let hit = 0, tried = 0; for (const from of [0.05, 0.25, 0.45, 0.65, 0.85]) {
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1700); const q = await p.evaluate((f) => {   // the first area from here on whose middle is in sight and is what lies under the pointer there
        const v = window.__about.map.panel.deep; if (!v) return null; const r = v.canvas.getBoundingClientRect(), A = v.M.areas; for (let k = 0; k < A.length; k++) { const i = (k + Math.floor(f * A.length)) % A.length, [x, y, ok] = v.project(...v.model.spot(i)); if (!ok || x < 5 || y < 5 || x > r.width - 5 || y > r.height - 5) continue; const n = v.labels.at(x, y), j = n >= 0 ? n : v.hit(x, y).i; if (j < 0 || document.elementFromPoint(r.left + x, r.top + y) !== v.canvas) continue; return { x: r.left + x, y: r.top + y, id: A[j].id, to: window.__about.map.leads(A[j].id) }; } return null; }, from); if (!q) continue; tried++;
      await p.mouse.click(q.x, q.y); await still(p); const y = await top(`#${q.to}`); if (y != null && y > 0 && y < 300) hit++; else console.log(`       ${q.id} -> #${q.to}: at ${y}`);
    }
    say(tried > 0 && hit === tried, `${hit} of ${tried} clicks on the map led to the part that speaks of the place`);
  }
  // ---- the language
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.4)); await p.waitForTimeout(300); const k0 = await p.evaluate(() => { for (const e of document.querySelectorAll('main [data-k]')) { const r = e.getBoundingClientRect(); if (r.height && r.bottom > 60) return [e.dataset.k, r.top]; } });
  await p.click(`.lang a[hreflang=${l === 'fa' ? 'en' : 'fa'}]`); await p.waitForFunction((x) => document.documentElement.lang === x && window.__about, l === 'fa' ? 'en' : 'fa').catch(() => 0); if (!(await p.evaluate(() => !!window.__about))) await p.waitForTimeout(500); await p.waitForTimeout(1200);
  const k1 = await p.evaluate((k) => document.querySelector(`[data-k="${CSS.escape(k)}"]`)?.getBoundingClientRect().top, k0[0]); const end = await p.evaluate(() => scrollY + innerHeight > document.documentElement.scrollHeight - 3);   // (a short page may end before the paragraph is as high)
  say(k1 != null && (Math.abs(k1 - k0[1]) < 4 || (end && k1 > 0 && k1 < 900)), `the other language opens at the same paragraph (${k0[0]}: ${Math.round(k0[1])} -> ${Math.round(k1)})`); say((await p.evaluate(() => localStorage.getItem('iran-scenes.lang'))) === (l === 'fa' ? 'en' : 'fa'), 'the language is remembered'); say(!err.length, `console clean ${err.slice(0, 2).join(' | ')}`); await c.close();
  // ---- a phone: a slow processor and a middling line
  const f = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), q = await f.newPage(), s = await f.newCDPSession(q), asked = []; q.on('request', (r) => asked.push(r.url())); await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 1.1e6, uploadThroughput: 5e5 }); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await q.goto(`${base}/${id}/about/${l === 'en' ? 'en/' : ''}?debug`); await q.waitForTimeout(1500); const fcp = await q.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime); say(fcp < 1000, `phone: text after ${Math.round(fcp)} ms`); say(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone: nothing wider than the screen'); say(asked.length < 12 && !asked.some((u) => /about-map|sitemap|view3d/.test(u)), `phone: ${asked.length} files, the map not among them`);
  const slow = await q.evaluate(async () => { let worst = 0, n = 0, sum = 0, last = performance.now(); for (let i = 0; i < 90; i++) { scrollBy(0, 120); await new Promise((r) => requestAnimationFrame(r)); const t = performance.now(); if (i > 3) { worst = Math.max(worst, t - last); sum += t - last; n++; } last = t; } return [sum / n, worst]; }); say(slow[0] < 20, `phone: scrolling ${slow[0].toFixed(1)} ms a picture, worst ${slow[1].toFixed(0)}`);
  await s.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await q.tap('.where'); await q.waitForTimeout(hasMap ? 5000 : 500); say(await q.evaluate((m) => document.getElementById('side').classList.contains('up') && (!m || !!window.__about.map?.panel), hasMap), 'phone: the sheet opens with the map'); await q.tap('.toc a[href="#sources"]'); await still(q); const y = await q.evaluate(() => [document.getElementById('sources').getBoundingClientRect().top, document.getElementById('side').classList.contains('up')]); say(y[0] > 0 && y[0] < 200 && !y[1], 'phone: a line of the contents closes it and leads there'); await f.close();
}
await b.close(); console.log(bad ? `${bad} FAILED` : 'all well'); process.exit(bad ? 1 : 0);
