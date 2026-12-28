// For tools/guard.mjs only (BORN=1 node tools/build.mjs <id>): three.js tells of every material, shape and texture as it is made, so that the guard can say which file made it. Never in the site's build.
import { readFile } from 'node:fs/promises';
export const born = { name: 'born', setup(b) {
  b.onLoad({ filter: /three\.core\.js$/ }, async (a) => {
    let s = await readFile(a.path, 'utf8'), n = 0;
    for (const c of ['Material', 'BufferGeometry', 'Texture']) s = s.replace(new RegExp(`(class ${c} extends EventDispatcher \\{[\\s\\S]*?constructor\\([\\s\\S]*?super\\(\\);)`), (x) => { n++; return `${x} globalThis.__born?.(this, '${c}');`; });
    if (n !== 3) throw new Error('born: three.js is written otherwise now, tools/guard/born.mjs must follow');
    return { contents: s, loader: 'js' };
  });
} };
