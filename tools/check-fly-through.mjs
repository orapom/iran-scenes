// Flying goes through everything (owner, 23 Dec 2026): in each scene fly level, straight on in eight directions from a place on the
// ground, and straight down; nothing may stop or push the eye but the ends of the world. Then land and see that walls stop a walker.
//   node tools/check-fly-through.mjs http://localhost:8102 persepolis-site kandovan ...
import { chromium } from 'playwright';
const [base, ...ids] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 640, height: 400 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  try {
    await p.goto(`${base}/${id}/?debug=1&explore=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.__view?.explore?.state === 'on' && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 });
    const r = await p.evaluate(async () => {
      const x = window.__view.explore, wait = (ms) => new Promise((f) => setTimeout(f, ms)), key = (t, code) => window.dispatchEvent(new KeyboardEvent(t, { code, bubbles: true }));
      await wait(1500); const s = x.info(); x.setFly(true); await wait(2500);
      const out = { from: s.pos, up: x.info().pos[1] - s.pos[1], legs: [], stuck: 0 };
      const at = x.at();
      for (let k = 0; k < 8; k++) {
        const a = { ...at, p: at.p.clone(), fly: true, yaw: k * Math.PI / 4, pitch: 0 }; a.p.y = s.pos[1] - 0.2; x.stay(a); x.look(a.yaw, 0); await wait(80);
        const q = x.info().pos; key('keydown', 'KeyW'); let still = 0, last = q, t = performance.now();
        while (performance.now() - t < 1400) { await wait(200); const n = x.info().pos; if (performance.now() - t > 700 && Math.hypot(n[0] - last[0], n[2] - last[2]) < 0.2) still++; last = n; }
        key('keyup', 'KeyW'); const e = x.info().pos; const far = Math.hypot(e[0] - q[0], e[2] - q[2]), side = Math.abs((e[0] - q[0]) * Math.cos(a.yaw) - (e[2] - q[2]) * Math.sin(a.yaw));
        out.legs.push([+far.toFixed(1), +(e[1] - q[1]).toFixed(2), +side.toFixed(2)]); if (still) out.stuck++;
      }
      x.stay({ ...at, p: at.p.clone(), fly: true }); key('keydown', 'KeyQ'); await wait(3500); key('keyup', 'KeyQ'); await wait(300); out.bottom = x.info().pos[1];
      x.stay({ ...at, p: at.p.clone(), fly: true }); x.setFly(false); await wait(2000); const l = x.info(); out.landed = l.pos; out.free = x.freeAt(l.pos[0], l.pos[2]);
      return out;
    });
    const ok = !r.stuck && r.free && !errs.length && r.legs.every(([, up]) => Math.abs(up) < 1.5); if (!ok) bad++;
    console.log(ok ? 'ok ' : 'LOOK', id, JSON.stringify(r), errs.join(' | '));
  } catch (e) { bad++; console.log('FAIL', id, e.message.slice(0, 160), errs.join(' | ')); }
  await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
