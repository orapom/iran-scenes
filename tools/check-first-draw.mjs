// The first drawing of each scene, one or two builds in turn: how long it stops the page, and whether src/first-shaders.js
// asked for the right shaders beforehand.
//   node tools/check-first-draw.mjs <scene ids, comma separated> <base url> [<base url 2>] [--rounds 1 (0: only the pictures)] [--mobile] [--night | --time 17:20] [--query '&clouds=clear'] [--era complete] [--shots <dir>]
// One JSON line per scene and build: { id, base, draw: ms of the frame that draws first (median of the rounds; with the wait
// for the graphics card), picture: ms from opening the page to the end of that frame, links: shaders made, late: of them, begun only while
// drawing (each a wait), idle: made and not used in that frame, errors }. With two builds also `differ`: pixels of the still
// picture that are not the same (of 10,000; clock, chance and movement are held still). Needs Playwright and Chrome.
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs'; import { loadavg } from 'node:os';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const rounds = +val('--rounds', 1), shots = val('--shots', null), era = val('--era', null), mobile = flag('--mobile'), night = flag('--night'), time = val('--time', night ? '22:00' : '12:00'), query = val('--query', ''), [ids, ...bases] = argv; if (shots) mkdirSync(shots, { recursive: true });
const view = mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } };
const url = (b, id) => `${b}/${id}/?debug=1&date=2026-12-22&time=${time}${era ? '&era=' + era : ''}${query}`, mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const launch = () => chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] });
let kept = null;   // the pictures share one browser; each timing gets a fresh one, with no shader ready
async function open(b, id, still) {
  const browser = still ? kept ||= await launch() : await launch(); let shut = null;
  try {
    const page = shut = await browser.newPage({ ...view, reducedMotion: still ? 'reduce' : 'no-preference' }), errors = [];
    page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if ((m.type() === 'error' || /first shaders|warm-up/.test(m.text())) && !/favicon/.test(m.location().url)) errors.push(m.text().slice(0, 200)); });
    await page.addInitScript((still) => {
      if (still) { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const t = Date.now(); Date.now = () => t - (t % 65536) + 4321; }
      const P = WebGL2RenderingContext.prototype, F = window.__first = { links: 0, late: 0, used: new Set(), draws: 0 };
      const link = P.linkProgram; P.linkProgram = function (p) { if (!F.end) { F.links++; if (F.draws) F.late++; } return link.call(this, p); };
      const use = P.useProgram; P.useProgram = function (p) { if (!F.end) F.used.add(p); return use.call(this, p); };
      for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = P[n]; P[n] = function (...a) { if (F.in) F.draws++; F.gl = this; return f.apply(this, a); }; }
      const raf = window.requestAnimationFrame; window.requestAnimationFrame = (fn) => raf.call(window, (t) => { if (F.end || !window.__view) return fn(t); const a = performance.now(); F.in = true; fn(t); F.in = false; if (F.draws) { F.gl.readPixels(0, 0, 1, 1, F.gl.RGBA, F.gl.UNSIGNED_BYTE, new Uint8Array(4)); F.end = performance.now(); F.ms = F.end - a; } });
    }, still);
    await page.goto(url(b, id), { timeout: 120000 }); await page.waitForFunction((s) => window.__view && (s || window.__first.end), still, { timeout: 180000 });
    if (!still) { const r = await page.evaluate(() => { const F = window.__first; return { ms: F.ms, end: F.end, links: F.links, late: F.late, idle: F.links - F.used.size }; }); await page.waitForTimeout(600); return { ...r, errors }; }
    await page.waitForFunction(() => (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 180000 }); await page.waitForTimeout(6000);
    return { errors, pic: await page.evaluate(() => { window.__view.frame(); const c = document.querySelector('canvas.scene3d'); return c.toDataURL('image/png'); }) };
  } finally { await (still ? shut?.close() : browser.close()); }
}
for (const id of ids.split(',')) {
  const R = bases.map(() => []), pics = [];
  try {
    for (let i = 0; i < rounds; i++) for (const k of i % 2 ? [...bases.keys()].reverse() : bases.keys()) R[k].push(await open(bases[k], id));
    let differ;
    if (bases.length > 1) {
      for (const b of bases) pics.push(await open(b, id, true));
      const p = await kept.newPage();
      differ = await p.evaluate(async (u) => { const d = await Promise.all(u.map(async (s) => { const m = new Image(); m.src = s; await m.decode(); const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const g = c.getContext('2d'); g.drawImage(m, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; })); let n = 0; for (let i = 0; i < d[0].length; i += 4) if (Math.max(...[0, 1, 2].map((j) => Math.abs(d[0][i + j] - d[1][i + j]))) > 2) n++; return +(n / (d[0].length / 4) * 10000).toFixed(2); }, pics.map((x) => x.pic));
      await p.close(); if (shots) pics.forEach((x, k) => writeFileSync(`${shots}/${id}-${time.replace(':', '')}${mobile ? '-phone' : ''}-${k}.png`, Buffer.from(x.pic.split(',')[1], 'base64')));
    }
    if (!rounds) { console.log(JSON.stringify({ id, differ, errors: pics.flatMap((x) => x.errors) })); continue; }
    R.forEach((r, k) => console.log(JSON.stringify({ id, base: bases[k], draw: Math.round(mid(r.map((x) => x.ms))), picture: Math.round(mid(r.map((x) => x.end))), links: r[0]?.links, late: r[0]?.late, idle: r[0]?.idle, ...(k ? { differ } : {}), load: Math.round(loadavg()[0]), errors: [...new Set([...r.flatMap((x) => x.errors), ...(pics[k]?.errors || [])])] })));
  } catch (e) { console.log(JSON.stringify({ id, failed: String(e).slice(0, 200) })); }
}
await kept?.close();
