// sitemap-relief.mjs: the land under a nature scene's site map (src/lib/sitemap/README.md, `relief`), sampled from the
// scene's own height function into a small grid, printed as a line to paste into src/scenes/<id>/relief.js.
//   node tools/sitemap-relief.mjs --module src/scenes/sabalan/terrain.js --call "makeLand().land(x, z)" --box x0,z0,x1,z1 [--n 120]
//     a module whose height function runs in node; `m` is the module, its exports are in scope
//   node tools/sitemap-relief.mjs --url http://localhost:8102/falak-ol-aflak/ --box x0,z0,x1,z1 [--n 120]
//     else from the page itself: explore mode's own ground (needs Playwright); cells it has no ground for take the
//     nearest height; --cap <y> cuts off walls and towers that belong to the ground there
// --out writes src/scenes/<id>/relief.js whole.
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const A = process.argv.slice(2), opt = (k, d) => (A.includes('--' + k) ? A[A.indexOf('--' + k) + 1] : d);
const [x0, z0, x1, z1] = opt('box', '').split(',').map(Number), n = +opt('n', 120); if (!Number.isFinite(z1)) { console.error('--box x0,z0,x1,z1 missing'); process.exit(2); }
const w = x1 - x0, d = z1 - z0, nx = w >= d ? n : Math.round(n * w / d), nz = w >= d ? Math.round(n * d / w) : n, P = [];
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) P.push([x0 + w * i / (nx - 1), z0 + d * j / (nz - 1)]);
let H, from; globalThis.location ??= { search: '', hash: '' };
if (opt('module')) { const m = await import(pathToFileURL(resolve(opt('module')))), call = opt('call'), body = call.match(/^(\w+\(\))\.(.+)$/); from = `${opt('module')}: ${call}`; const keys = Object.keys(m), make = new Function(...keys, body ? `const o = ${body[1]}; return (x, z) => o.${body[2]};` : `return (x, z) => ${call};`)(...keys.map((k) => m[k])); H = P.map(([x, z]) => make(x, z)); }
else {
  const { chromium } = await import('playwright'), b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage(); from = `the page's own ground in explore mode`;
  await p.goto(opt('url') + '?debug=1&explore=1&theme=day'); await p.waitForFunction(() => window.__view?.explore?.active && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(1500);
  H = await p.evaluate((P) => P.map(([x, z]) => { const h = window.__view.explore.heightAt(x, z); return Number.isFinite(h) ? h : null; }), P); await b.close();
  for (let pass = 0; H.some((h) => h == null) && pass < nx + nz; pass++) { const G = H.slice(); for (let q = 0; q < H.length; q++) if (H[q] == null) { const i = q % nx, j = (q / nx) | 0, N = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, c]) => (i + a >= 0 && i + a < nx && j + c >= 0 && j + c < nz ? H[(j + c) * nx + i + a] : null)).filter((v) => v != null); if (N.length) G[q] = N.reduce((s, v) => s + v, 0) / N.length; } H = G; }
}
if (opt('cap')) H = H.map((h) => Math.min(h, +opt('cap')));
const lo = Math.min(...H), hi = Math.max(...H), y0 = +lo.toFixed(2), step = +Math.max(0.01, (hi - lo) / 30000).toFixed(4), grid = Buffer.from(Int16Array.from(H, (h) => Math.round((h - y0) / step)).buffer).toString('base64');
const line = `export const relief = { box: [${[x0, z0, x1, z1]}], nx: ${nx}, nz: ${nz}, y0: ${y0}, step: ${step}, grid: '${grid}' };`;
if (opt('out')) { writeFileSync(opt('out'), `// The land under the site map: heights sampled by tools/sitemap-relief.mjs from ${from}\n// (${nx} x ${nz} over the box, scene metres, ${lo.toFixed(1)} to ${hi.toFixed(1)} m; int16, row by row from z0).\n${line}\n`); console.log(opt('out'), nx, 'x', nz, lo.toFixed(1), 'to', hi.toFixed(1), 'm', (line.length / 1024).toFixed(0), 'KB'); } else console.log(line);
