// Textures drawn in code at start-up: the pale limestone's fine detail (tileable albedo + normal), the plaza's gravel,
// a four-channel noise, and a drawing kit for carved height fields (grey = height), which the tombs and the Sasanian
// panels turn into displaced relief geometry plus a fine normal map.
import { CanvasTexture, DataTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RGBAFormat } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

export function canvas(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
export function tex(c, srgb, wrap) {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  if (wrap) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
// normals (OpenGL convention) from a height array
export function normalPx(h, W, H, k, wrap) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = wrap ? (x, y) => h[((y + H) % H) * W + ((x + W) % W)] : (x, y) => h[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4; out[i] = (nx / l * 0.5 + 0.5) * 255; out[i + 1] = (ny / l * 0.5 + 0.5) * 255; out[i + 2] = (nz / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
export function pxTex(px, W, H, srgb, wrap) { const c = canvas(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return tex(c, srgb, wrap); }

// ------------------------------------------------------------------ limestone detail (tiles)
// Naqsh-e Rostam's rock: a buff limestone broken into angular pieces by short cracks, pitted, crusted in places. The
// height is made of tilted fracture planes at two sizes (a wrapping cell pattern), so close to, the light catches facets
// and not a grain. `h` and the albedo share the cracks.
export function rockDetail(S = 512) {
  const n1 = noise2(7401, 16), n2 = noise2(7402, 64), n3 = noise2(7403, 128), n4 = noise2(7405, 32), r = rng(7404);
  const h = new Float32Array(S * S), a = new Float32Array(S * S), g = new Float32Array(S * S);
  const cells = (N, M, seed) => { const q = rng(seed), P = []; for (let i = 0; i < N * M; i++) P.push([q(), q(), q() - 0.5, q() - 0.5, q()]); return (u, v, o) => {
    const x = u * N, y = v * M, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = P[((yi + j + M) % M) * N + ((xi + i + N) % N)], dx = x - xi - i - p[0], dy = y - yi - j - p[1], d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; o.h = p[4] + dx * p[2] * 1.6 + dy * p[3] * 1.6; } else if (d < d2) d2 = d; }
    o.e = Math.sqrt(d2) - Math.sqrt(d1); return o; }; };
  const c1 = cells(5, 4, 7406), c2 = cells(15, 12, 7407), o1 = {}, o2 = {};
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x, big = fbm(n1, u * 16, v * 16, 4), mid = fbm(n2, u * 64, v * 64, 3), fine = n3(u * 128, v * 128);
    const wu = (u + (big - 0.5) * 0.09 + 1) % 1, wv = (v + (mid - 0.5) * 0.05 + (big - 0.5) * 0.05 + 1) % 1; c1(wu, wv, o1); c2(wu, wv, o2);
    const k1 = Math.max(0, 1 - o1.e / 0.07), k2 = Math.max(0, 1 - o2.e / 0.12) * (big > 0.47 ? 1 : 0.25);
    h[i] = o1.h * 0.75 + o2.h * 0.24 + big * 0.35 + mid * 0.2 + fine * 0.05 - k1 * 0.16 - k2 * 0.07;
    a[i] = (1 + (o1.h - 0.5) * 0.1 + (o2.h - 0.5) * 0.12 + (big - 0.5) * 0.24 + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.12) * (1 - k1 * 0.3) * (1 - k2 * 0.2);
    g[i] = fbm(n4, u * 32, v * 32, 3);   // grey crust patches
  }
  for (let k = 0; k < 1500; k++) {   // pits and pocks
    const x = Math.floor(r() * S), y = Math.floor(r() * S), rad = 1 + Math.floor(Math.pow(r(), 3) * 5), d = r() < 0.7 ? 0.82 : 0.6;
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) { const q = ((y + j + S) % S) * S + ((x + i + S) % S); a[q] *= d; h[q] -= 0.03; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const v = Math.min(1, Math.max(0, a[i] * 0.8)), gr = Math.max(0, Math.min(1, (g[i] - 0.5) * 4));
    ap[i * 4] = 255 * v * (1 - gr * 0.08); ap[i * 4 + 1] = 255 * v * (0.975 - gr * 0.03); ap[i * 4 + 2] = 255 * v * (0.93 + gr * 0.02); ap[i * 4 + 3] = 255;
  }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 7, true), S, S, false, true) };
}

// a room's rock as the pick left it: short slanting strokes in bands over a gently uneven face
export function pickedDetail(S = 512) {
  const n1 = noise2(7601, 16), n2 = noise2(7602, 128), r = rng(7603), h = new Float32Array(S * S), a = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, i = y * S + x, big = fbm(n1, u * 16, v * 16, 4), fine = fbm(n2, u * 128, v * 128, 2); h[i] = big * 0.9 + fine * 0.1; a[i] = 1 + (big - 0.5) * 0.3 + (fine - 0.5) * 0.12; }
  for (let k = 0; k < 7000; k++) {
    const x0 = r() * S, y0 = r() * S, sl = (Math.floor(y0 / 64) % 2 ? 1 : -1) * (0.1 + r() * 1.3), len = 5 + r() * 11, d = 0.012 + r() * 0.028;
    for (let t = 0; t < len; t++) for (let q = -1; q <= 2; q++) { const w = Math.sin(t / len * Math.PI), i = ((Math.round(y0 + t) + S) % S) * S + ((Math.round(x0 + t * sl + q) + S * 2) % S); h[i] += (q < 1 ? -d : d * 0.5) * w; a[i] *= 1 - (q < 1 ? 0.045 : -0.02) * w; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i] * 0.8)) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.98; ap[i * 4 + 2] = v * 0.945; ap[i * 4 + 3] = 255; }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 6, true), S, S, false, true) };
}

// dressed stone (the cut faces of the tombs and the tower's blocks): finer, tool-marked, flatter
export function dressedDetail(S = 512) {
  const n1 = noise2(7501, 32), n2 = noise2(7502, 128), r = rng(7503);
  const h = new Float32Array(S * S), a = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 32, v * 32, 4), fine = fbm(n2, u * 128, v * 128, 2);
    // chisel strokes: faint diagonal ripples
    const st = Math.sin((u * 0.7 + v) * S * 0.55 + big * 6) * 0.5 + 0.5;
    h[i] = big * 0.4 + fine * 0.2 + st * 0.05;
    a[i] = 1 + (big - 0.5) * 0.16 + (fine - 0.5) * 0.1;
  }
  for (let k = 0; k < 900; k++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), rad = 1 + Math.floor(r() * 1.6);
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) { const q = ((y + j + S) % S) * S + ((x + i + S) % S); a[q] *= 0.86; h[q] -= 0.01; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i] * 0.96)) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.985; ap[i * 4 + 2] = v * 0.96; ap[i * 4 + 3] = 255; }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 5, true), S, S, false, true) };
}

// packed gravel and dust: angular chips of many tones, pale to dark, thick in patches (tiles)
export function gravelDetail(S = 1024) {
  const n1 = noise2(7601, 16), n2 = noise2(7602, 128), r = rng(7603), a = new Float32Array(S * S), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, i = y * S + x, f = n2(u * 128, v * 128), m = fbm(n1, u * 16, v * 16, 4); h[i] = f * 0.1 + m * 0.2; a[i] = 0.76 + (m - 0.5) * 0.3 + (f - 0.5) * 0.12; }
  for (let k = 0; k < 15000 * (S / 1024) ** 2; k++) {
    const x = r() * S, y = r() * S; if (fbm(n1, x / S * 16 + 3, y / S * 16, 2) < 0.34 + r() * 0.3) continue;
    const rad = 0.8 + Math.pow(r(), 5) * 4.5, tone = 0.62 + r() * 0.42, sq = 0.6 + r() * 0.4, an = r() * 3, ca = Math.cos(an), sa = Math.sin(an), R = Math.ceil(rad + 1.5);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const p = (i * ca + j * sa) / rad, q = (j * ca - i * sa) / (rad * sq), d = Math.max(Math.abs(p), Math.abs(q), (Math.abs(p) + Math.abs(q)) * 0.72); if (d > 1.25) continue;
      const o = ((Math.floor(y) + j + S) % S) * S + ((Math.floor(x) + i + S) % S);
      if (d < 1) { a[o] = tone * (1 + (p - q) * 0.08); h[o] = Math.max(h[o], 0.16 + rad * 0.05 * (1 - d * d)); } else a[o] *= 0.95;
    }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i])) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.985; ap[i * 4 + 2] = v * 0.955; ap[i * 4 + 3] = 255; }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 6, true), S, S, false, true) };
}

// noise in four channels (four octaves), tiling
export function noiseTexture(S = 256) {
  const n = [noise2(61, 8), noise2(62, 16), noise2(63, 32), noise2(64, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  const t = new DataTexture(px, S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// ------------------------------------------------------------------ the carving kit
// A height canvas W x H px covering w x h metres (px per metre = W / w). y runs down in the canvas; helpers take
// metres with y up from the panel's bottom. Soft shapes are drawn with blur so the carving has rounded forms;
// each draw raises the field ('lighten') so overlapping parts keep the proudest.
export function kit(w, h, ppm, seed) {
  const BL = (px) => (px > 4 ? `blur(${(px * 0.4).toFixed(1)}px)` : 'none');   // only big softening is drawn; fine edges come from the blur at read time
  const W = Math.round(w * ppm), H = Math.round(h * ppm), c = canvas(W, H), g = c.getContext('2d'), r = rng(seed);
  const grey = (v) => { const q = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${q},${q},${q})`; };
  const X = (x) => x * ppm, Y = (y) => H - y * ppm;
  const K = {
    c, g, r, W, H, w, h, ppm, X, Y, grey,
    fill(v) { g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = grey(v); g.fillRect(0, 0, W, H); },
    // a closed path from points [[x, y], ...] in metres, raised to v with a soft edge of `soft` metres
    poly(pts, v, soft = 0.03, mode = 'lighten') {
      g.save(); g.globalCompositeOperation = mode; g.filter = BL(soft * ppm); g.fillStyle = grey(v);
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); g.restore();
    },
    // an ellipse, rounded: drawn as nested rings so its top is domed
    dome(x, y, rx, ry, v0, v1, rot = 0, soft = 0.02, steps = 4) {
      g.save(); g.globalCompositeOperation = 'lighten';
      for (let s = 0; s < steps; s++) {
        const k = s / steps, f = Math.sqrt(1 - k * k * 0.9);
        g.filter = BL(soft * ppm * (1 + s * 0.5)); g.fillStyle = grey(v0 + (v1 - v0) * k);
        g.beginPath(); g.ellipse(X(x), Y(y), Math.max(0.5, rx * ppm * f), Math.max(0.5, ry * ppm * f), -rot, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    },
    // a tapering limb or a rounded bar from a to b (radii ra, rb)
    limb(ax, ay, bx, by, ra, rb, v0, v1, soft = 0.015) {
      g.save(); g.globalCompositeOperation = 'lighten';
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-3, nx = -dy / L, ny = dx / L;
      for (let s = 0; s < 3; s++) {
        const f = 1 - s * 0.32; g.filter = BL(soft * ppm * (1 + s)); g.fillStyle = grey(v0 + (v1 - v0) * s / 2);
        g.beginPath();
        g.moveTo(X(ax + nx * ra * f), Y(ay + ny * ra * f)); g.lineTo(X(bx + nx * rb * f), Y(by + ny * rb * f));
        g.arc(X(bx), Y(by), rb * f * ppm, Math.atan2(-ny, nx), Math.atan2(ny, -nx), false);
        g.lineTo(X(ax - nx * ra * f), Y(ay - ny * ra * f));
        g.arc(X(ax), Y(ay), ra * f * ppm, Math.atan2(ny, -nx), Math.atan2(-ny, nx), false);
        g.fill();
      }
      g.restore();
    },
    // a rectangle in metres (x0, y0) - (x1, y1)
    rect(x0, y0, x1, y1, v, soft = 0.01, mode = 'lighten') { K.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], v, soft, mode); },
    // incised line (lowers the field along a path)
    groove(pts, width, v, soft = 0.01) {
      g.save(); g.globalCompositeOperation = 'darken'; g.filter = BL(soft * ppm); g.strokeStyle = grey(v); g.lineWidth = width * ppm; g.lineCap = 'round';
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.restore();
    },
    // read back: Float32Array 0..1, optionally eroded (weathering: noise, chips, softening)
    read(blur = 0, erosion = 0, seed2 = 1) {
      if (blur > 0) { const c2 = canvas(W, H), g2 = c2.getContext('2d'); g2.filter = `blur(${blur}px)`; g2.drawImage(c, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.drawImage(c2, 0, 0); }
      const d = g.getImageData(0, 0, W, H).data, hgt = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) hgt[i] = d[i * 4] / 255;
      if (erosion > 0) {
        const n1 = noise2(seed2 * 31 + 7, 64), n2 = noise2(seed2 * 31 + 8, 128), rr = rng(seed2 * 97 + 3);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = y * W + x, u = x / ppm, v = y / ppm;
          hgt[i] += (fbm(n1, u * 1.3, v * 1.3, 4) - 0.5) * erosion * 0.5 + (n2(u * 9, v * 9) - 0.5) * erosion * 0.25;
        }
        // chips: small hollows knocked out of proud parts
        const chips = Math.round(W * H / 900 * erosion * 4);
        for (let k = 0; k < chips; k++) {
          const cx = rr() * W, cy = rr() * H, rad = 1.5 + Math.pow(rr(), 2) * 0.12 * ppm, depth = erosion * (0.3 + rr() * 0.6);
          const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(W - 1, Math.ceil(cx + rad)), y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(H - 1, Math.ceil(cy + rad));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dd = Math.hypot(x - cx, y - cy) / rad; if (dd < 1) { const i = y * W + x; hgt[i] -= depth * (1 - dd * dd) * hgt[i]; } }
        }
      }
      return hgt;
    },
  };
  return K;
}

// cavity / ambient occlusion from a height field: how far a point sits below its blurred neighbourhood
export function cavity(hgt, W, H, rad) {
  const tmp = new Float32Array(W * H), out = new Float32Array(W * H);
  const R = Math.max(1, Math.round(rad));
  for (let y = 0; y < H; y++) { let s = 0, n = 0; for (let x = -R; x <= R; x++) { if (x >= 0 && x < W) { s += hgt[y * W + x]; n++; } }
    for (let x = 0; x < W; x++) { tmp[y * W + x] = s / n; const a = x - R, b = x + R + 1; if (a >= 0) { s -= hgt[y * W + a]; n--; } if (b < W) { s += hgt[y * W + b]; n++; } } }
  for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let y = -R; y <= R; y++) { if (y >= 0 && y < H) { s += tmp[y * W + x]; n++; } }
    for (let y = 0; y < H; y++) { out[y * W + x] = hgt[y * W + x] - s / n; const a = y - R, b = y + R + 1; if (a >= 0) { s -= tmp[a * W + x]; n--; } if (b < H) { s += tmp[b * W + x]; n++; } } }
  return out;
}
