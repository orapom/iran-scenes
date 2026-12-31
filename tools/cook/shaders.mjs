// Writes down the texts of the shaders a scene asks for until it stands (site/ahead.js gives them to the card as the page opens; src/cooked/README.md, "Shaders asked for ahead"): each built scene is opened as a phone and as a
// computer does, in every state of the place, at noon and in the evening, and what all hours have in common is kept, in the order it was asked for.
//   OUT=dist-x node tools/build.mjs [<id>];  node tools/cook/shaders.mjs dist-x cooked/shaders <id> [<id> ...|all]      -> cooked/shaders/<id>-<hash>.bin, noted in src/cooked/shaders.json
// Then: zsh tools/cook/push-floors.sh --shaders <file>..., and publish src/cooked/shaders.json after it said PUSHED. Never to main.
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { createHash } from 'node:crypto'; import { deflateSync } from 'node:zlib'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname, join } from 'node:path';
import { shaderCodeOf } from './code.mjs'; import { FLAGS, PHONE } from '../as-phone.mjs'; import { PLACES } from '../../src/places.js';
const [dist, dest, ...ids] = process.argv.slice(2); if (!ids.length) { console.log('node tools/cook/shaders.mjs <dist> <out folder> <id> [<id> ...|all]'); process.exit(2); }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }, NOTED = new URL('../../src/cooked/shaders.json', import.meta.url);
const server = createServer((q, r) => { let f = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const base = `http://localhost:${server.address().port}`, DESK = { viewport: { width: 1512, height: 860 }, deviceScaleFactor: 2 };
const spy = () => { const P = WebGL2RenderingContext.prototype, src = new Map(), pr = new Map(), L = window.__asked = [], before = (n, f) => { const was = P[n]; P[n] = function (...a) { f(...a); return was.apply(this, a); }; };
  before('shaderSource', (s, t) => src.set(s, t)); before('createProgram', () => {}); before('attachShader', (p, s) => { if (!pr.has(p)) pr.set(p, { t: [], b: [] }); pr.get(p).t.push(src.get(s)); }); before('bindAttribLocation', (p, i, n) => { if (!pr.has(p)) pr.set(p, { t: [], b: [] }); pr.get(p).b.push([i, n]); });
  before('linkProgram', (p) => { if (window.__ld?.stage !== 'done') L.push(pr.get(p)); }); };
async function opened(b, ctx, id, q) {   // [{ t: [vertex, fragment], b: [[place, name]] }]
  const c = await b.newContext(ctx), p = await c.newPage(); try { await p.addInitScript(spy); await p.goto(`${base}/${id}/?ahead=0&cook=0&shaders=0&${q}`); await p.waitForFunction(() => window.__ld?.stage === 'done', null, { timeout: 240000, polling: 200 });
    return { L: await p.evaluate(() => __asked), eras: await p.evaluate(() => [...document.querySelectorAll('.era [data-era]')].map((e) => e.dataset.era)), era: await p.evaluate(() => document.body.dataset.era || null) }; } finally { await c.close(); }
}
let b = null, n = 0, bad = 0; const all = ids[0] === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : ids;
for (const id of all) { try {
  if (n++ % 6 === 0) { await b?.close(); b = await chromium.launch(FLAGS); }
  const kept = new Map(), said = []; let eras = null, has = 0;   // text -> { t, b, mask, times }
  for (let e = 0; e < (eras?.length || 1); e++) for (const [d, ctx] of [PHONE, DESK].entries()) {
    const at = eras && e ? `&era=${eras[e]}` : '', a = await opened(b, ctx, id, `date=2026-12-22&time=12:00${at}`); if (!eras) eras = a.eras.length > 1 ? [a.era, ...a.eras.filter((x) => x !== a.era)] : [];   // (the state the page opens in first)
    const z = await opened(b, ctx, id, `date=2026-12-22&time=21:00${at}`), left = new Map(), key = (x) => JSON.stringify([x.t, x.b]); for (const x of z.L) left.set(key(x), (left.get(key(x)) || 0) + 1);
    const bit = 1 << (e * 2 + d), times = new Map(); let k = 0; for (const x of a.L) { const q = key(x); if (!left.get(q)) continue; left.set(q, left.get(q) - 1); const i = times.get(q) || 0; times.set(q, i + 1); const name = `${i} ${q}`; if (!kept.has(name)) kept.set(name, { ...x, mask: 0 }); kept.get(name).mask |= bit; k++; }
    if (k) has |= bit; said.push(`${eras[e] || ''} ${d ? 'computer' : 'phone'} ${k} of ${a.L.length} and ${z.L.length}`);
  }
  // every line once, every text once; a text is the places of its lines, each told from the one before
  const l = new Map(), t = new Map(), line = (s) => { if (!l.has(s)) l.set(s, l.size); return l.get(s); }, tx = (s) => { if (!t.has(s)) { let was = -1; t.set(s, [t.size, s.split('\n').map((x) => { const i = line(x), d = i - was - 1; was = i; return d; })]); } return t.get(s)[0]; };
  const p = [...kept.values()].map((x) => { const r = [tx(x.t[0]), tx(x.t[1]), x.mask]; if (x.b.length) r.push(x.b); return r; }); if (!p.length) throw new Error('no shader is asked for at every hour');
  const Z = deflateSync(JSON.stringify({ l: [...l.keys()], t: [...t.values()].map((x) => x[1]), p }), { level: 9 }), file = `${id}-${createHash('sha256').update(Z).digest('hex').slice(0, 10)}.bin`; mkdirSync(dest, { recursive: true }); writeFileSync(join(dest, file), Z);
  const N = JSON.parse(readFileSync(NOTED, 'utf8')); N[id] = { code: await shaderCodeOf(id), file, has, ...(eras.length ? { eras } : {}) }; writeFileSync(NOTED, `{\n${Object.entries(N).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  console.log(`${id}: ${file}, ${(Z.length / 1024).toFixed(0)} KB; ${said.join('; ')}`);
} catch (x) { bad++; console.log(`${id}: NOT WRITTEN, ${String(x.message || x).slice(0, 200)}`); await b?.close().catch(() => {}); b = null; n = 0; } }
await b?.close(); server.close(); process.exit(bad ? 1 : 0);
