// What the tower's materials share: the way a brick surface is drawn (heights and colours of each brick into two canvases,
// then colour + normal textures from them), the noise, the stains' map, and the shader's one addition: tint, stains and how
// much of the sky's light reaches a point (`aT`), so that the inside is dark by itself.
import { DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, NoColorSpace, RGBAFormat, MeshStandardMaterial, DoubleSide, Vector2, Vector3 } from 'three';
import { ShaderChunk } from 'three';
import { rng } from '../../../../tex.js';

// ------------------------------------------------------------------ noise: a tile of smooth noise and one of grain
const NS = 256; let soft = null, grain = null;
function tiles() {
  if (soft) return; const r = rng(71); soft = new Float32Array(NS * NS); grain = new Float32Array(NS * NS);
  for (let i = 0; i < NS * NS; i++) grain[i] = r() - 0.5;
  let amp = 0.5;
  for (const p of [8, 16, 32, 64]) {
    const L = new Float32Array(p * p); for (let i = 0; i < L.length; i++) L[i] = r() - 0.5;
    const q = NS / p;
    for (let y = 0; y < NS; y++) { const fy = y / q, j = fy | 0, b = fy - j, w = b * b * (3 - 2 * b), j0 = j * p, j1 = ((j + 1) % p) * p;
      for (let x = 0; x < NS; x++) { const fx = x / q, i = fx | 0, a = fx - i, u = a * a * (3 - 2 * a), i1 = (i + 1) % p; soft[y * NS + x] += amp * ((L[j0 + i] * (1 - u) + L[j0 + i1] * u) * (1 - w) + (L[j1 + i] * (1 - u) + L[j1 + i1] * u) * w); } }
    amp *= 0.6;
  }
}
// smooth noise, about -0.5..0.5, repeating every 256
export function softAt(x, y) { tiles(); return soft[((y & 255) << 8) | (x & 255)]; }

// ------------------------------------------------------------------ a brick surface
// paint(brick, rand): brick(x, y, w, h, [r, g, b], up = 1, turn = 0): in metres from the tile's lower left corner; `up` 0..1 how
// far its face stands out. o: { w, h (metres), px (size), mortar: [r,g,b], relief (metres), rough, worn }
export function brickMaps(o, paint) {
  tiles();
  const W = o.px, Hp = o.py || o.px, sx = W / o.w, sy = Hp / o.h, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = Hp; return c.getContext('2d', { willReadFrequently: true }); };
  const G = mk(), C = mk(), rand = rng(o.seed || 5);
  G.fillStyle = '#000'; G.fillRect(0, 0, W, Hp); C.fillStyle = `rgb(${o.mortar.join(',')})`; C.fillRect(0, 0, W, Hp);
  const poly = (g, P) => { g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); g.fill(); };
  const jit = (o.jit ?? 0.004);
  const shape = (pts, col, up) => { // pts in metres round a middle; drawn again across the tile's edges
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, mx = 0, my = 0; const n = pts.length / 2;
    for (let i = 0; i < n; i++) { const x = pts[2 * i], y = pts[2 * i + 1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); mx += x / n; my += y / n; }
    const cs = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`, a = (150 * up) | 0, b = (225 * up) | 0, e = (o.bevel ?? 0.005);
    for (const ox of [0, o.w, -o.w]) { if (x1 + ox < 0 || x0 + ox > o.w) continue; for (const oy of [0, o.h, -o.h]) { if (y1 + oy < 0 || y0 + oy > o.h) continue;
      const big = [], small = []; for (let i = 0; i < n; i++) { const x = pts[2 * i], y = pts[2 * i + 1]; big.push((x + ox) * sx, (o.h - y - oy) * sy);
        const kx = (x1 - x0) / 2 || 1, ky = (y1 - y0) / 2 || 1; small.push((mx + (x - mx) * Math.max(0.2, 1 - e / kx) + ox) * sx, (o.h - my - (y - my) * Math.max(0.2, 1 - e / ky) - oy) * sy); }
      C.fillStyle = cs; poly(C, big); G.fillStyle = `rgb(${a},${a},${a})`; poly(G, big); G.fillStyle = `rgb(${b},${b},${b})`; poly(G, small);
    } }
  };
  const brick = (x, y, w, h, col, up = 1) => { const j = () => (rand() - 0.5) * 2 * jit; shape([x + j(), y + j(), x + w / 2, y + j(), x + w + j(), y + j(), x + w + j(), y + h + j(), x + w / 2, y + h + j(), x + j(), y + h + j()], col, up); };
  paint(brick, rand, shape);
  const g = G.getImageData(0, 0, W, Hp).data, c = C.getImageData(0, 0, W, Hp).data, N = W * Hp, h = new Float32Array(N), col = new Uint8Array(N * 4), nor = new Uint8Array(N * 4);
  const worn = o.worn ?? 0.25, gr = o.grain ?? 0.1, st = o.stain ?? 0.35, cv = o.cav ?? 0.26;
  // rows are flipped here (a data texture starts at the bottom)
  for (let y = 0; y < Hp; y++) { const s = (Hp - 1 - y) * W; for (let x = 0; x < W; x++) {
    const i = y * W + x, k = (s + x) * 4, up = g[k] / 225, f = soft[((y & 255) << 8) | (x & 255)], n = grain[(((y * 1) & 255) << 8) | (x & 255)], f2 = soft[(((y >> 2) + 90 & 255) << 8) | ((x >> 2) + 31 & 255)];
    h[i] = up * (1 + f * worn * 2) + n * gr * (up > 0.1 ? 1 : 1.6) + (up > 0.1 ? 0 : 0.12 + f * 0.25);
    const cav = 1 - cv + cv * Math.min(1, up * 1.2 + (o.fill ?? 0.3)), m = cav * (1 + f2 * st + f * 0.16 + n * 0.13), q = i * 4;
    col[q] = Math.min(255, c[k] * m); col[q + 1] = Math.min(255, c[k + 1] * m * (1 + f2 * 0.04)); col[q + 2] = Math.min(255, c[k + 2] * m); col[q + 3] = 255;
  } }
  const kx = o.relief * sx * 0.25, ky = o.relief * sy * 0.25;
  for (let y = 0; y < Hp; y++) { const a = ((y - 1 + Hp) % Hp) * W, b = y * W, d = ((y + 1) % Hp) * W; for (let x = 0; x < W; x++) {
    const l = x ? x - 1 : W - 1, r = x < W - 1 ? x + 1 : 0;
    const nx = -((h[b + r] - h[b + l]) * 2 + h[a + r] - h[a + l] + h[d + r] - h[d + l]) * kx * 0.5, ny = -((h[d + x] - h[a + x]) * 2 + h[d + l] - h[a + l] + h[d + r] - h[a + r]) * ky * 0.5, il = 127 / Math.sqrt(nx * nx + ny * ny + 1), q = (b + x) * 4;
    nor[q] = 128 + nx * il; nor[q + 1] = 128 + ny * il; nor[q + 2] = 128 + il; nor[q + 3] = 255;
  } }
  return { map: tex(col, W, Hp, true), normalMap: tex(nor, W, Hp, false) };
}
export function tex(data, W, H, srgb) {
  const t = new DataTexture(data, W, H, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ the stains: one map round the whole outside (turn, height / 26),
// and a repeating one for the inside. 0.5 is no change.
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// a large lost patch on the cone's south-west side (photos c48, c06)
export const scar = (az, y) => { const a = (((az - 243 + 540) % 360) - 180) * 0.065, b = (y - 16.6) / 1.15, d = a * a + b * b; return d > 1.6 ? 0 : sm(1.1, 0.35, d + softAt((az * 5) | 0, (y * 40) | 0) * 1.1); };
export function outsideStains() {
  tiles(); const W = 1024, H = 512, D = new Uint8Array(W * H * 4), r = rng(33);
  // repaired lengths of the half-columns: paler brick with a rounded upper edge (photos c04, c23)
  const fix = Array.from({ length: 36 }, () => ({ top: r() < 0.72 ? 4 + r() * 5 : 0, k: 0.09 + r() * 0.16, all: (r() - 0.5) * 0.13, warm: (r() - 0.5) * 0.06 }));
  for (let y = 0; y < H; y++) { const m = (y + 0.5) / H * 26; for (let x = 0; x < W; x++) {
    const S = (a, b, ox = 0) => soft[(((y * b) + ox & 255) << 8) | ((x * a) + ox & 255)];
    const big = S(1, 1), mid = S(2, 3, 40), fine = S(5, 6, 90), streak = soft[((((y >> 3) + 17) & 255) << 8) | ((x * 3) & 255)];
    let v = 1 + big * 0.2 + mid * 0.1 + fine * 0.05, wr = 0, wb = 0; const i = (y * W + x) * 4, az = x / W * 360;
    if (m < 2.45) { const wet = sm(0.75 + big * 0.9, 0.05, m); v *= 1 - wet * 0.22; v *= 1 + 0.10 * sm(1.4, 2.45, m); const p = Math.hypot((((az - 225 + 540) % 360) - 180) * 0.11, m - 0.8 + mid); v *= 1 + 0.24 * sm(0.62, 0.4, p + fine * 0.5); }
    else if (m < 11.5) {
      const f = fix[Math.floor(az / 10) % 36], c = (az % 10) / 5 - 1, edge = f.top - c * c * 0.35 + mid * 0.5; v *= 1 + f.all; wr += f.warm;
      if (f.top) { const k = sm(edge + 0.06, edge - 0.06, m); v *= 1 + f.k * k; wb += 0.035 * k; }
      v *= 1 - 0.1 * sm(9.8, 11.3, m); v *= 1 - 0.1 * sm(2.9, 2.45, m);
    } else if (m < 13.14) { v *= 0.88 + 0.1 * sm(11.5, 11.8, m); v *= 1 - 0.14 * sm(12.7, 12.95, m) + streak * 0.2; }
    else { v *= 0.86 + streak * 0.42 * sm(22.7, 17, m) + mid * 0.2; const red = sm(0.1, 0.24, big + mid * 0.6); wr += red * 0.10; const sc = scar(az, m); v *= 1 - sc * 0.22; wr += sc * 0.1; const tip = sm(22.5, 22.8, m + fine * 0.5); v = v * (1 - tip) + tip * (1.08 + fine * 0.1); v *= 1 + 0.08 * sm(13.8, 13.2, m); }
    D[i] = 255 * clamp(v * (1 + wr) * 0.5); D[i + 1] = 255 * clamp(v * 0.5); D[i + 2] = 255 * clamp(v * (1 - wr + wb) * 0.5); D[i + 3] = 255;
  } }
  const t = tex(D, W, H, false); return t;
}
export function insideStains() {
  tiles(); const W = 256, D = new Uint8Array(W * W * 4);
  for (let i = 0; i < W * W; i++) { const x = i & 255, y = i >> 8, a = soft[i], b = soft[((y * 3 & 255) << 8) | (x * 2 & 255)], v = 1 + a * 0.45 + b * 0.25, w = b * 0.08; D[i * 4] = 255 * clamp(v * (1 + w) / 2); D[i * 4 + 1] = 127.5 * Math.min(2, v); D[i * 4 + 2] = 255 * clamp(v * (1 - w) / 2); D[i * 4 + 3] = 255; }
  const t = tex(D, W, W, false); t.indoor = true; return t;
}

// ------------------------------------------------------------------ the material
export const dayIn = { value: 0 };   // by day the eye is used to the dark inside: 0 at sunrise, 1 from mid-morning (set by sunbeam.js)
export const glow = { value: new Vector3() };   // the sun's light that has come in and is thrown about by the bricks (set by sunbeam.js)
// Lights that cast no shadow (a scene's soft fill, the moon's back light) know nothing of the walls: they too reach only as far as the
// sky's light does
const FILL = ShaderChunk.lights_fragment_begin.replace(/(getDirectionalLightInfo\( directionalLight, directLight \);)/, '$1\n#if ! defined( USE_SHADOWMAP ) || ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\ndirectLight.color *= vT.a * vT.a;\n#endif');
export function wallMaterial(maps, stains, o = {}) {
  const m = new MeshStandardMaterial({ map: maps.map, normalMap: maps.normalMap, roughness: o.rough ?? 0.94, metalness: 0, color: o.color ?? 0xffffff });
  m.shadowSide = DoubleSide;   // both skins of a wall stop the sun: no light seeps in at the inner wall's foot
  m.normalScale = new Vector2(o.bump ?? 1, o.bump ?? 1);
  m.onBeforeCompile = (s) => {
    s.uniforms.stains = { value: stains }; s.uniforms.sunIn = glow; s.uniforms.dayIn = dayIn; s.uniforms.indoor = { value: stains.indoor ? 1 : 0 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aT; attribute vec2 aS; varying vec4 vT; varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = vec4(aT.rgb * 2.0, aT.a); vS = aS;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vT; varying vec2 vS; uniform sampler2D stains; uniform vec3 sunIn; uniform float indoor; uniform float dayIn;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vT.rgb * texture2D(stains, vS).rgb * 2.0;')
      .replace('#include <lights_fragment_begin>', FILL)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat reach = vT.a * vT.a; reflectedLight.indirectDiffuse *= reach * mix(vec3(1.0), vec3(1.06, 0.97, 0.86), indoor * (1.0 - smoothstep(0.15, 0.6, reach))); reflectedLight.indirectSpecular *= reach;\nfloat under = indoor * max(0.0, -inverseTransformDirection(normal, viewMatrix).y); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.5, 0.2)) * vec3(1.12, 1.0, 0.84), 0.7 * under);\nreflectedLight.indirectDiffuse *= 1.0 + 2.6 * dayIn * indoor * (1.0 - smoothstep(0.25, 0.8, reach));\nreflectedLight.indirectDiffuse += indoor * sunIn * diffuseColor.rgb * (1.0 - smoothstep(0.1, 0.4, reach));')
      // the renderer's tone curve sinks the darkest tones to black and reddens them; inside, where all is dark, undo that toe
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat low = min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.rgb += (low < 0.04 ? 0.4 * sqrt(max(low, 0.0)) - low : 0.04) * indoor * (1.0 - smoothstep(0.6, 0.95, reach));');
  };
  m.customProgramCacheKey = () => 'radkan-wall'; return m;
}

// ------------------------------------------------------------------ made once for a scene
const kept = new WeakMap();
export function once(ctx, key, make) { const k = ctx.scene || ctx; if (!kept.has(k)) kept.set(k, {}); const S = kept.get(k); return (S[key] ||= make()); }
export const stainsOut = (ctx) => once(ctx, 'stainsOut', outsideStains);
export const stainsIn = (ctx) => once(ctx, 'stainsIn', insideStains);
