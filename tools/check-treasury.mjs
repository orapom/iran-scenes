// Checks the treasury. Without an address: its rules as far as a program can (tools/treasury-rules.mjs): both languages, a source or `inferred`,
// pictures by day and night and not older than the thing's files, no id twice. Only warnings: it always ends well.
//   node tools/check-treasury.mjs
// With an address: opens every thing one after another, as a visitor stepping through does, and says what fails, what is slow and what freezes the page.
//   node tools/check-treasury.mjs http://localhost:8102 [beginning of an id ...]      needs Playwright and Chrome
// A line for each fault: errors on the console, more than 6 s until it stands there, a single halt of more than 1.5 s. At the end the memory before and after.
if (!process.argv[2]) {
  const [{ treasury }, { rules }, { listParts }] = await Promise.all([import('./treasury.mjs'), import('./treasury-rules.mjs'), import('./parts-list.mjs')]), halls = await treasury(listParts().parts), { faults, old } = rules(halls);
  for (const [id, w] of faults) console.log(`${id}: ${w}`); for (const id of old) console.log(`${id}: changed since its pictures were taken: node tools/make-treasury-pictures.mjs <address> ${id}, and look at them`);
  console.log(`treasury: ${halls.reduce((n, h) => n + h.things.length, 0)} things, ${faults.length} against the rules, ${old.length} changed since their pictures`); process.exit(0);
}
const { chromium } = await import('playwright');
const [base = 'http://localhost:8102', ...want] = process.argv.slice(2), b = await chromium.launch({ channel: process.env.SHOT_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }), said = []; p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) said.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => said.push(String(e).slice(0, 200)));
await p.goto(`${base}/treasury/?debug=1`); await p.waitForFunction(() => window.__treasury);
await p.evaluate(() => { window.__halt = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__halt = Math.max(window.__halt, e.duration); }).observe({ entryTypes: ['longtask'] }); });
const ids = (await p.evaluate(() => window.__treasury.order)).filter((i) => !want.length || want.some((w) => i.startsWith(w))), mem = () => p.evaluate(() => { window.gc?.(); return Math.round(performance.memory.usedJSHeapSize / 1e6); }), m0 = await mem(); let bad = 0; const T = [];
for (const id of ids) {
  said.length = 0; const r = await Promise.race([p.evaluate(async (i) => { window.__halt = 0; window.__opened = null; const t = performance.now(); await window.__treasury.open(i); const ms = performance.now() - t; await new Promise((q) => setTimeout(q, 250)); return { ms: Math.round(ms), halt: Math.round(window.__halt), ok: window.__opened === i, tex: window.__room?.renderer.info.memory.textures, geo: window.__room?.renderer.info.memory.geometries }; }, id), new Promise((q) => setTimeout(() => q({ ms: 60000, halt: 0, ok: false }), 60000))]);
  T.push(r.ms); if (!r.ok || said.length || r.ms > 6000 || r.halt > 1500) { bad++; console.log(id, r.ok ? '' : 'NOT OPENED', `${r.ms} ms, longest halt ${r.halt} ms`, [...new Set(said)].join(' | ')); }
}
const m1 = await mem(), info = await p.evaluate(() => window.__room.renderer.info.memory); await p.evaluate(() => window.__treasury.leave()); await p.waitForTimeout(1500); T.sort((x, y) => x - y);
console.log(`${ids.length} things, ${bad} with something to look at; to open: middle ${T[T.length >> 1]} ms, 9 of 10 under ${T[Math.floor(T.length * 0.9)]} ms; memory of scripts ${m0} MB at first, ${m1} after all, ${await mem()} after leaving; left on the graphics card at the end: ${info.textures} textures, ${info.geometries} geometries`);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0);
