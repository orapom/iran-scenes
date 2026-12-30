// Whose ready-made sheets or walking floors have run out, because the code they were made by has changed since? One plain line each; phones then work for themselves, slower (tools/work/publish-part.sh says it before each push).
//   node tools/cook/stale.mjs [--floors]      --floors: only the scenes' names, for a script; code 1: there are some
import { readFileSync } from 'node:fs'; import { codeOf, floorCodeOf } from './code.mjs';
const read = (f) => { try { return Object.entries(JSON.parse(readFileSync(f, 'utf8'))); } catch { return []; } }, names = process.argv.includes('--floors'); let n = 0;
if (!names) for (const [id, q] of read('src/cooked/checked.json')) if (await codeOf(id) !== q.code) { n++; console.log(`SHEETS: ${id}: phones will draw them themselves until: node tools/cook.mjs ${id} <dist> --check (or cook again: src/cooked/README.md)`); }
for (const [id, q] of read('src/cooked/floors.json')) if (await floorCodeOf(id) !== q.code) { n++; console.log(names ? id : `FLOORS: ${id}: phones will read them themselves until: node tools/cook/floors.mjs ${id} <dist> cooked/floors --fresh, push-floors.sh, publish src/cooked/floors.json`); }
process.exit(n ? 1 : 0);
