// A scene through the hours of a day, one row a build: does the light go with the sun, do shadows fall away from it, does nothing jump at dusk?
//   node tools/day-sheet.mjs <id> <out.jpg> <base url> [<base url 2>] [--hours 6.5,8,10,12,15,17,18.5,22] [--date 2026-12-24] [--mobile] [--at x,y,z,yaw,pitch] [--era complete] [--drag 6-20]
// --drag: also the clock pulled through those hours in 8 s: the longest gap between two pictures and the largest jump in the picture's mean brightness (0-255).
// Prints a JSON line per build: the light's direction (compass bearing by the site map's `north`, height) and strength beside the real sun's or moon's, and console errors.
import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const hours = val('--hours', '6.5,8,10,12,15,17,18.5,22').split(',').map(Number), date = val('--date', '2026-12-24'), at = val('--at', '')?.split(',').map(Number), era = val('--era', ''), drag = val('--drag', ''), mobile = flag('--mobile'), [id, out, ...bases] = argv;
let north = null; try { north = (await import(pathToFileURL(`src/scenes/${id}/sitemap.js`))).sitemap.north; } catch { /* none: bearings by the scene's -z */ }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), rows = [];
for (const base of bases) {
  const p = await b.newPage({ ...(mobile ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }), deviceScaleFactor: mobile ? 2 : 1 }), err = [];
  p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) err.push(m.text().slice(0, 200)); });
  await p.goto(`${base}/${id}/?debug=1&date=${date}&time=12:00${era ? '&era=' + era : ''}`); await p.waitForFunction(() => window.__view && window.__clock && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 180000 }); await p.waitForTimeout(3000); await p.evaluate(() => Promise.race([window.__view.ready, new Promise((r) => setTimeout(r, 40000))]));
  if (at.length > 1) { await p.evaluate(async ([x, y, z, a, q]) => { const e = window.__view.explore, R = Math.PI / 180; await e.start(); e.goto([x, y, z], a * R, q * R); }, at); await p.waitForTimeout(6000); }
  const r = await p.evaluate(async ({ hours, north }) => {
    const v = window.__view, out = [], w = (ms) => new Promise((f) => setTimeout(f, ms)), hhmm = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
    for (const h of hours) {
      window.__clock.pause?.(); window.__clock.set({ time: hhmm(h), minutes: h * 60 }); await w(700); for (let i = 0; i < 3; i++) v.frame();
      const c = document.querySelector('canvas.scene3d'), k = document.createElement('canvas'); k.width = c.width / 2; k.height = c.height / 2; k.getContext('2d').drawImage(c, 0, 0, k.width, k.height);
      let best = null, m = 0.001; v.scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && o.visible && o.intensity > m) { m = o.intensity; best = o; } });
      const s = v.skyState, deg = 180 / Math.PI, o = { h: hhmm(h), sun: [Math.round(s.sunAz), Math.round(s.sunAlt)], moon: [Math.round(s.moonAz), Math.round(s.moonAlt)] };
      if (best) { best.updateWorldMatrix(true, false); best.target.updateWorldMatrix(true, false); const a = best.matrixWorld.elements, t = best.target.matrixWorld.elements, d = [a[12] - t[12], a[13] - t[13], a[14] - t[14]]; o.light = [Math.round((Math.atan2(d[0], -d[2]) * deg + (north ?? 0) + 720) % 360), Math.round(Math.atan2(d[1], Math.hypot(d[0], d[2])) * deg), +best.intensity.toFixed(2)]; }
      out.push([k.toDataURL('image/jpeg', 0.85), o]);
    }
    return out;
  }, { hours, north });
  let pulled = null; if (drag) { const [h0, h1] = drag.split('-').map(Number); pulled = await p.evaluate(async ([h0, h1]) => { const v = window.__view, c = document.querySelector('canvas.scene3d'), k = document.createElement('canvas'), g = k.getContext('2d', { willReadFrequently: true }); k.width = 64; k.height = 40; const t0 = performance.now(); let last = t0, gap = 0, was = null, jump = 0, when = 0;
    for (;;) { await new Promise((f) => requestAnimationFrame(f)); const n = performance.now(), e = (n - t0) / 8000; if (e >= 1) break; const h = h0 + (h1 - h0) * e; window.__clock.set({ minutes: h * 60 }); v.frame(); g.drawImage(c, 0, 0, 64, 40); const d = g.getImageData(0, 0, 64, 40).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; s /= 7680; if (was !== null && Math.abs(s - was) > jump) { jump = Math.abs(s - was); when = h; } was = s; gap = Math.max(gap, n - last); last = n; } return { gap: Math.round(gap), jump: +jump.toFixed(1), at: +when.toFixed(1) }; }, [h0, h1]); }
  rows.push(r.map((q) => q[0])); console.log(JSON.stringify({ id, base: base.slice(-4), hours: r.map((q) => q[1]), ...(pulled ? { drag: pulled } : {}), errors: err })); await p.close();
}
const p = await b.newPage(), jpg = await p.evaluate(async ({ rows, hours }) => {
  const I = await Promise.all(rows.map((r) => Promise.all(r.map(async (s) => { const m = new Image(); m.src = s; await m.decode(); return m; })))), per = hours.length > 4 ? Math.ceil(hours.length / 2) : hours.length, w = 480, h = Math.round(w * I[0][0].height / I[0][0].width), lines = Math.ceil(hours.length / per), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = per * w; c.height = lines * rows.length * h; g.font = '20px sans-serif';
  I.forEach((r, k) => r.forEach((m, i) => { const x = (i % per) * w, y = (Math.floor(i / per) * rows.length + k) * h; g.drawImage(m, x, y, w, h); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 4; const t = `${rows.length > 1 ? k + 1 + '  ' : ''}${hours[i]} h`; g.strokeText(t, x + 8, y + 24); g.fillText(t, x + 8, y + 24); })); return c.toDataURL('image/jpeg', 0.88);
}, { rows, hours }); writeFileSync(out, Buffer.from(jpg.split(',')[1], 'base64')); await b.close();
