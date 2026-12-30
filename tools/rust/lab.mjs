// Runs either side of /rust/ in a headless Chrome and writes down what it hands the graphics card, or the picture (author's tool).
//   node tools/rust/lab.mjs dump <js|rust> <folder> [spot] [night]     every draw of one picture (the first, with its shadow picture), its numbers, texts and sheets
//   node tools/rust/lab.mjs meshes js <folder>                         every mesh of the JavaScript side, for prove.mjs
//   node tools/rust/lab.mjs eval <js|rust> <folder> '<expression>'
//   node tools/rust/lab.mjs shots <js|rust> <folder> [spot,spot...]    pictures by day and by night
import { build } from 'esbuild'; import { createServer } from 'node:http'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { join, extname } from 'node:path';
import { chromium } from 'playwright';
const [what, side, dir, a, b] = process.argv.slice(2), D = '.work/lab'; mkdirSync(D, { recursive: true }); mkdirSync(dir, { recursive: true });
await build({ entryPoints: { lab: 'tools/rust/lab.js' }, bundle: true, splitting: true, format: 'esm', target: 'es2022', outdir: D, logLevel: 'error', define: { __BUILD__: '""' } });
writeFileSync(`${D}/index.html`, '<!doctype html><meta charset="utf-8"><body style="margin:0"><script type="module" src="lab.js"></script>');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };
const srv = createServer((q, r) => { const u = new URL(q.url, 'http://x').pathname, f = u.startsWith('/rust-files/') ? join('site/rust', u.slice(12)) : join(D, u === '/' ? 'index.html' : u); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise((f) => srv.once('listening', f)); const port = srv.address().port;
const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await br.newPage({ viewport: { width: 1280, height: 800 } });
page.on('console', (m) => { if (!/GPU stall|favicon/.test(m.text())) console.log('page:', m.text().slice(0, 1500)); }); page.on('pageerror', (e) => console.log('page error:', e.message, e.stack?.slice(0, 900)));
try {
  await page.goto(`http://127.0.0.1:${port}/`); await page.waitForFunction(() => window.lab);
  console.log(JSON.stringify(await page.evaluate(({ side, spy, keep }) => lab.make(side, { spy, keep, base: '/rust-files/' }), { side, spy: what === 'dump', keep: what !== 'shots' })));
  if (side === 'rust') console.log('painted', JSON.stringify(await page.evaluate(() => [Math.round(lab.side.painted()), lab.side.times, lab.side.memory])));
  if (what === 'dump') {
    const r = await page.evaluate(({ s, n }) => lab.record(s, n, true), { s: a || 'open', n: +(b || 0) }); writeFileSync(`${dir}/draws.json`, JSON.stringify(r));
    for (let i = 0; i < r.datas.length; i++) writeFileSync(`${dir}/data-${i}.bin`, Buffer.from(await page.evaluate((i) => lab.data(i), i), 'base64'));
    for (let i = 0; i < r.pics.length; i++) writeFileSync(`${dir}/pic-${i}.rgba`, Buffer.from(await page.evaluate((i) => lab.pic(i), i), 'base64'));
    console.log(`${r.draws.length} draws, ${r.texts.length} texts, ${r.datas.length} buffers, ${r.pics.length} sheets; gl error ${await page.evaluate(() => lab.error())}`);
  } else if (what === 'meshes') {
    const r = await page.evaluate(() => lab.meshes()); writeFileSync(`${dir}/meshes.json`, JSON.stringify(r)); for (let i = 0; i < r.datas.length; i++) writeFileSync(`${dir}/mesh-${i}.bin`, Buffer.from(await page.evaluate((i) => lab.data(i), i), 'base64')); console.log(`${r.meshes.length} meshes`);
  } else if (what === 'shaders') {   // rust/shaders/shaders.txt: the lines all of them are made of, once each; shaders.bin: which lines, in order
    for (const s of ['open', 'qibla', 'rugs', 'window']) await page.evaluate((s) => lab.draw(s, 0), s); const T = await page.evaluate(() => lab.shaders()), NAMES = ['Shade', 'ShadeMany', 'Stone', 'Floor', 'Plain', 'Wall', 'Facet', 'Rug', 'GlassIn', 'GlassOut', 'Timber', 'Copper', 'Glow', 'Wood', 'Cloth', 'Vault', 'RugShadeBack', 'RugShade', 'Halo', 'Beam'], lines = new Map(), order = [];
    const bare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/\/\/.*$/, '').trim().replace(/\s+/g, ' ')).filter(Boolean);
    for (const n of NAMES) { if (!T[n]) throw new Error('no shader ' + n); for (const t of T[n]) { const l = bare(t); order.push(l.length); for (const x of l) { if (!lines.has(x)) lines.set(x, lines.size); order.push(lines.get(x)); } } writeFileSync(`${dir}/${n}.vert`, T[n][0]); writeFileSync(`${dir}/${n}.frag`, T[n][1]); }
    mkdirSync('rust/shaders', { recursive: true }); writeFileSync('rust/shaders/shaders.txt', [...lines.keys()].join('\n')); writeFileSync('rust/shaders/shaders.bin', Buffer.from(Uint16Array.from(order).buffer)); console.log(`${NAMES.length} programs, ${lines.size} lines`);
  } else if (what === 'eval') console.log(JSON.stringify(await page.evaluate(a), null, 1));
  else for (const s of (a || 'open').split(',')) for (const n of [0, 1]) { await page.evaluate(({ s, n }) => lab.draw(s, n), { s, n }); writeFileSync(`${dir}/${s}-${n ? 'night' : 'day'}.png`, Buffer.from((await page.evaluate(() => lab.png())).split(',')[1], 'base64')); }
} finally { await br.close(); srv.close(); }
