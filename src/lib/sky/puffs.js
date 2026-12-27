// The billows of a cumulus cloud as a small tileable texture, made once, the first time a shaped cloud is drawn
// (~20 ms): round heads packed side by side, smaller heads on them. R: their height; G, B: its slope (0.5 = level);
// A: a soft fine noise for the wisps at the edge. Its mip levels fade the small heads out as the cloud gets small on
// the screen, so a far cloud stays smooth.
import { DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType, FloatType } from 'three';

// In small steps ahead of need: puffStep() once a picture, 1 to 2 ms on a phone each; puffTex() does at once what is still missing (90 to 250 ms on a phone, in the middle of a
// change from night to day until 28 Dec 2026).
let TEX = null, work = null;
export function puffStep(ms = 2) { if (TEX) return true; work ??= steps(); const t = performance.now(); while (performance.now() - t < ms) if (work.next().done) { work = null; return true; } return false; }
export function puffTex() { if (!TEX) { work ??= steps(); while (!work.next().done); work = null; } return TEX; }
function* steps() {
  const N = 256, h = new Float32Array(N * N), wisp = new Float32Array(N * N);
  const rnd = rand(7654321);
  for (const [cells, amp] of [[7, 0.66], [16, 0.25], [36, 0.06]]) {
    const px = new Float32Array(cells * cells).map(rnd), py = px.map(rnd), pr = px.map(() => 0.75 + 0.45 * rnd());
    for (let y = 0; y < N; y++) { if (y & 1) yield; for (let x = 0; x < N; x++) {
      const u = x / N * cells, v = y / N * cells, iu = Math.floor(u), iv = Math.floor(v); let sum = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const k = ((iv + j + cells) % cells) * cells + (iu + i + cells) % cells, dx = iu + i + px[k] - u, dy = iv + j + py[k] - v;
        sum += Math.exp(7 * (1 - (dx * dx + dy * dy) / (pr[k] * pr[k])));   // a soft maximum: no hard crease between two heads
      }
      h[y * N + x] += amp * Math.max(0, Math.log(sum) / 7);
    } }
  }
  let amp = 0.5;
  for (let cell = 16; cell <= 128; cell *= 2, amp *= 0.6) {
    const g = new Float32Array(cell * cell).map(rnd), st = N / cell;
    for (let y = 0; y < N; y++) { if (!(y & 7)) yield; for (let x = 0; x < N; x++) {
      const ix = Math.floor(x / st), iy = Math.floor(y / st), tx = x / st - ix, ty = y / st - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (i, j) => g[((iy + j) % cell) * cell + (ix + i) % cell];
      wisp[y * N + x] += amp * ((at(0, 0) * (1 - sx) + at(1, 0) * sx) * (1 - sy) + (at(0, 1) * (1 - sx) + at(1, 1) * sx) * sy);
    } }
  }
  const out = new Uint8Array(N * N * 4), b = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < N; y++) { if (!(y & 7)) yield; for (let x = 0; x < N; x++) {
    const i = y * N + x, gx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], gy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    out[i * 4] = b(h[i]); out[i * 4 + 1] = b(0.5 + gx * 4); out[i * 4 + 2] = b(0.5 + gy * 4); out[i * 4 + 3] = b(wisp[i] / 1.09);
  } }
  TEX = new DataTexture(out, N, N, RGBAFormat, UnsignedByteType);
  TEX.wrapS = TEX.wrapT = RepeatWrapping; TEX.magFilter = LinearFilter; TEX.minFilter = LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.needsUpdate = true;
}

// The big heads of each shaped cloud, worked out here once per cloud instead of in every pixel: a float texture with
// one row per cloud and HEADS texels, each (centre x, centre y, radius, flattening); radius 0 ends the row. Units: half the
// cloud's width across (-1..1), y up from the base to H.
export const HEADS = 11;
function rand(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function makeHeads(rows) {
  const data = new Float32Array(HEADS * rows * 4), keys = new Array(rows).fill(''), tex = new DataTexture(data, HEADS, rows, RGBAFormat, FloatType);
  tex.needsUpdate = true;
  // kind: 0 cumulus, 1 towering cumulus, 2 cumulonimbus, 3 lenticular; hw: height / width
  function set(row, kind, seed, hw) {
    const key = `${kind}|${seed}|${hw.toFixed(3)}`; if (keys[row] === key) return; keys[row] = key;
    const r = rand(seed * 7919), H = hw * 2, n = HEADS;
    for (let i = 0; i < n; i++) {
      const a = r(), b = r(), c = r(); let x, y, rad, sq = 1;
      if (kind === 0) {            // cumulus: a flat-based heap, highest in the middle, thinning to its ends
        const t = (i + 0.2 + 0.6 * a) / n * 2 - 1, e = 1 - t * t;
        rad = (0.2 + 0.2 * c) * (0.55 + 0.6 * e); x = t * 0.74; y = 0.1 + (0.25 + 0.75 * b) * e * Math.max(H * 0.95 - rad - 0.1, 0.05);
      } else if (kind === 1) {     // towering cumulus: a column of heads
        rad = (0.36 + c * 0.2) * (1 - i / 26); x = (a - 0.5) * 0.95 * (1 - i / 13); y = 0.1 + i / 10 * (H * 0.9 - rad - 0.1);
      } else if (kind === 2) {     // cumulonimbus: a broad tower and a flat anvil spreading at the top
        if (i < 7) { rad = 0.32 + c * 0.24; x = (a - 0.5) * 0.7; y = i / 7 * H * 0.72 + 0.2; }
        else { rad = 0.5 + c * 0.2; x = (a - 0.5) * 1.1 + 0.1; y = H * (0.84 + b * 0.05); sq = 4.5; }
      } else if (i < 4) {          // lenticular: smooth lenses stacked like plates
        rad = 0.92 - i * 0.16 - c * 0.1; x = (a - 0.5) * 0.25; y = 0.25 + i * 0.22 * H / 0.9; sq = 7 + b * 3;
      } else rad = x = y = 0;
      data.set([x, y, rad, sq], (row * n + i) * 4);
    }
    tex.needsUpdate = true;
  }
  return { tex, set };
}
