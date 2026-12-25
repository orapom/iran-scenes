// What a scene asks of a phone, measured the same way for every scene: the run of ?numbers=1 (src/numbers.js: the opening view, going in,
// walking, turning, two jumps on the map, standing; about a minute) in an Android-like page: 412 x 915 at ratio 2.625, touch, the processor
// slowed 4 times. The graphics card is this computer's: its times only compare one build with another, they are not a phone's.
//   node tools/phone-weight.mjs <base url> [ids, comma separated | all] [--cpu 4] [--ratio 2.625] [--desk (1280 x 800, not slowed)] [--csv out.csv] [--shot folder] [--night] [--json out.json] [--query fit=0 (without the light layer)]
// Prints the text the phone page gives, and per scene the bytes over the net (gzip) and what is over the budget (src/numbers/budget.js).
import { chromium } from 'playwright'; import { loadavg } from 'node:os'; import { gzipSync } from 'node:zlib'; import { writeFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs';
import { runText } from '../src/numbers/store.js'; import { over } from '../src/numbers/budget.js'; import { PLACES } from '../src/places.js';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const desk = flag('--desk'), night = flag('--night'), keep = flag('--parallel'), more = val('--query', ''), cpu = +val('--cpu', desk ? 1 : 6), ratio = +val('--ratio', desk ? 2 : 2.625), csv = val('--csv'), json = val('--json'), shot = val('--shot'), [base, which = 'all'] = argv;
if (!base) { console.log('node tools/phone-weight.mjs <base url> [ids|all]'); process.exit(2); }
const ids = which === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : which.split(','), all = {};
if (shot) mkdirSync(shot, { recursive: true });
let bad = 0;
for (const id of ids) {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
  const stop = setTimeout(() => { console.log(id, 'gave no end within 8 minutes'); b.close(); }, 480000);
  try {
    const p = await b.newPage(desk ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: ratio } : { viewport: { width: 412, height: 915 }, deviceScaleFactor: ratio, isMobile: true, hasTouch: true });
    const errors = []; let net = 0, pages = 0; const jobs = []; p.on('domcontentloaded', () => { pages++; });   // (the switch of state opens a phone's page anew: not weighed again)
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    p.on('response', (q) => pages < 2 && jobs.push(q.body().then((x) => { net += /\.(js|html|css|json|svg)(\?|$)/.test(q.url()) || q.url().endsWith('/') ? gzipSync(x, { level: 6 }).length : x.length; }).catch(() => {})));
    // many phones (Mali) have neither of these two: without KHR_parallel_shader_compile a shader is waited for, and all that lies before it on the card with it (--parallel leaves it)
    if (!desk && !keep) await p.addInitScript(() => { const g = WebGL2RenderingContext.prototype, was = g.getExtension; g.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' || n === 'EXT_disjoint_timer_query_webgl2' ? null : was.call(this, n); }; });
    if (cpu > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    const load0 = loadavg()[0]; await p.goto(`${base}/${id}/?numbers=1&auto=1${more && `&${more}`}&date=2026-12-22&time=${night ? '22:00' : '12:00'}`);
    await p.waitForFunction(() => window.__numbers, null, { timeout: 470000, polling: 1000 });
    const r = await p.evaluate(() => window.__numbers); await Promise.all(jobs); r.net = net; r.cpu = cpu; r.load = [load0, loadavg()[0]]; r.errors = errors; all[id] = r;
    if (shot) await p.screenshot({ path: `${shot}/${id}.jpg`, type: 'jpeg', quality: 80 });
    console.log(runText(id, r)); const o = over(r); console.log(`net ${(net / 1048576).toFixed(1)} MB, load ${r.load.map((x) => x.toFixed(0)).join('-')}${errors.length ? `, ERRORS ${errors.slice(0, 3).join(' | ')}` : ''}${o.length ? `\nover the budget: ${o.join('; ')}` : ''}\n`);
    if (csv) { const f = r.phases, m = r.mem, h = 'id,when,cpu,load,net_mb,first_s,step_s,stop_ms,walk_ms,walk_p95,walk_js,walk_gpu,walk_draws,walk_ktris,open_gpu,stand_gpu,tex_mb,texmax_mb,buf_mb,bufmax_mb,targets_mb,heap_mb,heapmax_mb,programs\n'; if (!existsSync(csv)) writeFileSync(csv, h);
      const w = f.walking || f.opening, M = (x) => Math.round(x / 1048576), n = (x) => (x == null ? '' : +x.toFixed(1)); appendFileSync(csv, [id, new Date(r.when).toISOString().slice(0, 16), cpu, Math.round(r.load[1]), n(net / 1048576), n(r.first / 1000), n((r.step || 0) / 1000), Math.round(r.stop?.ms || 0), n(w.ms), n(w.p95), n(w.js), n(w.gpu), w.draws, Math.round(w.tris / 1000), n(f.opening.gpu), n(f.standing?.gpu), M(m.tex), M(m.texMax), M(m.buf), M(m.bufMax), M(m.rb), M(m.heap), M(m.heapMax), m.prog].join(',') + '\n'); }
  } catch (e) { bad++; console.log(id, 'could not be measured:', String(e).slice(0, 300)); }
  clearTimeout(stop); await b.close().catch(() => {});
}
if (json) writeFileSync(json, JSON.stringify(all));
process.exit(bad ? 1 : 0);
