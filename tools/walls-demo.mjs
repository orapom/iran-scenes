// Builds the test bench of the old walls (src/lib/walls/demo.js) into dist-walls/:  node tools/walls-demo.mjs
// then  node tools/serve.mjs 8263 dist-walls  →  http://localhost:8263/?kind=rubble&trace=1&view=photo   (all switches: head of src/lib/walls/demo.js)
import { build } from 'esbuild';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-walls'; rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
const out = await build({ entryPoints: { 'walls-demo': 'src/lib/walls/demo.js' }, bundle: true, format: 'esm', minify: true, target: 'es2022', outdir: D, logLevel: 'error', metafile: true });
writeFileSync(`${D}/index.html`, '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Walls</title><style>html,body{margin:0;height:100%;background:#888}canvas{display:block}</style><script type="module" src="./walls-demo.js"></script>');
for (const [f, o] of Object.entries(out.metafile.outputs)) { const own = Object.entries(o.inputs).filter(([k]) => k.includes('lib/walls')).reduce((a, [, v]) => a + v.bytesInOutput, 0); console.log(f, Math.round(o.bytes / 1024), 'KB, of these the walls', Math.round(own / 1024), 'KB'); }
