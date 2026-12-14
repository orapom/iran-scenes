// Builds the site into dist/: the map (index.html), one page per built place (<id>/index.html), and the scripts in
// dist/assets/ (map.js, scene.js, and iran-scenes.js for apps), sharing chunks so three.js loads once.
//   node tools/build.mjs            all built places
//   node tools/build.mjs damavand   only that one (faster while working on a scene)
import { build } from 'esbuild';
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { PLACES } from '../src/places.js';

const only = process.argv[2];
const built = PLACES.filter((p) => p.built && (!only || p.id === only));
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/assets', { recursive: true });
const t0 = Date.now();
const out = await build({
  entryPoints: { map: 'src/pages/map.js', scene: 'src/pages/scene.js', 'iran-scenes': 'src/view.js' },
  bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: 'dist/assets',
  chunkNames: 'chunks/[name]-[hash]', metafile: true, logLevel: 'error', legalComments: 'none',
});
copyFileSync('site/index.html', 'dist/index.html'); copyFileSync('site/style.css', 'dist/style.css');
writeFileSync('dist/.nojekyll', '');
const tpl = readFileSync('site/scene.html', 'utf8');
for (const p of built) {
  mkdirSync(`dist/${p.id}`, { recursive: true });
  writeFileSync(`dist/${p.id}/index.html`, tpl.replace(/\{\{(\w+)(?:\.(\w+))?\}\}/g, (_, a, b) => String(b ? p[a][b] : p[a])));
}
const kb = Object.values(out.metafile.outputs).reduce((s, o) => s + o.bytes, 0) / 1024;
console.log(`dist: map + ${built.length} scene pages, ${kb.toFixed(0)} KB of scripts, ${Date.now() - t0} ms`);
