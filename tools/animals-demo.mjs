// Builds the animals test bench (src/lib/animals/demo.js) into dist-animals/:  node tools/animals-demo.mjs
// then  node tools/serve.mjs 8135 dist-animals  →  http://localhost:8135/?view=lineup&debug=1
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-animals';
mkdirSync(D, { recursive: true });
await build({ entryPoints: { 'animals-demo': 'src/lib/animals/demo.js' }, bundle: true, format: 'esm', minify: false, target: 'es2022', outdir: D, logLevel: 'error' });
copyFileSync('tools/animals-demo.html', `${D}/index.html`);
console.log(`${D}: animals test bench`);
