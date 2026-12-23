// Builds the plants test bench (src/lib/plants/demo.js) into dist-plants/:  node tools/plants-demo.mjs
// then  node tools/serve.mjs 8136 dist-plants  →  http://localhost:8136/?view=lineup&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-plants';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'plants-demo': 'src/lib/plants/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/plants-demo.html', `${D}/index.html`);
console.log(`${D}: plants test bench`);
