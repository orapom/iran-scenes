// Where does the page wait for the graphics card while shaders are still being made? On a phone without KHR_parallel_shader_compile a reading (readPixels, getBufferSubData)
// or a question about an unfinished shader waits for EVERY shader asked for till then: 10 to 12 s in one stop on a real phone (27 Dec 2026). A computer hides it, so here
// each such call is noted with how many shaders were unfinished at that moment and who made it, whatever it cost on this machine.
//   node tools/check-card-waits.mjs <scene id> <base url> [--areas a,b,c | --n 5] [--night] [--ms 190: what one shader costs] [--compile: the texts cost it, not the linking] [--full: the stacks]
import { chromium } from 'playwright'; import { FLAGS, PHONE, steps, noAsking, slowLinks } from './as-phone.mjs';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), has = (k) => A.includes(k) && !!A.splice(A.indexOf(k), 1);
const areas = val('--areas', '')?.split(',').filter(Boolean), n = +val('--n', 5), ms = +val('--ms', 190), night = has('--night'), full = has('--full'), text = has('--compile'), [id, base] = A;
const k = await steps(chromium, ms), b = await chromium.launch(FLAGS), p = await b.newPage({ ...PHONE, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log('ERROR', e.message));
await noAsking(p); await slowLinks(p, k, text);
await p.addInitScript(() => { Error.stackTraceLimit = 40;
  const g = WebGL2RenderingContext.prototype, own = {}, open = new Map(), W = window.__waited = []; for (const q of ['linkProgram', 'compileShader', 'deleteProgram', 'fenceSync', 'getSyncParameter', 'deleteSync']) own[q] = g[q]; let quiet = false;
  const left = (gl) => { for (const [q, f] of open) if (own.getSyncParameter.call(gl, f, 0x9114) === 0x9119) { own.deleteSync.call(gl, f); open.delete(q); } return open.size; };
  g.linkProgram = function (q) { own.linkProgram.call(this, q); open.set(q, own.fenceSync.call(this, 0x9117, 0)); };
  g.compileShader = function (h) { own.compileShader.call(this, h); open.set(h, own.fenceSync.call(this, 0x9117, 0)); };
  g.deleteProgram = function (q) { if (q && open.has(q)) { own.deleteSync.call(this, open.get(q)); open.delete(q); } own.deleteProgram.call(this, q); };
  const note = (gl, what, many, f) => { const t = performance.now(), r = f(), took = performance.now() - t; W.push({ at: t, what, many, ms: took, by: new Error().stack.split('\n').slice(3, 27).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')) }); return r; };
  for (const q of ['readPixels', 'getBufferSubData', 'finish', 'checkFramebufferStatus', 'getError', 'isTexture']) { const was = g[q]; g[q] = function (...a) { if (q === 'readPixels' && typeof a[6] === 'number') return was.apply(this, a); const m = left(this); return m ? note(this, q, m, () => was.apply(this, a)) : was.apply(this, a); }; }
  for (const q of ['useProgram', 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'getAttribLocation']) { const was = g[q]; g[q] = function (o, ...a) { if (!o || quiet || !open.has(o)) return was.call(this, o, ...a); const m = left(this); if (!open.has(o)) return was.call(this, o, ...a); quiet = true; try { return note(this, q, m, () => was.call(this, o, ...a)); } finally { quiet = false; if (q !== 'useProgram') { own.deleteSync.call(this, open.get(o)); open.delete(o); } } }; }
});
await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-25&time=${night ? '21:00' : '12:00'}`); const t0 = Date.now();
await p.waitForFunction(() => window.__view?.explore && window.__sitemap && !document.getElementById('ld'), null, { timeout: 240000 });
const take = async (say) => { const L = await p.evaluate(() => { const x = window.__waited.splice(0); return x; }), by = new Map();
  for (const w of L) { const key = `${w.what}: ${full ? w.by.join(' < ') : w.by.slice(0, 5).map((s) => s.replace(/ \(.*?([\w-]+\.js:\d+:\d+)\)$/, ' $1')).join(' < ')}`, o = by.get(key) || by.set(key, { n: 0, many: 0, ms: 0 }).get(key); o.n++; o.many = Math.max(o.many, w.many); o.ms += w.ms; }
  const l = [...by].sort((x, y) => y[1].ms - x[1].ms); console.log(`${say}: ${L.length} waits, ${Math.round(L.reduce((s, w) => s + w.ms, 0))} ms, longest ${Math.round(Math.max(0, ...L.map((w) => w.ms)))}`); for (const [q, o] of l.slice(0, 6)) console.log(`   ${o.n} x, up to ${o.many} unfinished, ${Math.round(o.ms)} ms  ${q}`); };
await take(`under the bar (${((Date.now() - t0) / 1000).toFixed(1)} s)`); await p.waitForTimeout(12000); await take('12 s of the opening view');
await p.evaluate(() => __view.explore.start()); await p.waitForTimeout(6000); await take('way in');
const go = await p.evaluate(([only, n]) => { const M = __sitemap.data || __sitemap.M, L = M.areas.filter((a) => a.built && a.go?.pos && !a.go.fly); return (only.length ? only.map((q) => L.find((a) => a.id === q)) : Array.from({ length: n }, (_, i) => L[Math.floor(i * (L.length - 1) / Math.max(1, n - 1))])).filter(Boolean).map((a) => ({ id: a.id, ...a.go })); }, [areas, n]);
for (const a of go) { await p.evaluate((a) => { __view.explore.goto(a.pos, a.yaw || 0, a.pitch || 0, { level: a.level, fly: false }); }, a); await p.waitForTimeout(12000); await take(a.id); }
await b.close();
