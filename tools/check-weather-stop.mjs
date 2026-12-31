// How long does the page stand still when the weather changes? (the longest gap between two frames, ms; the sum of those over 120 ms)
//   node tools/check-weather-stop.mjs <base url> <scene ids, comma separated> [--seq rain,snow,mist,fair,rain] [--time 12:00] [--walk] [--mobile] [--era complete] [--shots <dir>]
// One JSON line per scene: { id, idle, steps: [weather, longest, sum, ms until it was in (the first one waits for its shaders)], programs, errors }.
// A fresh browser for each scene, so no shader is ready. --shots: a picture of each weather, still and without chance, to compare two builds.
// Needs Playwright and Chrome.
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs'; import { loadavg } from 'node:os';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const seq = val('--seq', 'rain,snow,mist,fair,rain'), time = val('--time', '12:00'), era = val('--era', ''), shots = val('--shots', null), walk = flag('--walk'), mobile = flag('--mobile'), [base, ids] = argv; if (shots) mkdirSync(shots, { recursive: true });
for (const id of ids.split(',')) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] }), errors = [];
  try {
    const p = await b.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 300))); p.on('console', (m) => { if ((m.type() === 'error' || /weather shaders|warm-up/.test(m.text())) && !/favicon/.test(m.location().url)) errors.push(m.text().slice(0, 300)); });
    await p.goto(`${base}/${id}/?debug=1&time=${time}&date=2026-12-23${era && '&era=' + era}`, { timeout: 120000 }); await p.waitForFunction(() => window.__view && window.__clock && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(6000);
    const r = await p.evaluate(async ([seq, walk, shots]) => {
      const v = window.__view, wait = (s) => new Promise((f) => setTimeout(f, s)), n0 = v.renderer.info.programs.length, steps = [], pics = []; let key = null;
      if (walk && v.explore) { await v.explore.start(); await wait(1500); key = (on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW', bubbles: true, cancelable: true })); }
      const watch = () => { const o = { max: 0, sum: 0, on: true }; let last = performance.now(); const k = () => { const n = performance.now(), d = n - last; last = n; o.max = Math.max(o.max, d); if (d > 120) o.sum += d; if (o.on) requestAnimationFrame(k); }; requestAnimationFrame(k); return o; };
      let o = watch(); await wait(3000); o.on = false; const idle = Math.round(o.max);
      for (const w of seq.split(',')) {
        o = watch(); const t = performance.now(); key?.(true); window.__clock.set({ weather: w }); await wait(250); while (window.__clock.get().waiting && performance.now() - t < 120000) await wait(50); const inn = Math.round(performance.now() - t); await wait(4500); key?.(false); o.on = false;
        steps.push([w, Math.round(o.max), Math.round(o.sum), inn]); if (shots) { v.frame(); pics.push([w, document.querySelector('canvas.scene3d').toDataURL('image/jpeg', 0.9)]); }
      }
      return { idle, steps, programs: [n0, v.renderer.info.programs.length], pics };
    }, [seq, walk, !!shots]);
    r.pics.forEach(([w, u], k) => writeFileSync(`${shots}/${id}-${k}-${w}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); delete r.pics;
    console.log(JSON.stringify({ id, ...r, load: Math.round(loadavg()[0]), errors: [...new Set(errors)] }));
  } catch (e) { console.log(JSON.stringify({ id, failed: String(e).slice(0, 200), errors })); } await b.close();
}
