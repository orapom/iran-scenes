// shot.mjs: screenshot a scene headless, WebGL included (the canvas is read after drawing frames by hand), and print
// its frame time, start-up time and console errors as one JSON line.
//   node tools/work/shot.mjs <url> <out.jpg> [--mobile] [--frames N] [--shoot] [--4k] [--zoom N]
//   <url> like http://localhost:8102/damavand/?theme=night  (debug=1 is added)
//   --mobile: 375x812 phone at DPR 2; default 1280x800 at DPR 2; --4k: 3840x2160 picture (frame ms then is not the
//   budget measure); --shoot: a shooting star now; --zoom N: the scene's zoom step N.
//   --gpu: also the GPU's own time per frame (gpuMs: least and median of 40), which other programs' load disturbs less
//   than frameMs. Also printed: draw calls and triangles of the last pass, and the machine's load average.
//   SHOT_TIMEOUT: seconds to wait for the scene (default 90).
// Needs Playwright and Chrome: npm i --no-save playwright   (not a dependency of the site build)
let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  console.error('shot.mjs needs Playwright: run  npm i --no-save playwright  in the repo'); process.exit(2);
}
const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/work/shot.mjs <url> <out.jpg> [--mobile] [--frames N] [--shoot] [--4k] [--zoom N]'); process.exit(2); }
const mobile = rest.includes('--mobile'), shoot = rest.includes('--shoot'), k4 = rest.includes('--4k'), gpu = rest.includes('--gpu');
const zoomN = rest.includes('--zoom') ? Number(rest[rest.indexOf('--zoom') + 1]) : 0;
const frames = Number(rest[rest.indexOf('--frames') + 1]) || 4;
const browser = await chromium.launch({ channel: process.env.SHOT_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : k4 ? { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const t0 = Date.now();
await page.goto(url.includes('debug=1') ? url : url + (url.includes('?') ? '&' : '?') + 'debug=1');
await page.waitForFunction(() => window.__view, null, { timeout: (Number(process.env.SHOT_TIMEOUT) || 90) * 1000 });
const startup = Date.now() - t0;
await page.waitForTimeout(1500);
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
  return { ms, url: c.toDataURL('image/jpeg', k4 ? 0.95 : 0.9), w: c.width, h: c.height, gpuMs, calls: R?.info.render.calls, tris: R?.info.render.triangles };
}, { frames, shoot, k4, zoomN, gpu });
const fs = await import('node:fs'), { loadavg } = await import('node:os');
const path = await import('node:path');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64'));
console.log(JSON.stringify({ out, size: [res.w, res.h], frameMs: +res.ms.toFixed(2), startupMs: startup, ...(gpu ? { gpuMs: res.gpuMs } : {}), calls: res.calls, tris: res.tris, load: +loadavg()[0].toFixed(1), errors }));
await browser.close();
