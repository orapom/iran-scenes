// check-switch.mjs: today <-> complete in every built interior: does one still stand on the floor afterwards, and is the picture that of the state opened directly?
//   OUT=dist-bishapur BUILD_EXTRA=bishapur node tools/build.mjs bishapur; node tools/serve.mjs 8171 dist-bishapur
//   node places/bishapur/check-switch.mjs <base url> [--desk] [--late <seconds>] [--early] [--cpu <times slower>] [--only hall,temple-court] [--pics <folder>]
// Phone size (393 x 705 at 2, touch). At each place: there by the map's jump, the switch, the same back. Straight down from the eye a drawn face that looks up must lie at 1.4-1.9 m, on foot;
// `diff` is the mean difference (0-255) from the picture of that state opened directly at that spot. --late: the squares of the town's floor (world/walk-tiles.js) come that much later, as on a slow
// phone (over 60 s: later than explore mode waits). --early: the switch is pressed the moment one has come there, while things still load. Exit code 1 when anything is wrong. On a phone the switch opens the page anew (src/pages/scene.js, reopen(); since 25 Dec 2026): waited for too. (25 Dec 2026: the owner stood under the great hall.)
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'; import { make } from '../../src/scenes/bishapur/world/sitemap.js';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), flag = (k) => A.includes(k) && !!A.splice(A.indexOf(k), 1);
const desk = flag('--desk'), early = flag('--early'), late = +val('--late', 0) * 1000, cpu = +val('--cpu', 1), only = val('--only')?.split(','), pics = val('--pics'), [base] = A; if (!base) { console.log('node places/bishapur/check-switch.mjs <base url>'); process.exit(2); }
if (pics) mkdirSync(pics, { recursive: true });
const NAMES = ['hall', 'iwan-ne', 'mosaic-iwan', 'west-hall', 'se-wing', 'temple-court', 'temple-corridor-nw', 'ruin-bath-3', 'ruin-w4', 'columns', 'madrasa', 'mosque-hall', 'baths', 'fort-keep', 'relief-2', 'cave-dome-hall'];
const all = [...make('today').areas, ...make('complete').areas], spots = (only || NAMES).map((n) => ({ n, ...all.find((a) => a.id === n)?.goto })).filter((s) => s.pos); if (!only || only.includes('field')) spots.push({ n: 'field', pos: [300, null, -60], yaw: -1.2, pitch: 0, level: 'g' });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0; const seen = [];
async function open(era) {
  const p = await b.newPage(desk ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 393, height: 705 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', (e) => { bad++; console.log('ERROR', e.message); });
  if (cpu > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (late) await p.addInitScript(() => { const W = window.Worker; window.Worker = class extends W { set onmessage(f) { super.onmessage = (e) => (e.data?.H && e.data?.blk ? setTimeout(() => f(e), window.__late ?? +(sessionStorage.getItem('late') || 0)) : f(e)); } }; });
  await p.goto(`${base}/bishapur/?debug=1&date=2026-12-25&time=12:00&era=${era}`); await p.waitForFunction(() => window.__view?.explore && window.__setEra, null, { timeout: 200000 }); return p;
}
const calm = (p) => p.waitForFunction(() => { const w = window.__world, c = window.__calm ||= { t: 0 }; if (w?.busy || w?.FAR.busy) { c.t = 0; return false; } c.t ||= performance.now(); return performance.now() - c.t > 1500; }, null, { timeout: 12000, polling: 250 }).catch(() => {});
const clear = (p) => p.waitForFunction(() => ![...document.querySelectorAll('#stage [role=status]')].some((e) => +getComputedStyle(e).opacity > 0), null, { timeout: 90000 }).catch(() => {});   // ("... is being prepared")
const jump = async (p, s) => { await p.evaluate((s) => { window.__calm = null; window.__view.explore.goto(s.pos, s.yaw, s.pitch || 0, { level: s.level, fly: false }); }, s); await p.waitForTimeout(1500); await p.waitForFunction(() => !document.querySelector('.xp-veil'), null, { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(2800); await calm(p); await clear(p); };
const swap = async (p, to) => { await p.evaluate(([to, late]) => { window.__late = late; if (late) sessionStorage.setItem('late', late); window.__calm = null; setTimeout(() => window.__setEra(to), 30); }, [to, late]); await p.waitForFunction((to) => window.__view?.era === to && window.__view.explore?.state === 'on', to, { timeout: 240000 }); await p.waitForTimeout(1600); if (!late) await calm(p); await clear(p); };
// where one stands, and the first drawn face looking up straight under the eye (people left out)
const stand = (p) => p.evaluate(() => {
  const v = window.__view, i = v.explore.info(), e = v.explore.camera.position; let best = Infinity, name = 'nothing';
  v.scene.traverseVisible((m) => {
    if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position || /people/.test(m.name + m.parent?.name)) return; const g = m.geometry, both = [].concat(m.material)[0]?.side === 2; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(m.matrixWorld); if (e.x < bb.min.x || e.x > bb.max.x || e.z < bb.min.z || e.z > bb.max.z || bb.min.y > e.y) return;
    const n = g.index ? g.index.count : g.attributes.position.count, P = g.attributes.position, I = g.index?.array, E = m.matrixWorld.elements, X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0];
    for (let t = 0; t < n; t += 3) {
      for (let o = 0; o < 3; o++) { const k = I ? I[t + o] : t + o, x = P.getX(k), y = P.getY(k), z = P.getZ(k); X[o] = E[0] * x + E[4] * y + E[8] * z + E[12] - e.x; Y[o] = E[1] * x + E[5] * y + E[9] * z + E[13]; Z[o] = E[2] * x + E[6] * y + E[10] * z + E[14] - e.z; }
      const w = (X[1] - X[0]) * (Z[2] - Z[0]) - (X[2] - X[0]) * (Z[1] - Z[0]); if (Math.abs(w) < 1e-9 || (w > 0 && !both)) continue; const l = (X[2] * Z[0] - X[0] * Z[2]) / w, k = (X[0] * Z[1] - X[1] * Z[0]) / w; if (l < 0 || k < 0 || l + k > 1) continue;
      const d = e.y - (Y[0] + l * (Y[1] - Y[0]) + k * (Y[2] - Y[0])); if (d > 0.9 && d < best) { best = d; name = m.name || m.parent?.name || '?'; }
    }
  });
  return { fly: i.fly, level: i.level, pos: e.toArray(), yaw: i.yaw, pitch: i.pitch, down: +best.toFixed(2), on: name };
});
const shot = (p, f) => p.screenshot({ type: 'jpeg', quality: 85, ...(pics ? { path: `${pics}/${f}.jpg` } : {}) });
const judge = (n, to, r) => { const ok = !r.fly && r.down >= 1.4 && r.down <= 1.9; if (!ok) bad++; return `${ok ? 'ok ' : 'BAD'} ${n} -> ${to}: ${r.fly ? 'FLYING, ' : ''}floor ${r.down} m down (${r.on}), level ${r.level}, at ${r.pos.map((x) => x.toFixed(1))}`; };
const other = (e) => (e === 'today' ? 'complete' : 'today');
if (early) for (const s of spots) for (const era of ['today', 'complete']) {
  const p = await open(era); await p.evaluate((s) => window.__view.explore.goto(s.pos, s.yaw, s.pitch || 0, { level: s.level, fly: false }), s); await p.waitForFunction(([x, , z]) => { const q = window.__view.explore.info().pos; return Math.hypot(q[0] - x, q[2] - z) < 6; }, s.pos, { timeout: 90000 }).catch(() => console.log('not there after 90 s')); const to = other(era); await swap(p, to); const r = await stand(p); console.log(judge(s.n + ' early', to, r)); await shot(p, `early-${s.n}-${to}`); await p.close();
} else {
  let era = 'today'; const p = await open(era);
  for (const s of spots) { await jump(p, s); for (let k = 0; k < 2; k++) { era = other(era); await swap(p, era); const r = await stand(p); console.log(judge(s.n, era, r)); seen.push({ s, era, r, pic: (await shot(p, `${s.n}-${era}-switched`)).toString('base64') }); } }
  await p.close();
  // the same spots in each state opened directly
  if (!late) for (const e of ['today', 'complete']) { const d = await open(e); for (const { s, era: x, r, pic } of seen) { if (x !== e) continue; await jump(d, { pos: r.pos, yaw: r.yaw, pitch: r.pitch, level: r.level }); const two = (await shot(d, `${s.n}-${e}-direct`)).toString('base64');
    const diff = await d.evaluate(async (L) => { const [m, n] = await Promise.all(L.map(async (t) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + t; await i.decode(); const c = document.createElement('canvas'); c.width = 98; c.height = 176; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 98, 176); return x.getImageData(0, 0, 98, 176).data; })); let q = 0; for (let i = 0; i < m.length; i++) q += Math.abs(m[i] - n[i]); return q / m.length / 0.75; }, [pic, two]); if (diff > 6) bad++; console.log(diff > 6 ? 'BAD' : 'ok ', s.n, e, 'diff', diff.toFixed(2)); } await d.close(); }
}
await b.close(); console.log(bad ? `${bad} WRONG` : 'all right'); process.exit(bad ? 1 : 0);
