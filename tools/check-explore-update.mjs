// Checks that a scene's update() gets the visitor's camera while exploring: goes to places away from the set view in each
// scene, draws the same frame with the old way (update() given the set view) and as it is now, and saves both side by side.
//   node tools/check-explore-update.mjs <base url> <out dir> <scene ids, comma separated> [--night] [--mobile]
// Prints one JSON line per scene: { id, now: 'visitor' | 'set', spots: [{ at, metres, drift, cam, changed (% of pixels), ms: [set, visitor] }], back, errors }.
// `drift` (the visitor) and `cam` (the drawn camera) are how far the scene's update() moved them: both must be 0. `back`:
// the set view before and after (%). People, birds and wind move between two pictures, so look at the sheets. Needs Playwright and Chrome.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const opt = process.argv.slice(2).filter((a) => a.startsWith('--')), [base, out, ids] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const queue = ids.split(',');
async function one(id) {
  const page = await browser.newPage(opt.includes('--mobile') ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : { viewport: { width: 960, height: 600 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errors.push(m.text()); });
  try {
    await page.goto(`${base}/${id}/?debug=1&theme=${opt.includes('--night') ? 'night' : 'day'}`);
    await page.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await page.waitForTimeout(6000);
    const r = await page.evaluate(async () => {
      const v = window.__view, e = window.__explore; if (!e) return { none: true };
      const wait = (ms) => new Promise((f) => setTimeout(f, ms)), c = document.querySelector('canvas.scene3d'), k = document.createElement('canvas'), W = k.width = 640, H = k.height = Math.round(640 * c.height / c.width), g = k.getContext('2d', { willReadFrequently: true });
      const shot = () => { v.frame(); g.drawImage(c, 0, 0, W, H); return { d: g.getImageData(0, 0, W, H).data, url: k.toDataURL('image/jpeg', 0.8) }; };
      const set0 = shot(), home = e.camera.position.toArray(); e.enter(); await wait(500);
      const spots = [], now = e.updateFrom, pics = [], start = e.info().pos;
      for (const far of [40, 110]) {
        let at = null;   // a free place about `far` m away, on the way the view looks first
        for (let i = 0; i < 48 && !at; i++) { const a = (i % 24) * Math.PI / 12 * (i % 2 ? 1 : -1) + Math.PI, d = far * (i < 24 ? 1 : 0.6), x = start[0] + Math.sin(a) * d, z = start[2] + Math.cos(a) * d; if (e.freeAt(x, z)) at = [x, z]; }
        if (!at || !e.place(...at)) { spots.push({ far, none: true }); continue; }
        const yaw = Math.atan2(at[0] - start[0], at[1] - start[2]); e.look(yaw, -0.08);
        const s = {}, ms = [];
        for (const way of ['set', 'visitor']) { e.updateFrom = way === 'set' ? 'set' : now; await wait(1500); const t = performance.now(); for (let i = 0; i < 4; i++) v.frame(); ms.push(+((performance.now() - t) / 4).toFixed(1)); s[way] = shot(); }
        const p = e.info().pos; let n = 0; for (let i = 0; i < s.set.d.length; i += 4) if (Math.abs(s.set.d[i] - s.visitor.d[i]) + Math.abs(s.set.d[i + 1] - s.visitor.d[i + 1]) + Math.abs(s.set.d[i + 2] - s.visitor.d[i + 2]) > 40) n++;
        spots.push({ at: p.map((q) => +q.toFixed(1)), metres: +Math.hypot(p[0] - home[0], p[2] - home[2]).toFixed(0), drift: +(Math.hypot(p[0] - at[0], p[2] - at[1])).toFixed(2), cam: +Math.hypot(...e.camera.position.toArray().map((q, i) => q - p[i])).toFixed(2), changed: +(n / W / H * 100).toFixed(1), ms });
        pics.push(s.set.url, s.visitor.url);
      }
      e.exit(); for (let i = 0; i < 60 && e.active; i++) await wait(500); await wait(1500); const b = shot(); let n = 0; for (let i = 0; i < b.d.length; i += 4) if (Math.abs(b.d[i] - set0.d[i]) + Math.abs(b.d[i + 1] - set0.d[i + 1]) + Math.abs(b.d[i + 2] - set0.d[i + 2]) > 60) n++;
      return { now, spots, back: +(n / W / H * 100).toFixed(1), active: e.active, pics: [set0.url, b.url, ...pics] };
    });
    const { pics = [], ...rest } = r; console.log(JSON.stringify({ id, ...rest, errors }));
    const sheet = `<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;width:1284px">${pics.map((u) => `<img src="${u}" width=640>`).join('')}`;
    const q = await browser.newPage({ viewport: { width: 1284, height: 600 } }); await q.setContent(sheet); writeFileSync(`${out}/${id}.jpg`, await q.screenshot({ fullPage: true, type: 'jpeg', quality: 75 })); await q.close();
  } catch (e) { console.log(JSON.stringify({ id, failed: String(e).slice(0, 200), errors })); }
  await page.close();
}
await Promise.all([0, 1, 2].map(async () => { for (let id; (id = queue.shift());) await one(id); }));
await browser.close();
