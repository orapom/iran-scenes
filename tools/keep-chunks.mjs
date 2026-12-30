// The scripts of the last versions stay in the site for some hours: a page opened before a deploy still finds the parts it has not loaded yet (their names carry a hash, and a
// deploy puts a new set in place of the old; on a phone the rain did not come: "Failed to fetch dynamically imported module"). site/fresh.js remains for what is older.
//   node tools/keep-chunks.mjs <dist> <folder kept from run to run> [hours = 12] [MB = 250]         used by .github/workflows/pages.yml
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const [dist, kept, hours = 12, most = 250] = process.argv.slice(2), C = join(dist, 'assets/chunks'), K = join(kept, 'chunks'), list = join(kept, 'index.json'), t = Date.now();
mkdirSync(K, { recursive: true }); const was = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}, own = new Set(readdirSync(C)), is = {};   // file: when it was last part of the newest build
for (const f of own) { is[f] = t; if (!existsSync(join(K, f))) copyFileSync(join(C, f), join(K, f)); }
// whole builds, the latest first: half a build helps nobody
const old = new Map(); for (const [f, w] of Object.entries(was)) if (!own.has(f) && t - w < hours * 36e5 && existsSync(join(K, f))) old.set(w, [...(old.get(w) || []), f]);
const builds = []; let sum = 0, n = 0; for (const [w, fs] of [...old].sort((a, b) => b[0] - a[0])) { const s = fs.reduce((a, f) => a + statSync(join(K, f)).size, 0); if (sum + s > most * 1e6) break; sum += s; builds.push(fs); for (const f of fs) { is[f] = w; n++; copyFileSync(join(K, f), join(C, f)); } }
for (const f of readdirSync(K)) if (!is[f]) rmSync(join(K, f));
writeFileSync(join(dist, 'assets/kept.json'), JSON.stringify(builds));   // (the newest first: cloudflare/ready.mjs leaves the oldest out when there are too many files)
writeFileSync(list, JSON.stringify(is)); console.log(`kept for pages open now: ${n} scripts of ${old.size} earlier builds, ${(sum / 1e6).toFixed(0)} MB`);
