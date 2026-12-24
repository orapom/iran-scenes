// node tools/view.mjs <out folder>: every text as black outlines on white (svg), to be looked at or read by somebody who is not told the words
import fs from 'node:fs'; import { outlines, lineOutlines } from '../pack.js';
const D = new URL('..', import.meta.url), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(D).filter((n) => /^text-.*\.js$/.test(n))) { const T = Object.values(await import(new URL(f, D)))[0], O = T.words ? lineOutlines(T) : outlines(T), k = 1000;
  fs.writeFileSync(`${out}/${f.slice(5, -3)}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${T.w * k} ${T.h * k}"><rect width="100%" height="100%" fill="#fff"/>${O.map((p) => `<path d="M${p.map(([x, y]) => (x * k).toFixed(1) + ' ' + (y * k).toFixed(1)).join('L')}Z"/>`).join('')}</svg>`); }
