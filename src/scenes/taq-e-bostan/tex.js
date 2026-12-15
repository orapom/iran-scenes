// Textures drawn in code at start-up: the limestone's fine detail (tileable albedo + normal), the cliff's streaks, a
// four-channel noise for the water, and the carved faces of the two iwans and the open relief panel: each drawn as a
// height field on a canvas (figures, tree-of-life scrolls, winged victories, the crescent, coursing lines), then
// turned into an albedo (stone with dark crevices and soot) and a normal map.
import { CanvasTexture, DataTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RGBAFormat } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

function canvas(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function tex(c, srgb, wrap) {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  if (wrap) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
// normals (OpenGL convention) from a height array; wrap for tiling textures
function normalPx(h, W, H, k, wrap) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = wrap ? (x, y) => h[((y + H) % H) * W + ((x + W) % W)] : (x, y) => h[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4; out[i] = (nx / l * 0.5 + 0.5) * 255; out[i + 1] = (ny / l * 0.5 + 0.5) * 255; out[i + 2] = (nz / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function pxTex(px, W, H, srgb, wrap) { const c = canvas(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return tex(c, srgb, wrap); }

// ------------------------------------------------------------------ limestone detail (tiles; ~4 m per repeat)
export function rockDetail(S = 512) {
  const n1 = noise2(4401, 16), n2 = noise2(4402, 64), n3 = noise2(4403, 128), r = rng(4404);
  const h = new Float32Array(S * S), a = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 16, v * 16, 4), mid = fbm(n2, u * 64, v * 64, 3), fine = n3(u * 128, v * 128);
    // planar facets: the height quantised into flakes, as limestone breaks
    const fl = Math.floor(big * 7) / 7;
    h[i] = fl * 0.6 + big * 0.25 + mid * 0.12 + fine * 0.05;
    a[i] = 1 + (big - 0.5) * 0.22 + (mid - 0.5) * 0.18 + (fine - 0.5) * 0.12;
  }
  // cracks: thin dark lines, mostly steep and diagonal (the bedding and joints of the cliff)
  for (let k = 0; k < 70; k++) {
    let x = r() * S, y = r() * S; const ang = (r() < 0.6 ? -1.1 : 0.5) + (r() - 0.5) * 0.7, len = 20 + r() * 120;
    let dx = Math.cos(ang), dy = Math.sin(ang);
    for (let s = 0; s < len; s++) {
      x += dx + (r() - 0.5) * 0.6; y += dy + (r() - 0.5) * 0.6;
      const i = ((Math.round(y) % S + S) % S) * S + ((Math.round(x) % S + S) % S);
      h[i] -= 0.08; a[i] *= 0.62;
      const j = ((Math.round(y) % S + S) % S) * S + (((Math.round(x) + 1) % S + S) % S); h[j] -= 0.03; a[j] *= 0.85;
    }
  }
  // pits and dark lichen spots
  for (let k = 0; k < 1600; k++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), rad = 1 + Math.floor(r() * 2.5), d = r() < 0.7 ? 0.8 : 0.6;
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) { const q = ((y + j + S) % S) * S + ((x + i + S) % S); a[q] *= d; h[q] -= 0.01; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i] * 0.78)) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.985; ap[i * 4 + 2] = v * 0.96; ap[i * 4 + 3] = 255; }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 9, true), S, S, false, true) };
}

// noise for the water (four octaves in four channels), tiling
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

// ------------------------------------------------------------------ carved faces
// A drawing kit on a height canvas: grey = height (0 deep .. 1 proud). Soft shapes are drawn with blur so the carving
// has rounded forms.
function kit(W, H, seed) {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(seed);
  const grey = (v, a = 1) => `rgba(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)},${a})`;
  const K = {
    c, g, r, W, H, grey,
    fill(v, x, y, w, h) { g.fillStyle = grey(v); g.fillRect(x, y, w, h); },
    blur(px, fn) { fn(); },   // shapes are drawn sharp; carve() rounds them by blurring the height field
    ell(v, x, y, rx, ry, rot = 0, a = 1) { g.fillStyle = grey(v, a); g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2); g.fill(); },
    poly(v, pts, a = 1) { g.fillStyle = grey(v, a); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); },
    line(v, w, pts) { g.strokeStyle = grey(v); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); },
    // a standing figure, feet at (x, y), height h; crown: 'korymbos' (globe), 'rays', 'cap'; facing -1 / 0 / 1
    figure(x, y, h, o = {}) {
      const s = h / 100, f = o.face || 0, b = o.base ?? 0.55, top = o.top ?? 0.95;
      K.blur(Math.max(1, s * 2.2), () => {
        K.poly(b + 0.15, [[x - 15 * s, y], [x - 12 * s, y - 52 * s], [x - 16 * s, y - 70 * s], [x - 11 * s, y - 80 * s], [x + 11 * s, y - 80 * s], [x + 16 * s, y - 70 * s], [x + 12 * s, y - 52 * s], [x + 15 * s, y]]);
        K.poly(b + 0.25, [[x - 19 * s, y - 2 * s], [x - 13 * s, y - 50 * s], [x + 13 * s, y - 50 * s], [x + 19 * s, y - 2 * s]]);   // the long tunic
        K.ell(b + 0.3, x - 7 * s, y - 2 * s, 7 * s, 3 * s); K.ell(b + 0.3, x + 7 * s, y - 2 * s, 7 * s, 3 * s);
        K.ell(top - 0.05, x + f * 2 * s, y - 87 * s, 7 * s, 8.5 * s);                                         // head
        K.ell(b + 0.3, x + f * 2 * s, y - 80 * s, 9 * s, 4 * s);                                              // beard
        // arms: one across the chest, one down to the sword hilt
        K.line(top - 0.12, 7 * s, [[x - 13 * s, y - 72 * s], [x - 15 * s, y - 58 * s], [x + (o.reach ? 30 : 4) * s, y - (o.reach ? 66 : 56) * s]]);
        K.line(top - 0.14, 7 * s, [[x + 13 * s, y - 72 * s], [x + 16 * s, y - 52 * s], [x + 8 * s, y - 42 * s]]);
        K.line(b + 0.2, 4 * s, [[x + 2 * s, y - 44 * s], [x + 3 * s, y - 6 * s]]);                            // sword
        if (o.crown === 'korymbos') { K.ell(top, x + f * 2 * s, y - 104 * s, 9 * s, 9 * s); K.poly(top - 0.1, [[x - 9 * s, y - 93 * s], [x + 9 * s, y - 93 * s], [x + 7 * s, y - 99 * s], [x - 7 * s, y - 99 * s]]); }
        if (o.crown === 'rays') for (let k = -5; k <= 5; k++) { const a = -Math.PI / 2 + k * 0.22; K.line(top - 0.1, 2 * s, [[x + Math.cos(a) * 8 * s, y - 87 * s + Math.sin(a) * 8 * s], [x + Math.cos(a) * 20 * s, y - 87 * s + Math.sin(a) * 20 * s]]); }
        if (o.crown === 'cap') K.poly(top, [[x - 8 * s, y - 92 * s], [x + 8 * s, y - 92 * s], [x + 5 * s, y - 103 * s], [x - 3 * s, y - 105 * s]]);
        // ribbons fluttering behind the head
        K.line(b + 0.2, 2.5 * s, [[x - 7 * s, y - 92 * s], [x - 20 * s, y - 88 * s], [x - 26 * s, y - 80 * s]]);
        K.line(b + 0.2, 2.5 * s, [[x + 7 * s, y - 92 * s], [x + 20 * s, y - 88 * s], [x + 26 * s, y - 82 * s]]);
      });
      if (o.staff) K.line(top - 0.1, 3 * s, [[x + o.staff * s, y], [x + o.staff * s, y - 125 * s]]);
      if (o.ring) { K.g.lineWidth = 3 * s; K.g.strokeStyle = grey(top); K.g.beginPath(); K.g.arc(x + o.ring * s, y - 64 * s, 7 * s, 0, 6.28); K.g.stroke(); K.line(top - 0.15, 1.5 * s, [[x + o.ring * s, y - 57 * s], [x + o.ring * s - 2 * s, y - 38 * s]]); }
    },
    // the armoured horseman (Khosrow on his charger), the horse to the right, ground line y
    horseman(x, y, w) {
      const s = w / 100, b = 0.55;
      K.blur(Math.max(1, s * 2), () => {
        K.ell(b + 0.3, x + 50 * s, y - 42 * s, 34 * s, 17 * s);                       // horse body under its trapper
        K.poly(b + 0.32, [[x + 74 * s, y - 52 * s], [x + 92 * s, y - 86 * s], [x + 100 * s, y - 84 * s], [x + 92 * s, y - 48 * s]]);   // neck
        K.ell(b + 0.35, x + 97 * s, y - 86 * s, 8 * s, 6 * s, -0.4);                  // head
        for (const lx of [24, 36, 66, 78]) K.line(b + 0.22, 6 * s, [[x + lx * s, y - 32 * s], [x + (lx + (lx > 50 ? 6 : -3)) * s, y - 14 * s], [x + (lx + 2) * s, y]]);
        K.poly(b + 0.24, [[x + 18 * s, y - 50 * s], [x + 82 * s, y - 52 * s], [x + 86 * s, y - 24 * s], [x + 16 * s, y - 22 * s]], 0.8);   // tasselled trapper
        K.poly(b + 0.4, [[x + 40 * s, y - 56 * s], [x + 58 * s, y - 56 * s], [x + 56 * s, y - 98 * s], [x + 44 * s, y - 98 * s]]);   // rider in mail
        K.ell(b + 0.42, x + 50 * s, y - 106 * s, 7 * s, 8 * s);
        K.ell(b + 0.42, x + 50 * s, y - 117 * s, 6 * s, 5 * s);
        K.line(b + 0.3, 7 * s, [[x + 52 * s, y - 60 * s], [x + 56 * s, y - 40 * s]]);   // the leg
        K.poly(b + 0.3, [[x + 34 * s, y - 92 * s], [x + 40 * s, y - 70 * s], [x + 22 * s, y - 64 * s], [x + 16 * s, y - 86 * s]]);   // round shield
      });
      K.line(b + 0.45, 3 * s, [[x + 30 * s, y - 92 * s], [x + 120 * s, y - 70 * s]]);   // the lance
    },
    // a tree-of-life panel (acanthus scrolls, palmettes) in the box
    tree(x0, y0, w, h, v = 0.8) {
      K.blur(Math.max(0.6, w / 160), () => {
        K.line(v, w * 0.07, [[x0 + w / 2, y0 + h * 0.98], [x0 + w / 2, y0 + h * 0.04]]);
        const rows = Math.round(h / w * 2.2);
        for (let k = 0; k < rows; k++) {
          const yy = y0 + h * (0.9 - k / rows * 0.85), sz = w * (0.38 - k / rows * 0.12);
          for (const sd of [-1, 1]) {
            g.strokeStyle = grey(v - 0.05); g.lineWidth = w * 0.05; g.beginPath();
            g.moveTo(x0 + w / 2, yy); g.bezierCurveTo(x0 + w / 2 + sd * sz * 1.1, yy - sz * 0.2, x0 + w / 2 + sd * sz * 1.2, yy - sz * 1.0, x0 + w / 2 + sd * sz * 0.45, yy - sz * 0.8); g.stroke();
            K.ell(v, x0 + w / 2 + sd * sz * 0.55, yy - sz * 0.75, sz * 0.22, sz * 0.18);
            K.ell(v - 0.08, x0 + w / 2 + sd * sz * 0.95, yy - sz * 0.15, sz * 0.25, sz * 0.12, sd * 0.5);
          }
          K.ell(v + 0.05, x0 + w / 2, yy - sz * 0.45, sz * 0.2, sz * 0.32);
        }
        K.poly(v, [[x0 + w / 2, y0], [x0 + w * 0.3, y0 + h * 0.08], [x0 + w * 0.7, y0 + h * 0.08]]);
      });
    },
    // a winged victory flying toward (dir) the arch's crown, in the box centre (x, y), size s
    victory(x, y, s, dir) {
      K.blur(Math.max(1, s / 40), () => {
        K.ell(0.85, x, y, s * 0.12, s * 0.2, dir * 0.9);                                                      // body
        K.ell(0.9, x + dir * s * 0.12, y - s * 0.24, s * 0.07, s * 0.08);                                     // head
        K.poly(0.78, [[x - dir * s * 0.05, y + s * 0.1], [x - dir * s * 0.5, y + s * 0.38], [x - dir * s * 0.62, y + s * 0.3], [x - dir * s * 0.2, y + s * 0.02]]);   // trailing robe
        for (let k = 0; k < 7; k++) {                                                                          // the raised wing, feathers
          const a = (dir > 0 ? Math.PI * 1.05 : -0.05) + dir * (-0.25 - k * 0.12);
          K.line(0.8 - k * 0.02, s * 0.05, [[x - dir * s * 0.02, y - s * 0.1], [x - dir * s * 0.02 + Math.cos(a) * s * (0.42 - k * 0.025), y - s * 0.1 + Math.sin(a) * s * (0.42 - k * 0.025)]]);
        }
        K.line(0.86, s * 0.05, [[x + dir * s * 0.08, y - s * 0.1], [x + dir * s * 0.3, y - s * 0.22]]);       // arm holding the diadem
      });
      g.lineWidth = s * 0.03; g.strokeStyle = grey(0.95); g.beginPath(); g.arc(x + dir * s * 0.36, y - s * 0.25, s * 0.06, 0, 6.28); g.stroke();
    },
    // dense crowd relief (the hunts on the side walls): many small figures, animals, reeds
    hunt(x0, y0, w, h) {
      K.blur(1.2, () => {
        for (let k = 0; k < w * h / 260; k++) {
          const x = x0 + r() * w, y = y0 + r() * h, sz = 6 + r() * 10;
          if (r() < 0.5) K.ell(0.6 + r() * 0.25, x, y, sz * 0.9, sz * 0.45);
          else { K.ell(0.65 + r() * 0.2, x, y, sz * 0.25, sz * 0.6); K.ell(0.7 + r() * 0.2, x, y - sz * 0.7, sz * 0.22, sz * 0.22); }
        }
        for (let k = 0; k < w / 6; k++) { const x = x0 + r() * w; K.line(0.55, 1.2, [[x, y0 + h], [x + (r() - 0.5) * 6, y0 + h * (0.4 + r() * 0.4)]]); }
      });
    },
    // carved inscription: rows of short strokes
    script(x0, y0, w, h, rows) {
      for (let j = 0; j < rows; j++) for (let x = x0; x < x0 + w;) {
        const l = 2 + r() * 6; K.line(0.25, 1.4, [[x, y0 + (j + 0.5) * h / rows], [x + l, y0 + (j + 0.5) * h / rows + (r() - 0.5) * 2]]); x += l + 1.5 + r() * 2;
      }
    },
  };
  return K;
}

// height canvas -> { map (albedo), normalMap }. base: stone colour; the carving is darker in its hollows, the proud
// parts lighter; noise and stains break the surface; k: normal strength
function carve(K, base, k, seed, opt = {}) {
  const { W, H, g } = K;
  const src = g.getImageData(0, 0, W, H).data, h = new Float32Array(W * H);
  const n1 = noise2(seed, 64), n2 = noise2(seed + 1, 256);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = (i / W) | 0;
    h[i] = src[i * 4] / 255 + (fbm(n2, x / W * 96, y / H * 96 * (H / W), 2) - 0.5) * 0.035;
  }
  // round the carved forms: blend in a blurred copy of the height (two box passes, radius 2)
  { const t1 = new Float32Array(W * H), t2 = new Float32Array(W * H), Rb = 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -Rb; k <= Rb; k++) s += h[y * W + Math.min(W - 1, Math.max(0, x + k))]; t1[y * W + x] = s / (2 * Rb + 1); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -Rb; k <= Rb; k++) s += t1[Math.min(H - 1, Math.max(0, y + k)) * W + x]; t2[y * W + x] = s / (2 * Rb + 1); }
    for (let i = 0; i < W * H; i++) h[i] = h[i] * 0.35 + t2[i] * 0.65; }
  // a cheap ambient occlusion: height minus its blurred neighbourhood
  const bl = new Float32Array(W * H), R = 6;
  { const tmp = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -R; x <= R; x++) s += h[y * W + Math.min(W - 1, Math.max(0, x))]; for (let x = 0; x < W; x++) { tmp[y * W + x] = s / (2 * R + 1); s += h[y * W + Math.min(W - 1, x + R + 1)] - h[y * W + Math.max(0, x - R)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -R; y <= R; y++) s += tmp[Math.min(H - 1, Math.max(0, y)) * W + x]; for (let y = 0; y < H; y++) { bl[y * W + x] = s / (2 * R + 1); s += tmp[Math.min(H - 1, y + R + 1) * W + x] - tmp[Math.max(0, y - R) * W + x]; } }
  }
  const ap = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = (i / W) | 0, u = x / W, v = y / H;
    const ao = Math.min(1.15, Math.max(0.35, 1 + (h[i] - bl[i]) * 4.5));
    const mott = 0.9 + (fbm(n1, u * 24, v * 24 * (H / W), 4) - 0.5) * 0.35;
    // soot and rain streaks running down (stronger near the top of the panel)
    const streak = opt.streaks ? (1 - Math.max(0, n2(u * 140, v * 3) - 0.62) * 1.4 * (1 - v * 0.6)) : 1;
    const lum = ao * mott * streak;
    ap[i * 4] = Math.min(255, base[0] * lum); ap[i * 4 + 1] = Math.min(255, base[1] * lum); ap[i * 4 + 2] = Math.min(255, base[2] * lum); ap[i * 4 + 3] = 255;
  }
  return { map: pxTex(ap, W, H, true, false), normalMap: pxTex(normalPx(h, W, H, k, false), W, H, false, false) };
}

// The big iwan's front, as a W x H canvas over the frame (FW x FH metres); the arch opening's position is given so the
// archivolt and spandrel figures fit it. Returns the textures and the uv mapping.
export function bigFront(F) {
  const W = 768, H = Math.round(768 * F.h / F.w), K = kit(W, H, 4501), px = W / F.w;
  const X = (m) => (m + F.w / 2) * px, Y = (m) => H - m * px;   // metres (x from the axis, y from the floor) -> canvas
  K.fill(0.5, 0, 0, W, H);
  // dressed upper face: courses of smooth blocks (the face is cut to look like ashlar)
  for (let y = F.spring; y < F.h - F.merlonH; y += 0.42) K.line(0.42, 1.3, [[X(-F.w / 2 + 0.5), Y(y)], [X(F.w / 2 - 0.5), Y(y)]]);
  for (let y = F.spring, row = 0; y < F.h - F.merlonH; y += 0.42, row++) for (let x = -F.w / 2 + 0.5 + (row % 2) * 0.45; x < F.w / 2 - 0.5; x += 0.9) K.line(0.44, 1.2, [[X(x), Y(y)], [X(x), Y(y + 0.42)]]);
  // the outer frame strips (a raised border down both sides)
  K.fill(0.62, X(-F.w / 2), 0, 0.35 * px, H); K.fill(0.62, X(F.w / 2 - 0.35), 0, 0.35 * px, H);
  // lower pilasters: framed panels with the tree of life, from the floor to the springing band
  const pw = (F.w - F.ow) / 2 - 0.35;
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -F.w / 2 + 0.35 : F.ow / 2, ph = F.pil;
    K.fill(0.6, X(x0), Y(ph), pw * px, ph * px);
    K.fill(0.4, X(x0 + 0.18), Y(ph - 0.25), (pw - 0.36) * px, (ph - 0.6) * px);
    K.tree(X(x0 + 0.25), Y(ph - 0.35), (pw - 0.5) * px, (ph - 0.9) * px, 0.78);
    K.fill(0.68, X(x0 - 0.05), Y(ph + 0.22), (pw + 0.1) * px, 0.24 * px);   // the band at their top
    // above it, the great fluted wing ornament with ribbons (the "wings" either side of the arch)
    const cx = X(x0 + pw / 2), cy = Y(ph + 1.5);
    K.blur(2, () => {
      for (let k = 0; k < 7; k++) K.line(0.74, px * 0.12, [[cx - pw * px * 0.32, cy - k * px * 0.16 - px * 0.3], [cx + pw * px * 0.32, cy - k * px * 0.16 - px * 0.3]]);
      K.g.strokeStyle = K.grey(0.76); K.g.lineWidth = px * 0.16; K.g.beginPath(); K.g.moveTo(cx + sd * pw * px * 0.35, cy - px * 1.4); K.g.bezierCurveTo(cx - sd * pw * px * 0.2, cy - px * 0.6, cx + sd * pw * px * 0.1, cy + px * 0.4, cx + sd * pw * px * 0.5, cy + px * 0.5); K.g.stroke();
    });
  }
  // the archivolt: a proud moulded band of beads and leaves round the opening, from the springing up
  const cxA = X(0), cyA = Y(F.spring), rA = F.ow / 2 * px;
  K.g.lineWidth = 0.42 * px; K.g.strokeStyle = K.grey(0.72); K.g.beginPath(); K.g.arc(cxA, cyA, rA + 0.22 * px, Math.PI, 0); K.g.stroke();
  for (let a = Math.PI; a <= Math.PI * 2 + 0.001; a += 0.035) K.ell(0.85, cxA + Math.cos(a) * (rA + 0.22 * px), cyA + Math.sin(a) * (rA + 0.22 * px), 0.08 * px, 0.08 * px);
  K.g.lineWidth = 0.08 * px; K.g.strokeStyle = K.grey(0.35); K.g.beginPath(); K.g.arc(cxA, cyA, rA + 0.46 * px, Math.PI, 0); K.g.stroke();
  // the spandrels: two winged victories offering diadems, the crescent with ribbons at the crown
  K.victory(X(-F.ow / 2 + 0.2), Y(F.spring + F.ow / 2 + 0.6), 3.4 * px, 1);
  K.victory(X(F.ow / 2 - 0.2), Y(F.spring + F.ow / 2 + 0.6), 3.4 * px, -1);
  K.blur(2, () => {
    K.g.lineWidth = 0.3 * px; K.g.strokeStyle = K.grey(0.85); K.g.beginPath(); K.g.arc(X(0), Y(F.spring + F.ow / 2 + 1.25), 0.55 * px, 0.2, Math.PI - 0.2); K.g.stroke();
    K.line(0.75, 0.12 * px, [[X(-0.5), Y(F.spring + F.ow / 2 + 1.0)], [X(-1.4), Y(F.spring + F.ow / 2 + 0.6)]]);
    K.line(0.75, 0.12 * px, [[X(0.5), Y(F.spring + F.ow / 2 + 1.0)], [X(1.4), Y(F.spring + F.ow / 2 + 0.6)]]);
  });
  // a small framed niche high on the right (the inscription tablet)
  K.fill(0.36, X(F.w / 2 - 1.15), Y(F.spring + 2.2), 0.55 * px, 1.4 * px);
  // the merlon band: the stepped crenellations stand on a plain course
  K.fill(0.6, 0, Y(F.h - F.merlonH + 0.1), W, 0.3 * px);
  return { ...carve(K, [222, 204, 182], 7, 4502, { streaks: true }), W, H };
}

// The inside of the big iwan: back wall (two registers: the investiture above, the horseman below), as one canvas
export function bigBack(B) {
  const W = 512, H = Math.round(512 * B.h / B.w), K = kit(W, H, 4601), px = W / B.w;
  const X = (m) => (m + B.w / 2) * px, Y = (m) => H - m * px;
  K.fill(0.45, 0, 0, W, H);
  // upper register: three standing figures (the god, the king, the goddess pouring water) on a ledge
  const ledge = B.ledge;
  K.fill(0.3, X(-B.w / 2 + 0.3), Y(B.h - 0.2), (B.w - 0.6) * px, (B.h - ledge - 0.45) * px);
  K.fill(0.66, X(-B.w / 2 + 0.2), Y(ledge + 0.25), (B.w - 0.4) * px, 0.28 * px);
  const fh = (B.h - ledge - 0.9) * px * 0.95;
  K.figure(X(-2.1), Y(ledge + 0.32), fh * 0.95, { crown: 'cap', ring: 26, face: 1 });
  K.figure(X(0), Y(ledge + 0.32), fh, { crown: 'korymbos', reach: true });
  K.figure(X(2.1), Y(ledge + 0.32), fh * 0.95, { crown: 'cap', ring: -26, face: -1 });
  // fluted columns at the sides of the upper register
  for (const x of [-B.w / 2 + 0.35, B.w / 2 - 0.65]) for (let k = 0; k < 3; k++) K.fill(0.62 - k * 0.04, X(x + k * 0.1), Y(B.h - 0.3), 0.08 * px, (B.h - ledge - 0.55) * px);
  // lower register: the horseman in a recessed panel between two pilasters
  K.fill(0.28, X(-B.w / 2 + 0.6), Y(ledge), (B.w - 1.2) * px, ledge * px);
  for (const x of [-B.w / 2 + 0.2, B.w / 2 - 0.6]) K.fill(0.62, X(x), Y(ledge), 0.4 * px, ledge * px);
  K.horseman(X(-2.6), Y(0.15), (ledge - 0.4) * px * 0.8);
  return { ...carve(K, [190, 170, 150], 8, 4602), W, H };
}

// the side walls of the big iwan: the boar hunt in the marsh (left) and the deer hunt (right), one canvas for both
export function huntWall(D, Hh) {
  const W = 512, H = Math.round(512 * Hh / D), K = kit(W, H, 4701);
  K.fill(0.45, 0, 0, W, H);
  K.fill(0.32, W * 0.04, H * 0.42, W * 0.92, H * 0.55);
  K.hunt(W * 0.06, H * 0.45, W * 0.88, H * 0.5);
  return { ...carve(K, [186, 166, 148], 6, 4702), W, H };
}

// the small iwan's back: the two kings standing face to face, inscriptions beside their heads
export function smallBack(B) {
  const W = 512, H = Math.round(512 * B.h / B.w), K = kit(W, H, 4801), px = W / B.w;
  const X = (m) => (m + B.w / 2) * px, Y = (m) => H - m * px;
  K.fill(0.45, 0, 0, W, H);
  K.fill(0.32, X(-1.9), Y(B.h - 0.3), 3.8 * px, (B.h - 2.6) * px);
  K.figure(X(-0.75), Y(2.75), 2.1 * px, { crown: 'korymbos', face: 1 });
  K.figure(X(0.75), Y(2.75), 2.1 * px, { crown: 'korymbos', face: -1 });
  K.script(X(-1.75), Y(B.h - 0.7), 0.7 * px, 0.9 * px, 6); K.script(X(1.05), Y(B.h - 0.7), 0.7 * px, 0.9 * px, 6);
  K.line(0.6, 2, [[X(-B.w / 2), Y(2.6)], [X(B.w / 2), Y(2.6)]]);
  return { ...carve(K, [192, 174, 154], 7, 4802, { streaks: true }), W, H };
}

// the open relief panel (the investiture of Ardashir II): three figures over a fallen enemy, in a sunk frame
export function panelRelief(P) {
  const W = 512, H = Math.round(512 * P.h / P.w), K = kit(W, H, 4901), px = W / P.w;
  K.fill(0.6, 0, 0, W, H);
  K.fill(0.32, 0.25 * px, 0.45 * px, (P.w - 0.5) * px, (P.h - 0.75) * px);
  const fy = H - 0.6 * px, fh = (P.h - 1.4) * px;
  K.figure(0.22 * W, fy, fh, { crown: 'rays', staff: -24, face: 1 });          // Mithra on a lotus, with his barsom
  K.figure(0.5 * W, fy, fh * 1.04, { crown: 'korymbos', ring: 30 });           // the king
  K.figure(0.78 * W, fy, fh, { crown: 'cap', ring: -30, face: -1 });           // Ahura Mazda handing the ring
  K.blur(2, () => K.ell(0.6, 0.6 * W, fy - 0.15 * px, 0.9 * px, 0.18 * px));    // the fallen enemy underfoot
  return { ...carve(K, [198, 182, 162], 7, 4902, { streaks: true }), W, H };
}
