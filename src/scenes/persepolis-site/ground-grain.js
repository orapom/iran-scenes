// The grain of the ground: what gravel and earth look like from a hand's breadth to the horizon, one source for every open floor of the place (ground.js, terrace-soil.js, tachara-ground.js, gate-ground.js,
// apadana-earth.js, tomb-land.js). Two pictures are drawn once by rule: crushed limestone, each stone a small broken body lying on the others, and the red-brown soil with its crumbs, pebbles and bits of
// straw; each holds the surface's lean (red, green), its tone (blue) and what it is (alpha). They are laid without a visible repeat: every spot reads two places of the picture chosen by a slow number.
// Colours: NOTES.md, "The ground's colours" (measured on the satellite picture and photographs in sun).
import { DataTexture, RGBAFormat, UnsignedByteType, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, MeshStandardMaterial, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderTarget } from 'three';
import { skin } from '../../lib/ground/bake.js';
import { rng } from '../../tex.js';

const N = 1024, GT = 2.4, ET = 2.8;   // texels a side; metres a tile, gravel and earth
const wrap = (i) => i & (N - 1);
// heights (metres), tones and kinds to a texture: the lean from the heights' differences, the tone darkened in the crevices
function pack(H, tone, kind, tile, crev, steep) {
  const px = new Uint8Array(N * N * 4), k = N / tile / 2 * steep;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, h = H[i], l = H[y * N + wrap(x - 1)], r = H[y * N + wrap(x + 1)], u = H[wrap(y - 1) * N + x], d = H[wrap(y + 1) * N + x];
    const far = (H[y * N + wrap(x - 4)] + H[y * N + wrap(x + 4)] + H[wrap(y - 4) * N + x] + H[wrap(y + 4) * N + x]) / 4, dip = Math.max(-1, Math.min(1, (far - h) / crev));
    const v = tone[i] * (dip > 0 ? 1 - 0.62 * dip : 1 - 0.1 * dip), c = (q) => Math.max(0, Math.min(255, q));
    px[i * 4] = c(127.5 + (l - r) * k * 127); px[i * 4 + 1] = c(127.5 + (u - d) * k * 127); px[i * 4 + 2] = c(v * 127.5); px[i * 4 + 3] = c(kind[i] * 255);
  }
  // the mean tone is set to a half, so that far off the picture turns into the plain colour
  let s = 0; for (let i = 2; i < px.length; i += 4) s += px[i]; const m = 127.5 / (s / (N * N)); for (let i = 2; i < px.length; i += 4) px[i] = Math.min(255, px[i] * m);
  const t = new DataTexture(px, N, N, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// one broken stone: a body bounded by five or six faces, highest a little off its middle
function stone(H, tone, kind, r, cx, cz, rad, base, tn, kd, flat) {
  const n = 5 + (r() * 2 | 0), a0 = r() * 6.283, P = [], sq = 0.62 + 0.38 * r(), lean = r() * 6.283, lx = Math.cos(lean) * 0.35 * r(), lz = Math.sin(lean) * 0.35 * r(), ca = Math.cos(a0), sa = Math.sin(a0);
  for (let i = 0; i < n; i++) { const a = (i + (r() - 0.5) * 0.5) / n * 6.283; P.push(Math.cos(a), Math.sin(a), 0.78 + 0.34 * r()); }
  const R = Math.ceil(rad * 1.35), x0 = Math.floor(cx), z0 = Math.floor(cz), m = N / GT;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const dx = (x0 + i + 0.5 - cx) / rad, dz = (z0 + j + 0.5 - cz) / rad, u = dx * ca + dz * sa, v = (-dx * sa + dz * ca) / sq; let d = 0;
    for (let k = 0; k < P.length; k += 3) d = Math.max(d, (u * P[k] + v * P[k + 1]) / P[k + 2]);
    if (d >= 1) continue; const h = base + rad / m * flat * (Math.min(1, (1 - d) * 2.1) * 0.75 + (1 - d) * 0.25 + dx * lx + dz * lz), q = wrap(z0 + j) * N + wrap(x0 + i);
    if (h > H[q]) { H[q] = h; tone[q] = tn * (0.94 + 0.12 * r()); kind[q] = kd; }
  }
}
function drawGravel() {
  const r = rng(4021), H = new Float32Array(N * N), tone = new Float32Array(N * N), kind = new Float32Array(N * N), m = N / GT;
  for (let i = 0; i < N * N; i++) { H[i] = 0.0012 * r(); tone[i] = 0.6 + 0.35 * r(); kind[i] = 0.75; }
  for (let i = 0; i < 27000; i++) { const u = r(), rad = (0.0052 + 0.013 * u ** 3.2) * m, t = r(); stone(H, tone, kind, r, r() * N, r() * N, rad, r() * 0.007, t < 0.16 ? 0.55 + 0.2 * r() : t > 0.84 ? 1.22 + 0.25 * r() : 0.82 + 0.36 * r(), r(), 0.8); }
  return pack(H, tone, kind, GT, 0.0075, 1);
}
function drawEarth() {
  const r = rng(977), H = new Float32Array(N * N), tone = new Float32Array(N * N).fill(1), kind = new Float32Array(N * N).fill(0.5), m = N / ET;
  // crumbs and clods: noise in five sizes, its hollows sharp
  for (const [p, a] of [[24, 0.010], [64, 0.0075], [160, 0.0048], [340, 0.003]]) { const v = new Float32Array(p * p); for (let i = 0; i < v.length; i++) v[i] = r();
    for (let y = 0; y < N; y++) { const fy = y / N * p, yi = fy | 0, wy = fy - yi, sy = wy * wy * (3 - 2 * wy), y1 = (yi + 1) % p; for (let x = 0; x < N; x++) { const fx = x / N * p, xi = fx | 0, wx = fx - xi, sx = wx * wx * (3 - 2 * wx), x1 = (xi + 1) % p, A = v[yi * p + xi], B = v[yi * p + x1], C = v[y1 * p + xi], D = v[y1 * p + x1], q = A + (B - A) * sx + (C - A) * sy + (A - B - C + D) * sx * sy; H[y * N + x] += a * Math.abs(q * 2 - 1) ** 0.8; tone[y * N + x] *= 1 + 0.16 * (q - 0.5); } } }
  for (let i = 0; i < N * N; i++) { H[i] += 0.0016 * r(); tone[i] *= 0.9 + 0.2 * r(); }
  for (let i = 0; i < 2600; i++) { const rad = (0.003 + 0.016 * r() ** 4.5) * m, cx = r() * N, cz = r() * N; if (rad > 0.9) stone(H, tone, kind, r, cx, cz, rad, H[wrap(cz | 0) * N + wrap(cx | 0)] - 0.001, 0.95 + 0.45 * r(), 0.08, 0.7); }
  // bits of straw and dry stalks lying about
  for (let i = 0; i < 1500; i++) { let x = r() * N, z = r() * N, a = r() * 6.283; const L = (0.015 + 0.05 * r() * r()) * m, t = 1.25 + 0.35 * r(), h = 0.003; for (let s = 0; s < L; s += 0.7) { a += (r() - 0.5) * 0.12; x += Math.cos(a) * 0.7; z += Math.sin(a) * 0.7; const q = wrap(Math.floor(z)) * N + wrap(Math.floor(x)); H[q] += h * 0.35; tone[q] = t; kind[q] = 1; } }
  return pack(H, tone, kind, ET, 0.011, 0.9);
}
let G = null, E = null;
// the earth: the shared trodden earth (src/lib/ground, its heights of grit in a crust of dust) computed by the graphics card and packed as our pictures are (lean, tone, kind); drawEarth only where no renderer is at hand
let R = null; export const grainCtx = (renderer) => { R = renderer || R; };
function packEarth() {
  const px = Math.min(innerWidth, innerHeight) < 500 ? 1024 : 2048, S = skin(R, 'earth', px), T = new WebGLRenderTarget(px, px, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), t = T.texture; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  const draw = () => { const m = new ShaderMaterial({ uniforms: { a: { value: S.a }, b: { value: S.b } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u; void main() { u = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `uniform sampler2D a, b; varying vec2 u; void main() {
      vec4 A = textureLod(a, u, 0.0), B = textureLod(b, u, 0.0), M = textureLod(a, vec2(0.5), 12.0), N = textureLod(b, vec2(0.5), 12.0); vec3 c = A.rgb * A.rgb, m = M.rgb * M.rgb; const vec3 W = vec3(0.3, 0.55, 0.15); vec3 lo = textureLod(a, u, 7.0).rgb; float l = dot(c, W) / dot(m, W) * pow(dot(m, W) / max(dot(lo * lo, W), 0.02), 0.65), y = (c.r / max(c.b, 0.01)) / (m.r / m.b);
      gl_FragColor = vec4(B.xy, clamp(0.5 * mix(1.0, l, 1.15) * mix(1.0, B.z, 0.75) / mix(1.0, N.z, 0.75), 0.0, 1.0), l > 1.15 && y > 1.12 ? 0.92 : y < 0.86 ? 0.08 : 0.5); }` }), g = new PlaneGeometry(2, 2), s = new Scene(), q = new Mesh(g, m); q.frustumCulled = false; s.add(q);
    const was = R.getRenderTarget(), au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; R.setRenderTarget(T); R.render(s, new OrthographicCamera(-1, 1, 1, -1, 0, 1)); R.setRenderTarget(was); R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; m.dispose(); g.dispose(); };
  draw(); R.domElement?.addEventListener?.('webglcontextrestored', () => setTimeout(draw, 50)); return t;
}
export const gravelTex = () => (G ??= drawGravel()), earthTex = () => (E ??= R ? packEarth() : drawEarth());
export const grainU = () => ({ ggG: { value: gravelTex() }, ggE: { value: earthTex() } });
const v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(', ')})`;
// linear colours, sunlit photographs worked back through the scene's light
export const GROUND = { gravel: [0.475, 0.462, 0.447], gravelDark: [0.36, 0.348, 0.335], dust: [0.52, 0.45, 0.365], red: [0.36, 0.258, 0.186], soil: [0.425, 0.332, 0.246], pale: [0.53, 0.448, 0.35], straw: [0.52, 0.435, 0.27], green: [0.2, 0.215, 0.085] };

// needs `uniform sampler2D nTex` (stone.js, noiseTex) in scope. p: metres on the ground; bump: the surface's lean along p's axes; gn: the grain's tone alone, 1 on the average
export const GRAIN_GLSL = /* glsl */`
  uniform sampler2D ggG; uniform sampler2D ggE;
  const mat2 GGA = mat2(0.8, 0.6, -0.6, 0.8), GGB = mat2(0.28, -0.96, 0.96, 0.28);
  vec4 ggFree(sampler2D t, vec2 u, float k, float sharp) {
    vec2 dx = dFdx(u) * sharp, dy = dFdy(u) * sharp; float q = k * 9.0, i = floor(q), f = fract(q);
    vec4 a = textureGrad(t, u + sin(vec2(3.0, 7.0) * i), dx, dy), b = textureGrad(t, u + sin(vec2(3.0, 7.0) * (i + 1.0)), dx, dy);
    return mix(a, b, smoothstep(0.25, 0.75, f - 0.35 * (a.b - b.b))); }
  // slow variation, metres to tens of metres, never seen side by side with itself: two turned readings whose tiles share no length
  vec4 ggSlow(vec2 p, float s) { return clamp((texture2D(nTex, GGA * p * s) + texture2D(nTex, GGB * p * s * 0.6180) - 1.0) * 0.72 + 0.5, 0.0, 1.0); }
  // the three slow readings both grounds share: ggSet(p) first
  vec4 ggL, ggM, ggS; void ggSet(vec2 p) { ggL = ggSlow(p, 0.015); ggM = ggSlow(p, 0.091); ggS = ggSlow(p, 0.57); }
  vec3 ggGravel(vec2 p, float fw, out vec2 bump, out float gn) {
    float nk = 1.0 - smoothstep(0.006, 0.05, fw), mk = 1.0 - smoothstep(0.1, 0.8, fw);
    vec4 g = ggFree(ggG, GGA * p / ${GT.toFixed(2)}, texture2D(nTex, p * 0.031 + 0.37).b, 0.6);
    // heaps and hollows left by feet and rakes, a hand to a stride wide
    gn = g.b * 2.0; gn = mix(1.0, gn, 0.92 * (1.0 - 0.75 * smoothstep(0.03, 0.14, fw)));   // farther off the picture's own tile must not show
    gn *= 1.0 + (ggS.r - 0.5) * 0.12 * mk + (ggM.g - 0.5) * 0.07; bump = (g.rg * 2.0 - 1.0) * 1.05 + (ggS.gb - 0.5) * 0.24 * mk;
    vec3 c = mix(${v3(GROUND.gravel)}, ${v3(GROUND.gravelDark)}, 0.34 * smoothstep(0.36, 0.74, ggL.g * 0.65 + ggM.r * 0.35));
    c = mix(c, c * mix(vec3(0.95, 0.99, 1.06), vec3(1.1, 0.99, 0.84), smoothstep(0.35, 0.75, g.a)), nk);
    return mix(c, ${v3(GROUND.dust)}, 0.34 * smoothstep(0.5, 0.72, ggL.b * 0.6 + ggM.a * 0.3 + ggS.a * 0.1 + (g.b - 0.5) * 0.25 * nk)) * gn; }
  // red: how much of the bare red-brown soil shows (0..1); straw: dry grass lying and standing in drifts; green: this spring's blades in it
  vec3 ggEarth(vec2 p, float fw, float red, float straw, float green, out vec2 bump, out float gn) {
    float nk = 1.0 - smoothstep(0.006, 0.05, fw), mk = 1.0 - smoothstep(0.1, 0.8, fw);
    vec4 g = ggFree(ggE, GGB * p / ${ET.toFixed(2)}, texture2D(nTex, p * 0.027 + 0.71).r, 0.6);
    gn = mix(1.0, g.b * 2.0, 1.2 * (1.0 - 0.8 * smoothstep(0.05, 0.25, fw))); gn *= 1.0 + (ggS.r - 0.5) * 0.12 * mk + (ggM.r - 0.5) * 0.08; float gj = (g.b - 0.5) * 0.45 * nk;   // the edges of patches break up in the grain, no soft clouds
    bump = (g.rg * 2.0 - 1.0) * 1.15 + (ggS.gb - 0.5) * 0.16 * mk;
    vec3 c = mix(${v3(GROUND.soil)}, ${v3(GROUND.red)}, clamp(red * 1.5, 0.0, 1.0) * 0.6 * smoothstep(0.56 - 0.4 * red, 0.84 - 0.25 * red, ggL.r * 0.62 + ggM.b * 0.3 + ggS.b * 0.08 + gj));
    c = mix(c, ${v3(GROUND.pale)}, 0.36 * smoothstep(0.42, 0.76, ggL.a * 0.6 + ggM.g * 0.3 + ggS.g * 0.1 + gj));
    c = mix(c, ${v3(GROUND.gravel)}, 0.75 * nk * (1.0 - smoothstep(0.12, 0.3, g.a)));
    float gk = smoothstep(0.62 - 0.3 * straw, 0.74 - 0.18 * straw, ggL.g * 0.4 + ggM.a * 0.35 + ggS.a * 0.25 + gj * 1.3 + 0.06) * min(1.0, straw * 2.0), bl = clamp(0.62 + (ggS.b - 0.5) * 1.2 * mk + (g.b - 0.5) * 1.6 * nk, 0.0, 1.0);
    vec3 st = mix(${v3(GROUND.straw)}, ${v3(GROUND.green)}, green * smoothstep(0.35, 0.65, ggM.r * 0.5 + ggS.g * 0.5)); c = mix(c, st, gk * bl * 0.82);
    c = mix(c, ${v3(GROUND.straw)} * 1.1, nk * smoothstep(0.7, 0.95, g.a) * 0.7);
    return c * gn; }
  // the ground's lean set on a world normal; p's x and z axes in the world: X, Z
  vec3 ggNormal(vec3 N, vec2 bump, vec3 X, vec3 Z) { return normalize(N + X * bump.x + Z * bump.y); }
`;
export const meta = {
  id: 'persepolis-site/ground-grain', name: { fa: 'بافت شن و خاک', en: 'The grain of gravel and earth' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#the-grounds-colours'], budget: { textures: '2 x 1024 x 1024' },
};
// a square of both side by side, for the part viewer
export async function build() {
  const { noiseTex } = await import('./stone.js'), m = new MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, grainU(), { nTex: { value: noiseTex() } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <project_vertex>', '#include <project_vertex>\nvQ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D nTex; varying vec2 vQ;' + GRAIN_GLSL).replace('#include <color_fragment>', 'float fw = length(fwidth(vQ)), gn; vec2 bump; ggSet(vQ); vec3 q9 = vQ.x < 0.0 ? ggGravel(vQ, fw, bump, gn) : ggEarth(vQ, fw, 0.6, 0.5, 0.2, bump, gn); diffuseColor.rgb = q9;').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(ggNormal(vec3(0.0, 1.0, 0.0), bump, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0)), 0.0)).xyz);'); };
  return new Mesh(new PlaneGeometry(12, 8, 1, 1).rotateX(-Math.PI / 2), m);
}
