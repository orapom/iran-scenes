// Walks a scene in explore mode with real key presses, from one point to another, and says whether it got there.
//   node tools/walk-explore.mjs <scene url> <x0,z0> <x1,z1> [out.jpg] [--mobile] [--level=<id>]
// The way is searched on the explore grid (steps of 0.25 m), then walked with W and the look, as a visitor would.
// Prints { ok, metres, seconds, ended, errors }. Needs Playwright and Chrome (npm i --no-save playwright).
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const opt = process.argv.slice(2).filter((a) => a.startsWith('--')), [url, from, to, out] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const level = opt.find((o) => o.startsWith('--level='))?.slice(8), A = from.split(',').map(Number), Z = to.split(',').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(opt.includes('--mobile') ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errors.push(m.text()); });
await page.goto(url + (url.includes('?') ? '&' : '?') + 'debug=1');
await page.waitForFunction(() => window.__view?.explore && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await page.waitForTimeout(3000);
const way = await page.evaluate(([A, Z, level]) => {
  const e = window.__view.explore; e.enter(); if (!e.place(...A, level)) return 'the start is not free';
  const D = 0.25, key = (i, j) => i + ',' + j, at = (i, j) => [A[0] + i * D, A[1] + j * D], prev = new Map([['0,0', null]]), Q = [[0, 0]];
  const goal = (i, j) => { const [x, z] = at(i, j); return Math.hypot(x - Z[0], z - Z[1]) < 0.3; };
  const free = (x, z, h) => e.freeAt(x, z) && Math.abs(e.heightAt(x, z) - h) < 0.45;
  for (let n = 0; n < Q.length && n < 4e6; n++) {
    const [i, j] = Q[n], [x, z] = at(i, j), h = e.heightAt(x, z);
    if (goal(i, j)) { const W = []; for (let k = key(i, j); k; k = prev.get(k)) W.push(at(...k.split(',').map(Number))); return W.reverse(); }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (prev.has(k)) continue; const [x1, z1] = at(i + a, j + b), xm = (x + x1) / 2, zm = (z + z1) / 2; if (!free(xm, zm, h) || !free(x1, z1, e.heightAt(xm, zm))) continue; prev.set(k, key(i, j)); Q.push([i + a, j + b]); }
  }
  return 'no way on the grid (' + prev.size + ' places reached)';
}, [A, Z, level]);
if (typeof way === 'string') { console.log(JSON.stringify({ ok: false, why: way, errors })); await browser.close(); process.exit(1); }
const t0 = Date.now(); await page.keyboard.down('KeyW');
const res = await page.evaluate((W) => new Promise((done) => {
  const e = window.__view.explore; let k = 0, best = performance.now(), len = 0, last = e.info().pos;
  (function step() {
    const p = e.info().pos; len += Math.hypot(p[0] - last[0], p[2] - last[2]); last = p;
    while (k < W.length - 1 && Math.hypot(W[k][0] - p[0], W[k][1] - p[2]) < 0.35) { k++; best = performance.now(); }
    const end = k === W.length - 1 && Math.hypot(W[k][0] - p[0], W[k][1] - p[2]) < 0.4;
    if (end || performance.now() - best > 15000) return done({ ok: end, metres: +len.toFixed(1), ended: e.info(), at: k + '/' + W.length, next: W[k] });
    e.look(Math.atan2(-(W[k][0] - p[0]), -(W[k][1] - p[2])), -0.05); requestAnimationFrame(step);
  })();
}), way);
await page.keyboard.up('KeyW');
console.log(JSON.stringify({ ...res, seconds: Math.round((Date.now() - t0) / 1000), errors }));
if (out) { await page.waitForTimeout(400); const b64 = await page.evaluate(() => { window.__view.frame(); return document.querySelector('canvas.scene3d').toDataURL('image/jpeg', 0.9); }); writeFileSync(out, Buffer.from(b64.split(',')[1], 'base64')); }
await browser.close(); process.exit(res.ok ? 0 : 1);
