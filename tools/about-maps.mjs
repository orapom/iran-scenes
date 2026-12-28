// The site map of every scene for its About page, without the scene: the `sitemap` loader and the states written in src/scenes/<id>.js, read from the source (importing the scene would bring all of
// it, and three.js, into a page of text). mapsModule() is the module `about:maps` of the build; mapOf(id) → { expr, eras, names } or null.
import { existsSync, readFileSync } from 'node:fs';

// the expression after `name:` in the source, up to the comma or bracket that ends it
export function valueOf(src, name) {
  const m = src.match(new RegExp(`[\\s{,]${name}:\\s*`)); if (!m) return null; let i = m.index + m[0].length, d = 0, q = ''; const from = i;
  for (; i < src.length; i++) { const c = src[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; } if (`'"\``.includes(c)) q = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) break; d--; } else if (c === ',' && !d) break; }
  return src.slice(from, i).trim();
}
const plain = (s) => { try { return s && Function(`"use strict"; return (${s})`)(); } catch { return null; } };
export function mapOf(id) {
  const f = `src/scenes/${id}.js`; if (!existsSync(f)) return null; const all = readFileSync(f, 'utf8'), at = all.lastIndexOf('export default'), src = all.slice(Math.max(0, at)), expr = valueOf(src, 'sitemap');
  if (!expr || !/=>/.test(expr)) return null; return { expr, eras: plain(valueOf(src, 'eras')) || [], names: plain(valueOf(src, 'eraNames')) || {} };
}
export const mapsModule = (ids) => `export const MAPS = {\n${ids.map((id) => [id, mapOf(id)]).filter((x) => x[1]).map(([id, m]) => `  ${JSON.stringify(id)}: ${m.expr},`).join('\n')}\n};\n`;
