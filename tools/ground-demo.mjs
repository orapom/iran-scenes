// Builds the test bench of the grounds (src/lib/ground/demo.js) into dist-ground/:  node tools/ground-demo.mjs
// then  node tools/serve.mjs 8274 dist-ground  →  http://localhost:8274/?kind=slabs&view=eye   (all switches: head of src/lib/ground/demo.js; the cost: await __view.cost())
import { build } from 'esbuild';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const D = process.env.OUT || 'dist-ground'; rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
const out = await build({ entryPoints: { 'ground-demo': 'src/lib/ground/demo.js' }, bundle: true, format: 'esm', minify: true, target: 'es2022', outdir: D, logLevel: 'error', metafile: true });
writeFileSync(`${D}/index.html`, '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Grounds</title><style>html,body{margin:0;height:100%;background:#888}canvas{display:block}</style><script type="module" src="./ground-demo.js"></script>');
for (const [f, o] of Object.entries(out.metafile.outputs)) { const own = Object.entries(o.inputs).filter(([k]) => k.includes('lib/ground')).reduce((a, [, v]) => a + v.bytesInOutput, 0); console.log(f, Math.round(o.bytes / 1024), 'KB, of these the grounds', Math.round(own / 1024), 'KB'); }
