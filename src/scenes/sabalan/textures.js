// Canvas-made textures for the Damavand scene. detail(): a tiling RGBA noise sheet the terrain shader reads at several
// scales — R fine mottling, G streaks running downhill (for snow edges), B sparse speckles (flowers far away), A broad
// patches — and a normal map from its fine relief.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { noise2, fbm, rng } from '../../tex.js';

function dataTex(px, S) {
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

export function detailTextures(S = 512) {
  const n1 = noise2(101, 64), n2 = noise2(202, 32), n3 = noise2(303, 16), n4 = noise2(404, 128), r = rng(55);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), A = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    R[i] = fbm(n1, u * 64, v * 64, 4);
    // streaks: noise stretched along v (downhill when sampled with world z/x mixed in the shader)
    G[i] = fbm(n2, u * 32, v * 4, 4) * 0.7 + fbm(n4, u * 128, v * 16, 2) * 0.3;
    A[i] = fbm(n3, u * 16, v * 16, 4);
  }
  // speckles: small round dots, more in some places than others
  for (let k = 0; k < 9000; k++) {
    const cx = r() * S, cy = r() * S, rad = 0.8 + r() * 1.6, val = 0.55 + r() * 0.45;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy) / rad; if (d > 1) continue;
      const x = ((Math.floor(cx) + dx) % S + S) % S, y = ((Math.floor(cy) + dy) % S + S) % S, i = y * S + x;
      B[i] = Math.max(B[i], val * (1 - d * d));
    }
  }
  const px = new Uint8Array(S * S * 4), nm = new Uint8Array(S * S * 4);
  const norm = (a) => { let lo = 1e9, hi = -1e9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return (v) => (v - lo) / (hi - lo); };
  const nr = norm(R), ng = norm(G), na = norm(A);
  for (let i = 0; i < S * S; i++) { px[i * 4] = nr(R[i]) * 255; px[i * 4 + 1] = ng(G[i]) * 255; px[i * 4 + 2] = B[i] * 255; px[i * 4 + 3] = na(A[i]) * 255; }
  // normal from R (+ a little of A), tangent space: x along u, y along v
  const H = (x, y) => { x = (x + S) % S; y = (y + S) % S; const i = y * S + x; return R[i] * 1.0 + A[i] * 0.6; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 9, dy = (H(x, y + 1) - H(x, y - 1)) * 9;
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c); a /= l; b /= l; c /= l;
    const i = (y * S + x) * 4; nm[i] = (a * 0.5 + 0.5) * 255; nm[i + 1] = (b * 0.5 + 0.5) * 255; nm[i + 2] = (c * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return { detail: dataTex(px, S), normal: dataTex(nm, S) };
}
