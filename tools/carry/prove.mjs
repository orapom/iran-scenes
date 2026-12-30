// Compares every sheet the Rust side paints with the browser's own (carry.mjs --own), point by point (author's tool).
//   node tools/carry/prove.mjs <folder of carry.mjs> <folder of pack.py> [folder for pictures of the worst]
import { readFileSync, openSync, readSync, writeFileSync, mkdirSync } from 'node:fs';
const [raw, out, pics] = process.argv.slice(2), P = JSON.parse(readFileSync(`${raw}/place.json`)), fd = openSync(`${raw}/bins`), mod = new WebAssembly.Module(readFileSync('site/rust/place.wasm')), imp = {}; let E;
for (const i of WebAssembly.Module.imports(mod)) (imp[i.module] ||= {})[i.name] = i.name === 'say' ? (p, n) => console.log(new TextDecoder().decode(new Uint8Array(E.memory.buffer, p, n))) : () => 0; E = new WebAssembly.Instance(mod, imp).exports;
const put = (b) => { const p = E.room(b.length); new Uint8Array(E.memory.buffer, p, b.length).set(b); }; put(readFileSync(`${out}/place.bin`)); E.table(0); const info = JSON.parse(readFileSync(`${out}/pack.json`)), rows = []; let ms = 0;
for (let k = 0; k < info.sheets.length; k++) {
  put(readFileSync(`${out}/s-${k}.bin`)); const t = performance.now(), n = E.paint(), dt = performance.now() - t; ms += dt;
  for (let i = 0; i < n; i++) {
    const p = E.painted(k, i), w = E.width(), h = E.height(), a = new Uint8Array(E.memory.buffer, p, w * h * 4), no = E.sheet_no(k, i), T = P.texs[no], s = P.sheets[T.up[0].sheet], [at, len] = P.bins[s.own], b = Buffer.alloc(len); readSync(fd, b, 0, len, at); const flip = T.up[0].flip, prem = T.up[0].prem; let sum = 0, most = 0, far = 0; const seen = { 33321: 1, 33323: 2 }[T.format] || 4;
    for (let y = 0; y < h; y++) { const q = (flip ? h - 1 - y : y) * w * 4; for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, r = q + x * 4, al = b[r + 3]; if (al < 3 && a[o + 3] < 3) continue; for (let c = 0; c < seen; c++) { const d = Math.abs(a[o + c] - b[r + c]) * (c < 3 ? al / 255 : 1); sum += d; if (d > most) most = d; if (d > 40) far++; } } } void prem;
    rows.push({ no, sheet: T.up[0].sheet, w, h, mean: sum / (w * h * seen), most, far: far / (w * h * seen) * 100, ms: dt / n });
    if (pics && sum / (w * h * seen) > 3) { mkdirSync(pics, { recursive: true }); const f = Buffer.alloc(w * h * 3 * 2); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = ((flip ? h - 1 - y : y) * w + x) * 4; for (let c = 0; c < 3; c++) { f[(y * w * 2 + x) * 3 + c] = b[r + c]; f[(y * w * 2 + w + x) * 3 + c] = a[(y * w + x) * 4 + c]; } } writeFileSync(`${pics}/${no}.ppm`, Buffer.concat([Buffer.from(`P6 ${w * 2} ${h} 255\n`), f])); }
  } E.done();
}
rows.sort((a, b) => b.mean - a.mean); for (const r of rows.slice(0, 22)) console.log(`sheet ${r.no} (${r.sheet}) ${r.w}x${r.h}: mean ${r.mean.toFixed(2)}, most ${r.most.toFixed(0)}, over 40: ${r.far.toFixed(2)} %, ${r.ms.toFixed(0)} ms`);
const m = rows.map((r) => r.mean).sort((a, b) => a - b); console.log(`${rows.length} sheets: mean difference, median ${m[m.length >> 1].toFixed(2)}, most ${m[m.length - 1].toFixed(2)}; over 3: ${m.filter((v) => v > 3).length}; painted in ${Math.round(ms)} ms, one after the other`); console.log('dearest', rows.slice().sort((a, b) => b.ms - a.ms).slice(0, 6).map((r) => `${r.no}: ${r.w}x${r.h} ${r.ms.toFixed(0)} ms`).join(', '));
