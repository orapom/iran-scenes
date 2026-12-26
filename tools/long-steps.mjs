// Which steps of a scene's build hold the page longest, and which functions ran in them (a phone's frame, the computer's own speed: over 125 ms here is over half a second on a phone).
//   PLAIN=1 OUT=dist-plain node tools/build.mjs; serve it; node tools/long-steps.mjs <base url> <id> [<id> ...]
import { chromium } from 'playwright'; const [base, ...ids] = process.argv.slice(2);
for (const id of ids) { const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', (e) => console.log(id, 'ERROR', String(e).slice(0, 200)));
  await p.addInitScript(() => { const L = window.__steps = []; window.__took = (k, ms) => { if (k === 'scene build') { const e = performance.now(); L.push([ms, e]); if (ms > 90) performance.measure('step', { start: e - ms, end: e }); } }; });
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); await c.send('Profiler.start');
  try { await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__loadTimes, null, { timeout: 120000 }); } catch { console.log(id, 'FAILED'); await b.close(); continue; }
  const { profile: P } = await c.send('Profiler.stop'), st = await p.evaluate(() => ({ s: window.__steps, now: performance.now() })), by = new Map(P.nodes.map((n) => [n.id, n])); for (const n of P.nodes) for (const k of n.children || []) by.get(k).up = n;
  const off = P.endTime / 1000 - st.now; let t = P.startTime / 1000; const at = P.samples.map((s, i) => [t += P.timeDeltas[i] / 1000, s, P.timeDeltas[i] / 1000]);
  console.log(`${id}: ${st.s.length} steps, longest ${st.s.map((x) => Math.round(x[0])).sort((a, b) => b - a).slice(0, 8).join(' ')}`);
  for (const [ms, e] of st.s.filter((x) => x[0] > 110).sort((a, b) => b[0] - a[0]).slice(0, 6)) { const T = {}; for (const [q, s, d] of at) { const u = q - off; if (u < e - ms || u > e) continue; const seen = new Set(); for (let n = by.get(s); n; n = n.up) { const f = n.callFrame.functionName; if (f && !seen.has(f)) { seen.add(f); T[f] = (T[f] || 0) + d; } } }
    console.log(`   ${Math.round(ms)}: ${Object.entries(T).sort((a, b) => b[1] - a[1]).filter(([k]) => !/^\(root\)|^next$|^build$|mount|^\(anon/.test(k)).slice(0, 9).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')}`); }
  await b.close(); }
