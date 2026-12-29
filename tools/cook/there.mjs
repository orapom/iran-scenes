// Do the ready-made sheets that src/cooked/checked.json newly names lie on the branch `cooked`? If not, phones would draw every sheet themselves (29 Dec 2026, 03:49: the push had been refused, the mark was published all the same).
//   node tools/cook/there.mjs [--live origin/main]      code 1: a file is missing
import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), live = process.argv.includes('--live') ? process.argv[process.argv.indexOf('--live') + 1] : 'origin/main';
const now = JSON.parse(readFileSync('src/cooked/checked.json', 'utf8')); let was = {}; try { was = JSON.parse(git('show', `${live}:src/cooked/checked.json`)); } catch { /* the first */ }
const news = Object.entries(now).filter(([id, q]) => q.rest !== was[id]?.rest); if (!news.length) process.exit(0);
git('fetch', '-q', 'origin', 'cooked'); const there = new Set(git('ls-tree', '-r', '--name-only', 'FETCH_HEAD').split('\n')), miss = news.filter(([id, q]) => !there.has(`${id}/${q.rest}`));
for (const [id, q] of miss) console.log(`COOKED ${id}: ${q.rest} is not on the branch cooked: zsh tools/cook/push.sh ${id} <folder> first, and see that it says PUSHED`);
process.exit(miss.length ? 1 : 0);
