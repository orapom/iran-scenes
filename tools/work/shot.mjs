// shot.mjs: screenshot a scene headless, WebGL included (the canvas is read after drawing frames by hand), and print
// its frame time, start-up time and console errors as one JSON line.
//   node tools/work/shot.mjs <url> <out.jpg> [--mobile] [--frames N] [--shoot] [--4k] [--zoom N] [--era name] [--at x,y,z,yaw,pitch]
//   <url> like http://localhost:8102/damavand/?theme=night  (debug=1 is added)
//   --mobile: 375x812 phone at DPR 2; default 1280x800 at DPR 2; --4k: 3840x2160 picture (frame ms then is not the
//   budget measure); --shoot: a shooting star now; --zoom N: the scene's zoom step N.
//   --era complete: that state of a scene which has two (as &era= in the address).
//   --at x,y,z,yaw,pitch: from a spot inside the place, in explore mode: metres, then degrees (yaw 0 looks along -z, 90 along -x, as the
//   site map's goto in radians; pitch up is positive). y is the eye's height: near the ground one stands there, higher up one flies
//   (--fly forces it); `--at x,z` stands on the first floor. Printed: "at", where the eye really is, and the floor.
//   --gpu: also the GPU's own time per frame (gpuMs: least and median of 40), which other programs' load disturbs less
//   than frameMs. Also printed: draw calls and triangles of the last pass, and the machine's load average.
//   startupMs and frameMs follow the machine's load, which is printed beside them: compare two builds in one run, not two days.
//   A place whose inside is built some seconds after the start reads too slow in the default 4 frames, 1.5 s in: --frames 60 or more.
//   SHOT_TIMEOUT: seconds to wait for the scene (default 90), and then for its late parts (src/lib/ready.js); "ready": false
//   and "pending" in what is printed: these had not come by then, and are missing in the picture.
//   "black": true and exit code 3: nothing was drawn; never judge or publish by such a picture.
// Needs Playwright and Chrome: npm i --no-save playwright   (not a dependency of the site build)
let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  console.error('shot.mjs needs Playwright: run  npm i --no-save playwright  in the repo'); process.exit(2);
}
const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/work/shot.mjs <url> <out.jpg> [--mobile] [--frames N] [--shoot] [--4k] [--zoom N]'); process.exit(2); }
const mobile = rest.includes('--mobile'), shoot = rest.includes('--shoot'), k4 = rest.includes('--4k'), gpu = rest.includes('--gpu');
const val = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : null), era = val('--era'), at = val('--at')?.split(',').map(Number) || null, flyAt = rest.includes('--fly');
if (at && (at.length < 2 || at.some(Number.isNaN))) { console.error('--at x,y,z,yaw,pitch  or  --at x,z'); process.exit(2); }
const zoomN = rest.includes('--zoom') ? Number(rest[rest.indexOf('--zoom') + 1]) : 0;
const frames = Number(rest[rest.indexOf('--frames') + 1]) || 4;
const browser = await chromium.launch({ channel: process.env.SHOT_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : k4 ? { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const t0 = Date.now();
const u = new URL(url); if (!u.searchParams.has('debug')) u.searchParams.set('debug', '1'); if (era) u.searchParams.set('era', era);
await page.goto(u.href.replace(/%3A/g, ':'));
await page.waitForFunction(() => window.__view, null, { timeout: (Number(process.env.SHOT_TIMEOUT) || 90) * 1000 });
const startup = Date.now() - t0;
// (window.__view is there before the first picture: until the loading bar goes, nothing is drawn on the screen and a picture taken by hand is black)
await page.waitForFunction(() => !window.__ld || window.__ld.stage === 'done', null, { timeout: (Number(process.env.SHOT_TIMEOUT) || 90) * 1000 });
await page.waitForTimeout(1500);
let stood = null;
if (at) {
  stood = await page.evaluate(async ({ at, fly }) => {
    const e = window.__view.explore; if (!e) return null; const R = Math.PI / 180, two = at.length === 2;
    await e.start?.(); if (e.state !== 'on') e.enter();
    e.goto(two ? [at[0], null, at[1]] : at.slice(0, 3), (at[3] || 0) * R, (at[4] || 0) * R, fly ? { fly: true } : {});
    let a = null, calm = 0; for (let i = 0; i < 80 && calm < 3; i++) { await new Promise((r) => setTimeout(r, 200)); const b = JSON.stringify(e.info().pos); calm = b === a ? calm + 1 : 0; a = b; }   // (the flight there, then parts that load near it)
    await new Promise((r) => setTimeout(r, 1500)); const i = e.info(); return { pos: i.pos, level: i.level, fly: i.fly };
  }, { at, fly: flyAt });
  if (!stood) { console.error('this scene has no explore mode: --at needs it'); await browser.close(); process.exit(1); }
}
const limit = (Number(process.env.SHOT_TIMEOUT) || 90) * 1000;
const late = await page.evaluate((ms) => { const v = window.__view; return v.pending ? Promise.race([v.ready.then(() => []), new Promise((r) => setTimeout(() => r(v.pending()), ms))]) : []; }, limit);
const res = await page.evaluate(async ({ frames, shoot, k4, zoomN, gpu }) => {
  const v = window.__view; if (shoot) v.sky.shootNow(); if (zoomN) v.setZoom(zoomN);
  let ms = 0; for (let i = 0; i < frames; i++) ms += v.frame(); ms /= frames;
  let gpuMs = null; const R = v.renderer, gl = R?.getContext(), ext = gpu && gl?.getExtension('EXT_disjoint_timer_query_webgl2');
  if (ext) {
    const qs = [], t = []; for (let i = 0; i < 40; i++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); v.frame(); gl.endQuery(ext.TIME_ELAPSED_EXT); qs.push(q); }
    for (const q of qs) { let n = 0; while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && n++ < 200) await new Promise((r) => setTimeout(r, 5));
      if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && !gl.getParameter(ext.GPU_DISJOINT_EXT)) t.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); }
    t.sort((a, b) => a - b); if (t.length) gpuMs = { min: +t[0].toFixed(2), median: +t[t.length >> 1].toFixed(2) };
  }
  v.frame(); const c = document.querySelector('canvas.scene3d');
  const url = c.toDataURL('image/jpeg', k4 ? 0.95 : 0.9), k = document.createElement('canvas'); k.width = 48; k.height = 30;
  const g = k.getContext('2d'); g.drawImage(c, 0, 0, 48, 30); const black = !g.getImageData(0, 0, 48, 30).data.some((x, i) => i % 4 < 3 && x > 8);   // (the darkest night still has its moon, lamps or sky)
  return { ms, url, black, w: c.width, h: c.height, gpuMs, calls: R?.info.render.calls, tris: R?.info.render.triangles };
}, { frames, shoot, k4, zoomN, gpu });
const fs = await import('node:fs'), { loadavg } = await import('node:os');
const path = await import('node:path');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64'));
console.log(JSON.stringify({ out, size: [res.w, res.h], frameMs: +res.ms.toFixed(2), startupMs: startup, ...(stood ? { at: stood } : {}), ready: !late.length, ...(late.length ? { pending: late } : {}), ...(gpu ? { gpuMs: res.gpuMs } : {}), calls: res.calls, tris: res.tris, ...(res.black ? { black: true } : {}), load: +loadavg()[0].toFixed(1), errors }));
if (res.black) { console.error('shot.mjs: the picture is BLACK'); process.exitCode = 3; }
await browser.close();