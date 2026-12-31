// How long does the page stand still? The longest gap between two frames (ms) in each scene for: the first seconds after
// it opens, the first step into explore mode, the first jump inside, and the first change from day to night (inside, then
// back out), each the first time it happens (a fresh browser per scene, so no shader is ready beforehand).
//   node tools/check-freeze.mjs <base url> <scene ids, comma separated> [--wait 8 (seconds before the first step in; 1: at once)] [--mobile] [--era complete] [--shots <dir>]
// (shaders=0: as for a visitor, no error log is asked for each shader; a broken shader shows in shot.mjs, not here.)
// Prints one JSON line per scene: { id, open, enter, in: ms from the press to being in, inside, night, out, day: ms, ready: ms, programs: [before, after], why, errors }. `why` is the
// time spent (ms) in the graphics calls of each step: sh = shaders, tex = textures, buf = geometry, js = the rest of the
// longest frame. On a busy machine compare two builds in turn, not one number. Needs Playwright and Chrome.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d);
const wait = Number(val('--wait', 8)), shots = val('--shots', null), mobile = argv.includes('--mobile'), era = val('--era', null), [base, ids] = argv.filter((a) => !a.startsWith('--'));
if (shots) mkdirSync(shots, { recursive: true });
// where "inside" is: the site map's room of this name, else its first built room or hall
const ROOM = { 'alaeddin-hossein-shrine': 'tomb', 'imam-ali-shrine': 'tomb', 'persepolis-site': 'apadana-hall', 'saadabad-palace': 'wp-hall', 'golestan-palace': 'ayineh', 'prophets-mosque': 'rawdah' };
for (const id of ids.split(',')) {
  let to = null;
  try { const { sitemap } = await import(pathToFileURL(`src/scenes/${id}/sitemap.js`)); const A = sitemap.areas.filter((a) => a.built && a.goto); to = (A.find((a) => a.id === ROOM[id]) || A.find((a) => /room|hall/.test(a.kind)) || A[0])?.goto; } catch {}
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] });
  const page = await browser.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errors.push(m.text()); });
  await page.addInitScript(() => {
    const W = window.__why = { sh: 0, tex: 0, buf: 0 }, P = WebGL2RenderingContext.prototype;
    for (const [k, names] of Object.entries({ sh: ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getUniformLocation', 'getActiveUniform', 'getActiveAttrib'], tex: ['texImage2D', 'texSubImage2D', 'texStorage2D', 'generateMipmap', 'texImage3D', 'texSubImage3D'], buf: ['bufferData', 'bufferSubData'] }))
      for (const n of names) { const f = P[n]; if (f) P[n] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { W[k] += performance.now() - t; } }; }
    const F = window.__gap = { max: 0, last: 0, at: null, prev: { ...W } };
    const tick = () => { const now = performance.now(), d = now - F.last; if (F.last && d > F.max) { F.max = d; F.at = Object.fromEntries(Object.keys(W).map((k) => [k, Math.round(W[k] - F.prev[k])])); F.at.js = Math.max(0, Math.round(d - F.at.sh - F.at.tex - F.at.buf)); } F.last = now; F.prev = { ...W }; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    window.__take = () => { const r = { ms: Math.round(F.max), at: F.at }; F.max = 0; F.at = null; return r; };
  });
  const out = { id, ...(era ? { era } : {}) }, why = {};
  const step = async (name, fn, s) => { await page.evaluate(() => window.__take()); if (fn) await page.evaluate(fn[0], fn[1]); await page.waitForTimeout(s * 1000); const r = await page.evaluate(() => window.__take()); out[name] = r.ms; why[name] = r.at; };
  const pic = async (n) => { if (!shots) return; const u = await page.evaluate(() => { window.__view.frame(); return document.querySelector('canvas.scene3d').toDataURL('image/jpeg', 0.85); }); writeFileSync(`${shots}/${id}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); };
  try {
    const t0 = Date.now(); await page.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=12:00&shaders=0${era ? `&era=${era}` : ''}`);
    await page.waitForFunction(() => window.__view, null, { timeout: 120000 }); out.ready = Date.now() - t0;
    const programs = () => page.evaluate(() => window.__view.renderer.info.programs.length), n0 = await programs();
    await step('open', null, wait); await page.waitForFunction(() => (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await pic('open');
    const night = [() => document.querySelector('.btn.theme').click()];
    if (await page.evaluate(() => !!window.__view.explore)) {
      await step('enter', [() => { const e = window.__view.explore, t = performance.now(); window.__in = null; if (e.start && !/[?&]at-once/.test(location.search)) e.start().then(() => { window.__in = Math.round(performance.now() - t); }); else { e.enter(); window.__in = Math.round(performance.now() - t); } }], 4);
      await page.waitForFunction(() => window.__in != null, null, { timeout: 60000 }); out.in = await page.evaluate(() => window.__in);   // from the press of the button to being in
      if (to) await step('inside', [(g) => window.__view.explore.goto(g.pos, g.yaw || 0, g.pitch || 0, { fly: g.fly, level: g.level }), to], 6); await pic('inside');
      await step('night', night, 5); await pic('inside-night');
      await step('out', [() => window.__view.explore.exit()], 5); await pic('night');
    } else await step('night', night, 5);
    await step('day', night, 4);
    out.programs = [n0, await programs()]; out.warm = await page.evaluate(() => window.__view.warm?.info());
  } catch (e) { out.failed = String(e).slice(0, 160); }
  console.log(JSON.stringify({ ...out, why, errors })); await browser.close();
}
