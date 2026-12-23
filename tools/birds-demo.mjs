// Builds the birds test bench (src/lib/birds/demo.js) into dist-birds/:  node tools/birds-demo.mjs
// then  node tools/serve.mjs 8132 dist-birds  →  http://localhost:8132/?view=lineup&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-birds';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'birds-demo': 'src/lib/birds/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/birds-demo.html', `${D}/index.html`);
console.log(`${D}: birds test bench`);
