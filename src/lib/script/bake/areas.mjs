// The ink that lines() (light/paint.js) hands to draw(), bandSheet() and letters(), held against the ink stored in the packed file, pen by pen and place by place: a letter that is stored but not drawn shows here.
//   node src/lib/script/bake/areas.mjs file.js ...      pack.py runs it on every file it writes; more than 1 % of the ink too much or too little, or 3 % in another place (thin cuts differ by 2 at their edges), ends with code 1
import { pathToFileURL } from 'node:url';
import { core } from '../light/core.js';
import { lines } from '../light/paint.js';
const C = core(), MOST = 0.01, BESIDE = 0.03; let bad = 0, pens = 0, worst = 0;
function drawn(T, l, step, nx, ny) {      // the forms filled as a canvas fills them (nonzero), in cells of step x step, eight rows a cell, never on a point of the outline
  const o = new Float64Array(nx * ny), k = l.k[0] * 1e-6, sub = 8, X = Array.from({ length: ny * sub }, () => []);
  for (let g = 0; g < l.g.length; g += 3) for (const a of T.FORMS[l.g[g]].split(';')) for (const r of a.split('/')) {
    const v = r.split(' ').map(Number), n = v.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n, x0 = (v[i * 2] + l.g[g + 1]) * k, y0 = l.h - (v[i * 2 + 1] + l.g[g + 2]) * k, x1 = (v[j * 2] + l.g[g + 1]) * k, y1 = l.h - (v[j * 2 + 1] + l.g[g + 2]) * k; if (y0 === y1) continue;
      const lo = Math.min(y0, y1), hi = Math.max(y0, y1); for (let q = Math.max(0, Math.ceil(lo / step * sub - 1)); q < X.length; q++) { const y = (q + 0.4871) * step / sub; if (y >= hi) break; if (y >= lo) X[q].push([x0 + (y - y0) / (y1 - y0) * (x1 - x0), y1 > y0 ? 1 : -1]); } }
  }
  X.forEach((c, q) => { c.sort((a, b) => a[0] - b[0]); let w = 0, from = 0; for (const [x, d] of c) { if (!w) from = x; w += d; if (!w) { const a = Math.max(0, from / step), b = Math.min(nx, x / step), j = Math.floor(q / sub) * nx; for (let i = Math.floor(a); i < b; i++) o[j + i] += (Math.min(b, i + 1) - Math.max(a, i)) / sub; } } });
  return o;
}
for (const f of process.argv.slice(2)) {
  const pack = (await import(pathToFileURL(f).href)).default, T = lines(pack);
  for (const [id, t] of Object.entries(pack)) { const o = C.open(t), step = t.h / 250, nx = Math.ceil(t.w / step), ny = 250;
    t.pens.forEach((pen, p) => { const l = T.LINES[p ? `${id}-${pen}` : id], a = C.cover(o, p, 0, 0, step, nx, ny), b = drawn(T, l, step, nx, ny); let A = 0, B = 0, D = 0; for (let i = 0; i < a.length; i++) { A += a[i] / 255; B += b[i]; D += Math.abs(a[i] / 255 - b[i]); }
      pens++; const e = A ? D / A : B ? 1 : 0; worst = Math.max(worst, e); if (e > BESIDE || Math.abs(B - A) > MOST * A) { bad++; console.log(`  ${f} ${id} ${pen}: ${(100 * B / A).toFixed(1)} % of the ink is drawn, ${(100 * e).toFixed(1)} % lies elsewhere`); } }); }
}
console.log(`  ink drawn beside ink stored: ${pens} pens, worst ${(100 * worst).toFixed(2)} % apart${bad ? `, ${bad} BAD` : ''}`); process.exitCode = bad ? 1 : 0;
