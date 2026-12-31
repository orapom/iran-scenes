// One loop of a sheet's movement worked out by the solver, its numbers alone. Called on the page a few milliseconds at a time (loops.js) or in a worker (loops.job.js, src/shapes-ahead.js): the same numbers.
import { DataUtils } from 'three';
import { DT, Sheet } from './solver.js';

export const BANDS = [0.4, 2.6, 4.2, 6.5, 10, 16];   // m/s
export const LONG = 96, FPS = 24;                    // 4 s
export const ACROSS = [0.34, 0, 0.94];   // what hangs by its upper edge is recorded in a wind that comes a little from the side

// { out: the points of all frames, half: the same as the texture holds them }
export function* loopSteps(spec, b) {
  const FRAMES = spec.frames || LONG, JOIN = FRAMES > 1 ? 20 : 0, n = spec.nx * spec.ny;
  const s = new Sheet({ ...spec, seed: 3 + b * 5 }), per = 1 / FPS / DT, total = FRAMES + JOIN, rec = new Float32Array(total * n * 3), w = { speed: BANDS[b], ...(spec.hang === 'pole' ? {} : { dir: ACROSS }) };
  for (let i = 0; i < (spec.over ? 300 : b ? 150 : 420); i++) { s.step(w); if (i % 8 === 7) yield; }   // it settles first; a limp cloth takes longer to fall
  let k = 0, at = 0;
  for (let f = 0; f < total; f++) { while (at < f * per - 1e-6) { s.step(w); at++; } for (let i = 0; i < n; i++) { rec[k++] = s.X[i]; rec[k++] = s.Y[i]; rec[k++] = s.Z[i]; } if (f % 3 === 2) yield; }
  // the end runs into the beginning
  for (let f = 0; f < JOIN; f++) { const q = f / JOIN, m = q * q * (3 - 2 * q), a = f * n * 3, c = (FRAMES + f) * n * 3; for (let i = 0; i < n * 3; i++) rec[a + i] = rec[c + i] * (1 - m) + rec[a + i] * m; }
  const out = rec.slice(0, FRAMES * n * 3), half = new Uint16Array(FRAMES * n * 4), h = DataUtils.toHalfFloat;
  for (let i = 0; i < FRAMES * n; i++) { half[i * 4] = h(out[i * 3]); half[i * 4 + 1] = h(out[i * 3 + 1]); half[i * 4 + 2] = h(out[i * 3 + 2]); if (i % 8000 === 7999) yield; }
  return { out, half };
}
