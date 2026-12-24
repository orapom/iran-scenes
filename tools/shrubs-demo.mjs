// Builds the test bench of the low plants (src/lib/plants/low/demo.js) into dist-shrubs/:  node tools/shrubs-demo.mjs
// then  node tools/serve.mjs 8137 dist-shrubs  →  http://localhost:8137/?sp=oleander&d=5   (&live=1 to see the wind)
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-shrubs';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'shrubs-demo': 'src/lib/plants/low/demo.js' }, bundle: true, format: 'esm', target: 'es2022', outdir: D, logLevel: 'error' });
writeFileSync(`${D}/index.html`, '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Low plants test bench</title><style>html,body{margin:0;height:100%;overflow:hidden;background:#111}</style><body><script type="module" src="./shrubs-demo.js"></script></body></html>');
console.log(`${D}: low plants test bench`);
