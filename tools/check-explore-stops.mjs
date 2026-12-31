// How long explore mode itself (src/explore.js: its grids, their reading back) holds up a picture while one flies and walks into new ground.
//   node tools/check-explore-stops.mjs <ids, comma separated> <base url> [<base url 2>] [--era complete] [--mobile] [--fly 30] [--walk 5] [--soon]
// First the seconds before one steps in (`start`: the first grid is made ahead then). Then it flies fast, a few metres over the ground, along places of the site map of all floors, then walks from five of them. One line per scene and build:
// { own: the longest work of explore mode in one frame (ms), over50 / over16: frames in which it took more, what: the longest ones [ms, of it reading
// back, second, floor], frame: the longest gap between two pictures (everything together), grids: [floor, ms, second it was ready] }. --soon: sets off at once.
import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url'; import { loadavg } from 'node:os';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const era = val('--era', ''), flyS = +val('--fly', 30), walkS = +val('--walk', 5), mobile = flag('--mobile'), soon = flag('--soon'), [ids, ...bases] = argv; let bad = 0;
for (const id of ids.split(',')) {
  let way = []; try { const { sitemap } = await import(pathToFileURL(`src/scenes/${id}/sitemap.js`)); const all = sitemap.areas.filter((a) => a.built && a.goto?.pos).map((a) => ({ p: a.goto.pos, level: [].concat(a.goto.level ?? a.floor ?? a.floors?.[0])[0] })), n = Math.min(14, all.length); way = Array.from({ length: n }, (_, k) => all[Math.floor((k + 0.5) * all.length / n)]); } catch { /* no site map: straight on */ }
  for (const base of bases) {
    const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
    try {
      const p = await b.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }), err = [];
      p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) err.push(m.text().slice(0, 160)); });
      await p.addInitScript(() => { const F = window.__S = { back: 0, own: 0, on: false, frames: [] }, P = WebGL2RenderingContext.prototype, g = P.getBufferSubData; P.getBufferSubData = function (...a) { const t = performance.now(); g.apply(this, a); F.back += performance.now() - t; }; });
      await p.goto(`${base}/${id}/?debug=1&time=12:00${era ? '&era=' + era : ''}`); await p.waitForFunction(() => window.__view?.explore && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); 
      const r = await p.evaluate(async ({ way, flyS, walkS, before }) => {
        const F = window.__S, v = window.__view, x = v.explore, wait = (s) => new Promise((f) => setTimeout(f, s * 1000)), key = (t, code) => window.dispatchEvent(new KeyboardEvent(t, { code, bubbles: true }));
        const up = x.update; x.update = (...a) => { const t = performance.now(), b = F.back; up(...a); F.own += performance.now() - t - (F.back - b); };
        const t0 = performance.now(), grids = new Map(), sec = () => +((performance.now() - t0) / 1000).toFixed(1); for (const l of x.levels) if (l.G) grids.set(l.id, [l.id, l.G.ms, 0]);
        let last = 0, steer = null; (function tick() { requestAnimationFrame(tick); const n = performance.now(); if (F.on && last) { F.frames.push([Math.round(F.own + F.back), Math.round(F.back), sec(), x.level, Math.round(n - last)]); for (const l of x.levels) if (l.G && !grids.has(l.id)) grids.set(l.id, [l.id, l.G.ms, sec()]); } last = n; F.own = F.back = 0; if (F.on) steer?.(); })();
        F.on = true; await wait(before); await x.start(); await wait(0.5); F.on = false; const first = F.frames.splice(0);
        x.setFly(true); F.on = true; await wait(1); key('keydown', 'KeyW'); key('keydown', 'ShiftLeft'); let i = 0; const seen = new Set();
        steer = () => { const c = x.info(); seen.add(c.level); if (!way.length) { x.look(c.yaw, 0); return; } const q = way[i % way.length].p, dx = q[0] - c.pos[0], dz = q[2] - c.pos[2], d = Math.hypot(dx, dz); if (d < 6) i++; x.look(Math.atan2(-dx, -dz), Math.max(-0.7, Math.min(0.7, Math.atan2((q[1] ?? c.floor) + 9 - c.pos[1], d)))); };
        await wait(flyS); key('keyup', 'KeyW'); key('keyup', 'ShiftLeft'); steer = null; F.on = false; const flown = F.frames.splice(0);
        x.setFly(false); await wait(1);
        for (const w of way.filter((_, k) => k % 3 === 0).slice(0, 5)) { x.goto(w.p, 0, 0, { level: w.level }); await wait(3); F.on = true; let yaw = Math.random() * 6; steer = () => { seen.add(x.level); x.look(yaw += 0.006, 0); }; key('keydown', 'KeyW'); key('keydown', 'ShiftLeft'); await wait(walkS); key('keyup', 'KeyW'); key('keyup', 'ShiftLeft'); steer = null; F.on = false; await wait(0.2); }
        const sum = (f) => ({ own: Math.max(0, ...f.map((q) => q[0])), over50: f.filter((q) => q[0] > 50).length, over16: f.filter((q) => q[0] > 16).length, frame: Math.max(0, ...f.map((q) => q[4])), what: f.filter((q) => q[0] > 16).sort((a, c) => c[0] - a[0]).slice(0, 5).map((q) => q.slice(0, 4)) });
        return { floors: x.levels.length, seen: [...seen].join(), start: sum(first), fly: sum(flown), walk: sum(F.frames), grids: [...grids.values()] };
      }, { way, flyS, walkS, before: soon ? 0.2 : 9 });
      if (base === bases[0] && r.start.over50 + r.fly.over50 + r.walk.over50) bad++; if (err.length) bad++;
      console.log(JSON.stringify({ id, base: base.slice(-4), ...r, load: Math.round(loadavg()[0]), errors: err }));
    } catch (e) { bad++; console.log(JSON.stringify({ id, base, failed: e.message.split('\n')[0] })); }
    await b.close();
  }
}
process.exit(bad ? 1 : 0);
