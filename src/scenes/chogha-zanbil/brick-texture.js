// The weathered fired brick of Dur-Untash as one tiling sheet, drawn at start-up (no image files): 12 bricks of uneven
// length by 20 courses, 3.04 x 2.1 m: rounded, chipped faces in deep, half-empty joints of mud mortar (photo r04), laid
// so that the joints of one course fall over the bricks of the next.
//   map: R how high the face stands (0 joint .. 1 face), G the tone of each brick, B fine grain, A chips and hollows
//   normal: its slopes
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { rng, noise2 } from '../../tex.js';

export const TILE = [3.04, 2.1];

// fresh: the wall as it was built: whole square bricks of 38 cm, tight joints struck nearly flush, hardly a corner gone
export function brickTextures(S = 1024, fresh = false) {
  const r = rng(77), NC = fresh ? 8 : 12, NR = 20, N = 256, nz = new Float32Array(N * N);
  { const a = noise2(31, 32), b = noise2(32, 64), c = noise2(33, 128); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) nz[y * N + x] = a(x / N * 32, y / N * 32) * 0.5 + b(x / N * 64, y / N * 64) * 0.3 + c(x / N * 128, y / N * 128) * 0.2; }
  const nn = (x, y) => nz[(y & 255) * N + (x & 255)];
  const rows = [];
  for (let j = 0; j < NR; j++) {
    const w = Array.from({ length: NC }, () => (fresh ? 0.97 + r() * 0.06 : 0.62 + r() * 0.8)), sum = w.reduce((a, b) => a + b), off = (j % 2) * 0.5 / NC + (r() - 0.5) * (fresh ? 0.006 : 0.03), e = [off]; let s = off;
    for (const v of w) e.push(s += v / sum);
    if (fresh) rows.push({ e, b: w.map(() => ({ tone: r(), gapL: 0.003 + r() * 0.002, gapR: 0.003 + r() * 0.002, gT: 0.003 + r() * 0.002, gB: 0.003 + r() * 0.002, tilt: (r() - 0.5) * 0.003, sink: 0.93 + r() * 0.07, cx: r(), cy: r(), cr: r() < 0.12 ? 0.006 + r() * 0.012 : 0, round: 0.005 + r() * 0.003 })) });
    else rows.push({ e, b: w.map(() => ({ tone: r(), gapL: 0.004 + r() * r() * 0.012, gapR: 0.004 + r() * r() * 0.012, gT: 0.004 + r() * 0.007, gB: 0.003 + r() * 0.006, tilt: (r() - 0.5) * 0.011, sink: r() < 0.12 ? 0.45 + r() * 0.3 : 0.82 + r() * 0.18, cx: r(), cy: r(), cr: r() < 0.6 ? 0.012 + r() * 0.03 : 0, round: 0.012 + r() * 0.018 })) });
  }
  const K = fresh ? 0.22 : 1, H = new Float32Array(S * S), px = new Uint8Array(S * S * 4), nm = new Uint8Array(S * S * 4), [W, HH] = TILE, ch = HH / NR;
  for (let y = 0; y < S; y++) {
    const v = y / S * NR, j = Math.floor(v), row = rows[j], fy = (v - j) * ch;
    let k = 0;
    for (let x = 0; x < S; x++) {
      let u = x / S; if (u < row.e[0]) u += 1;
      if (x === 0 || u < row.e[k] || u >= row.e[k + 1]) { k = 0; while (k < NC - 1 && u >= row.e[k + 1]) k++; }
      const b = row.b[k], fx = (u - row.e[k]) * W, wx = (row.e[k + 1] - row.e[k]) * W, n1 = nn(x, y) - 0.5, n2 = nn(x >> 2, (y >> 2) + 90) - 0.5, fyy = fy + (fx - wx / 2) * b.tilt + n2 * 0.008 * K;
      const d = Math.min(fx - b.gapL, wx - b.gapR - fx, fyy - b.gB, ch - b.gT - fyy) + (n1 * 0.006 + n2 * 0.006) * K;
      let t = Math.min(1, Math.max(0, d / b.round)); t = Math.sqrt(1 - (1 - t) * (1 - t));
      let h = t * b.sink, chip = 0;
      if (b.cr) { const q = Math.hypot(fx - b.cx * wx, fy - Math.round(b.cy) * ch) + n2 * 0.02; chip = Math.min(1, Math.max(0, (b.cr - q) / 0.01)); h *= 1 - 0.55 * chip; }
      h += (n1 * 0.10 + n2 * 0.16) * (0.4 + 0.6 * t) * (fresh ? 0.6 : 1); if (fresh) { if (t < 0.75) h = Math.max(h, 0.5 + n2 * 0.3); } else if (t < 0.75) { const f = nn(x >> 3, (y >> 3) + 40) * 0.7 + nn(x >> 1, y >> 1) * 0.3, fill = Math.min(0.78, Math.max(0.06, (f - 0.36) * 2.6)); h = Math.max(h, fill + n1 * 0.12); }   // the joints are filled to very different depths: flush with dust and old mortar here, washed out there (photos r02, w38)
      const i = y * S + x; H[i] = h;
      px[i * 4] = Math.max(0, Math.min(255, h * 235)); px[i * 4 + 1] = Math.max(0, Math.min(255, (b.tone * 0.8 + 0.1 + n2 * 0.3) * 255)); px[i * 4 + 2] = Math.max(0, Math.min(255, (nn(x * 3, y * 3) * 0.6 + nn(x, y) * 0.4) * 255)); px[i * 4 + 3] = chip * 255;
    }
  }
  const depth = 0.02, sx = S / W * depth / 2, sy = S / HH * depth / 2;
  for (let y = 0; y < S; y++) { const a = ((y + 1) % S) * S, c = ((y + S - 1) % S) * S; for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S]) * sx, dy = (H[a + x] - H[c + x]) * sy, l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    nm[i * 4] = (-dx * l * 0.5 + 0.5) * 255; nm[i * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; nm[i * 4 + 2] = (l * 0.5 + 0.5) * 255; nm[i * 4 + 3] = 255;
  } }
  const tex = (d) => { const t = new DataTexture(d, S, S, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true; return t; };
  return { map: tex(px), normal: tex(nm) };
}
