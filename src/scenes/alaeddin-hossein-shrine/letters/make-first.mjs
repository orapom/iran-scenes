// node src/scenes/alaeddin-hossein-shrine/letters/make-first.mjs : small far pictures of the two great bands, painted from the drawings of the script library themselves (no photo), for the
// first seconds until the sharp writing has come. Writes band-first.js. Needs playwright and esbuild, as the build does.
import { build } from 'esbuild'; import { writeFileSync } from 'node:fs'; import { chromium } from 'playwright';
const here = new URL('.', import.meta.url).pathname, r = await build({ entryPoints: [here + 'first-paint.js'], bundle: true, format: 'iife', write: false }), b = await chromium.launch({ channel: 'chrome', headless: true });
try { const p = await b.newPage(); await p.goto('about:blank'); await p.addScriptTag({ content: r.outputFiles[0].text }); let out = '// Made by make-first.mjs from the drawings of src/lib/script/drawn (no photo): the two great bands as they look from afar, shown until the sharp ones have come.\n';
  for (const [k, w] of [['nur', 1792], ['zalzala', 1024]]) { const [u, W, H, L] = await p.evaluate(([k, w]) => window.go(k, w), [k, w]); console.log(k, W, H, u.length, L.join(' ')); out += `export const ${k.toUpperCase()}_FIRST = '${u}';\n`; } writeFileSync(here + 'band-first.js', out);
} finally { await b.close(); }
