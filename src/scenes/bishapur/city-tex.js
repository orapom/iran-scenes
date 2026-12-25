// The rubble masonry of the city's walls drawn in code (no photos): pale angular, tabular limestone, 0.14-0.48 m,
// packed tight in rough courses in a pale grey gypsum-and-earth mortar, the joints thin and shallow (b049, b057, b041).
// One tile is 2.4 m square; the walls' UVs are in metres / 2.4. Albedo (a multiplier round 0.5-1) and a normal map.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { made } from './ahead/made.js';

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
// (one set for the page: the city's walls and the palace's share it)
let SHARED = null; export const pixels = { walls: () => draw(512) };   // (worked out in a worker when there is time: ahead/)
export function rubbleTex(S = 512) {
  if (SHARED) return SHARED;
  const map = tex('176,170,158', S, true), normalMap = tex('128,128,255', S, false);
  setTimeout(() => {
    const { px, nrm } = S === 512 ? made('walls', pixels.walls) : draw(S);
    map.image.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0); normalMap.image.getContext('2d').putImageData(new ImageData(nrm, S, S), 0, 0);
    map.needsUpdate = normalMap.needsUpdate = true;
  }, 30);
  return (SHARED = { map, normalMap });
}

function draw(S) {
  const r = rng(7301), n1 = noise2(7302, 32), n2 = noise2(7303, 128);
  const h = new Float32Array(S * S).fill(0), a = new Float32Array(S * S), id = new Int32Array(S * S).fill(-1);
  // the mortar: pale grey gypsum-and-earth, rough, set back; a little lighter where gypsum crust sits (b049, b057)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, m = fbm(n1, x / S * 32, y / S * 32, 2), f = n2(x / S * 128, y / S * 128);
    a[i] = 0.74 + (m - 0.5) * 0.16 + (f - 0.5) * 0.14; h[i] = m * 0.05 + f * 0.04;
  }
  const px = 1 / RUBBLE_TILE * S;   // pixels per metre (~213)
  // courses of angular, tabular limestone packed tight (b049, b057): each stone a block 0.14-0.48 m long with its
  // corners knocked off at random (5-8 sided), its face flat but split on a slant, crisp arrises, joints 1-2.5 cm
  let y0 = 0, k = 0;
  while (y0 < S) {
    const ch = Math.round((0.12 + r() * 0.14) * px), yEnd = Math.min(S, y0 + ch);
    const hh = S - yEnd < 0.1 * px ? S - y0 : ch;   // the last course closes the tile
    let x0 = Math.floor(r() * 0.3 * px);
    const xStart = x0;
    while (x0 < S + xStart) {
      const len = Math.round((0.14 + Math.pow(r(), 1.3) * 0.34) * px);
      // a stone a little shorter or taller than its course, its middle off the course line: the courses wander
      const sh = hh * (0.92 + r() * 0.14), cx = x0 + len / 2, cy = y0 + hh / 2 + (r() - 0.5) * 0.04 * px;
      const rx = len / 2 - (0.002 + r() * 0.004) * px, ry = sh / 2 - (0.002 + r() * 0.004) * px;
      const tone = 0.78 + r() * 0.3, warm = r(), tilt = (r() - 0.5) * 0.3, seed = r() * 50;
      const cut = [0, 1, 2, 3].map(() => (r() < 0.7 ? 0.15 + r() * 0.6 : 0) * 0.8);   // corner cuts (0 = square)
      const fa = (r() - 0.5) * 0.5, fb = (r() - 0.5) * 0.5;                                // the split face's slant
      const ridge = r() < 0.35 ? [r() * 2 - 1, r() * 6.3] : null;                         // a second facet
      for (let j = Math.floor(cy - ry - 2); j <= cy + ry + 2; j++) for (let i = Math.floor(cx - rx - 2); i <= cx + rx + 2; i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry + u * tilt * 0.3;
        const rag = (n2(i / S * 128 * 2 + seed, j / S * 128 * 2) - 0.5) * 0.12;
        // the margin inside the polygon in units of the half size: sides and the four cut corners
        let m = Math.min(1 - Math.abs(u), 1 - Math.abs(v));
        const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
        for (let c = 0; c < 4; c++) if (cut[c]) m = Math.min(m, (2 - cut[c] - (cs[c][0] * u + cs[c][1] * v)) * 0.7071);
        m += rag;
        if (m <= 0) continue;
        const q = ((j % S + S) % S) * S + ((i % S + S) % S);
        const mp = m * Math.min(rx, ry);                       // margin in pixels
        const edge = Math.min(1, mp / 5), f = n2(i / S * 128 + seed, j / S * 128), f2 = n1(i / S * 32 + seed, j / S * 32);
        let face = fa * u + fb * v;
        if (ridge) face = Math.max(face, -(Math.cos(ridge[1]) * u + Math.sin(ridge[1]) * v - ridge[0]) * 0.25);
        h[q] = 0.3 + 0.3 * Math.sqrt(edge) + face * 0.12 + (f - 0.5) * 0.07;
        // the face: lighter where it was split fresh, weathered grey near the arrises, a few dark pits
        const pit = f > 0.8 ? 0.82 : 1;
        a[q] = tone * (0.9 + 0.1 * edge) * (0.92 + (f2 - 0.5) * 0.3 + face * 0.12) * pit;
        id[q] = k * 4 + (warm > 0.8 ? 1 : warm < 0.14 ? 2 : 0);
      }
      x0 += len + Math.round((0.004 + r() * 0.01) * px); k++;
    }
    y0 += hh + Math.round((0.004 + r() * 0.008) * px);
  }
  // joints: the mortar only a little shaded next to the stones (shallow joints, not dark slots)
  const out = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x; let v = a[i], R, G, B;
    if (id[i] < 0) {
      // recessed: shaded in the joints, darker still in the wider pockets where corners were knocked off
      let near = 0; for (let dy = -3; dy <= 3; dy += 2) for (let dx = -3; dx <= 3; dx += 2) if (id[((y + dy + S) % S) * S + ((x + dx + S) % S)] >= 0) near++;
      v *= 0.6 + 0.22 * near / 16; R = v * 0.98; G = v * 0.96; B = v * 0.92;
    } else {
      const kind = id[i] & 3; R = v; G = v * 0.97; B = v * 0.91;
      if (kind === 1) { G *= 0.95; B *= 0.86; }          // ochre-stained stones
      if (kind === 2) { R *= 0.9; G *= 0.91; B *= 0.93; } // grey crusted stones
    }
    out[i * 4] = Math.min(1, R) * 255; out[i * 4 + 1] = Math.min(1, G) * 255; out[i * 4 + 2] = Math.min(1, B) * 255; out[i * 4 + 3] = 255;
  }
  const nrm = new Uint8ClampedArray(S * S * 4), at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 6, dy = (at(x, y + 1) - at(x, y - 1)) * 6, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    nrm[i] = (-dx / l * 0.5 + 0.5) * 255; nrm[i + 1] = (dy / l * 0.5 + 0.5) * 255; nrm[i + 2] = (1 / l * 0.5 + 0.5) * 255; nrm[i + 3] = 255;
  }
  return { px: out, nrm };
}
