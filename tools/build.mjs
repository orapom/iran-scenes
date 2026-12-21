// Builds the site into dist/: the map (index.html, with its 3D terrain in terrain/), one page per built place
// (<id>/index.html), and the scripts in dist/assets/ (map.js, scene.js, and iran-scenes.js for apps), sharing chunks so three.js loads once.
//   node tools/build.mjs            all built places
//   node tools/build.mjs damavand   only that one (faster while working on a scene)
//   OUT=dist-damavand node tools/build.mjs damavand   into another folder (so several builds can run side by side)
import { build } from 'esbuild';
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync, cpSync, existsSync } from 'node:fs';
import { PLACES, where, countryOf } from '../src/places.js';

const only = process.argv[2];
const D = process.env.OUT || 'dist';
const extra = (process.env.BUILD_EXTRA || '').split(',');   // places still being made, built only when asked
const built = PLACES.filter((p) => (p.built || extra.includes(p.id)) && (!only || p.id === only));
rmSync(D, { recursive: true, force: true }); mkdirSync(`${D}/assets`, { recursive: true });
const t0 = Date.now();
const out = await build({
  entryPoints: { map: 'src/pages/map.js', scene: 'src/pages/scene.js', 'iran-scenes': 'src/view.js' },
  bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: `${D}/assets`,
  chunkNames: 'chunks/[name]-[hash]', metafile: true, logLevel: 'error', legalComments: 'none',
});
copyFileSync('site/index.html', `${D}/index.html`); copyFileSync('site/style.css', `${D}/style.css`);
writeFileSync(`${D}/.nojekyll`, '');
// the 3D map's terrain (made by tools/make-terrain.mjs), fetched only when someone opens 3D
if (existsSync('site/terrain')) cpSync('site/terrain', `${D}/terrain`, { recursive: true, filter: (f) => !f.endsWith('.txt') });
const tpl = readFileSync('site/scene.html', 'utf8');
for (const p of built) {
  mkdirSync(`${D}/${p.id}`, { recursive: true });
  // {{where.en}}: city and province (or country, or sea); {{loc.en}}: the same, ending in the country
  const v = { ...p, where: { fa: where(p, 'fa', { county: false }), en: where(p, 'en', { county: false }) } };
  v.loc = { en: v.where.en + (countryOf(p) === 'IR' && p.province ? ', Iran' : '') };
  const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  writeFileSync(`${D}/${p.id}/index.html`, tpl.replace(/\{\{(\w+)(?:\.(\w+))?\}\}/g, (_, a, b) => esc(b ? v[a]?.[b] : v[a])));
}
const kb = Object.values(out.metafile.outputs).reduce((s, o) => s + o.bytes, 0) / 1024;
console.log(`${D}: map + ${built.length} scene pages, ${kb.toFixed(0)} KB of scripts, ${Date.now() - t0} ms`);

// Removed places keep their old address: a small page that sends visitors on to the place that replaced them.
for (const [from, to] of Object.entries({ persepolis: 'persepolis-site' })) { mkdirSync(`${D}/${from}`, { recursive: true }); writeFileSync(`${D}/${from}/index.html`, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../${to}/"><link rel="canonical" href="../${to}/"><a href="../${to}/">→</a>`); }
