// Canvas-made textures for the Tomb of Ferdowsi. Nothing is loaded from files.
// - marble: the cream-white ashlar of the tomb (Khorasan marble/limestone): courses ~40 cm, blocks 0.5-1.6 m, each
//   block its own tone (white, ivory, a few warm pink-orange and buff ones, a few cool grey), faint veins, fine joints,
//   grime settling in the bed joints and dark rain streaks under ledges are added in the shader.
// - paving: the pale grey-buff stone slabs of the walks and the plaza (large rectangles in a running bond).
// - noise: four independent tiling fbm fields for broad weathering.
// - lawn: blades of grass on dark earth for the lawns under the trees.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace, CanvasTexture } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { through } from '../../through.js';

export function dataTex(px, S, T = S, srgb = false) {
  const t = new DataTexture(px, S, T, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true;
  return t;
}

function normalFromHeight(h, S, T, strength) {
  const nm = new Uint8Array(S * T * 4), at = (x, y) => h[((y + T) % T) * S + ((x + S) % S)];
  for (let y = 0; y < T; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c);
    const i = (y * S + x) * 4; nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
}

// normal map from the B channel of a canvas (height), canvas rows run top-down (flipY true on CanvasTexture)
export function normalCanvas(cd, strength = 2.5) {
  const W = cd.width, H = cd.height, src = cd.getContext('2d').getImageData(0, 0, W, H).data;
  const out = new ImageData(W, H), o = out.data;
  const at = (x, y) => src[((Math.min(H - 1, Math.max(0, y))) * W + Math.min(W - 1, Math.max(0, x))) * 4 + 2] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4; o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (nz / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0);
  return c;
}

// the tone of one marble block: mostly ivory/cream, some white, some warm (pink-orange, buff), a few grey
export function blockTone(r) {
  // measured in shade and in flat daylight (faces.jpg, big_s224, big_s141, front.jpg), not in the low gold sun of r048:
  // one pale grey-white marble with grey veins; blocks differ only a little, some a shade warmer (ivory, a faint buff or
  // blush), some a shade cooler and greyer; no coloured courses
  const k = r();
  let c;
  if (k < 0.34) c = [0.93, 0.92, 0.89];        // grey-white
  else if (k < 0.62) c = [0.93, 0.91, 0.86];   // ivory
  else if (k < 0.78) c = [0.9, 0.9, 0.88];     // cool pale grey
  else if (k < 0.9) c = [0.93, 0.89, 0.83];    // faint buff
  else c = [0.93, 0.89, 0.86];                 // faint blush
  const v = 0.97 + r() * 0.04;
  return [c[0] * v, c[1] * v, c[2] * v];
}

// Marble ashlar: the texture spans MARBLE_M metres square; 16 courses of 40 cm.
export const MARBLE_M = 6.4;
export function marbleTextures(...a) { return through(marbleTexturesSteps(...a)); }
export function* marbleTexturesSteps(S = 1024) {
  const r = rng(1934); yield; const nA = noise2(71, 16); yield; const nB = noise2(72, 128); yield; const nV = noise2(73, 32); yield; const nD = noise2(74, 8); yield;
  const rows = 16; const rh = S / rows; const px = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); yield;
  const cuts = [], tones = []; yield;
  for (let j = 0; j < rows; j++) {
    const c = []; let x = r() * 80;
    while (x < S + 40) { c.push(x); x += S * (0.08 + r() * 0.17); }
    cuts.push(c.map((v) => v % S).sort((a, b) => a - b));
    tones.push(Array.from({ length: c.length + 1 }, () => [...blockTone(r), r() * 10, r()]));
   yield; } yield;
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / rh), fy = (y - j * rh) / rh, c = cuts[j];
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      let bi = 0, d = 1e9; for (let q = 0; q < c.length; q++) { const dd = Math.abs(x - c[q]); d = Math.min(d, dd, S - dd); if (x >= c[q]) bi = q + 1; }
      if (bi >= c.length) bi = 0;
      const t = tones[j][bi], jy = Math.min(fy, 1 - fy) * rh;
      const m = Math.max(0, Math.min(1, Math.min(jy, d) / 1.3 - 0.35));
      const fine = fbm(nB, u * 128, v * 128, 3), broad = fbm(nA, u * 16, v * 16, 4);
      // veins: thin wavy lines along a direction of their own per block
      const vv = fbm(nV, u * 32 + t[3], v * 32 * 0.4 + t[3] * 2, 4);
      const vein = Math.pow(1 - Math.min(1, Math.abs(vv - 0.5) * 16), 2.5) * (t[4] > 0.3 ? 1 : 0.4);
      let R = t[0], G = t[1], B = t[2];
      const vv2 = fbm(nV, u * 64 + t[3] * 3, v * 20 + t[3], 3), vein2 = Math.pow(1 - Math.min(1, Math.abs(vv2 - 0.5) * 30), 3) * 0.5;
      const L = 0.93 + fine * 0.1 - (vein + vein2) * 0.2 - Math.max(0, broad - 0.6) * 0.3;
      R *= L; G *= L; B *= L;
      // cloudy warm stain inside some blocks
      const cl = fbm(nD, u * 8 + t[3], v * 8, 3);
      if (t[4] < 0.35) { const k = Math.max(0, cl - 0.5) * 0.5; R += k * 0.04; G -= k * 0.04; B -= k * 0.1; }
      const pit = fine < 0.26 ? (0.26 - fine) * 1.4 : 0;
      R *= 1 - pit * 0.3; G *= 1 - pit * 0.3; B *= 1 - pit * 0.3;
      const edge = Math.min(1, Math.min(jy, d) / 5);
      R *= 0.95 + 0.05 * edge; G *= 0.95 + 0.05 * edge; B *= 0.95 + 0.05 * edge;
      const jR = 0.74, jG = 0.71, jB = 0.65;   // the joint: grey-buff mortar with dirt in it
      R = R * m + jR * (1 - m); G = G * m + jG * (1 - m); B = B * m + jB * (1 - m);
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, R * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
      px[k + 3] = (0.55 + (1 - m) * 0.35 + pit * 0.2 + (fine - 0.5) * 0.1) * 255;   // roughness: polished-ish faces
      h[y * S + x] = m * (0.85 + 0.15 * edge) - pit * 0.25 + (fine - 0.5) * 0.06;
    }
   yield; } yield;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalFromHeight(h, S, S, 1.4), S) };
}

// Broad noise: R, G, B, A are independent fbm fields at different scales (tiles).
export function noiseTexture(S = 256) {
  const n = [noise2(61, 8), noise2(62, 16), noise2(63, 32), noise2(64, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  return dataTex(px, S);
}

const canvasTex = (c, srgb, rep = 1) => {
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
  if (srgb) t.colorSpace = SRGBColorSpace; t.repeat.set(rep, rep); return t;
};

// pale grey-buff slabs 0.8 x 0.4-1.2 m in rows, each its own shade; the texture spans 8 m
export const PAVE_M = 8;
export function pavingTexture(seed = 77) {
  const S = 1024, M = PAVE_M, P = S / M, r = rng(seed), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  a.fillStyle = '#8c877c'; a.fillRect(0, 0, S, S); d.fillStyle = 'rgb(0,220,40)'; d.fillRect(0, 0, S, S);
  const rowH = 0.8;
  for (let j = 0; j < M / rowH; j++) {
    let x = -R(0, 1.2); const y = j * rowH;
    while (x < M) {
      const w = [0.8, 1.2, 1.6][Math.floor(r() * 3)], L = R(170, 200), t = R(-5, 6);
      const col = `rgb(${L + t + 4},${L + t * 0.4},${L - 8 - t * 0.3})`, hc = `rgb(0,${Math.round(R(150, 200))},${Math.round(R(150, 175))})`;
      for (const ox of [0, -M]) {
        if (x + ox + w < 0 && ox < 0) continue;
        a.fillStyle = col; a.fillRect((x + ox) * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
        d.fillStyle = hc; d.fillRect((x + ox) * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      }
      for (let k = 0; k < 30; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '110,104,94' : '245,240,230'},${R(0.03, 0.08)})`; a.beginPath(); a.arc((x + R(0, w)) * P, (y + R(0, rowH)) * P, R(3, 22), 0, 6.28); a.fill(); }
      if (r() < 0.1) { a.strokeStyle = 'rgba(90,84,74,.45)'; a.lineWidth = 1.2; a.beginPath(); let cx = (x + R(0, w)) * P, cy = y * P; a.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += R(-12, 12); cy += rowH * P / 6; a.lineTo(cx, cy); } a.stroke(); }
      x += w;
    }
  }
  for (let k = 0; k < 260; k++) { a.fillStyle = `rgba(95,88,76,${R(0.02, 0.06)})`; a.beginPath(); a.ellipse(R(0, S), R(0, S), R(10, 90), R(6, 40), R(0, 3), 0, 6.28); a.fill(); }
  const map = canvasTex(ca, true, 1 / M), rough = canvasTex(cd, false, 1 / M), nrm = canvasTex(normalCanvas(cd, 2.0), false, 1 / M);
  return { map, roughnessMap: rough, normalMap: nrm };
}

// lawn: blades on dark earth
export function lawnTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(88);
  g.fillStyle = '#41592a'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,60,40' : '90,120,50'},${0.1 + r() * 0.15})`; g.beginPath(); g.arc(r() * S, r() * S, 4 + r() * 20, 0, 6.28); g.fill(); }
  for (let k = 0; k < 9000; k++) { const L = 0.6 + r() * 0.6; g.strokeStyle = `rgba(${Math.round(72 * L)},${Math.round(112 * L)},${Math.round(44 * L)},.8)`; g.lineWidth = 1; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); g.stroke(); }
  const t = canvasTex(c, true); t.repeat.set(1 / 4, 1 / 4); return t;
}
