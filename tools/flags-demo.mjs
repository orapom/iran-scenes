// Builds the test bench for flags and cloth (src/lib/flags/demo.js) into dist-flags/:  node tools/flags-demo.mjs
// then  node tools/serve.mjs 8143 dist-flags  →  http://localhost:8143/?view=one&design=iran&wind=5&d=8   (its options are in demo.js)
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-flags';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'flags-demo': 'src/lib/flags/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/flags-demo.html', `${D}/index.html`);
console.log(`${D}: flags test bench`);
