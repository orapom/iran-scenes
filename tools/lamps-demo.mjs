// Builds the lamps test bench (src/lib/lamps/demo.js) into dist-lamps/:  node tools/lamps-demo.mjs
// then  node tools/serve.mjs 8137 dist-lamps  →  http://localhost:8137/?theme=night&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-lamps';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'lamps-demo': 'src/lib/lamps/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/lamps-demo.html', `${D}/index.html`);
console.log(`${D}: lamps test bench`);
