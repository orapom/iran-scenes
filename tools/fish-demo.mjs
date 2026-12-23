// Builds the fish test bench (src/lib/fish/demo.js) into dist-fish/:  node tools/fish-demo.mjs
// then  node tools/serve.mjs 8133 dist-fish  →  http://localhost:8133/?view=lineup&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-fish';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'fish-demo': 'src/lib/fish/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/fish-demo.html', `${D}/index.html`);
console.log(`${D}: fish test bench`);
