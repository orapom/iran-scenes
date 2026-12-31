// Builds the site into dist/: the main page (index.html, its pictures in home/), the workshop's map with every place
// (dev/index.html, with its 3D terrain in terrain/), one page per built place
// (<id>/index.html), and the scripts in dist/assets/ (home.js, map.js, scene.js, and iran-scenes.js for apps), sharing chunks so three.js loads once.
//   node tools/build.mjs            all built places
//   node tools/build.mjs damavand   only that one (faster while working on a scene)
//   OUT=dist-damavand node tools/build.mjs damavand   into another folder (so several builds can run side by side)
// The part viewer (parts/index.html) is built every time: its index lists every module under src/scenes/ and src/lib/
// that exports `meta` and `build` (one thing per file; see src/lib/README.md), read from the source without running it.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process'; import { gzipSync } from 'node:zlib';
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PLACES, where, countryOf } from '../src/places.js';
import { aboutPage } from './about.mjs';
import { mapOf, mapsModule } from './about-maps.mjs';
import { homePage } from './home.mjs';
import { treasury, treasuryPage, indexModule } from './treasury.mjs';
import { rules, oneLine } from './treasury-rules.mjs';
import { codeOf, floorCodeOf, shaderCodeOf, paintedCodeOf } from './cook/code.mjs';
import { listParts } from './parts-list.mjs';
import { born } from './guard/born.mjs';

const only = process.argv[2];
const D = process.env.OUT || 'dist';
const extra = (process.env.BUILD_EXTRA || '').split(',');   // places still being made, built only when asked
const built = PLACES.filter((p) => (p.built || extra.includes(p.id)) && (!only || p.id === only));
rmSync(D, { recursive: true, force: true }); mkdirSync(`${D}/assets`, { recursive: true });
const t0 = Date.now();

// ---- the parts' index: { meta, file, load } for each module with `export const meta` and a build function
const { parts, partWarn } = listParts();
// PARTS_WARN=1 lists what is wrong with each part's meta; otherwise one line
if (process.env.PARTS_WARN) for (const w of partWarn) console.warn('parts:', w);
else if (partWarn.length) console.warn(`parts: ${partWarn.length} meta problems (PARTS_WARN=1 lists them)`);
const partsIndex = `export const PARTS = [\n${parts.map((p) => `  { meta: ${JSON.stringify(p.meta)}, file: ${JSON.stringify(p.file)}, load: () => import(${JSON.stringify('./' + p.file)}) },`).join('\n')}\n];\n`;
// ---- the treasury (/treasury/): the good single things, hall by hall (tools/treasury.mjs)
const halls = await treasury(parts), rooms = indexModule(halls);
try { const w = oneLine(rules(halls)); if (w) console.warn(w); } catch (e) { console.warn(`treasury: its rules could not be checked (${e.message})`); }
const partsPlugin = { name: 'parts-index', setup(b) {
  b.onResolve({ filter: /^parts:index$/ }, () => ({ path: 'parts-index', namespace: 'parts' }));
  b.onResolve({ filter: /^treasury:(cards|makers)$/ }, (a) => ({ path: a.path, namespace: 'treasury' }));
  b.onResolve({ filter: /^about:maps$/ }, () => ({ path: 'about-maps', namespace: 'about' }));
  b.onLoad({ filter: /.*/, namespace: 'about' }, () => ({ contents: mapsModule(built.map((p) => p.id)), resolveDir: join(process.cwd(), 'src/scenes'), loader: 'js' }));
  b.onLoad({ filter: /.*/, namespace: 'treasury' }, (a) => ({ contents: rooms[a.path.split(':')[1]], resolveDir: process.cwd(), loader: 'js' }));
  b.onLoad({ filter: /.*/, namespace: 'parts' }, () => ({ contents: partsIndex, resolveDir: process.cwd(), loader: 'js' }));
} };

// which commit this is, for the measuring pages (src/numbers/build.js); a + when the files differ from it
const commit = (() => { try { const g = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim(); return g('rev-parse', '--short=8', 'HEAD') + (g('status', '--porcelain', '--untracked-files=no', '--', 'src', 'site') ? '+' : ''); } catch { return ''; } })();
const strays = (e) => { try {   // what git does not know among the files it stopped at: half-copied, or deleted upstream and still lying in an old worktree
  const files = [...new Set((e.errors || []).map((x) => x.location?.file).filter(Boolean))], odd = files.filter((f) => execFileSync('git', ['ls-files', '--', f], { encoding: 'utf8' }).trim() === '');
  if (odd.length) console.error(`git does not know ${odd.join(', ')}: a stray copy? Remove it, or finish it, and build again.`); } catch { /* no git here */ } throw e; };
// the cooked sheets a phone may have (src/cooked/README.md): only where the code draws what it drew when they were checked
const cooked = {}; { const N = JSON.parse(readFileSync('src/cooked/checked.json', 'utf8')); for (const id of Object.keys(N)) if (built.some((p) => p.id === id)) { if (await codeOf(id) === N[id].code) cooked[id] = N[id].rest; else console.warn(`cooked: ${id}'s drawings may have changed, phones draw them themselves until: node tools/cook.mjs ${id} <dist> --check`); } }
// the walking floors made beforehand (tools/cook/floors.mjs): the same; `old` ones are asked for with ?floors=1 only
const floors = {}; { const N = JSON.parse(readFileSync('src/cooked/floors.json', 'utf8')); for (const id of Object.keys(N)) if (built.some((p) => p.id === id)) { const ok = await floorCodeOf(id) === N[id].code; floors[id] = { file: N[id].file, eras: N[id].eras, ...(ok ? {} : { old: 1 }) }; if (!ok) console.warn(`floors: ${id}'s walking floors may have changed, phones read them themselves until: node tools/cook/floors.mjs ${id} <dist> --check`); } }
// the first pictures' shaders written down beforehand (tools/cook/shaders.mjs, site/ahead.js): the same; an old list is not handed out (LISTS=old: all the same, to compare)
const noted = (f) => (existsSync(`src/cooked/${f}.json`) ? JSON.parse(readFileSync(`src/cooked/${f}.json`, 'utf8')) : {});   // (an older tree, measured by the guard, has none)
const lists = {}; { const N = noted('shaders'), gone = []; for (const id of Object.keys(N)) if (built.some((p) => p.id === id)) { const { code, ...r } = N[id]; if (process.env.LISTS === 'old' || await shaderCodeOf(id) === code) lists[id] = r; else gone.push(id); }
  if (gone.length) console.warn(`shaders: the texts of ${gone.join(', ')} may have changed, they are asked for as the scene comes to them until: node tools/cook/shaders.mjs <dist> <folder> ${gone.join(' ')}`); }
// the orders to the dear drawn sheets (tools/cook/painted.mjs, src/painted.js): the same
const painted = {}; { const N = noted('painted'); for (const id of Object.keys(N)) if (built.some((p) => p.id === id)) { const { code, ...r } = N[id]; if (await paintedCodeOf(id) === code) painted[id] = r; else console.warn(`painted: ${id}'s drawings may have changed, phones draw them themselves until: node tools/cook/painted.mjs ${id} <dist> <folder>`); } }
const out = await build({
  entryPoints: { home: 'src/pages/home.js', map: 'src/pages/map.js', scene: 'src/pages/scene.js', about: 'src/pages/about.js', parts: 'src/pages/parts.js', treasury: 'src/pages/treasury.js', 'treasury-pictures': 'src/pages/treasury-pictures.js', phone: 'src/pages/phone.js', rust: 'src/pages/rust.js', 'rust-view': 'src/pages/rust-view.js', 'rust-full': 'src/pages/rust-full.js', 'rust-scene': 'src/pages/rust-scene.js', 'cooked-worker': 'src/pages/cooked-worker.js', 'iran-scenes': 'src/view.js' }, plugins: [partsPlugin, ...(process.env.BORN ? [born] : [])],
  bundle: true, splitting: true, format: 'esm', minify: !process.env.PLAIN, target: 'es2022', outdir: `${D}/assets`,
  define: { __BUILD__: JSON.stringify(commit), __COOKED__: JSON.stringify(cooked), __FLOORS__: JSON.stringify(floors), __PAINTED__: JSON.stringify(painted), ...(process.env.VISITS ? { __VISITS__: JSON.stringify(process.env.VISITS) } : {}) }, chunkNames: 'chunks/[name]-[hash]', metafile: true, logLevel: 'error', legalComments: 'none',
}).catch(strays);
// every lazy import of our own chunks reports a chunk that is gone (the site was updated since the page opened): site/fresh.js
for (const f of Object.keys(out.metafile.outputs)) {
  if (!f.endsWith('.js')) continue;
  const s = readFileSync(f, 'utf8'), r = s.replace(/\bimport\(("\.\.?\/[^"]+\.js")\)/g, '$&.catch(globalThis.__fresh?.($1,import.meta.url))');
  if (r !== s) writeFileSync(f, r);
}
// site/fresh.js goes inline at the top of each page, so it is there whatever else fails to load
const fresh = `<script>\n${readFileSync('site/fresh.js', 'utf8')}</script>\n</head>`, page = (f) => readFileSync(f, 'utf8').replace('</head>', () => fresh);
writeFileSync(`${D}/index.html`, homePage(page('site/index.html')));
for (const d of ['home', 'fonts']) cpSync(`site/${d}`, `${D}/${d}`, { recursive: true });
mkdirSync(`${D}/dev`, { recursive: true }); writeFileSync(`${D}/dev/index.html`, page('site/dev.html')); copyFileSync('site/style.css', `${D}/style.css`);
writeFileSync(`${D}/.nojekyll`, '');
// the 3D map's terrain (made by tools/make-terrain.mjs), fetched only when someone opens 3D
if (existsSync('site/terrain')) cpSync('site/terrain', `${D}/terrain`, { recursive: true, filter: (f) => !f.endsWith('.txt') });
mkdirSync(`${D}/parts`, { recursive: true }); writeFileSync(`${D}/parts/index.html`, page('site/parts.html'));
mkdirSync(`${D}/treasury`, { recursive: true }); writeFileSync(`${D}/treasury/index.html`, treasuryPage(page('site/treasury.html'), halls)); writeFileSync(`${D}/treasury/pictures.html`, '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Pictures</title><script type="module" src="../assets/treasury-pictures.js"></script>');
if (existsSync('site/treasury')) cpSync('site/treasury', `${D}/treasury`, { recursive: true, filter: (f) => !f.endsWith('.json') });
mkdirSync(`${D}/phone`, { recursive: true }); writeFileSync(`${D}/phone/index.html`, page('site/phone.html'));   // what a real phone makes of a scene (src/numbers.js)
// /rust/: one hall made and drawn twice, by Rust and by JavaScript, and measured (rust/README.md). hall.wasm is built by tools/rust/build.mjs and committed: this build needs no Rust
mkdirSync(`${D}/rust/view`, { recursive: true }); writeFileSync(`${D}/rust/index.html`, page('site/rust.html')); writeFileSync(`${D}/rust/view/index.html`, page('site/rust-view.html')); for (const f of ['hall.wasm', 'figures.json']) copyFileSync(`site/rust/${f}`, `${D}/rust/${f}`);
// /rust/<place>/: a whole place, by the Rust player and by its live scene (rust/place/README.md); its files are on the branch `cooked` under rust/ (site/rust/places.json says in which folder)
if (existsSync('site/rust/sheets.wasm')) copyFileSync('site/rust/sheets.wasm', `${D}/rust/sheets.wasm`); copyFileSync('site/rust/place.wasm', `${D}/rust/place.wasm`);   // (the pages: below, with the scenes')
// the loading page: its script inline (site/loading-bar.js), and how long this scene's opening took where it was measured (site/load-times.json, written by tools/load-times.mjs; a scene without a row has the middle of all)
// (and the scripts it fetches first, as they are in this very build: b bytes, z packed)
const O = out.metafile.outputs, sizes = new Map(), sizeOf = (f) => { if (!sizes.has(f)) { const x = readFileSync(f); sizes.set(f, [x.length, gzipSync(x, { level: 6 }).length]); } return sizes.get(f); };
const scripts = (id) => { const all = new Set(), go = (f) => { if (!f || all.has(f)) return; all.add(f); for (const i of O[f].imports) if (i.kind === 'import-statement' && O[i.path]) go(i.path); }; go(`${D}/assets/scene.js`); go(Object.keys(O).find((f) => O[f].entryPoint === `src/scenes/${id}.js`)); let b = 0, z = 0; for (const f of all) { const [x, y] = sizeOf(f); b += x; z += y; } return { b, z }; };
const rowOf = (id) => { const r = times[id] || times._; if (!r) return null; const { raw, real, f, ...phone } = r.phone || {}; return { ...scripts(id), phone: r.phone ? phone : null, desk: r.desk || null }; };
const times = JSON.parse(readFileSync('site/load-times.json', 'utf8')), tpl = page('site/scene.html').replace('<script src="loading-bar.js"></script>', () => `<script>\n${readFileSync('site/loading-bar.js', 'utf8')}</script>`).replace('<script src="ahead.js"></script>', () => `<script>\n${readFileSync('site/ahead.js', 'utf8')}</script>`), aboutTpl = page('site/about.html');
copyFileSync('site/about.css', `${D}/about.css`); if (existsSync('site/about')) cpSync('site/about', `${D}/about`, { recursive: true });
for (const p of built) {
  mkdirSync(`${D}/${p.id}`, { recursive: true });
  // {{where.en}}: city and province (or country, or sea); {{loc.en}}: the same, ending in the country
  const v = { ...p, where: { fa: where(p, 'fa', { county: false }), en: where(p, 'en', { county: false }) } };
  v.loc = { en: v.where.en + (countryOf(p) === 'IR' && p.province ? ', Iran' : '') };
  const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  writeFileSync(`${D}/${p.id}/index.html`, tpl.replace('{{load}}', () => JSON.stringify(rowOf(p.id))).replace('{{shaders}}', () => JSON.stringify(lists[p.id] || null)).replace(/\{\{(\w+)(?:\.(\w+))?\}\}/g, (_, a, b) => esc(b ? v[a]?.[b] : v[a])));
  // the account behind the scene's link: what it is, its states, all sources
  // (two pages: Persian at about/, English at about/en/)
  const more = { map: mapOf(p.id), pic: existsSync(`site/about/${p.id}-day.webp`) }; mkdirSync(`${D}/${p.id}/about/en`, { recursive: true });
  for (const l of ['fa', 'en']) writeFileSync(`${D}/${p.id}/about/${l === 'en' ? 'en/' : ''}index.html`, await aboutPage(aboutTpl, p, l, more));
}
// the Rust side of a place: rust/<name>/ compares, rust/<name>/scene/ is the place itself, the live scene's page with the player's script in the loading bar (src/pages/rust-scene.js)
for (const [name, r] of Object.entries(JSON.parse(readFileSync('site/rust/places.json', 'utf8')))) {
  const p = PLACES.find((x) => x.id === r.id), at = `${D}/rust/${name}`, v = { ...p, where: { en: where(p, 'en', { county: false }) } }, root = `<html data-name="${name}" data-id="${p.id}" data-data="${r.data}" `, up = (t, n) => t.replaceAll('../style.css', `${'../'.repeat(n)}style.css`); mkdirSync(`${at}/scene`, { recursive: true });
  writeFileSync(`${at}/index.html`, page('site/rust.html').replace('<html ', root).replace(/<title>[^<]*/, `<title>${r.title}`).replace(/content="The prayer hall[^"]*"/, `content="${r.about}"`).replace(/src="[./]+assets\/rust\.js"/, 'src="../../assets/rust-full.js"').replaceAll('href="../style.css"', 'href="../../style.css"'));
  writeFileSync(`${at}/scene/index.html`, up(tpl, 3).replace('<html ', root).replace("'../assets/scene.js?v='", "'../../../assets/rust-scene.js?v='").replace('{{load}}', 'null').replace('{{shaders}}', 'null').replace('<head>', '<head><meta name="robots" content="noindex">').replace(/\{\{(\w+)(?:\.(\w+))?\}\}/g, (_, a, b) => String((b ? v[a]?.[b] : v[a]) ?? '').replace(/[&<>"]/g, ''))); if (existsSync(`site/rust/${name}.json`)) copyFileSync(`site/rust/${name}.json`, `${at}/figures.json`);
}
const kb = Object.values(out.metafile.outputs).reduce((s, o) => s + o.bytes, 0) / 1024;
console.log(`${D}: main page + map + ${built.length} scene pages + parts (${parts.length}) + treasury (${halls.reduce((n, h) => n + h.things.length, 0)}), ${kb.toFixed(0)} KB of scripts, ${Date.now() - t0} ms`);
