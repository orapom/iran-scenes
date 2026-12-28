// The known mistakes that can be read in the source (docs/PERFORMANCE.md), with few false alarms: only what stands in code that runs at every picture, and a few calls by name.
//   node tools/guard/source.mjs [ids | all]        warnings, never a stop; a line that is right as it is gets  // guard: <why>  behind it and is left alone
// What only a running scene can show (shaders that differ by numbers, canvases kept, a mirror that never rests, readings on a walk) tools/guard.mjs counts.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'; import { join } from 'node:path';
const walk = (p) => (!existsSync(p) ? [] : statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => walk(join(p, f))) : p.endsWith('.js') ? [p] : []);

// the code with texts and comments blanked, letter for letter as long as before (what stands in ${} stays)
export function bare(s) {
  const o = s.split(''), blank = (a, b) => { for (let k = a; k < b; k++) if (o[k] !== '\n') o[k] = ' '; }; let i = 0, last = '';
  const text = (q) => { const a = i++; while (i < s.length && s[i] !== q) i += s[i] === '\\' ? 2 : 1; i++; blank(a + 1, i - 1); last = q; };
  const templ = () => { let a = ++i; while (i < s.length && s[i] !== '`') { if (s[i] === '\\') { i += 2; continue; } if (s[i] === '$' && s[i + 1] === '{') { blank(a, i); i += 2; code('}'); a = i; continue; } i++; } blank(a, i); i++; last = '`'; };
  const code = (end) => { let deep = 0; while (i < s.length) { const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { const a = i; while (i < s.length && s[i] !== '\n') i++; blank(a, i); } else if (c === '/' && d === '*') { const a = i; i = s.indexOf('*/', i) + 2; if (i < 2) i = s.length; blank(a, i); } else if (c === "'" || c === '"') text(c); else if (c === '`') templ();
    else if (c === '/' && (!last || /[=(,:;!&|?{}[+\-*%<>~^\n]/.test(last) || /\b(return|typeof|case|of|in)\s*$/.test(s.slice(Math.max(0, i - 12), i)))) { const a = i++; let set = false; while (i < s.length && s[i] !== '\n' && (set || s[i] !== '/')) { if (s[i] === '\\') i++; else if (s[i] === '[') set = true; else if (s[i] === ']') set = false; i++; } i++; blank(a, i); last = 'x'; }
    else { if (c === '{') deep++; if (c === '}') { if (end && !deep) { i++; return; } deep--; } if (!/\s/.test(c)) last = c; i++; } } };
  code(); return o.join('');
}
// from the opening bracket at i to its end
const close = (s, i) => { const A = '([{', Z = ')]}'; let n = 0; for (; i < s.length; i++) { if (A.includes(s[i])) n++; else if (Z.includes(s[i]) && !--n) return i; } return s.length; };
// the stretches that run at every picture: update(...) {}, onBeforeRender = (...) => ..., tick, frame, and what is handed to requestAnimationFrame
const EVERY = /(?<![.\w])(?:(?:async\s+)?(update|tick|onFrame|perFrame)\s*(?=\([^()]*(?:\([^()]*\)[^()]*)*\)\s*\{)|(?:[\w.]*\.)?(update|onBeforeRender|onAfterRender|tick|onFrame|perFrame)\s*[=:]\s*(?:async\s*)?(?:function\s*\w*\s*)?(?=\(|\w+\s*=>))/g;
export function everyPicture(s) {
  const L = []; for (const m of s.matchAll(EVERY)) { let i = m.index + m[0].length; if (s[i] === '(') i = close(s, i) + 1; else while (/\w/.test(s[i])) i++; const r = /^\s*(=>)?\s*/.exec(s.slice(i)); i += r[0].length; if (s[i] === '{') L.push([i, close(s, i)]); else if (r[1]) { let n = 0, k = i; for (; k < s.length; k++) { if ('([{'.includes(s[k])) n++; else if (')]}'.includes(s[k])) { if (!n--) break; } else if ((s[k] === ';' || s[k] === ',') && !n) break; } L.push([i, k]); } } return L;
}
const FRAME = [
  [/\b(readPixels|readRenderTargetPixels|getBufferSubData|getImageData|toDataURL)\s*\(/g, 'reads from the card at every picture: it waits for all shaders and draws before it (src/beside.js, or readRenderTargetPixelsAsync once)'],
  [/\bnew\s+(\w*Geometry|\w*Texture|WebGL\w*RenderTarget)\s*\(/g, 'makes a shape, sheet or target in code that runs at every picture'],
  [/\bnew\s+(\w*Material)\s*\(/g, 'makes a material in code that runs at every picture'],
  [/\.(computeVertexNormals|computeBoundsTree|toNonIndexed)\s*\(/g, 'heavy sums at every picture'],
  [/\b\w*(?:[lL]amp|[lL]ight|[sS]un|[mM]oon)\w*\.(castShadow)\s*=(?!=)/g, 'turns a lamp\'s shadow on and off: all shaders are made anew; leave it on, intensity 0'],
];
const ONCE = [
  [/\b(getBufferSubData)\s*\(/g, 'reads numbers back from the card: keep them before they are let go (docs/PERFORMANCE.md, Floors and numbers)'],
  [/\bbackdrop-?[fF]ilter\b/g, 'blurs what lies behind at every picture: a solid ground on phones'],
];
export function look(file, src = readFileSync(file, 'utf8'), rules = ONCE) {
  const s = bare(src), lines = src.split('\n'), found = [], every = everyPicture(s), lineAt = (i) => s.slice(0, i).split('\n').length, put = (i, what, why) => { const n = lineAt(i); if (/\/\/ guard:/.test(lines[n - 1]) || found.some((q) => q.line === n && q.why === why)) return; found.push({ file, line: n, what, why }); };
  for (const [re, why] of FRAME) for (const m of s.matchAll(re)) { const r = every.filter(([a, b]) => m.index > a && m.index < b).at(-1); if (!r) continue;
    // made once and kept ("x ||= new ...", "if (!x) x = new ..."): right
    const before = s.slice(Math.max(r[0], s.lastIndexOf('\n', m.index)), m.index); if (/\|\|=|\?\?=|if\s*\(\s*!/.test(before)) continue; put(m.index, m[1], why); }
  for (const [re, why] of rules) for (const m of s.matchAll(re)) put(m.index, m[1] || m[0], why);
  return found;
}
// a mirror that is drawn anew at every picture: nothing in its file that lets it rest
export const mirrors = (file, src = readFileSync(file, 'utf8')) => { const s = bare(src), m = /new\s+Reflector\s*\(/.exec(s); return m && !everyPicture(s).some(([a, b]) => /\breturn\b/.test(s.slice(a, b)) && /onBeforeRender\s*=\s*[^=]*$/.test(s.slice(Math.max(0, a - 120), a))) ? [{ file, line: s.slice(0, m.index).split('\n').length, what: 'Reflector', why: 'a mirror without a rest: it draws the place again at every picture; draw it when the eye moved, else every third picture (as src/scenes/bagh-e-nazar/water.js)' }] : []; };
export const sources = (id) => [...walk(`src/scenes/${id}.js`), ...walk(`src/scenes/${id}`)].filter((f) => !f.includes('/sculta/'));
if (process.argv[1]?.endsWith("guard/source.mjs")) {
  const asked = process.argv[2] || 'all', ids = asked === 'all' ? readdirSync('src/scenes').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)) : asked.split(','); let n = 0;
  for (const id of ids) for (const q of sources(id).flatMap((f) => [...look(f), ...mirrors(f)])) { n++; console.log(`SOURCE ${q.file}:${q.line} ${q.what}: ${q.why}`); } if (asked === 'all') { for (const q of walk('src/lib').concat(walk('src').filter((f) => !/^src\/(scenes|lib)\//.test(f))).flatMap((f) => look(f, undefined, []))) { n++; console.log(`SOURCE ${q.file}:${q.line} ${q.what}: ${q.why}`); } console.log(`${ids.length} scenes and the shared code, ${n} findings`); }
}
