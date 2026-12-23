#!/usr/bin/env node
// The small far picture of packed writing (README, "The first seconds"): a few KB that ship with the scene itself and stand in for a band until its letters have come.
//   node src/lib/script/bake/far.mjs src/scenes/<id>/letters/front.js [--rows 40]      -> letters/front.far.js, every text of the file
// How much ink each place holds, in eight steps, `rows` places over the height, range-coded; the letters only (and their signs), of the layers behind them the mean, for each tenth of the height. No colours: the band's own are laid on it.
import { writeFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { core } from '../light/core.js';
class Coder {                                  // the same as in pack.py, read by reader() of core.js
  constructor() { this.low = 0; this.rng = 0xffffffff; this.cache = 0; this.size = 1; this.out = []; this.P = new Map(); }
  shift() { if (this.low < 0xff000000 || this.low > 0xffffffff) { const c = this.low > 0xffffffff ? 1 : 0; while (this.size) { this.out.push((this.cache + c) & 255); this.cache = 255; this.size--; } this.cache = Math.floor(this.low / 16777216) & 255; } this.size++; this.low = (this.low % 16777216) * 256; }
  bit(k, b) { const p = this.P.get(k) ?? 1024, r = (this.rng >>> 11) * p, n = p > 200 && p < 1848 ? 4 : 5; if (b) { this.low += r; this.rng = (this.rng - r) >>> 0; this.P.set(k, p - (p >> n)); } else { this.rng = r; this.P.set(k, p + ((2048 - p) >> n)); } while (this.rng < 16777216) { this.rng = (this.rng * 256) >>> 0; this.shift(); } }
  done() { for (let i = 0; i < 5; i++) this.shift(); return Uint8Array.from(this.out.slice(1)); }
}
const a = process.argv.slice(2), r = a.indexOf('--rows'), rows = r < 0 ? 40 : Number(a.splice(r, 2)[1]), C = core();
if (!a.length) { console.error('far.mjs <packed text file.js> [--rows 40]'); process.exit(2); }
for (const file of a) {
  const T = (await import(resolve(file))).default, out = {};
  for (const [id, t] of Object.entries(T)) {
    const o = C.open(t), ny = rows, step = t.h / ny, nx = Math.max(4, Math.round(t.w / step)), sx = t.w / nx, all = o.pens.map((_, i) => C.cover(o, i, 0, 0, sx, nx, ny)), sg = o.pens.indexOf('signs'), v = new Uint8Array(nx * ny), E = new Coder(), mean = {};
    o.pens.forEach((p, i) => { if (i && i !== sg) mean[p] = Array.from({ length: 10 }, (_, b) => { const f = Math.floor(b * ny / 10) * nx, c = all[i].subarray(f, Math.floor((b + 1) * ny / 10) * nx); return +(c.reduce((s, x) => s + x, 0) / c.length / 255).toFixed(2); }); });
    for (let i = 0; i < v.length; i++) v[i] = Math.round(Math.max(all[0][i], sg > 0 ? all[sg][i] : 0) / 255 * 7);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const L = i ? v[j * nx + i - 1] : 0, U = j ? v[(j - 1) * nx + i] : 0, q = v[j * nx + i], k = (L * 8 + U) * 8; E.bit(k + 1, q >> 2); E.bit(k + 2 + (q >> 2), q >> 1 & 1); E.bit(k + 4 + (q >> 1), q & 1); }
    const d = E.done(); out[id] = { w: t.w, h: t.h, nx, ny, mean, d: Buffer.from(d).toString('base64') };
    const back = C.grey(out[id]); for (let i = 0; i < v.length; i++) if (back[i] !== v[i]) throw new Error(`${id}: read back wrong at ${i}`);
    console.log(`${id}: ${nx} x ${ny}, ${(d.length / 1000).toFixed(1)} KB, read back the same`);
  }
  const to = file.replace(/\.js$/, '.far.js'); writeFileSync(to, `// made by src/lib/script/bake/far.mjs from ${basename(file)}: the far picture shown until the letters come; do not edit\nexport default ${JSON.stringify(out)};\n`); console.log(to);
}
