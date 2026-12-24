// Builds the rock test bench (src/lib/rock/demo.js) into dist-rock/:  node tools/rock-demo.mjs
// then  node tools/serve.mjs 8143 dist-rock  →  http://localhost:8143/?piece=cliff&view=photo   (views: src/lib/rock/demo.js)
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
const D = process.env.OUT || 'dist-rock'; rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
const out = await build({ entryPoints: { 'rock-demo': 'src/lib/rock/demo.js' }, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: D, logLevel: 'error', metafile: true });
writeFileSync(`${D}/index.html`, '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Rock</title><style>html,body{margin:0;height:100%;background:#888}canvas{display:block}</style><script type="module" src="./rock-demo.js"></script>');
for (const [f, o] of Object.entries(out.metafile.outputs)) if (o.bytes > 20000) console.log(f, Math.round(o.bytes / 1024), 'KB');
