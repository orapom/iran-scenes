// Builds the people test bench (src/lib/people/demo.js) into dist-people/:  node tools/people-demo.mjs
// then  node tools/serve.mjs 8131 dist-people  →  http://localhost:8131/?view=crowd&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-people';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'people-demo': 'src/lib/people/demo.js' }, bundle: true, splitting: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/people-demo.html', `${D}/index.html`);
console.log(`${D}: people test bench`);
