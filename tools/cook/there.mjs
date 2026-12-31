// Do the ready-made sheets that src/cooked/checked.json newly names lie on the branch `cooked`? If not, phones would draw every sheet themselves (29 Dec 2026, 03:49: the push had been refused, the mark was published all the same).
//   node tools/cook/there.mjs [--live origin/main]      code 1: a file is missing
import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), live = process.argv.includes('--live') ? process.argv[process.argv.indexOf('--live') + 1] : 'origin/main';
const newly = (f, k) => { let now = {}, was = {}; try { now = JSON.parse(readFileSync(f, 'utf8')); } catch { /* an older tree */ } try { was = JSON.parse(git('show', `${live}:${f}`)); } catch { /* the first */ } return Object.entries(now).filter(([id, q]) => q[k] !== was[id]?.[k]); };
const news = newly('src/cooked/checked.json', 'rest'), floors = ['floors', 'shaders', 'painted'].flatMap((d) => newly(`src/cooked/${d}.json`, 'file').map(([id, q]) => [id, { file: `${d}/${q.file}`, how: d === 'floors' ? '' : `--${d} ` }])); if (!news.length && !floors.length) process.exit(0);   // (floors, shaders, painted: tools/cook/)
git('fetch', '-q', 'origin', 'cooked'); const there = new Set(git('ls-tree', '-r', '--name-only', 'FETCH_HEAD').split('\n')), miss = news.filter(([id, q]) => !there.has(`${id}/${q.rest}`));
for (const [id, q] of miss) console.log(`COOKED ${id}: ${q.rest} is not on the branch cooked: zsh tools/cook/push.sh ${id} <folder> first, and see that it says PUSHED`);
const gone = floors.filter(([, q]) => !there.has(q.file)); for (const [, q] of gone) console.log(`COOKED: ${q.file} is not on the branch cooked: zsh tools/cook/push-floors.sh ${q.how}<file> first, and see that it says PUSHED`);
process.exit(miss.length || gone.length ? 1 : 0);
