// The sheet's movement recorded as loops, one for each strength of wind, played back by the vertex shader for every cloth that is not near. They come
// from the same solver on the same grid, so the change between near and far has nothing to show. A loop is made when its wind first blows (about 20 ms).
import { DataTexture, FloatType, HalfFloatType, NearestFilter, RGBAFormat, DataUtils } from 'three';
import { DT, Sheet } from './solver.js';

export const BANDS = [0.4, 2.6, 4.2, 6.5, 10, 16];   // m/s
export const LONG = 96, FPS = 24;                    // 4 s
const made = new Map();
export const ACROSS = [0.34, 0, 0.94];   // what hangs by its upper edge is recorded in a wind that comes a little from the side

export function loopsFor(spec) {
  const FRAMES = spec.frames || LONG, JOIN = FRAMES > 1 ? 20 : 0, key = JSON.stringify(spec); if (made.has(key)) return made.get(key);
  const { nx, ny } = spec, n = nx * ny, data = new Uint16Array(n * FRAMES * BANDS.length * 4), tex = new DataTexture(data, n, FRAMES * BANDS.length, RGBAFormat, HalfFloatType);
  tex.minFilter = tex.magFilter = NearestFilter; tex.generateMipmaps = false; tex.userData.shared = true;
  const cpu = BANDS.map(() => null);
  const work = [];
  function* record(b) {
    const s = new Sheet({ ...spec, seed: 3 + b * 5 }), per = 1 / FPS / DT, total = FRAMES + JOIN, rec = new Float32Array(total * n * 3), w = { speed: BANDS[b], ...(spec.hang === 'pole' ? {} : { dir: ACROSS }) };
    for (let i = 0; i < (spec.over ? 300 : b ? 150 : 420); i++) { s.step(w); if (i % 8 === 7) yield; }   // it settles first; a limp cloth takes longer to fall
    let k = 0, at = 0;
    for (let f = 0; f < total; f++) { while (at < f * per - 1e-6) { s.step(w); at++; } for (let i = 0; i < n; i++) { rec[k++] = s.X[i]; rec[k++] = s.Y[i]; rec[k++] = s.Z[i]; } if (f % 3 === 2) yield; }
    // the end runs into the beginning
    for (let f = 0; f < JOIN; f++) { const q = f / JOIN, m = q * q * (3 - 2 * q), a = f * n * 3, c = (FRAMES + f) * n * 3; for (let i = 0; i < n * 3; i++) rec[a + i] = rec[c + i] * (1 - m) + rec[a + i] * m; }
    const out = rec.slice(0, FRAMES * n * 3), o = b * FRAMES * n * 4, h = DataUtils.toHalfFloat;
    for (let i = 0; i < FRAMES * n; i++) { data[o + i * 4] = h(out[i * 3]); data[o + i * 4 + 1] = h(out[i * 3 + 1]); data[o + i * 4 + 2] = h(out[i * 3 + 2]); if (i % 8000 === 7999) yield; }
    cpu[b] = out; tex.needsUpdate = true;
  }
  const L = {
    key, tex, frames: FRAMES, nx, ny, n, cpu,
    // the loop for a band, made now if it is not there
    need(b) { while (!L.ask(b, 1e3)); return cpu[b]; },
    // the same, a few milliseconds at a time: true once it is there
    ask(b, ms = 1.5) { if (cpu[b]) return true; const g = work[b] ||= record(b), t0 = performance.now(); while (performance.now() - t0 < ms) if (g.next().done) { work[b] = null; return true; } return false; },
    // the shape at a time of the loop (in frames), into out
    at(b, frame, out) {
      const c = L.need(b), f = ((frame % FRAMES) + FRAMES) % FRAMES, a = Math.floor(f), t = f - a, i0 = a * n * 3, i1 = ((a + 1) % FRAMES) * n * 3;
      for (let i = 0; i < n * 3; i++) out[i] = c[i0 + i] + (c[i1 + i] - c[i0 + i]) * t; return out;
    },
  };
  made.set(key, L); return L;
}
// one row for each cloth that is simulated now
export function liveTexture(n, slots) {
  const t = new DataTexture(new Float32Array(n * slots * 4), n, slots, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}
export function bandOf(speed, was = -1) {
  let b = 0, d = 1e9; BANDS.forEach((v, i) => { const e = Math.abs(Math.log((speed + 0.8) / (v + 0.8))) * (i === was ? 0.75 : 1); if (e < d) { d = e; b = i; } }); return b;
}
