// The sheet's movement recorded as loops, one for each strength of wind, played back by the vertex shader for every cloth that is not near. They come
// from the same solver on the same grid, so the change between near and far has nothing to show. A loop is made when its wind first blows (about 20 ms).
import { DataTexture, FloatType, HalfFloatType, NearestFilter, RGBAFormat } from 'three';
import { take, timed } from '../../shapes-ahead.js';
import { ACROSS, BANDS, FPS, LONG, loopSteps } from './record.js';
export { ACROSS, BANDS, FPS, LONG };

const made = new Map();

export function loopsFor(spec) {
  const FRAMES = spec.frames || LONG, key = JSON.stringify(spec); if (made.has(key)) return made.get(key);
  const { nx, ny } = spec, n = nx * ny, data = new Uint16Array(n * FRAMES * BANDS.length * 4), tex = new DataTexture(data, n, FRAMES * BANDS.length, RGBAFormat, HalfFloatType);
  tex.minFilter = tex.magFilter = NearestFilter; tex.generateMipmaps = false; tex.userData.shared = true;
  const cpu = BANDS.map(() => null);
  const work = [], from = (b) => b * FRAMES * n * 4, laid = (b, r) => { data.set(r.half, from(b)); cpu[b] = r.out; tex.needsUpdate = true; };
  const L = {
    key, tex, frames: FRAMES, nx, ny, n, cpu,
    // the loop for a band, made now if it is not there
    need(b) { if (cpu[b]) return cpu[b]; const a = [spec, b], r = take('cloth', a); if (r) laid(b, r); else timed('cloth', a, () => { while (!L.ask(b, 1e3)); }); return cpu[b]; },   // (made beside the page before it is needed, where a scene's list names it: src/shapes-ahead.js)
    // the same, a few milliseconds at a time: true once it is there
    ask(b, ms = 1.5) { if (cpu[b]) return true; const g = work[b] ||= loopSteps(spec, b), t0 = performance.now(); while (performance.now() - t0 < ms) { const r = g.next(); if (r.done) { work[b] = null; laid(b, r.value); return true; } } return false; },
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
