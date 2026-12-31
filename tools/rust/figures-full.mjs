// Puts measured runs (tools/rust/both.mjs, or tools/phone-run.mjs rust/<name>) onto the page of a place.
//   node tools/rust/figures-full.mjs <name> <device number> <run.json> <words.json: { fa, en, noteFa, noteEn }>      No model names.
import { readFileSync, writeFileSync } from 'node:fs'; const [name, at, run, words] = process.argv.slice(2), f = `site/rust/${name}.json`, F = JSON.parse(readFileSync(f)), R = JSON.parse(readFileSync(run)), k = (x) => (typeof x === 'number' ? +x.toPrecision(5) : Array.isArray(x) ? x.map(k) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, k(b)])) : x);
F.devices[+at] = { ...JSON.parse(readFileSync(words)), runs: R.runs.map(k) }; writeFileSync(f, JSON.stringify(F) + '\n');
