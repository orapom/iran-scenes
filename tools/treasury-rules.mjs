// What a program can check of the treasury's rules (src/lib/README.md, "What may come in"): both languages, a source or an honest `inferred`,
// a picture by day and by night, no picture older than the thing's own files, no id twice. It only warns and never stops a build.
//   used by tools/build.mjs (one line), tools/check-treasury.mjs (every line), tools/make-treasury-pictures.mjs (keeps each thing's `files` mark)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { HALLS } from '../src/treasury/halls/index.js';
import { LEFT_OUT } from '../src/treasury/left-out.js';

const PICS = 'site/treasury', name = (id, t) => `${PICS}/${id.replace(/\//g, '--')}-${t}.webp`, MAKE = 'src/treasury/make.js';
const read = new Map(), text = (f) => { if (!read.has(f)) read.set(f, existsSync(f) && statSync(f).isFile() ? readFileSync(f, 'utf8') : null); return read.get(f); };
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\.{1,2}\/[^'"]+)['"]/g, at = (f, i) => normalize(join(dirname(f), i.split('?')[0]));
const next = new Map(), leads = (f) => { if (!next.has(f)) next.set(f, [...new Set([...(text(f) ?? '').matchAll(IMPORT)].map((m) => at(f, m[1])))].filter((g) => text(g) != null)); return next.get(f); };

// the files a `make: [maker, ...words]` begins at: what its maker in make.js fetches; of a list `word: () => import(...)` only its own word
let makers = null;
function makerText(fn) {
  const src = text(MAKE); if (!makers) { makers = {}; const parts = src.split(/\n(?=(?:async )?function |const |export |  async |  \/\/|\/\/ )/); for (const p of parts) { const n = /^\s*(?:async )?(?:function )?(?:const )?([A-Za-z]\w*)\s*[(=]/.exec(p)?.[1]; if (n) makers[n] = (makers[n] ?? '') + p; } }
  let s = makers[fn] ?? ''; for (const n of Object.keys(makers)) if (n !== fn && n !== 'F' && new RegExp(`\\b${n}\\b`).test(s)) s += '\n' + makers[n]; return s;
}
function makerFiles([fn, ...words]) {
  const s = makerText(fn);
  const own = [], keyed = /['"]?([\w-]+)['"]?\s*:\s*\[?\s*\{?[^,;\n]{0,40}?\(\)\s*=>\s*import\(\s*['"](\.[^'"]+)['"]/g, taken = new Set(); for (const m of s.matchAll(keyed)) { taken.add(m[2]); if (words.includes(m[1]) || m[1] === 'from') own.push(m[2]); }
  for (const m of s.matchAll(IMPORT)) if (!taken.has(m[1])) own.push(m[1]); return [...new Set(own)].map((i) => at(MAKE, i));
}
// every file of ours a thing is made from, its own first
export function filesOf(t) {
  const seen = new Set(), go = t.make ? makerFiles(t.make) : t.file ? [t.file] : []; while (go.length) { const f = go.pop(); if (seen.has(f) || text(f) == null) continue; seen.add(f); go.push(...leads(f)); } return [...seen].sort();
}
// a short mark of all of them together; it changes when one of them does (blank lines and lines that are only a remark do not count)
const marks = new Map(), mark = (f) => { if (!marks.has(f)) marks.set(f, createHash('sha1').update(text(f).split('\n').filter((l) => l.trim() && !/^\s*\/\//.test(l)).join('\n')).digest('hex')); return marks.get(f); };
export const filesMark = (t) => createHash('sha1').update(JSON.stringify(t.make ?? '') + (t.make ? makerText(t.make[0]) : '') + filesOf(t).map((f) => f + mark(f)).join()).digest('hex').slice(0, 10);

const both = (x) => x && x.fa?.trim() && x.en?.trim(), PERSIAN = /[\u0600-\u06ff]/;
// halls: what treasury() of tools/treasury.mjs gives. Returns { faults: [[id, what]], old: [id] }
export function rules(halls) {
  const faults = [], old = [], say = (id, w) => faults.push([id, w]), ids = HALLS.flatMap((h) => h.things.map((t) => t.id)), once = new Set();
  for (const id of ids) { if (once.has(id)) say(id, 'stands twice in the halls'); once.add(id); if (LEFT_OUT[id]) say(id, 'is in a hall and in left-out.js'); }
  for (const t of halls.flatMap((h) => h.things)) {
    for (const k of ['name', 'about']) if (!both(t[k])) say(t.id, `${k}: not in both languages`); else if (!PERSIAN.test(t[k].fa) || PERSIAN.test(t[k].en)) say(t.id, `${k}: the languages look exchanged`);
    for (const k of ['age', 'maker', 'from', 'how', 'inferred', 'text']) if (t[k] && !both(t[k])) say(t.id, `${k}: not in both languages`);
    const scene = t.place && t.place !== 'shared' && (existsSync(`places/${t.place}/SOURCES.md`)); if (!scene && !t.sources?.length && !t.docs && !t.source && !t.inferred) say(t.id, 'no source, and nothing said under `inferred`');
    for (const k of ['day', 'night']) if (!existsSync(name(t.id, k))) say(t.id, `no picture by ${k}`);
    if (t.pic?.f && t.pic.f !== filesMark(t)) old.push(t.id);
  }
  let P = {}; try { P = JSON.parse(readFileSync(`${PICS}/pictures.json`, 'utf8')); } catch { /* none yet */ } const all = new Map(halls.flatMap((h) => h.things).map((t) => [t.id, t]));
  for (const h of HALLS) { const q = P[`hall--${h.id}`], t = all.get(h.open?.thing); if (q && t && q.f !== filesMark(t)) old.push(`--halls ${h.id}`); }
  return { faults, old };
}
export const oneLine = ({ faults, old }) => { const l = []; if (faults.length) l.push(`${faults.length} against the rules (${faults.slice(0, 3).map(([i, w]) => `${i}: ${w}`).join('; ')}${faults.length > 3 ? ' ...' : ''})`); if (old.length) l.push(`${old.length} changed since their pictures were taken (${old.slice(0, 4).join(', ')}${old.length > 4 ? ' ...' : ''})`); return l.length ? `treasury: ${l.join('; ')}. All of them: node tools/check-treasury.mjs` : ''; };
