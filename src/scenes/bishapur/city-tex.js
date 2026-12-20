// The rubble masonry of the city's walls drawn in code (no photos): pale limestone stones, rounded and angular,
// 0.15-0.5 m, laid in rough courses in a grey gypsum-and-earth mortar, the joints deep and dark (b049, b057, b041).
// One tile is 2.4 m square; the walls' UVs are in metres / 2.4. Albedo (a multiplier round 0.5-1) and a normal map.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

export const RUBBLE_TILE = 2.4;

function tex(rgb, S, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

// The textures come back at once as plain mortar-coloured and flat, and are drawn just after start-up (the first
// frames show only the far walls' cores, a few pixels wide, without their stones): start-up stays short.
export function rubbleTex(S = 512) {
  const map = tex('158,151,138', S, true), normalMap = tex('128,128,255', S, false);
  setTimeout(() => {
    const { px, nrm } = draw(S);
    map.image.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0); normalMap.image.getContext('2d').putImageData(new ImageData(nrm, S, S), 0, 0);
    map.needsUpdate = normalMap.needsUpdate = true;
  }, 30);
  return { map, normalMap };
}

function draw(S) {
  const r = rng(7301), n1 = noise2(7302, 32), n2 = noise2(7303, 128);
  const h = new Float32Array(S * S).fill(0), a = new Float32Array(S * S), id = new Int32Array(S * S).fill(-1);
  // the mortar: grey-buff, rough, a little lighter where gypsum crust sits
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, m = fbm(n1, x / S * 32, y / S * 32, 2), f = n2(x / S * 128, y / S * 128);
    a[i] = 0.72 + (m - 0.5) * 0.2 + (f - 0.5) * 0.12; h[i] = m * 0.06 + f * 0.03;
  }
  const px = 1 / RUBBLE_TILE * S;   // pixels per metre (~213)
  // courses: 0.16-0.3 m high, each stone 0.18-0.55 m long, a superellipse with a ragged rim, domed
  let y0 = 0, k = 0;
  while (y0 < S) {
    const ch = Math.round((0.16 + r() * 0.14) * px), yEnd = Math.min(S, y0 + ch);
    // the last course must close the tile: stretch it to the edge
    const hh = S - yEnd < 0.14 * px ? S - y0 : ch;
    let x0 = Math.floor(r() * 0.3 * px);
    const xStart = x0;
    while (x0 < S + xStart) {
      const len = Math.round((0.18 + Math.pow(r(), 1.4) * 0.37) * px), cx = x0 + len / 2, cy = y0 + hh / 2 + (r() - 0.5) * 0.03 * px;
      const rx = len / 2 - 0.012 * px - r() * 0.02 * px, ry = hh / 2 - 0.012 * px - r() * 0.025 * px;
      const sq = 0.45 + r() * 0.55, tone = 0.84 + r() * 0.2, warm = r(), tilt = (r() - 0.5) * 0.25, seed = r() * 50;
      // a ragged rim: a few harmonics round the stone
      const hA = [r() * 0.09, r() * 0.07, r() * 0.05, r() * 0.04], hP = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
      for (let j = Math.floor(cy - ry - 3); j <= cy + ry + 3; j++) for (let i = Math.floor(cx - rx - 3); i <= cx + rx + 3; i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry + u * tilt;
        const ang = Math.atan2(v, u), rim = 1 + hA[0] * Math.sin(2 * ang + hP[0]) + hA[1] * Math.sin(3 * ang + hP[1]) + hA[2] * Math.sin(5 * ang + hP[2]) + hA[3] * Math.sin(7 * ang + hP[3]);
        const u2 = u * u, v2 = v * v, d = (Math.sqrt(u2 + v2) * (1 - sq) + Math.sqrt(Math.sqrt(u2 * u2 + v2 * v2)) * sq) / rim;   // round to squarish
        if (d >= 1) continue;
        const q = ((j % S + S) % S) * S + ((i % S + S) % S);
        const dome = Math.pow(1 - d * d, 0.35), f = n2(i / S * 128 + seed, j / S * 128);
        h[q] = 0.35 + dome * 0.45 + (f - 0.5) * 0.08;
        a[q] = tone * (0.88 + 0.12 * dome) * (0.93 + (f - 0.5) * 0.25) + (warm > 0.8 ? 0.0 : 0);
        id[q] = k * 4 + (warm > 0.82 ? 1 : warm < 0.12 ? 2 : 0);
      }
      x0 += len + Math.round((0.01 + r() * 0.03) * px); k++;
    }
    y0 += hh + Math.round((0.008 + r() * 0.02) * px);
  }
  // joints: darken the mortar next to the stones (deep shade), a few dark pocks on the stones
  const out = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x; let v = a[i], R, G, B;
    if (id[i] < 0) {
      let near = 0; for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (id[((y + dy + S) % S) * S + ((x + dx + S) % S)] >= 0) near++;
      v *= 1 - near * 0.045; R = v; G = v * 0.96; B = v * 0.9;
    } else {
      const kind = id[i] & 3; R = v; G = v * 0.965; B = v * 0.92;
      if (kind === 1) { G *= 0.93; B *= 0.8; }          // ochre-stained stones
      if (kind === 2) { R *= 0.9; G *= 0.92; B *= 0.95; } // grey crusted stones
    }
    out[i * 4] = Math.min(1, R) * 255; out[i * 4 + 1] = Math.min(1, G) * 255; out[i * 4 + 2] = Math.min(1, B) * 255; out[i * 4 + 3] = 255;
  }
  const nrm = new Uint8ClampedArray(S * S * 4), at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 7, dy = (at(x, y + 1) - at(x, y - 1)) * 7, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    nrm[i] = (-dx / l * 0.5 + 0.5) * 255; nrm[i + 1] = (dy / l * 0.5 + 0.5) * 255; nrm[i + 2] = (1 / l * 0.5 + 0.5) * 255; nrm[i + 3] = 255;
  }
  return { px: out, nrm };
}
