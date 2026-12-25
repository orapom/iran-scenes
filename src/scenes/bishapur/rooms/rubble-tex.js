// The rubble masonry of the rooms round the columns, drawn in code (no photos), in the two looks the photos show side by side on one wall:
// - laid: the faces as their masons left them: split limestone 10 to 45 cm long, on its flat side in rough courses, tight, small stones wedged
//   between the large, the gypsum washed back into deep dark joints (b023, b049, b070);
// - core: the wall's inside where the face has come away: small stones of all shapes in lumpy brown gypsum and earth, with holes (b041, f280).
// One tile is 3.2 m square. Each look has a picture of colour (its relief in the alpha channel) and one of slopes; the relief also shapes the
// walls themselves (walls.js). Which look shows where is the walls' colour attribute's fourth number: 0 laid, 1 core, on to 2: core
// under the worn gypsum coat the insides of niches still have (f280).
import { made } from '../ahead/made.js';
import { DataTexture, RGBAFormat, RepeatWrapping, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, Color, ShaderChunk } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';

export const TILE = 3.2;
export const meta = { id: 'bishapur/rooms-rubble', name: { fa: 'لاشه‌سنگ با ملات گچ و خاک', en: 'Rubble in gypsum and earth mortar' }, kind: 'material', place: 'bishapur', made: 'code', size: { w: 3.2, d: 0.05, h: 3.2 }, sources: ['b023', 'b041', 'b049', 'b070', 'f280', 'NOTES.md#round-the-columns'], budget: { tris: 13000 } };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let SET = null; const SIDE = 768; export const pixels = { laid: () => paint(SIDE, false, 9107), core: () => paint(SIDE, true, 9207) };   // (worked out in a worker when there is time: ../ahead/)
function paint(S, core, seed) {
  const r = rng(seed), n1 = noise2(seed + 1, 32), n2 = noise2(seed + 2, 128), px = S / TILE, H = new Float32Array(S * S), T = new Float32Array(S * S * 3), wr = (v) => ((v % S) + S) % S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {   // the mortar: lumpy, with grit, eaten back deep between the laid stones
    const i = y * S + x, m = fbm(n1, x / S * 32, y / S * 32, 3), f = n2(x / S * 128, y / S * 128), g = n2(x / S * 512, y / S * 512), hole = core ? cl((0.4 - fbm(n1, x / S * 16 + 7, y / S * 16, 2)) * 7) : 0, v = (core ? 0.41 : 0.21) + (m - 0.5) * 0.2 + (f - 0.5) * 0.08 + (g - 0.5) * 0.09;
    H[i] = (core ? 0.22 : 0.02) + m * 0.32 + f * 0.09 + g * 0.05 - hole * 0.3; const k = v * (1 - 0.55 * hole); T[i * 3] = k; T[i * 3 + 1] = k * 0.88; T[i * 3 + 2] = k * 0.72;
  }
  const L = [];   // x, y (middle), half length, half height, turn, straight sides or not
  if (core) {
    const cell = 0.4 * px, GN = Math.ceil(S / cell), grid = Array.from({ length: GN * GN }, () => []), wrap = (d) => d - Math.round(d / S) * S;
    const fits = (x, y, a) => { const gx = Math.floor(x / cell), gy = Math.floor(y / cell); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const q of grid[((gy + j + GN) % GN) * GN + (gx + i + GN) % GN]) if (Math.hypot(wrap(x - q.x) / 1.35, wrap(y - q.y)) < (a + q.a) * 0.9 + 0.004 * px) return false; return true; };
    for (const [lo, hi, n] of [[0.08, 0.13, 70], [0.05, 0.08, 600], [0.028, 0.05, 2600], [0.014, 0.026, 4200]]) for (let k = 0; k < n; k++) { const x = r() * S, y = r() * S, a = (lo + r() * (hi - lo)) * px; if (!fits(x, y, a)) continue; const q = { x, y, a }; grid[Math.floor(y / cell) * GN + Math.floor(x / cell)].push(q); L.push([x, y, a * (1.15 + r() * 0.4), a * (0.75 + r() * 0.3), (r() - 0.5) * 1.1, 0]); }
  } else {
    // rough courses, 9 to 26 cm high, each running up and down a little; in them long and short stones, some of two in one height
    const hs = []; let sum = 0; while (sum < TILE - 0.14) { const h = 0.085 + Math.pow(r(), 1.5) * 0.165; hs.push(h); sum += h; } const k = TILE / sum; let y = 0;
    for (const h0 of hs) { const h = h0 * k * px, wob = r() * 9; let x = 0; const ws = []; while (x < TILE - 0.12) { const w = Math.min(0.5, h0 * (0.75 + Math.pow(r(), 1.4) * 1.9) + 0.03); ws.push(w); x += w; } const kw = TILE / x; x = r() * TILE;
      for (const w0 of ws) { const w = w0 * kw * px, X = x * px + w / 2, up = (n1((X / S) * 32, wob) - 0.5) * 0.11 * px; if (r() < 0.16 && h0 > 0.12) { const c = 0.4 + r() * 0.2; L.push([X, y + up + h * c / 2, w / 2, h * c / 2, (r() - 0.5) * 0.12, 1], [X, y + up + h * (1 + c) / 2, w / 2, h * (1 - c) / 2, (r() - 0.5) * 0.16, 1]); } else L.push([X, y + up + h / 2 + (r() - 0.5) * 0.02 * px, w / 2, h / 2 * (0.86 + r() * 0.24), (r() - 0.5) * 0.17, 1]); if (r() < 0.4) L.push([X + w / 2, y + up + h * (r() < 0.5 ? 0.05 : 0.95), (0.018 + r() * 0.03) * px, (0.014 + r() * 0.02) * px, r() * 3, 0]); x += w0 * kw; }
      y += h; }
  }
  for (const [qx, qy, rx, ry, an, laid] of L) {
    const ca = Math.cos(an), sa = Math.sin(an), sd = r() * 90, k = r(), tone = 0.8 + r() * 0.42, up = laid ? 0.5 + r() * 0.5 : 0.35 + r() * 0.45, sl = [(r() - 0.5) * (laid ? 0.5 : 0.8), (r() - 0.5) * 0.5], a0 = Math.min(rx, ry), pw = laid ? 3.3 : 2.4;
    const cuts = Array.from({ length: laid ? 2 + Math.floor(r() * 3) : 3 + Math.floor(r() * 4) }, () => [r() * 6.283, laid ? 0.86 + r() * 0.32 : 0.62 + r() * 0.3]), br = [r() * 6.283, (r() - 0.3) * 0.7, 0.15 + r() * 0.4];   // (br: a second break across the face)
    // buff, cream, ochre, grey with old crust, a few reddish (b023, b041, b049)
    const C = k < 0.34 ? [0.6, 0.53, 0.43] : k < 0.62 ? [0.68, 0.615, 0.515] : k < 0.72 ? [0.57, 0.465, 0.335] : k < 0.95 ? [0.5, 0.465, 0.405] : [0.53, 0.42, 0.35], M = Math.ceil(Math.hypot(rx, ry) * 1.15 + 2), edge = 0.3 * a0 + 1.6;
    for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) {
      const u = (i * ca + j * sa) / rx, v = (j * ca - i * sa) / ry; if (Math.abs(u) > 1.1 || Math.abs(v) > 1.1) continue;
      const X = wr(Math.floor(qx) + i), Y = wr(Math.floor(qy) + j), f = n2(X / S * 128 + sd, Y / S * 128), c2 = n1(X / S * 32 + sd * 1.7, Y / S * 32), rr = Math.pow(Math.pow(Math.abs(u), pw) + Math.pow(Math.abs(v), pw), 1 / pw);
      let m = (laid ? 0.97 : 1) - rr; for (const [t, d] of cuts) m = Math.min(m, d - Math.cos(t) * u - Math.sin(t) * v); m = m * a0 + (f - 0.5) * 2.6 + (c2 - 0.5) * a0 * 0.2; if (m <= 0) continue;
      const w = cl(m / edge), dome = Math.sqrt(1 - (1 - w) * (1 - w)), p = Y * S + X, g = n2(X / S * 512, Y / S * 512), side = Math.max(0, Math.cos(br[0]) * u + Math.sin(br[0]) * v - br[1]), h = 0.3 + up * dome * 0.72 + (sl[0] * u + sl[1] * v) * 0.24 * w - side * br[2] * 0.5 + (f - 0.5) * 0.13 + (c2 - 0.5) * 0.16 + (g - 0.5) * 0.05;
      if (h < H[p]) continue; H[p] = h; const crust = cl((c2 - 0.52) * 5) * 0.32, q = tone * (0.72 + 0.28 * w) * (0.84 + (f - 0.5) * 0.3 + (g - 0.5) * 0.16 + 0.16) * (1 - crust) * (side > 0 ? 1.07 : 1); T[p * 3] = q * C[0]; T[p * 3 + 1] = q * C[1]; T[p * 3 + 2] = q * (C[2] + crust * 0.05);
    }
  }
  const R = new Uint8Array(S * S * 4), N = new Uint8Array(S * S * 4), at = (x, y) => H[wr(y) * S + wr(x)], enc = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (at(x + 1, y) - at(x - 1, y)) * 4.2, dy = (at(x, y + 1) - at(x, y - 1)) * 4.2, l = Math.hypot(dx, dy, 1), a = cl(0.94 + (H[i] - (at(x, y - 6) + at(x - 5, y - 3) + at(x + 5, y - 3) + at(x, y + 8) * 2) / 5) * 0.95, 0.34, 1.06);   // the shade in the joints, deepest under a stone
    N[i * 4] = (-dx / l * 0.5 + 0.5) * 255; N[i * 4 + 1] = (-dy / l * 0.5 + 0.5) * 255; N[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; N[i * 4 + 3] = 255;
    for (let c = 0; c < 3; c++) R[i * 4 + c] = enc(cl(T[i * 3 + c] * a)); R[i * 4 + 3] = cl(H[i]) * 255;
  }
  return { R, N, H };
}
function dress({ R, N, H }, S) {
  const wr = (v) => ((v % S) + S) % S, at = (x, y) => H[wr(y) * S + wr(x)];
  const tex = (d, srgb) => { const t = new DataTexture(d, S, S, RGBAFormat); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  // the relief at (u, v) in tiles, softened to the walls' own mesh
  const relief = (u, v) => { const X = Math.floor(u * S), Y = Math.floor(v * S); return (at(X, Y) * 2 + at(X + 7, Y) + at(X - 7, Y) + at(X, Y + 7) + at(X, Y - 7)) / 6; };
  return { map: tex(R, true), normalMap: tex(N, false), relief };
}
export function rubble() {
  if (SET) return SET; const A = dress(made('laid', pixels.laid), SIDE), B = dress(made('core', pixels.core), SIDE);
  return (SET = { map: A.map, normalMap: A.normalMap, mapB: B.map, normalB: B.normalMap, relief: (u, v, k = 0) => (k <= 0 ? A.relief(u, v) : k >= 1 ? B.relief(u, v) : A.relief(u, v) * (1 - k) + B.relief(u, v) * k) });
}
// bounce: the warm light thrown back by the sunlit ground (set by day and night)
export function rubbleMat(o = {}) {
  const t = rubble(), m = new MeshStandardMaterial({ color: new Color(o.color ?? '#fff8ec').multiplyScalar(o.k ?? 1.2), map: t.map, normalMap: t.normalMap, roughness: 0.97, vertexColors: true }), b = m.userData.bounce = { value: new Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBounce = b; sh.uniforms.uMapB = { value: t.mapB }; sh.uniforms.uNormB = { value: t.normalB };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce; uniform sampler2D uMapB, uNormB;')
      .replace('#include <map_fragment>', `vec2 uvB = vMapUv * mat2(0.93, 0.31, -0.31, 0.93) * 1.13; vec4 tA = texture2D(map, vMapUv), tB = texture2D(uMapB, uvB);
        float kB = smoothstep(-0.1, 0.1, (vColor.a - 0.5) * 1.5 + (tB.a - tA.a) * 0.45); float kP = clamp(vColor.a - 1.0, 0.0, 1.0); diffuseColor.rgb *= mix(mix(tA.rgb, tB.rgb, kB), vec3(0.4, 0.325, 0.235) * (0.72 + 0.5 * tB.a + 0.25 * (tA.a - 0.5)), kP);`)
      .replace('#include <normal_fragment_maps>', ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz', 'mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(uNormB, uvB).xyz, kB * (1.0 - 0.6 * kP))'))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;');
  };
  m.customProgramCacheKey = () => 'bsp-rooms-rubble-3'; return m;
}
export function build() { return rubbleMat(); }
