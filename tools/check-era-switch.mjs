#!/usr/bin/env node
// check-era-switch.mjs: switching today / complete must leave a visitor where they stand, looking the same way, walking or flying.
//   node tools/check-era-switch.mjs <base url> <id>... [--pics <folder>]   (needs a build served, e.g. OUT=dist-x node tools/build.mjs)
// For every scene: the place under the opening view and up to three around it on foot, then in the air, there and back.
import { chromium } from 'playwright';
const A = process.argv.slice(2), i = A.indexOf('--pics'), pics = i >= 0 ? A.splice(i, 2)[1] : null, [base, ...ids] = A;
if (!base || !ids.length) { console.error('usage: node tools/check-era-switch.mjs <base url> <id>... [--pics <folder>]'); process.exit(1); }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 1000, height: 640 } }), er = []; p.on('pageerror', (e) => er.push(e.message)); p.on('console', (m) => m.type() === 'error' && er.push(m.text()));
  await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__sitemap && window.__view?.explore && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 });
  const eras = await p.$$eval('.era button', (l) => l.map((x) => x.dataset.era));
  const swap = async (name) => {
    const r = await p.evaluate(async (eras) => {
      const w = (t) => new Promise((f) => setTimeout(f, t)), v0 = window.__view, a = v0.explore.info(), to = eras.find((e) => e !== v0.era); let most = 0, last = performance.now(), on = true;
      const tick = () => { const n = performance.now(); most = Math.max(most, n - last); last = n; if (on) requestAnimationFrame(tick); }; tick();
      window.__setEra(to); while (window.__view === v0) await w(30); const c = window.__view.explore.info(); await w(1300); on = false;
      const e = window.__view.explore.info(), d = (m, n) => Math.hypot(m.pos[0] - n.pos[0], m.pos[2] - n.pos[2], m.fly ? m.pos[1] - n.pos[1] : m.pos[1] - m.floor - n.pos[1] + n.floor);   // (on foot the height over the ground: the ground itself may differ from state to state)
      return { to, moved: +d(a, c).toFixed(2), later: +d(a, e).toFixed(2), turn: +Math.abs(a.yaw - e.yaw).toFixed(3), tilt: +Math.abs(a.pitch - e.pitch).toFixed(3), state: e.state, mode: e.fly === a.fly, fly: e.fly, level: `${a.level}>${e.level}`, pos: e.pos.join(','), pads: document.querySelectorAll('canvas.scene3d').length, longest: Math.round(most), url: location.search.includes('explore=1') };
    }, eras);
    const ok = r.state === 'on' && r.mode && r.later < 1.5 && r.turn < 0.01 && r.tilt < 0.01 && r.pads === 1; if (!ok) bad++;
    console.log(ok ? 'ok ' : 'BAD', id, name, JSON.stringify(r));
    if (pics) await p.screenshot({ path: `${pics}/era-${id}-${name}-${r.to}.png` });
  };
  await p.evaluate(() => window.__view.explore.enter()); await p.waitForTimeout(1200); await swap('start');
  const go = await p.evaluate(async () => { const x = window.__view.explore, i = x.info(), out = []; for (const [dx, dz] of [[18, 0], [-22, 12], [0, -35]]) { const n = [i.pos[0] + dx, null, i.pos[2] + dz]; if (Number.isFinite(x.heightAt(n[0], n[2]))) out.push(n); } return out; });
  for (const [k, g] of go.entries()) { await p.evaluate((g) => window.__view.explore.goto(g, 1.1, 0.12), g); await p.waitForTimeout(3000); await swap(`walk${k}`); }
  await p.evaluate(() => window.__view.explore.setFly(true)); await p.waitForTimeout(3000); await swap('fly'); await swap('fly-back');
  console.log(id, 'errors', er.length, er[0] || ''); bad += er.length; await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
