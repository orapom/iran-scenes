// The site's build (the very one that goes to GitHub Pages) made ready for Cloudflare, in place:  node cloudflare/ready.mjs <dist>
//   - the cooked sheets' large files (src/cooked/README.md) cut into one file a level, rest-<hash>/<place>.bin: Cloudflare takes no file over 25 MiB and answers no byte ranges
//   - _headers and 404.html beside the pages (without a 404.html every address that is not there would start the receiver and count as one of its requests)
//   - the counts looked at: 20,000 files, 25 MiB each (cloudflare/README.md, "Limits"). Too many: the scripts kept from earlier builds go first (tools/keep-chunks.mjs; site/fresh.js is there for pages still open)
import { inflateSync } from 'node:zlib'; import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const dist = process.argv[2]; if (!dist || !existsSync(join(dist, 'index.html'))) { console.log('node cloudflare/ready.mjs <dist>'); process.exit(2); }
const MOST = 20000, LARGE = 25 * 1048576, files = () => readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const cooked = join(dist, 'cooked'); let cut = 0;
if (existsSync(cooked)) for (const id of readdirSync(cooked)) {
  const at = join(cooked, id), low = join(at, 'low.bin'); if (!existsSync(low)) continue;
  const b = inflateSync(readFileSync(low)), T = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()), base = T.rest.replace(/\.bin$/, ''), parts = [0, ...(T.cuts || [])].map((_, i) => join(at, `${base}${i ? `-${i + 1}` : ''}.bin`));
  if (!parts.every(existsSync)) { console.warn(`${id}: a large file is missing, nothing cut; phones draw these sheets themselves`); continue; }
  const all = Buffer.concat(parts.map((f) => readFileSync(f))), out = join(at, base); mkdirSync(out, { recursive: true });
  for (const s of Object.values(T.sheets)) for (const t of Object.values(s.t || {})) for (const [a, n] of [...t.hi, ...Object.values(t.plain || {})]) { if (a + n > all.length) throw new Error(`${id}: a level beyond the end`); writeFileSync(join(out, `${a}.bin`), all.subarray(a, a + n)); cut++; }
  for (const f of parts) rmSync(f);
}
for (const f of ['_headers', '404.html']) copyFileSync(new URL(`./${f}`, import.meta.url), join(dist, f));
let F = files();
if (F.length > MOST) {   // what no page of this build can reach any more
  const own = new Set(), C = join(dist, 'assets/chunks'), go = (f) => { const s = readFileSync(f, 'utf8'); for (const m of s.matchAll(/"\.\/(?:chunks\/)?([\w.-]+\.js)"/g)) if (!own.has(m[1]) && existsSync(join(C, m[1]))) { own.add(m[1]); go(join(C, m[1])); } };
  for (const f of readdirSync(join(dist, 'assets'))) if (f.endsWith('.js')) go(join(dist, 'assets', f)); let n = 0; for (const f of readdirSync(C)) if (!own.has(f)) { rmSync(join(C, f)); n++; }
  console.warn(`over ${MOST} files: ${n} scripts of earlier builds left out`); F = files();
}
const big = F.map((f) => [statSync(f).size, f]), over = big.filter(([n]) => n > LARGE), sum = big.reduce((s, [n]) => s + n, 0);
console.log(`for Cloudflare: ${F.length} files of ${MOST}, ${(sum / 1048576).toFixed(0)} MB, the largest ${(Math.max(...big.map((x) => x[0])) / 1048576).toFixed(1)} MB; ${cut} levels of cooked sheets, a file each`);
if (F.length > MOST * 0.8) console.warn('four fifths of the files one may have are used: see cloudflare/README.md, "Limits"');
for (const [n, f] of over) console.error(`too large for Cloudflare (25 MiB): ${f}, ${(n / 1048576).toFixed(1)} MB`); if (F.length > MOST) console.error('too many files for Cloudflare'); process.exit(over.length || F.length > MOST ? 1 : 0);
