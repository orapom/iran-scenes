// What a scene's cooked sheets are drawn by: a mark over every file that a module calling cooked.js's sheet() reaches. While it is the one noted in src/cooked/checked.json,
// the cooked sheets are what the code draws, and the site may hand them out; any other mark, and phones draw for themselves, as before (tools/build.mjs).
import { build } from 'esbuild'; import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs';
export async function codeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: [`src/scenes/${id}.js`], bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const I = metafile.inputs, to = (f) => I[f].imports.map((i) => i.path).filter((p) => I[p]), all = new Set(), add = (f) => { if (!all.has(f)) { all.add(f); to(f).forEach(add); } };
  for (const f of Object.keys(I)) if (f !== 'src/cooked.js' && to(f).includes('src/cooked.js')) add(f);
  for (const f of [...all]) if (!f.startsWith("src/") || /^src\/(cooked|fit)/.test(f)) all.delete(f);   // (how they are handed out, not what is on them)
  const files = [...all].sort(), h = createHash('sha256'); for (const f of files) h.update(f).update('\0').update(readFileSync(f)).update('\0');
  return list ? files : h.digest('hex').slice(0, 12);
}
// What a scene's walking floors are read from (tools/cook/floors.mjs): a mark over all files the scene reaches, but those whose things nobody walks on or against, and over how explore mode reads them.
const AIRY = /^src\/(cooked|fit|lib\/(people|sky|birds|fish|sitemap|sound|script|cloth|shader))/;
export async function floorCodeOf(id, list = false) {
  const { metafile } = await build({ entryPoints: [`src/scenes/${id}.js`], bundle: true, splitting: true, format: 'esm', outdir: 'x', write: false, metafile: true, logLevel: 'error', external: ['three', 'three/*'], define: { __BUILD__: '""', __COOKED__: '{}' } });
  const files = [...new Set([...Object.keys(metafile.inputs), 'src/explore-solids.js', 'src/explore-ready.js'])].filter((f) => f.startsWith('src/') && !AIRY.test(f)).sort(), h = createHash('sha256');
  for (const f of files) h.update(f).update('\0').update(readFileSync(f)).update('\0'); return list ? files : h.digest('hex').slice(0, 12);
}
