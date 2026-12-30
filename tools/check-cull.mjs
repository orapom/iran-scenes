// Does leaving out what is not seen (src/lib/cull.js) leave a hole, and what does it gain? Both in one page, with and without it by turns, so nothing else differs.
//   node tools/check-cull.mjs <id> <base url> [--phone (412 x 915 at 2.625, processor slowed 4 times)] [--night] [--spots 12] [--place <part of a name>] [--no-mirrors] [--control (both pictures without it: what differs then is the scene's own)] [--query '&era=complete'] [--holes | --times (only one of the two)] [--lag 3 (the card's answers held back for so many pictures)] [--out folder] [--shots (also save every place's picture)]
// Holes: the same picture is drawn twice at one moment, with and without, and compared point by point: at every place of the site map in eight directions, in the first pictures after a turn and after a jump, standing, while turning slowly, walking and from
//   above. Any point that differs is counted; what differs only because solid things are drawn in another order (two faces in one plane) is told apart (`points by the order`); the pictures of the worst stay in the folder. A place where two pictures WITHOUT it differ too is said to be restless (something draws by itself), and counted apart.
// Times: standing, turning, walking, from above: draws, triangles and ms a picture (draws and triangles with the mirrors' own pictures; the page's work and the card's, waited for), bursts by turns.
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs'; import { loadavg } from 'node:os';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const phone = flag('--phone'), shots = flag('--shots'), time = flag('--night') ? '22:00' : '12:00', spots = +val('--spots', 12), query = val('--query', ''), name = val('--place', ''), nomirror = flag('--no-mirrors'), control = flag('--control'), only = flag('--holes') ? 'holes' : flag('--times') ? 'times' : '', lag = +val('--lag', 0), out = val('--out', '.work/check-cull'), cpu = +val('--cpu', phone ? 4 : 1), [id, base] = argv;
if (!base) { console.log('node tools/check-cull.mjs <id> <base url> [--phone] [--night] [--holes | --times]'); process.exit(2); } mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); const stop = setTimeout(() => { console.log('stopped after 25 minutes'); b.close(); process.exit(1); }, 1500e3);
try {
  const p = await b.newPage(phone ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('error', String(e.stack || e).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 300)); });
  await p.addInitScript(() => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => raf.call(window, function go(t) { if (window.__hold) return setTimeout(() => raf.call(window, go), 50); f(t); }); });
  await p.goto(`${base}/${id}/?debug=1&cull=1&fit=${phone ? 1 : 0}&scale=1&date=2026-12-22&time=${time}${query}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 300000 });
  await p.waitForTimeout(6000); if (!await p.evaluate(() => !!window.__cull)) throw new Error('the scene runs without cull.js');
  await p.evaluate(({ lag, nomirror, control }) => {
    const v = window.__view, C = window.__cull, R = v.renderer, gl = R.getContext(), draw0 = R.render, clock = performance.now.bind(performance); let ahead = 0; performance.now = () => clock() + ahead;   // (a mirror that rests for a moment is drawn again in each of the pictures compared, so that what it shows is compared too)
    const draw = function (s, c) { if (inside) ahead += 200; return draw0.call(R, s, c); }; let armed = null, inside = false, A = null, B = null; if (C.ask) C.ask.lag = lag; if (nomirror) C.mirrors = false;
    const read = (P) => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; if (P?.length !== w * h) P = new Uint32Array(w * h); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(P.buffer)); return P; };
    const differ = (a, c) => { let n = 0, most = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const w = gl.drawingBufferWidth; for (let i = 0; i < a.length; i++) if (a[i] !== c[i]) { const p = a[i], q = c[i], d = Math.max(Math.abs((p & 255) - (q & 255)), Math.abs((p >> 8 & 255) - (q >> 8 & 255)), Math.abs((p >> 16 & 255) - (q >> 16 & 255))); if (d > most) most = d; if (d > 2) { n++; const x = i % w, y = i / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { n, most, at: n ? [x0, y0, x1, y1] : null }; };
    R.render = function (s, c) {
      if (!armed || inside || s !== v.scene || R.getRenderTarget() || !c.isPerspectiveCamera) return draw0.call(R, s, c); inside = true;
      try { C.off = 'all'; for (let i = 0; i < 2; i++) { draw.call(R, s, c); R.clear(); } C.off = control ? 'all' : false; draw.call(R, s, c); armed.calls =   // (twice before: a scene that notes the eye, or lays its sets anew, as a picture is drawn shows the next one otherwise by itself)
         R.info.render.calls; armed.tris = R.info.render.triangles; armed.left = C.left.length; A = read(A); C.off = 'all'; R.clear(); draw.call(R, s, c); armed.calls0 = R.info.render.calls; B = read(B); Object.assign(armed, differ(A, B)); if (armed.order) { C.off = true; R.clear(); draw.call(R, s, c); armed.order = differ(B, read(null)); C.off = 'all'; } if (armed.n) { const keep = B.slice(); R.clear(); draw.call(R, s, c); const again = read(null); armed.noise = differ(keep, again).n; } C.off = false; } finally { inside = false; C.off = false; }
    };
    const png = (P, box) => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), d = g.createImageData(w, h), T = new Uint8Array(P.buffer); for (let y = 0; y < h; y++) d.data.set(T.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; g.putImageData(d, 0, 0); if (box) { g.strokeStyle = 'red'; g.lineWidth = 2; g.strokeRect(box[0] - 4, h - box[3] - 5, box[2] - box[0] + 8, box[3] - box[1] + 8); } return k.toDataURL('image/jpeg', 0.85); };
    window.__t = { v, C, R, gl,
      compared(order) { armed = { order }; try { v.frame(); } finally { const r = armed; armed = null; return r; } },
      pair: (box) => [png(A, box), png(B, box)], wait: (ms) => new Promise((f) => setTimeout(f, ms)),
      stand(q) { const e = v.explore; e.stay({ p: e.at().p.clone().set(q.pos[0], q.pos[1], q.pos[2]), yaw: q.yaw || 0, pitch: q.pitch || 0, fly: !!q.fly, level: q.level }); },
    };
  }, { lag, nomirror, control });
  // where one can stand
  const places = await p.evaluate(async ({ n, name }) => {
    const { v, wait } = window.__t, e = v.explore; for (let i = 0; i < 80 && !window.__sitemap; i++) await wait(100); const m = window.__sitemap?.data || window.__sitemap?.M; await e.start(); for (let i = 0; i < 600 && e.state !== 'on'; i++) await wait(100);
    const all = (m?.areas || []).filter((q) => q.built && q.go?.pos).map((q) => ({ ...q.go, name: q.name?.en || q.id })).filter((q) => q.name.includes(name)); return Array.from({ length: Math.min(n, all.length) }, (_, i) => all[Math.floor(i * all.length / Math.min(n, all.length))]);
  }, { n: spots, name });
  console.log(id, phone ? 'phone' : 'desktop', time, `${places.length} places, load ${loadavg()[0].toFixed(1)}`);
  const go = (g) => p.evaluate(async (g) => {
    const { v, wait, C } = window.__t, e = v.explore; window.__hold = false; const x = g.pos[0], z = g.pos[2] ?? g.pos[1], y = g.pos.length > 2 ? g.pos[1] : null; e.goto([x, y, z], g.yaw || 0, g.pitch || 0, { fly: g.fly, level: g.level }); const t = performance.now(); await wait(300); while (performance.now() - t < 60000 && (e.waiting || Math.hypot(e.at().p.x - x, e.at().p.z - z) > 3)) await wait(100);
    let had = -1, since = performance.now(); const from = since; while (performance.now() - since < 2500 && performance.now() - from < 40000) { let k = C.jobs.length ? Math.random() : 0; v.scene.traverse(() => k++); if (k !== had) { had = k; since = performance.now(); } await wait(200); }
    window.__hold = true; await wait(120); const a = e.at(); return { pos: a.p.toArray(), yaw: a.yaw, pitch: a.pitch, fly: a.fly, level: a.level };
  }, g);
  const here = []; for (const g of places) here.push({ ...(await go(g)), name: g.name });
  const mid = here.reduce((a, q) => [a[0] + q.pos[0] / here.length, a[1] + q.pos[2] / here.length], [0, 0]), y0 = Math.min(...here.map((q) => q.pos[1])), air = [[30, 25, 0], [-30, 60, 2.2]].map(([d, up, yaw]) => ({ pos: [mid[0] + d, y0 + up, mid[1] + d], yaw, pitch: -0.5, fly: true, name: `${up} m up` }));
  if (only !== 'times') {
    if (cpu > 1) { /* the comparison itself is not slowed */ } let looked = 0, holes = 0, restless = 0; const bad = [];
    for (const g of [...here, ...air]) {
      if (g !== here.at(-1)) await go(g);
      const r = await p.evaluate(async ({ g, others, night }) => {
        const { v, stand, compared, wait, pair, C } = window.__t, e = v.explore, bad = []; let looked = 0, holes = 0, restless = 0, ties = 0, far = 0, worst = null, least = [1e9, 0, 0];
        const look = (what, order) => { const r = compared(order); looked++; if (order && r.order.n) { ties = Math.max(ties, r.order.n); far = Math.max(far, r.order.most); } if (r.calls < least[0]) least = [r.calls, r.calls0, r.left]; if (r.n) { if (r.noise) { restless++; if (r.n <= r.noise * 1.5) return; } holes++; bad.push([what, r.n, r.most, r.noise, ...r.at]); if (!worst || r.n > worst.n) worst = { n: r.n, what, pics: pair(r.at) }; } };
        stand(g); for (let i = 0; i < 3; i++) v.frame();
        for (let k = 0; k < 8; k++) { e.look(g.yaw + k * Math.PI / 4 * 3, k % 4 === 3 ? 0.5 : g.pitch); for (let i = 0; i < 7; i++) { look(`turned to ${k}, picture ${i}`); await wait(8); } for (let i = 0; i < 25; i++) { v.frame(); await wait(4); } for (let i = 0; i < 2; i++) { look(`standing, ${k}`, i === 1); await wait(8); } }
        for (let i = 0; i < 24; i++) { e.look(g.yaw + i * 0.02, g.pitch); look(`turning slowly ${i}`); await wait(8); }
        for (let i = 0; i < 20; i++) { const s = 0.004 * (1 + i % 8), a = g.yaw + i * 0.4; stand({ ...g, pos: [g.pos[0] - Math.sin(a) * s * i, g.pos[1] + 0.003 * i, g.pos[2] - Math.cos(a) * s * i], yaw: a * 0.05 + g.yaw, fly: true }); look(`walking ${i}`); await wait(8); }
        for (const o of others) { stand(g); for (let i = 0; i < 25; i++) { v.frame(); await wait(4); } stand(o); for (let i = 0; i < 4; i++) { look(`jumped to ${o.name}, picture ${i}`); await wait(8); } }
        return { ties, far, looked, holes, restless, bad: bad.slice(0, 6), worst, least };
      }, { g, others: [here[(here.indexOf(g) + 3) % here.length], here[(here.indexOf(g) + 1) % here.length]] });
      looked += r.looked; holes += r.holes; restless += r.restless; console.log(`  ${g.name}: ${r.looked} pictures, ${r.holes} differ${r.restless ? `, ${r.restless} restless` : ''}; fewest draws ${r.least[0]} of ${r.least[1]}; ${r.ties} points by the order (at most ${r.far})`, r.bad.length ? JSON.stringify(r.bad) : '');
      if (r.worst) for (const [i, u] of r.worst.pics.entries()) writeFileSync(`${out}/${id}-${g.name.replace(/\W+/g, '-').slice(0, 30)}-${i ? 'without' : 'with'}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    }
    console.log(`HOLES ${id}: ${holes} of ${looked} pictures differ (${restless} restless), ${here.length + 2} places`);
  }
  if (only !== 'holes') {
    if (cpu > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    const sum = {}; for (const g of [...here, ...air]) {
      await go(g); const r = await p.evaluate(async (g) => {
        const { v, stand, wait, C, R } = window.__t, e = v.explore, res = {}; let i = 0;
        const ways = { standing: () => stand(g), turning: () => { i++; stand({ ...g, yaw: g.yaw + i * 0.03 }); }, walking: () => { i++; const s = 0.05 * (i % 40 < 20 ? i % 20 : 20 - i % 20); stand({ ...g, pos: [g.pos[0] - Math.sin(g.yaw) * s, g.pos[1], g.pos[2] - Math.cos(g.yaw) * s], fly: true }); } };
        for (const [k, step] of Object.entries(ways)) {
          const T = [[], []], D = [[], []], N = [[], []], J = [[], []]; C.off = false; for (let n = 0; n < 60; n++) { step(); v.frame(); await wait(2); }
          for (let round = 0; round < 6; round++) for (const w of round % 2 ? [1, 0] : [0, 1]) { C.off = w === 0; R.info.autoReset = false; if (k === 'turning') i = 60 + round * 9; else i -= i % 40; for (let n = 0; n < 9; n++) { step(); R.info.reset(); const t = v.frame(); if (n > 1) { T[w].push(t); D[w].push(R.info.render.calls); N[w].push(R.info.render.triangles); } await wait(2); } }
          C.off = false; R.info.autoReset = true; const m = (a) => a.sort((x, y) => x - y)[a.length >> 1]; res[k] = [m(D[0]), m(D[1]), m(N[0]), m(N[1]), m(T[0]), m(T[1])];
        }
        return res;
      }, g);
      const name = g.fly && air.includes(g) ? 'air' : 'ground'; console.log(`  ${g.name}: ${Object.entries(r).map(([k, a]) => `${k} ${a[0]}->${a[1]} draws, ${(a[2] / 1e3).toFixed(0)}->${(a[3] / 1e3).toFixed(0)}k, ${a[4].toFixed(1)}->${a[5].toFixed(1)} ms`).join(' | ')}`);
      for (const [k, a] of Object.entries(r)) { const s = sum[`${name} ${k}`] ||= [0, 0, 0, 0, 0, 0, 0]; a.forEach((x, i) => { s[i] += x; }); s[6]++; }
    }
    for (const [k, s] of Object.entries(sum)) console.log(`TIMES ${id} ${k}: ${(s[0] / s[6]).toFixed(0)}->${(s[1] / s[6]).toFixed(0)} draws, ${(s[2] / s[6] / 1e3).toFixed(0)}->${(s[3] / s[6] / 1e3).toFixed(0)}k triangles, ${(s[4] / s[6]).toFixed(1)}->${(s[5] / s[6]).toFixed(1)} ms (mean of ${s[6]} places, load ${loadavg()[0].toFixed(1)})`);
  }
} catch (e) { console.log('failed:', String(e.stack || e).slice(0, 600)); process.exitCode = 1; }
clearTimeout(stop); await b.close();
