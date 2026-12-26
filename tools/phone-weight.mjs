// What a scene asks of a phone, measured the same way for every scene: the run of ?numbers=1 (src/numbers.js: the opening view, going in,
// walking, turning, two jumps on the map, standing; about a minute) in an Android-like page: 412 x 915 at ratio 2.625, touch, the processor
// slowed twice (6 times until 26 Dec 2026: the owner's phone does the speed test of the processor as fast as this computer unslowed), and what a Mali card's driver does and this computer hides: no way to ask whether a shader is ready, and some 80 ms of the card's
// queue for each shader linked, for which every read from the card waits. The graphics card is this computer's: its times only compare one build with another, they are not a phone's.
//   node tools/phone-weight.mjs <base url> [ids, comma separated | all] [--cpu 2] [--link phone (each shader holds the card's queue 75 ms, as on the owner's phone, measured first on this computer as busy as it is; a number: so many steps; 0: nothing)] [--ratio 2.625] [--desk (1280 x 800, not slowed)] [--csv out.csv] [--shot folder] [--night] [--blocks (the calls of WebGL that held the page longest, by who called)] [--json out.json] [--query fit=0 (without the light layer) or cook=1 (drawn sheets fetched ready made, src/cooked/), full=1 (the long run, about ten minutes) or pair=cook&start=1, pair=pace&start=1 (two ways in turn)] [--net 1.5 (a line of so many Mbit/s; serve with --gzip)]
//   --points: each point of docs/PERFORMANCE.md that can be measured, ticked or not; --table docs/PERFORMANCE.md: the table of all scenes there; --from out.json: both from runs saved before with --json, nothing is run
// Prints the text the phone page gives, and per scene the bytes over the net (gzip) and what is over the budget (src/numbers/budget.js).
import { chromium } from 'playwright'; import { loadavg } from 'node:os'; import { gzipSync } from 'node:zlib'; import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs';
import { textOf } from '../src/numbers/text.js'; import { pairText } from '../src/numbers/pair.js'; import { over, points } from '../src/numbers/budget.js'; import { PLACES } from '../src/places.js';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const list = flag('--points'), table = val('--table'), from = val('--from'), desk = flag('--desk'), night = flag('--night'), blocks = flag('--blocks'), keep = flag('--parallel'), more = val('--query', ''), line = +val('--net', 0), asked = val('--link', desk ? 0 : 'phone'), cpu = +val('--cpu', desk ? 1 : 2), ratio = +val('--ratio', desk ? 2 : 2.625), csv = val('--csv'), json = val('--json'), shot = val('--shot'), [base, which = 'all'] = argv;
const tick = (id, r) => `${id}\n${points(r).map(([n, x, most, ok]) => `  [${ok == null ? '-' : ok ? 'x' : ' '}] ${n}: ${x ?? 'not measured'} (${most})`).join('\n')}`;
// all scenes in one table: only what a scene misses is written out
function write(all) {
  const rows = Object.entries(all).map(([id, r]) => { const P = points(r).filter((p) => p[3] != null), no = P.filter((p) => !p[3]); return [no.length, `| ${id} | ${new Date(r.when).toISOString().slice(0, 10)} | ${P.length - no.length} of ${P.length} | ${no.map(([n, x]) => `${n} ${x}`).join('; ') || 'nothing'} |`]; }).sort((a, b) => a[0] - b[0]);
  const f = readFileSync(table, 'utf8'), A = '<!-- table: tools/phone-weight.mjs --table -->', Z = '<!-- end of table -->', i = f.indexOf(A), j = f.indexOf(Z); if (i < 0 || j < 0) throw new Error(`${table} has no place for the table (${A} ... ${Z})`);
  writeFileSync(table, `${f.slice(0, i + A.length)}\n| Scene | Measured | Kept | Missing |\n|---|---|---|---|\n${rows.map((q) => q[1]).join('\n')}\n${f.slice(j)}`);
}
if (from) { const all = JSON.parse(readFileSync(from, 'utf8')); if (table) write(all); if (list) for (const [id, r] of Object.entries(all)) console.log(tick(id, r)); process.exit(0); }
if (!base) { console.log('node tools/phone-weight.mjs <base url> [ids|all]'); process.exit(2); }
const ids = which === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : which.split(','), all = {};
if (shot) mkdirSync(shot, { recursive: true });
let bad = 0;
// how many steps make one link cost 75 ms here and now (223 shaders took 16.4 s on the owner's phone)
async function steps() {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  const one = (n) => p.evaluate((n) => { const g = document.createElement('canvas').getContext('webgl2'), px = new Uint8Array(4), s = Array.from({ length: n }, (_, i) => `v=fract(v.yzx*${(1 + i / 77).toFixed(4)}+sin(v*v.zxy)+u);if(v.x>.${i % 9 + 1})v=cross(v,v.zxy+${i}.0);`).join(''); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    const t = performance.now(); for (let k = 0; k < 8; k++) { const q = g.createProgram(); for (const [y, x] of [[35633, '#version 300 es\nvoid main(){gl_Position=vec4(0.0);}'], [35632, `#version 300 es\nprecision highp float;out vec4 o;uniform float u;void main(){vec3 v=gl_FragCoord.xyx*0.${Math.floor(1e6 + Math.random() * 8e6)};${s}o=vec4(v,1.0);}`]]) { const h = g.createShader(y); g.shaderSource(h, x); g.compileShader(h); g.attachShader(q, h); } g.linkProgram(q); g.validateProgram(q); }
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return (performance.now() - t) / 8; }, n);
  await one(40); let n = 100; for (let k = 0; k < 3; k++) n = Math.round(Math.min(400, Math.max(5, n * Math.min(3, 75 / await one(n))))); await b.close(); return n;
}
for (const id of ids) {
  const link = asked === 'phone' ? await steps() : +asked; if (asked === 'phone') console.log(`(each shader made as slow as on the phone by ${link} steps)`);
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
  const most = /full=1|pair=/.test(more) ? 25 : 8, stop = setTimeout(() => { console.log(id, `gave no end within ${most} minutes`); b.close(); }, most * 60000);
  try {
    const p = await b.newPage(desk ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: ratio } : { viewport: { width: 412, height: 915 }, deviceScaleFactor: ratio, isMobile: true, hasTouch: true });
    const errors = []; let net = 0, pages = 0; const jobs = []; p.on('domcontentloaded', () => { pages++; });   // (the switch of state opens a phone's page anew: not weighed again)
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    p.on('response', (q) => pages < 2 && jobs.push(q.body().then((x) => { net += /\.(js|html|css|json|svg)(\?|$)/.test(q.url()) || q.url().endsWith('/') ? gzipSync(x, { level: 6 }).length : x.length; }).catch(() => {})));
    // many phones (Mali) have neither of these two: without KHR_parallel_shader_compile a shader is waited for, and all that lies before it on the card with it (--parallel leaves it)
    if (!desk && !keep) await p.addInitScript(() => { const g = WebGL2RenderingContext.prototype, was = g.getExtension; g.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' || n === 'EXT_disjoint_timer_query_webgl2' ? null : was.call(this, n); }; });
    if (link) await p.addInitScript((n) => {   // a small program of n steps linked behind each one: validateProgram makes the card's process finish it, and nothing in the page waits
      const g = WebGL2RenderingContext.prototype, o = {}; for (const k of ['createProgram', 'createShader', 'shaderSource', 'compileShader', 'attachShader', 'linkProgram', 'validateProgram', 'deleteProgram', 'deleteShader']) o[k] = g[k]; let salt = Math.floor(Math.random() * 8e6);   // (another text each run: the computer keeps shaders it has seen)
      const steps = Array.from({ length: n }, (_, i) => `v=fract(v.yzx*${(1 + i / 77).toFixed(4)}+sin(v*v.zxy)+u);if(v.x>.${i % 9 + 1})v=cross(v,v.zxy+${i}.0);`).join('');
      g.linkProgram = function (p) { o.linkProgram.call(this, p); o.validateProgram.call(this, p); const q = o.createProgram.call(this); for (const [t, s] of [[35633, '#version 300 es\nvoid main(){gl_Position=vec4(0.0);}'], [35632, `#version 300 es\nprecision highp float;out vec4 o;uniform float u;void main(){vec3 v=gl_FragCoord.xyx*0.${1e6 + salt++};${steps}o=vec4(v,1.0);}`]]) {
        const h = o.createShader.call(this, t); o.shaderSource.call(this, h, s); o.compileShader.call(this, h); o.attachShader.call(this, q, h); o.deleteShader.call(this, h); }
        o.linkProgram.call(this, q); o.validateProgram.call(this, q); o.deleteProgram.call(this, q); };
    }, link);
    if (blocks) await p.addInitScript(() => { const g = WebGL2RenderingContext.prototype, B = window.__blocks = {}, L = window.__linked = []; addEventListener('pagehide', () => { try { sessionStorage.blocks ||= JSON.stringify([B, L]); } catch { /* */ } }); for (const k of Object.getOwnPropertyNames(g)) { const w = Object.getOwnPropertyDescriptor(g, k).value; if (typeof w !== 'function') continue;
      g[k] = function (...a) { const t = performance.now(), r = w.apply(this, a), m = performance.now() - t; if (k === 'linkProgram') L.push(Math.round(t)); if (m > 15) { const c = new Error().stack.split('\n').slice(3, 9).map((x) => (x.match(/at (?:async )?(\S+)/) || [])[1]).join(' < ').replace(/http\S*\/assets\//g, ''), e = B[`${k} < ${c}`] ||= [0, 0, 0]; e[0] += m; e[1]++; e[2] = Math.max(e[2], m); } return r; }; } });
    if (cpu > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    if (line) { const c = await p.context().newCDPSession(p); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: line < 5 ? 150 : 60, downloadThroughput: line * 125000, uploadThroughput: line * 125000 / 3 }); }
    const load0 = loadavg()[0]; await p.goto(`${base}/${id}/?numbers=1&auto=1${more && `&${more}`}&date=2026-12-22&time=${night ? '22:00' : '12:00'}`);
    await p.waitForFunction(() => window.__numbers, null, { timeout: most * 60000 - 10000, polling: 1000 });
    const r = await p.evaluate(() => window.__numbers), cooked = await p.evaluate(() => { const c = window.__cooked?.pack.stat; return c ? { ...c } : null; }), held = blocks && await p.evaluate(() => { const [B, L] = sessionStorage.blocks ? JSON.parse(sessionStorage.blocks) : [window.__blocks, window.__linked]; return { B: Object.entries(B).sort((a, b) => b[1][0] - a[1][0]).slice(0, 12), L }; });   // (of the first page, before the switch of state)
    await Promise.all(jobs); r.net = net; r.cpu = cpu; r.cooked = cooked; r.load = [load0, loadavg()[0]]; r.errors = errors; all[id] = r;
    if (shot) await p.screenshot({ path: `${shot}/${id}.jpg`, type: 'jpeg', quality: 80 });
    if (held) { const s = {}; for (const t of held.L) s[Math.floor(t / 5000) * 5] = (s[Math.floor(t / 5000) * 5] || 0) + 1; console.log('shaders linked per 5 s:', Object.entries(s).map(([a, n]) => `${a}s ${n}`).join(', ')); } if (held) for (const [k, [ms, n, most]] of held.B) console.log(`held ${Math.round(ms)} ms in ${n}, most ${Math.round(most)}: ${k}`);
    console.log(r.what ? pairText(r) : textOf(id, r)); if (r.what || r.full) { clearTimeout(stop); await b.close(); continue; } if (list) console.log(tick(id, r)); const o = over(r); if (cooked) console.log(`cooked: ${cooked.sheets} sheets, ${(cooked.bytes / 1048576).toFixed(1)} MB of levels, at most ${((cooked.most || 0) / 1048576).toFixed(0)} MB on the card, ${cooked.own} drawn again near by`); console.log(`net ${(net / 1048576).toFixed(1)} MB, load ${r.load.map((x) => x.toFixed(0)).join('-')}${errors.length ? `, ERRORS ${errors.slice(0, 3).join(' | ')}` : ''}${o.length ? `\nover the budget: ${o.join('; ')}` : ''}\n`);
    if (csv) { const f = r.phases, m = r.mem, h = 'id,when,cpu,load,net_mb,first_s,step_s,stop_ms,walk_ms,walk_p95,walk_js,walk_gpu,walk_draws,walk_ktris,open_gpu,stand_gpu,tex_mb,texmax_mb,buf_mb,bufmax_mb,targets_mb,heap_mb,heapmax_mb,programs\n'; if (!existsSync(csv)) writeFileSync(csv, h);
      const w = f.walking || f.opening, M = (x) => Math.round(x / 1048576), n = (x) => (x == null ? '' : +x.toFixed(1)); appendFileSync(csv, [id, new Date(r.when).toISOString().slice(0, 16), cpu, Math.round(r.load[1]), n(net / 1048576), n(r.first / 1000), n((r.step || 0) / 1000), Math.round(r.stop?.ms || 0), n(w.ms), n(w.p95), n(w.js), n(w.gpu), w.draws, Math.round(w.tris / 1000), n(f.opening.gpu), n(f.standing?.gpu), M(m.tex), M(m.texMax), M(m.buf), M(m.bufMax), M(m.rb), M(m.heap), M(m.heapMax), m.prog].join(',') + '\n'); }
  } catch (e) { bad++; console.log(id, 'could not be measured:', String(e).slice(0, 300)); }
  clearTimeout(stop); await b.close().catch(() => {});
}
if (json) writeFileSync(json, JSON.stringify(all)); if (table) write(all);
process.exit(bad ? 1 : 0);
