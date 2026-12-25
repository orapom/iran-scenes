// Switching today / complete on a phone (an emulated one; src/pages/scene.js reopen()): there the page opens again. There and back twice, standing on
// foot in up to three places of the site map (inside where it can) and flying: same place, same look, same hour, no error; how long, the longest
// stop, memory; and the picture after the switch against the same place opened straight away (?era=, a jump).
//   node tools/check-era-phone.mjs <base url> <id>[,<id>...] [--cpu 4] [--pics folder] [--spots 2]
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), cpu = +val('--cpu', 4), pics = val('--pics'), spots = +val('--spots', 2), [base, list] = argv;
if (!list) { console.log('node tools/check-era-phone.mjs <base url> <ids>'); process.exit(2); } if (pics) mkdirSync(pics, { recursive: true });
let bad = 0;
for (const id of list.split(',')) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
  try {
    const p = await b.newPage({ viewport: { width: 393, height: 705 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), er = [];
    p.on('pageerror', (e) => er.push(e.message.slice(0, 160))); p.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 160)));
    // the longest stop of each page, and whether the set view was ever on show after a switch
    await p.addInitScript(() => { let last = performance.now(); window.__stop = 0; const f = () => { const n = performance.now(); window.__stop = Math.max(window.__stop, n - last); last = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    const up = () => p.waitForFunction(() => window.__view && window.__setEra && window.__sitemap && !document.getElementById('ld'), null, { timeout: 240000 });
    const still = (s) => p.evaluate(async (s) => { const v = window.__view; let had = -1, since = performance.now(); const t = since; while ((performance.now() - since < s * 1000) && performance.now() - t < 60000) { let n = 0; v.scene.traverse(() => n++); if (n !== had) { had = n; since = performance.now(); } await new Promise((r) => setTimeout(r, 100)); } }, s);
    const at = () => p.evaluate(() => { const v = window.__view, a = v.explore.at(), i = v.renderer.info.memory; return { era: v.era, state: v.explore.state, x: a.p.x, y: a.p.y, z: a.p.z, yaw: a.yaw, pitch: a.pitch, fly: a.fly, level: a.level, hour: window.__clock?.get?.()?.toString?.(), heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576), tex: i.textures, stop: Math.round(window.__stop) }; });
    const shot = async (n) => { if (pics) writeFileSync(`${pics}/${id}-${n}.jpg`, Buffer.from((await p.evaluate(() => { window.__view.frame(); return document.querySelector('canvas.scene3d').toDataURL('image/jpeg', 0.85); })).split(',')[1], 'base64')); };
    await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=15:00`); await up();
    const eras = await p.evaluate(() => window.__view.eras || [...document.querySelectorAll('.era button')].map((x) => x.dataset.era)); await p.evaluate(() => window.__view.explore.start());
    const go = await p.evaluate((n) => { const m = window.__sitemap.data || window.__sitemap.M, all = (m.areas || []).filter((a) => a.built && a.go?.pos).sort((a, c) => (c.inside ? 1 : 0) - (a.inside ? 1 : 0)); return Array.from({ length: Math.min(n, all.length) }, (_, i) => { const a = all[Math.floor(i * all.length / n)]; return { ...a.go, name: a.name?.en }; }); }, spots);
    go.push({ name: 'flying', up: true });
    for (const [k, g] of go.entries()) {
      await p.evaluate((g) => { const e = window.__view.explore; if (g.up) e.setFly(true); else e.goto(g.pos, g.yaw || 0, g.pitch || 0, { fly: g.fly, level: g.level }); }, g); await p.waitForTimeout(3000); await still(3);
      for (let turn = 0; turn < 2; turn++) {
        const a = await at(), to = eras.find((e) => e !== a.era), t0 = Date.now(); await shot(`${k}-${turn}-before-${a.era}`);
        const nav = p.waitForNavigation({ timeout: 60000 }).catch(() => null); await p.evaluate((e) => { setTimeout(() => window.__setEra(e), 30); }, to); await nav; await up(); const ms = Date.now() - t0, first = await at(); await still(2); const c = await at(); await shot(`${k}-${turn}-after-${c.era}`);
        const d = Math.hypot(a.x - c.x, a.z - c.z, a.fly ? a.y - c.y : 0), ok = first.state === 'on' && c.era === to && c.fly === a.fly && d < 1.5 && Math.abs(a.yaw - c.yaw) < 0.02 && Math.abs(a.pitch - c.pitch) < 0.02 && a.hour === c.hour; if (!ok) bad++;
        console.log(`${ok ? 'ok ' : 'BAD'} ${id}, ${g.name}: to ${to} in ${(ms / 1000).toFixed(1)} s, longest stop ${c.stop} ms, moved ${d.toFixed(2)} m${a.fly ? '' : `, ground ${(c.y - a.y).toFixed(2)} m`}, open at once in place: ${first.state === 'on'}, heap ${c.heap} MB, textures ${c.tex}${ok ? '' : ` ${JSON.stringify([a, c])}`}`);
      }
    }
    console.log(`${id}: errors ${er.length} ${er.slice(0, 3).join(' | ')}`); bad += er.length;
  } catch (e) { bad++; console.log('BAD', id, String(e).slice(0, 200)); }
  await b.close();
}
process.exit(bad ? 1 : 0);
