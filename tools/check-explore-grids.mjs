// The walking grids of two builds, cell by cell: for a change to how src/explore.js makes them, or to the shared solids.
//   node tools/check-explore-grids.mjs <new base url> <old base url> <ids> [--era complete] [--wait 6] [--mobile]
// The new build goes in as the button does (start()), the old one at once (enter()); then to one place on each floor of the
// site map. Prints per scene and floor how many of the cells looked at differ (blocked or not; ground off by over 2 cm).
import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), era = val('--era', ''), wait = +val('--wait', 6);
const mobile = argv.includes('--mobile'), [neu, old, ids] = argv.filter((a) => !a.startsWith('--'));
for (const id of ids.split(',')) {
  let go = []; try { const { sitemap } = await import(pathToFileURL(`src/scenes/${id}/sitemap.js`)), seen = new Set(); for (const a of sitemap.areas) { const l = [].concat(a.goto?.level ?? a.floor ?? a.floors?.[0])[0]; if (a.built && a.goto && !a.goto.fly && !seen.has(l)) { seen.add(l); go.push({ ...a.goto, level: l }); } } } catch {}
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const R = [];
    for (const base of [neu, old]) {
      const p = await b.newPage(mobile ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }), err = [];
      p.on('pageerror', (e) => err.push(String(e))); p.on('requestfailed', (r) => console.log(id, 'failed:', r.url(), r.failure()?.errorText)); p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(id, r.status(), r.url()); }); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) err.push(m.text().slice(0, 200)); });
      await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=12:00${era && `&era=${era}`}`, { timeout: 120000 }); await p.waitForFunction(() => window.__view && window.__clock && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(wait * 1000);
      R.push({ ...await p.evaluate(async ({ go, soft }) => {
        const e = window.__view.explore; if (!e) return null; const pack = (a) => { const u = new Uint8Array(a.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); }, sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
        if (soft && e.start) await e.start(); else e.enter(); await sleep(4); const out = [], take = (name) => {
          const [x0, , z0] = e.info().pos, H = new Float32Array(250000), B = new Uint8Array(250000); let n = 0, far = 0; for (const q of [400, 200, 100, 50, 25]) if ([[q, 0], [-q, 0], [0, q], [0, -q]].some(([a, c]) => e.cellAt(x0 + a, z0 + c))) { far = q; break; }
          far = Math.min(400, far * 2 || 25); const ox = Math.round(x0 / 10) * 10, oz = Math.round(z0 / 10) * 10;
          for (let j = 0; j < 500; j++) for (let i = 0; i < 500; i++) { const c = e.cellAt(ox - far + far * 2 * (i + .37) / 500, oz - far + far * 2 * (j + .37) / 500); B[n] = c ? c.blk : 9; H[n++] = c ? c.h : NaN; }
          out.push({ name, level: e.level, far, at: [ox, oz], pos: e.info().pos.map((v) => +v.toFixed(1)), H: pack(H), B: pack(B) }); };
        take('entry'); for (const g of go) { if (g.level === out[0].level) continue; e.goto(g.pos, g.yaw || 0, 0, { fly: false, level: g.level }); await sleep(5); take(String(g.level)); } return { out }; }, { go, soft: base === neu }), err }); await p.close();
    }
    for (const r of R) for (const q of r.out || []) { q.B = Buffer.from(q.B, 'base64'); const h = Buffer.from(q.H, 'base64'); q.H = new Float32Array(h.buffer.slice(h.byteOffset, h.byteOffset + h.length)); }
    if (!R[0].out) { console.log(id, 'no explore'); await b.close(); continue; }
    console.log(id, R[0].out.map((n, k) => { const o = R[1].out[k]; if (!o || n.level !== o.level || String(n.at) !== String(o.at) || n.far !== o.far) return `${n.name}: NOT AT THE SAME PLACE ${n.level} ${n.pos} | ${o?.level} ${o?.pos}`;
      let cells = 0, blk = 0, h = 0; for (let i = 0; i < n.B.length; i++) { if (o.B[i] === 9 && n.B[i] === 9) continue; cells++; if (n.B[i] !== o.B[i]) blk++; else if (!n.B[i] && ((n.H[i] !== n.H[i]) !== (o.H[i] !== o.H[i]) || Math.abs(n.H[i] - o.H[i]) > 0.02)) h++; } return `${n.name}(${n.level}): ${blk}+${h} of ${cells}`; }).join('; '), R.some((r) => r.err.length) ? JSON.stringify(R.map((r) => r.err)) : '');
  } catch (e) { console.log(id, 'FAILED', String(e).slice(0, 200)); } await b.close();
}
