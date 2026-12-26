// A scene from straight above, north up, without perspective, at a known scale: to lay beside or over a plan or a satellite picture.
//   node tools/plan-view.mjs <base url> <id> <out.jpg> [--span 260] [--at 0,0] [--era complete] [--hide 'tree|fill|crown'] [--outline] [--top 400]
// --span: metres across the picture (default: the whole site map and a little more). --at: east,north metres of the middle, from the scene's origin.
// --hide: leaves out whatever has a name, userData.k or userData.kind that fits (trees hide walls and paths). --outline: draws the site map's areas
// over it, so that a map that misses its scene shows at once. --top: height the camera looks down from, over the origin (over high ground: more).
// A grid line every 10, 50, 100, 500 or 1000 m; the scale is printed. Reads north, scale and areas from src/scenes/<id>/sitemap.js of this checkout, so check out what the site
// shows. Things a scene hides because its set view does not see them are missing here too. Needs Playwright and Chrome.
import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs'; import { prepare } from '../src/lib/sitemap/data.js';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const outline = flag('--outline'), hide = val('--hide', ''), era = val('--era', ''), top = +val('--top', 400), at = val('--at', ''), spanArg = +val('--span', 0), [base, id, out] = argv;
if (!out) { console.error('usage: node tools/plan-view.mjs <base url> <id> <out.jpg> [options]'); process.exit(1); }
const m = await import(`../src/scenes/${id}/sitemap.js`), map = m.default ?? m.sitemap ?? m.map, M = prepare(map), N = (map.north || 0) * Math.PI / 180, unit = map.scale || 1;
const A = M.areas.filter((a) => a.P?.length && (!a.era || !era || a.era === era)), E = A.flatMap((a) => a.P.map((p) => p[0])), F = A.flatMap((a) => a.P.map((p) => p[1]));
const lo = [Math.min(...E), Math.min(...F)], hi = [Math.max(...E), Math.max(...F)], W = 1300, H = 1000;
const mid = at ? at.split(',').map(Number) : [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], span = spanArg || 1.06 * Math.max(hi[0] - lo[0], (hi[1] - lo[1]) * W / H);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await p.goto(`${base}/${id}/?debug=1&theme=day&time=12:00${era && '&era=' + era}`, { timeout: 120000 }); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 180000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(({ N, unit, mid, span, W, H, top, hide, areas }) => {
    const v = window.__view, { scene, renderer } = v; v.frame(); let hid = 0, cam = null; const re = hide && new RegExp(hide, 'i');
    scene.traverse((o) => { if (o.isDirectionalLight && o.shadow) cam ||= o.shadow.camera; if (re && [o.name, o.userData?.k, o.userData?.kind].some((q) => q && re.test(q))) { o.visible = false; hid++; } });
    if (!cam) return { error: 'no directional light with a shadow camera to borrow' };
    const C = cam.clone(), k = unit, c = Math.cos(N), s = Math.sin(N), X = (e, n) => [k * (e * c - n * s), k * (-e * s - n * c)], [x, z] = X(...mid);   // east = (cos N, -sin N), north = (-sin N, -cos N) in scene x, z
    C.left = -span / 2 * k; C.right = span / 2 * k; C.top = span * H / W / 2 * k; C.bottom = -C.top; C.near = 1; C.far = (top + 1500) * k; C.zoom = 1; C.updateProjectionMatrix(); C.layers.enableAll();
    C.matrixAutoUpdate = C.matrixWorldAutoUpdate = false; C.matrix.set(c, -s, 0, x, 0, 0, 1, top * k, -s, -c, 0, z, 0, 0, 0, 1); C.matrixWorld.copy(C.matrix); C.matrixWorldInverse.copy(C.matrix).invert();
    scene.fog = null; renderer.setRenderTarget(null); renderer.render(scene, C);
    const d = renderer.domElement, u = document.createElement('canvas'); u.width = W * 2; u.height = H * 2; const g = u.getContext('2d'); g.drawImage(d, 0, 0, u.width, u.height);
    const q = u.width / span, P = (e, n) => [(e - mid[0]) * q + W, H - (n - mid[1]) * q], step = [10, 50, 100, 500, 1000].find((t) => span / t < 14) || 5000;
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.45)'; g.fillStyle = '#fff'; g.font = '22px sans-serif';
    for (let e = Math.ceil((mid[0] - span / 2) / step) * step; e < mid[0] + span / 2; e += step) { const [a] = P(e, 0); g.beginPath(); g.moveTo(a, 0); g.lineTo(a, u.height); g.stroke(); g.fillText(e, a + 4, 24); }
    for (let n = Math.ceil((mid[1] - span) / step) * step; n < mid[1] + span; n += step) { const [, a] = P(0, n); g.beginPath(); g.moveTo(0, a); g.lineTo(u.width, a); g.stroke(); g.fillText(n, 4, a - 4); }
    g.lineWidth = 3; for (const a of areas) { g.strokeStyle = a.built === 'shell' ? '#ff9d2d' : a.built ? '#ff2d2d' : '#2d7dff'; g.beginPath(); a.P.forEach((t, i) => g[i ? 'lineTo' : 'moveTo'](...P(...t))); g.closePath(); g.stroke(); }
    return { hid, step, px: q, u: u.toDataURL('image/jpeg', 0.92) };
  }, { N, unit, mid, span, W, H, top, hide, areas: outline ? A.map((a) => ({ P: a.P, built: a.built })) : [] });
  if (r.error) throw new Error(r.error); writeFileSync(out, Buffer.from(r.u.split(',')[1], 'base64'));
  console.log(`${id}: ${span.toFixed(0)} m across, ${r.px.toFixed(2)} pixels a metre, grid ${r.step} m, middle ${mid.map((t) => t.toFixed(1))} (east, north), ${r.hid} hidden`);
} finally { await b.close(); }
