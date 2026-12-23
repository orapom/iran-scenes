// Pictures of the statue and its pieces alone, for scoring: always the same spots and light, so passes can be compared.
// node places/shapur-cave/reviews/shots/shots.mjs <out dir> [path to a node_modules]   (from the repo root)
// Frame: the statue's own, feet on y = 0, facing +z. It stands on a pedestal about 1.3 m high, so a visitor's eye is at y = 0.3.
import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import { dirname, resolve, join } from 'path';
import fs from 'fs'; import http from 'http';
const here = dirname(fileURLToPath(import.meta.url)), out = resolve(process.argv[2]), mods = resolve(process.argv[3] || 'node_modules'), R = createRequire(join(mods, 'x.js'));
const { build } = R('esbuild'), { chromium } = R('playwright'), js = join(out, 'js'); fs.mkdirSync(js, { recursive: true });
export const SPOTS = [ // name, era, eye, look at, field of view, width, height
  ['statue-front-5m', 'today', [0.4, 0.3, 5.5], [0, 3.3, 0], 70, 1000, 1400],
  ['statue-front-11m', 'today', [1.5, 2.2, 11], [0, 3.3, 0], 40, 1000, 1400],
  ['statue-his-right-5m', 'today', [-4.6, 0.3, 3.2], [0, 3.3, 0], 70, 1000, 1400],
  ['statue-his-left-5m', 'today', [4.6, 0.3, 3.2], [0, 3.3, 0], 70, 1000, 1400],
  ['statue-back-5m', 'today', [0.5, 0.3, -5.5], [0, 3.3, 0], 70, 1000, 1400],
  ['head-front', 'today', [0.3, 4.6, 4.2], [0, 5.8, 0], 32, 1400, 1100],
  ['head-his-right', 'today', [-3.2, 4.6, 2.6], [0, 5.8, 0], 32, 1400, 1100],
  ['pieces-3m', 'today', [0.3, 1.2, 5], [0.3, 0.5, 0], 60, 1600, 900],
  ['complete-front', 'complete', [-1.5, 1.2, 11.5], [0, 4, 0], 44, 1000, 1400],
  ['complete-back', 'complete', [2.5, 1.2, -11], [0, 4, 0], 44, 1000, 1400],
  ['complete-head', 'complete', [-2, 4.6, 5.2], [0, 6.4, 0], 40, 1400, 1100],
];
await build({ entryPoints: [join(here, 'view.js')], bundle: true, format: 'esm', splitting: true, outdir: js, nodePaths: [mods], logLevel: 'error' });
fs.writeFileSync(join(js, 'index.html'), '<!doctype html><meta charset=utf-8><style>body{margin:0}</style><script type=module src=view.js></script>');
const srv = http.createServer((q, a) => { const u = q.url.split('?')[0], f = join(js, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': f.endsWith('html') ? 'text/html' : 'text/javascript' }); a.end(fs.readFileSync(f)); }).listen(8403);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const [n, era, eye, at, fov, w, h] of SPOTS) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('console', (m) => /error|warn/.test(m.type()) && console.log(n, m.text())); p.on('pageerror', (e) => console.log(n, String(e)));
    await p.goto('http://localhost:8403/'); await p.waitForFunction(() => window.go); console.log(n, JSON.stringify(await p.evaluate((a) => window.go(...a), [era, eye, at, fov]))); await p.screenshot({ path: join(out, n + '.jpg'), type: 'jpeg', quality: 90 }); await p.close();
  }
} finally { await b.close(); srv.close(); fs.rmSync(js, { recursive: true }); }
