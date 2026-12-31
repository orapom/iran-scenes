// The near plane in the air (src/explore-near.js): two builds side by side, flying in each scene. For each build, at each spot:
// the near plane, and (10, 40 and 90 m up) `wrong`: how many pixels in 10,000 differ from the same instant drawn with true depths
// (thin layers that fight: these flicker as one moves).
// Also the near plane at home, on foot, after landing and after leaving, the longest frame when flying starts, console errors,
// and a sheet of pictures (first build above, second below): 10, 40 and 90 m up, then 4 and 9 m beside the highest thing around.
//   node tools/check-explore-near.mjs <new base url> <old base url> <out dir> <ids> [--night] [--mobile] [--era complete]
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), era = argv.includes('--era') ? argv.splice(argv.indexOf('--era'), 2)[1] : '';
const night = argv.includes('--night'), mobile = argv.includes('--mobile'), [neu, old, out, ids] = argv.filter((a) => !a.startsWith('--')); mkdirSync(out, { recursive: true });
const W = mobile ? 300 : 640, H = mobile ? 650 : 400;
for (const id of ids.split(',')) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const R = []; let spots = null;
    for (const base of [neu, old]) {
      const p = await b.newPage(mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }), err = [];
      p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) err.push(m.text().slice(0, 200)); });
      await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=${night ? '22:00' : '12:00'}${era && `&era=${era}`}`, { timeout: 120000 }); await p.waitForFunction(() => window.__view && window.__clock && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(5000);
      const r = await p.evaluate(async ({ spots, W, H }) => {
        const v = window.__view, e = v.explore; if (!e) return null;
        const wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), P = [], c = document.querySelector('canvas.scene3d'), k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true });
        const G = v.renderer, draw = G.render.bind(G); let S = null; G.render = (s, cam) => { if (cam === e.camera) S = s; draw(s, cam); };
        const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const fg = f.getContext('2d', { willReadFrequently: true });
        const wrong = (up) => {   // the same instant drawn with the near plane as it is and with one far enough off for true depths
          const cam = e.camera, was = cam.near, D = [], au = G.shadowMap.autoUpdate; G.shadowMap.autoUpdate = false;
          for (const n of [was, up * 0.05]) { cam.near = n; cam.updateProjectionMatrix(); G.clear(); draw(S, cam); fg.drawImage(c, 0, 0); D.push(fg.getImageData(0, 0, f.width, f.height).data); }
          cam.near = was; cam.updateProjectionMatrix(); G.shadowMap.autoUpdate = au; let n = 0; const [A, B] = D;
          for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n++;
          return +(n / A.length * 4e4).toFixed(1); };
        const home = e.camera.near; e.enter(); await wait(1.5); const walk = e.camera.near, i = e.info(); let first = 0;
        { let last = performance.now(), on = true; const tick = () => { const n = performance.now(); first = Math.max(first, n - last); last = n; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); e.setFly(true); await wait(2.5); on = false; }
        if (!spots) {
          const [x, , z] = e.info().pos, f = e.info().floor; spots = [[x, f + 10, z, -0.2], [x, f + 40, z, -0.5], [x, f + 90, z, -0.9]];
          const M = e.around?.(); if (M) {   // beside the highest thing within 120 m, looking at it
            let b = null; for (let j = 5; j < M.nz - 5; j++) for (let a = 5; a < M.nx - 5; a++) { const t = M.top[j * M.nx + a], X = M.x0 + (a + .5) * M.cell, Z = M.z0 + (j + .5) * M.cell; if (t < 1e6 && Math.hypot(X - x, Z - z) < 120 && (!b || t > b[1])) b = [X, t, Z]; }
            if (b) for (const r of [4, 9]) spots.push([b[0], b[1] - 1, b[2] + r, -0.15, 0]);
          }
        }
        const near = [], shim = [];
        for (const [x, y, z, pt, yw] of spots) { e.goto([x, y, z], yw ?? i.yaw, pt, { fly: true }); await wait(3.6); v.frame(); near.push([+e.info().pos[1].toFixed(0), +e.camera.near.toFixed(2)]); g.drawImage(c, 0, 0, W, H); P.push(k.toDataURL('image/jpeg', 0.85)); if (shim.length < 3) shim.push(wrong([10, 40, 90][shim.length])); }
        e.setFly(false); await wait(2.5); const back = e.camera.near; e.exit(); await wait(4.5);
        return { spots, near, shim, home, walk, back, after: e.camera.near, first: Math.round(first), P };
      }, { spots, W, H });
      if (!r) break; spots = r.spots; R.push({ ...r, err }); await p.close();
    }
    if (!R.length) { console.log(id, 'no explore'); await b.close(); continue; }
    const f = (r) => ({ near: r.near.map((a) => a.join(':')).join(' '), wrong: r.shim.join(' '), own: [r.home, r.walk, r.back, r.after].map((n) => +n.toFixed(3)).join(' '), first: r.first, err: r.err });
    console.log(JSON.stringify({ id, new: f(R[0]), old: f(R[1]) }));
    const s = await b.newPage({ viewport: { width: (W + 2) * 5, height: H } }); await s.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${R[0].P.length},${W}px);gap:2px">${R.flatMap((r) => r.P).map((u) => `<img src="${u}" width=${W}>`).join('')}`); writeFileSync(`${out}/${id}.jpg`, await s.screenshot({ fullPage: true, type: 'jpeg', quality: 80 }));
  } catch (e) { console.log(id, 'FAILED', String(e).slice(0, 200)); }
  await b.close();
}
