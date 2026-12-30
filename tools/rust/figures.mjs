// Puts measured runs together for the page /rust/ (site/rust/figures.json): one device an entry, its runs cut to what the table shows.
//   node tools/rust/figures.mjs <list.json>      list: { devices: [{ fa, en, noteFa, noteEn, files: [run.json, ...] }], why: [[fa, en], ...] }
import { readFileSync, writeFileSync } from 'node:fs';
const L = JSON.parse(readFileSync(process.argv[2])), r3 = (v) => (typeof v === 'number' ? +v.toFixed(3) : v);
const cut = (r) => ({ by: r.by, workers: r.workers, first: r.first, before: r.before, worst: r.worst, bytes: r.bytes, heap: r.heap, wasm: r.wasm, tex: r.tex, buf: r.buf, canvas: r.canvas, marks: r.marks, spans: Object.fromEntries(Object.entries(r.spans).map(([k, s]) => [k, { fps: r3(s.fps), js: r3(s.js), gpu: r3(s.gpu) }])) });
const out = { made: new Date().toISOString().slice(0, 10), devices: L.devices.map(({ files, ...d }) => ({ ...d, runs: files.flatMap((f) => { const j = JSON.parse(readFileSync(f)); return (j.result || j).runs.map(cut); }) })), why: L.why };
writeFileSync('site/rust/figures.json', JSON.stringify(out)); console.log(out.devices.map((d) => `${d.en}: ${d.runs.length} runs`).join('; '));
