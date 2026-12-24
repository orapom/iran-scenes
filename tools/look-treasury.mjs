// Things of the treasury as a visitor may see them, for whoever judges whether they may come in: whole, from the side and the back, from near, by night;
// six looks on one sheet, <out>/<id>.jpg. Needs Playwright, Chrome and ImageMagick's montage. A thing without a picture yet needs a build with TREASURY_ALL=1.
//   node tools/look-treasury.mjs http://localhost:8102 .work/looks <id> ...        --4k <yaw,pitch,dist,x,y,night> : one large picture instead
import { chromium } from 'playwright'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const av = process.argv.slice(2), k4 = av.indexOf('--4k'), one = k4 >= 0 ? av.splice(k4, 2)[1].split(',').map(Number) : null, [base, D, ...ids] = av; mkdirSync(D, { recursive: true }); let b, p, n = 99;
const fresh = async () => { await b?.close().catch(() => {}); b = await chromium.launch({ channel: process.env.SHOT_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); p = await b.newPage({ viewport: { width: 1200, height: 900 } }); p.on('pageerror', (e) => console.log('  ', String(e).slice(0, 160))); await p.goto(`${base}/treasury/pictures.html`); await p.waitForFunction(() => window.__pictures); n = 0; };
const LONG = [{}, { dist: 0.32, x: 0.66 }, { dist: 0.32 }, { dist: 0.32, x: -0.66 }, { dist: 0.14, x: 0.3 }, { dist: 0.34, x: 0.2, night: 1 }], WALL = [{}, { yaw: -0.75, pitch: 0.1, dist: 0.8 }, { dist: 0.36, x: -0.35, y: 0.35 }, { dist: 0.36, x: 0.35, y: -0.3 }, { dist: 0.16, x: 0.05, y: 0.1 }, { dist: 0.7, night: 1 }], ROUND = [{}, { yaw: Math.PI, pitch: 0.1 }, { yaw: 1.3, dist: 0.9 }, { pitch: 0.1, dist: 0.45, y: 0.1 }, { yaw: -0.6, dist: 0.26, y: 0.15 }, { dist: 0.8, night: 1 }];
for (const id of ids) {
  if (n++ > 8) await fresh(); const f = `${D}/${id.replace(/\//g, '--')}`, F = [];
  const shot = async (o, W, H) => { const r = await Promise.race([p.evaluate(([i, q, w, h]) => window.__pictures.look(i, q, w, h), [id, o, W, H]), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), 120000))]); return [r, Buffer.from(r.url.split(',')[1], 'base64')]; };
  try {
    if (one) { const [yaw, pitch, dist, x, y, night] = one, [, a] = await shot({ yaw, pitch, dist, x, y, night, frames: 40 }, 3840, 2160); writeFileSync(`${f}-4k.jpg`, a); console.log(id); continue; }
    const [r, a] = await shot({}, 1200, 900), list = r.hung ? (r.long ? LONG : WALL) : ROUND; writeFileSync(`${f}-0.jpg`, a); F.push(`${f}-0.jpg`);
    for (let i = 1; i < list.length; i++) { const [, c] = await shot(list[i], 1200, 900); writeFileSync(`${f}-${i}.jpg`, c); F.push(`${f}-${i}.jpg`); }
    execFileSync('montage', [...F, '-geometry', '900x675+4+4', '-tile', '3x', '-quality', '88', `${f}.jpg`]); console.log(id, `${r.size.w.toFixed(2)} x ${r.size.h.toFixed(2)} m`);
  } catch (e) { console.log('FAILED', id, String(e).slice(0, 200)); n = 99; } finally { for (const g of F) rmSync(g, { force: true }); }
}
await Promise.race([b?.close(), new Promise((r) => setTimeout(r, 8000))]); process.exit(0);
