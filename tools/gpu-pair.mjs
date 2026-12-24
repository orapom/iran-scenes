// The graphics card's own time of two builds, measured in turn: both pages stay open in one browser, neither draws by itself, and short
// bursts go back and forth between them, so other programs' load falls on both alike. One number from tools/work/shot.mjs --gpu says
// little on a busy machine; the difference here holds.
//   node tools/gpu-pair.mjs <ids, comma separated> <old base url> <new base url> [--night | --time 17:20] [--query '&clouds=clear'] [--rounds 24] [--mobile] [--at x,y,z[,yaw,pitch] (explore mode)]
// Prints per scene for both: least, 10th percentile and median of all frames in ms, and `gain`: the median over the rounds of old less new (least frame of each burst).
import { chromium } from 'playwright'; import { loadavg } from 'node:os';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const rounds = +val('--rounds', 24), mobile = flag('--mobile'), time = val('--time', flag('--night') ? '22:00' : '12:00'), query = val('--query', ''), at = val('--at', '')?.split(',').map(Number), [ids, ...bases] = argv;
if (!ids || bases.length !== 2) { console.log('node tools/gpu-pair.mjs <ids> <old base url> <new base url>'); process.exit(2); }
const view = mobile ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 };
const pick = (a, q) => { const s = [...a].sort((x, y) => x - y); return +s[Math.floor(q * (s.length - 1))].toFixed(2); };
let bad = 0;
for (const id of ids.split(',')) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const pages = [];
    for (const base of bases) {
      const p = await b.newPage({ ...view, reducedMotion: 'reduce' });
      await p.addInitScript(() => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => raf.call(window, function go(t) { if (window.__hold) return setTimeout(() => raf.call(window, go), 100); f(t); }); });
      await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=${time}${query}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 });
      if (at?.length > 1) await p.evaluate(async (a) => { const e = window.__view.explore; await e.start(); e.goto(a.slice(0, 3), (a[3] || 0) * Math.PI / 180, (a[4] || 0) * Math.PI / 180, {}); await new Promise((r) => setTimeout(r, 5000)); }, at);
      await p.waitForTimeout(4000); await p.evaluate(() => { window.__hold = true; }); pages.push(p);
    }
    const burst = (p) => p.evaluate(async () => {
      const v = window.__view, gl = v.renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), qs = [], out = [];
      for (let i = 0; i < 9; i++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); v.frame(); gl.endQuery(ext.TIME_ELAPSED_EXT); if (i) qs.push(q); }   // (the first after a pause is not counted)
      for (const q of qs) { for (let n = 0; n < 300 && !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); n++) await new Promise((r) => setTimeout(r, 4)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && !gl.getParameter(ext.GPU_DISJOINT_EXT)) out.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
      return out;
    });
    const all = [[], []], less = [];
    for (let r = 0; r < rounds; r++) { const two = []; for (const k of r % 2 ? [1, 0] : [0, 1]) { two[k] = await burst(pages[k]); all[k].push(...two[k]); } if (two[0].length && two[1].length) less.push(Math.min(...two[0]) - Math.min(...two[1])); }
    const say = (a) => ({ least: pick(a, 0), p10: pick(a, 0.1), median: pick(a, 0.5) });
    console.log(JSON.stringify({ id, time, old: say(all[0]), new: say(all[1]), gain: pick(less, 0.5), quarter: [pick(less, 0.25), pick(less, 0.75)], load: +loadavg()[0].toFixed(1) }));
  } catch (e) { bad++; console.log(id, 'could not be measured:', String(e).slice(0, 200)); }
  await b.close();
}
process.exit(bad ? 1 : 0);
