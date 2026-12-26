// The same views of two builds, point by point: the opening view and spots from the site map (explore mode), time standing still
// (reduced motion), so that people and leaves stand alike and a difference is a difference.
//   node tools/same-view.mjs <id> <old base url> <new base url> <out folder> [--phone (412 x 915 at 2.625, touch)] [--night] [--spots 8] [--at x,y,z,yaw,pitch[;...]] [--query '&x=1'] [--query-old ..] [--settle 6 (seconds at each spot)] [--few (keep the pictures of views with a PATCH only)]
// Saves <n>-old.png, <n>-new.png, <n>-diff.png and prints per view: share of points that differ by more than 0, 2, 8 and 24 of 255, mean and largest difference,
// and PATCH, the largest place where something else is seen (squares of 12 points; look at every one: a bird, a cloud, somebody walking, or a fault that the shares hide).
// Two runs of ONE build against each other give the noise of the method.
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const phone = flag('--phone'), few = flag('--few'), bare = flag('--no-parallel'), time = flag('--night') ? '22:00' : '12:00', spots = +val('--spots', 8), at = val('--at'), query = val('--query', ''), queryOld = val('--query-old', ''), settle = +val('--settle', 6), [id, a, b, out] = argv;
if (!out) { console.log('node tools/same-view.mjs <id> <old url> <new url> <out folder>'); process.exit(2); } mkdirSync(out, { recursive: true });
const R = Math.PI / 180, given = at?.split(';').map((s) => s.split(',').map(Number)).map((v) => ({ pos: v.slice(0, 3), yaw: (v[3] || 0) * R, pitch: (v[4] || 0) * R }));
const pics = [[], []]; let names = [];
for (const [k, base] of [a, b].entries()) {
  const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ ...(phone ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }), reducedMotion: 'reduce' });
  if (bare) await p.addInitScript(() => { const g = WebGL2RenderingContext.prototype, was = g.getExtension; g.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? null : was.call(this, n); }; });   // --no-parallel: as on a Mali phone (src/shader-wait.js)
  p.on('pageerror', (e) => console.log(k ? 'NEW' : 'OLD', 'error', String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') console.log(k ? 'NEW' : 'OLD', 'console', m.text().slice(0, 200)); });
  // chance is the same in both runs
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const n = Date.now; const t0 = n(); Date.now = () => 1.7e12 + (n() - t0) % 1; });
  await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=${time}${k ? query : queryOld}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 });
  const go = given || await p.evaluate(async (n) => { for (let i = 0; i < 50 && !window.__sitemap; i++) await new Promise((r) => setTimeout(r, 100)); const m = window.__sitemap?.data || window.__sitemap?.M; const all = (m?.areas || []).filter((q) => q.built && q.go?.pos).map((q) => ({ ...q.go, name: q.name?.en })); return Array.from({ length: Math.min(n, all.length) }, (_, i) => all[Math.floor(i * all.length / Math.min(n, all.length))]); }, spots);
  const shoot = async (g) => p.evaluate(async ({ g, s }) => {
    const v = window.__view, e = v.explore; if (g) { if (e.state !== 'on') await e.start(); e.goto(g.pos, g.yaw || 0, g.pitch || 0, { fly: g.fly, level: g.level }); const t = performance.now(), x = g.pos[0], z = g.pos[2] ?? g.pos[1]; while (performance.now() - t < 60000 && Math.hypot(e.at().p.x - x, e.at().p.z - z) > 6) await new Promise((r) => setTimeout(r, 100)); }   // (a far part may have to come first)
    const t = performance.now(); while (performance.now() - t < s * 1000) { v.frame(); await new Promise((r) => setTimeout(r, 30)); }
    let had = -1, since = performance.now(); const from = since; while (performance.now() - since < 4000 && performance.now() - from < 90000) { let n = 0; v.scene.traverse(() => n++); if (n !== had || window.__world?.busy) { had = n; since = performance.now(); } v.frame(); await new Promise((r) => setTimeout(r, 30)); }   // (parts still coming: until nothing more has come for 4 s and the scene's own late work, where it says so (__world.busy), is done)
    await Promise.race([v.ready, new Promise((r) => setTimeout(r, 20000))]); for (let i = 0; i < 30; i++) { v.frame(); await new Promise((r) => setTimeout(r, 30)); }
    v.frame(); return document.querySelector('canvas.scene3d').toDataURL('image/png');
  }, { g, s: settle });
  names = ['opening', ...go.map((g, i) => g.name || `spot ${i + 1}`)]; for (const g of [null, ...go]) pics[k].push(await shoot(g).catch((e) => { console.log('failed', String(e).slice(0, 100)); return null; }));
  if (k) {   // compare in this page
    for (let i = 0; i < pics[0].length; i++) { if (!pics[0][i] || !pics[1][i]) continue;
      const r = await p.evaluate(async ([x, y]) => { const L = (u) => new Promise((ok) => { const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); ok([c, g, g.getImageData(0, 0, c.width, c.height)]); }; m.src = u; });
        const [, , A] = await L(x), [c, g, B] = await L(y), n = A.width * A.height, o = [0, 0, 0, 0]; let sum = 0, most = 0; const D = g.createImageData(A.width, A.height);
        for (let i = 0; i < n * 4; i += 4) { const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])); sum += d; most = Math.max(most, d); for (const [j, q] of [0, 2, 8, 24].entries()) if (d > q) o[j]++; D.data[i] = D.data[i + 1] = D.data[i + 2] = Math.min(255, d * 8); D.data[i + 3] = 255; }
        const K = 12, bw = Math.floor(A.width / K), bh = Math.floor(A.height / K), on = new Uint8Array(bw * bh); // squares of 12 points whose mean colour changed by more than 10: something else is there, not grain
        for (let v = 0; v < bh; v++) for (let u = 0; u < bw; u++) { const m = [0, 0, 0]; for (let b = 0; b < K; b++) for (let a = 0; a < K; a++) { const i = ((v * K + b) * A.width + u * K + a) * 4; for (let q = 0; q < 3; q++) m[q] += A.data[i + q] - B.data[i + q]; } if (Math.max(...m.map(Math.abs)) > 10 * K * K) on[v * bw + u] = 1; }
        let patch = [0, 0, 0]; for (let i = 0; i < on.length; i++) if (on[i] === 1) { const st = [i]; on[i] = 2; let c = 0, sx = 0, sy = 0; while (st.length) { const j = st.pop(), u = j % bw, w = (j - u) / bw; c++; sx += u; sy += w; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = u + a, y = w + b; if (x >= 0 && y >= 0 && x < bw && y < bh && on[y * bw + x] === 1) { on[y * bw + x] = 2; st.push(y * bw + x); } } } if (c > patch[0]) patch = [c, Math.round((sx / c + 0.5) * K), Math.round((sy / c + 0.5) * K)]; }
        g.putImageData(D, 0, 0); return { patch, over: o.map((q) => +(q / n * 100).toFixed(3)), mean: +(sum / n).toFixed(3), most, url: c.toDataURL('image/png') }; }, [pics[0][i], pics[1][i]]);
      console.log(`${i} ${names[i]}: over 0/2/8/24: ${r.over.join(' / ')} %, mean ${r.mean}, most ${r.most}${r.patch[0] >= 4 ? `, PATCH of ${r.patch[0]} squares at ${r.patch.slice(1)}` : ''}`);
      if (!few || r.patch[0] >= 4) for (const [q, u] of [['old', pics[0][i]], ['new', pics[1][i]], ['diff', r.url]]) writeFileSync(`${out}/${i}-${q}.png`, Buffer.from(u.split(',')[1], 'base64')); }
    console.log(await p.evaluate(() => JSON.stringify(window.__view.fit?.pics?.stat || null)));
  }
  await br.close();
}
