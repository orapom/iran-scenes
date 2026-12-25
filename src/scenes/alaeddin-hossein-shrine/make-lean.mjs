// Makes lean-table.js and warm-table.js: opens the built scene, takes every material's finished shader text and notes which numbers differ between materials of one kind.
//   node src/scenes/alaeddin-hossein-shrine/make-lean.mjs [base url, a build of this very code]
import { chromium } from 'playwright'; import fs from 'node:fs'; import { bare, hash, numbers } from './lean.js';
const base = process.argv[2] || 'http://localhost:8102', b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), G = new Map(); let n = 0, W = null, U = null;
try { for (const [w, h] of [[1280, 800], [412, 915]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(`${base}/alaeddin-hossein-shrine/?debug=1&lean=log&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__view && window.__alaeddin, null, { timeout: 180000 }); await p.waitForTimeout(6000);
  await p.waitForFunction(() => window.__alaeddin.done, null, { timeout: 120000 }); await p.evaluate(() => window.__view.explore.start()); await p.waitForTimeout(4000);
  const [L, wh, us] = await p.evaluate(() => { const A = window.__alaeddin; A.scene.traverse((o) => { for (const m of [].concat(o.material || [])) m.customProgramCacheKey(); }); return [A.lean, A.warm, A.used]; }); await p.close(); n += L.length;
  W ||= wh; U ||= us; for (const [, v, f] of L) for (const s of [v, f]) { const k = hash(bare(s)), g = G.get(k) || G.set(k, []).get(k); g.push(numbers(s)); }
} } finally { await b.close(); }
const T = {}; for (const [k, g] of [...G].sort()) { const at = g[0].map((_, i) => i).filter((i) => g.some((q) => q[i] !== g[0][i])); if (at.length) T[k] = at; }
fs.writeFileSync(new URL('./lean-table.js', import.meta.url), `// Made by make-lean.mjs: do not edit. Shader text without its numbers (hashed) -> which of its numbers differ between materials.\nexport const TABLE = {\n${Object.entries(T).map(([k, a]) => `  '${k}': ${JSON.stringify(a)},`).join('\n')}\n};\n`);
const Q = {}, cost = new Map(W.filter((q) => q[1] !== 'part').map(([, set, name, ms], i) => [`${set} ${name}`, [ms, i]])); for (const [id, u] of Object.entries(U)) { const q = Object.keys(u).filter((k) => cost.get(k)?.[0] >= 0.5).sort((a, b) => cost.get(a)[1] - cost.get(b)[1]); if (id !== 'first' && q.length) Q[id] = q; }
fs.writeFileSync(new URL('./warm-table.js', import.meta.url), `// Made by make-lean.mjs: do not edit. The sheets each part needs, whoever comes first draws them: S of the outside (context.js), I of the inside (inside.js).\nexport const SHEETS = {\n${Object.entries(Q).map(([k, a]) => `  '${k}': ${JSON.stringify([...new Set(a)])},`).join('\n')}\n};\n`);
console.log('longest steps', W.sort((a, b) => b[3] - a[3]).slice(0, 40).map((q) => q.join(' ')).join(', '));
console.log(n, 'texts,', G.size, 'kinds,', Object.keys(T).length, 'with numbers of their own,', Object.values(T).reduce((a, x) => a + x.length, 0), 'numbers');
