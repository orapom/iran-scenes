// node tools/pack-check.mjs: packs every text with pack.js and reads it back through the shared core.js: every corner must come out where it was put. Prints sizes.
import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; import { core } from '../../../../lib/script/light/core.js'; import { packText, outlines, lineOutlines } from '../pack.js';
const D = new URL('..', import.meta.url), C = core();
for (const f of fs.readdirSync(D).filter((n) => /^text-.*\.js$/.test(n))) { const M = await import(new URL(f, D)), T = Object.values(M)[0]; 
  const t0 = performance.now(), P = (await packText(T)).text, ms = performance.now() - t0, R = C.records(P), O = T.words ? lineOutlines(T) : outlines(T); let worst = 0;
  R.forEach((r, i) => r.p[0].forEach(([x, y]) => { let b = 9; for (const [u, v] of O[i]) b = Math.min(b, Math.hypot(u - x / 8000, v - y / 8000)); worst = Math.max(worst, b); }));
  const t1 = performance.now(); C.open(P); console.log(f, R.length === O.length ? 'ok' : 'LOST SHAPES', `${R.length} shapes, worst ${(worst * 1000).toFixed(3)} mm, packed ${(P.d.length / 1024).toFixed(1)} KB, zipped ${(gzipSync(P.d).length / 1024).toFixed(1)}, ours ${(fs.statSync(new URL(f, D)).size / 1024).toFixed(1)} KB, zipped ${(gzipSync(fs.readFileSync(new URL(f, D))).length / 1024).toFixed(1)}; ${ms.toFixed(0)} ms to pack, ${(performance.now() - t1).toFixed(0)} to open`); }
