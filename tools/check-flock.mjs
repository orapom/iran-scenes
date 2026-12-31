// Do the shared birds (src/engine.js) cross the opening view? Runs each scene's clock ahead a minute, drawing nothing, and
// tells how long at least three birds were in the picture and where:
//   node tools/check-flock.mjs <base url> <scene ids, comma separated>
// → { id, seen: share of the frames of one crossing with 3 birds or more in the picture, dist: metres away (nearest, farthest), height: of the picture, 0 bottom 1 top }
import { chromium } from 'playwright'; const [base, ids] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const id of ids.split(',')) { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); try {
  await p.goto(`${base}/${id}/?debug=1&time=12:00`); await p.waitForFunction(() => window.__view && window.__clock && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(1500);
  console.log(JSON.stringify({ id, ...await p.evaluate(async () => {
    const v = window.__view, r = v.renderer, draw = r.render; let cam, flock; v.scene.traverse((o) => { if (o.isInstancedMesh && o.geometry.attributes.aFlap && o.parent === v.scene && !flock) flock = o; });
    r.render = function (s, c) { if (s === v.scene && !r.getRenderTarget()) cam = c; }; let on = 0, up = 0, dn = 1e9, df = 0, hs = [], M = flock.matrix.clone(), P = flock.position.clone();
    for (let i = 0; i < 60 * 75; i++) { v.frame(); if (i % 6) continue; if (!(i % 600)) await new Promise((q) => setTimeout(q)); flock.updateWorldMatrix(true, false); cam.updateMatrixWorld(); let n = 0, any = false;
      for (let k = 0; k < flock.count; k++) { flock.getMatrixAt(k, M); if (Math.abs(M.elements[0]) + Math.abs(M.elements[2]) + Math.abs(M.elements[1]) < 1e-6) continue; any = true; P.setFromMatrixPosition(M).applyMatrix4(flock.matrixWorld); const d = P.distanceTo(cam.position); P.project(cam); if (P.z < 1 && Math.abs(P.x) < 1 && Math.abs(P.y) < 1) { n++; dn = Math.min(dn, d); df = Math.max(df, d); hs.push((P.y + 1) / 2); } }
      if (any) up++; if (n >= 3) on++; if (!any && up > 20) break; }
    r.render = draw; hs.sort((a, b) => a - b); return { seen: +(on / Math.max(1, up)).toFixed(2), frames: up, ...(hs.length ? { dist: [Math.round(dn), Math.round(df)], height: [hs[0], hs[hs.length >> 1], hs.at(-1)].map((x) => +x.toFixed(2)) } : {}) }; }) }));
 } catch (e) { console.log(JSON.stringify({ id, failed: String(e).slice(0, 160) })); } await p.close(); }
await b.close();
