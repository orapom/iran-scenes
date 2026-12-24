// Every part: each module under src/scenes/ and src/lib/ with a plain `export const meta` and a build function. For tools/build.mjs and the treasury's tools.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { metaFromSource, validateMeta } from '../src/lib/part.js';

export function listParts() {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.js') ? [join(d, e.name)] : []));
  const parts = [], partWarn = [];
  for (const f of [...walk('src/scenes'), ...walk('src/lib')].sort()) {
    const src = readFileSync(f, 'utf8');
    if (!/^export\s+const\s+meta\s*=/m.test(src)) continue;
    let meta;
    try { meta = metaFromSource(src); } catch (e) { partWarn.push(`${f}: meta is not a plain literal (${e.message})`); continue; }
    if (!meta?.id || !meta.place) { console.warn(`parts: ${f} left out: its meta must be a plain object written there, \`export const meta = { id, place, ... }\``); continue; }
    if (!/^export\s+(async\s+)?function\s+build\s*\(|^export\s+(const|let)\s+build\s*=|^export\s*\{[^}]*\bbuild\b/m.test(src)) { partWarn.push(`${f}: no export function build(ctx), left out`); continue; }
    for (const p of validateMeta(meta)) partWarn.push(`${f}: ${p}`);
    parts.push({ meta, file: relative('.', f) });
  }
  return { parts, partWarn };
}
