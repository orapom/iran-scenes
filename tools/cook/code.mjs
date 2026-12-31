// What a scene's cooked sheets are drawn by: a mark over every file that a module calling cooked.js's sheet() reaches. While it is the one noted in src/cooked/checked.json,
// the cooked sheets are what the code draws, and the site may hand them out; any other mark, and phones draw for themselves, as before (tools/build.mjs).
import { build } from 'esbuild'; import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs';
export async function codeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: [`src/scenes/${id}.js`], bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const I = metafile.inputs, to = (f) => I[f].imports.map((i) => i.path).filter((p) => I[p]), all = new Set(), add = (f) => { if (!all.has(f)) { all.add(f); to(f).forEach(add); } };
  for (const f of Object.keys(I)) if (f !== 'src/cooked.js' && to(f).includes('src/cooked.js')) add(f);
  for (const f of [...all]) if (!f.startsWith("src/") || /^src\/(cooked|fit|shapes-ahead|beside|keep)/.test(f)) all.delete(f);   // (how they are handed out, not what is on them)
  const files = [...all].sort(), h = createHash('sha256'); for (const f of files) h.update(f).update('\0').update(readFileSync(f)).update('\0');
  return list ? files : h.digest('hex').slice(0, 12);
}
// What a scene's walking floors are read from (tools/cook/floors.mjs): a mark over all files the scene reaches, but those whose things nobody walks on or against, and over how explore mode reads them. (shapes-ahead, beside, keep: where a shape's numbers are worked out, not which.)
const AIRY = /^src\/(cooked|fit|shapes-ahead|beside|keep|lib\/(people|sky|birds|fish|sitemap|sound|script|cloth|shader))/;
export async function floorCodeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: [`src/scenes/${id}.js`], bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const files = [...new Set([...Object.keys(metafile.inputs), 'src/explore-solids.js', 'src/explore-ready.js'])].filter((f) => f.startsWith('src/') && !AIRY.test(f)).sort(), h = createHash('sha256');
  for (const f of files) h.update(f).update('\0').update(readFileSync(f)).update('\0'); return list ? files : h.digest('hex').slice(0, 12);
}
// What the texts of a scene's shaders are made from (tools/cook/shaders.mjs): a mark over three.js's version and every line, in all files the scene and the engine reach, that can bear on such a text. Another shape, another word on a wall, a person moved: the same mark.
// A text that changed unseen does no harm: the page finds it is not in the list and makes it as ever.
const BEARS = /gl_|[iub]?vec[234]|\bmat[34]\b|\bfloat\b|uniform|varying|#(include|define|if)|onBeforeCompile|ProgramCacheKey|defines|Material|Light\b|shadow|\bfog|transparent|\bside\b|alpha|[mM]ap\b|Reflector|toneMapp|vertexColors|flatShading|warm|behind/;
// (not over what workers do and how they are asked: arithmetic, no shader)
export async function shaderCodeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: { a: `src/scenes/${id}.js`, b: 'src/engine.js', c: 'src/lib/sky.js', d: 'src/lib/weather.js' }, bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const files = Object.keys(metafile.inputs).filter((f) => f.startsWith('src/') && !/^src\/(shapes-ahead|beside|keep)|\.job\.js$/.test(f)).sort(), h = createHash('sha256').update(JSON.parse(readFileSync('node_modules/three/package.json', 'utf8')).version);
  for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (BEARS.test(l)) { const t = l.replace(/(^|\s)\/\/(?!\/).*$/, '').trim(); if (t) h.update(t).update('\n'); } return list ? files : h.digest('hex').slice(0, 12);
}
// What the sheets painted from orders are drawn by (tools/cook/painted.mjs, src/painted.js): every file that draws with a function handed to given(), and all those reach.
export async function paintedCodeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: [`src/scenes/${id}.js`], bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const I = metafile.inputs, to = (f) => I[f].imports.map((i) => i.path).filter((p) => I[p]), own = Object.keys(I).filter((f) => to(f).includes('src/painted.js')), all = new Set(), add = (f) => { if (!all.has(f)) { all.add(f); to(f).forEach(add); } };
  for (const f of Object.keys(I)) if (own.includes(f) || to(f).some((p) => own.includes(p))) add(f);
  const files = [...all].filter((f) => f.startsWith('src/') && !AIRY.test(f) && f !== 'src/painted.js').sort(), h = createHash('sha256'); for (const f of files) h.update(f).update('\0').update(readFileSync(f)).update('\0'); return list ? files : h.digest('hex').slice(0, 12);
}
