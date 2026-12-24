// The bedded limestone of the two mountains, worked out once on the graphics card when the land is made (b010, b015, b023, b031, b053, f001, f178, f258).
// The fold: Tang-e Chogan cuts the nose of an arch of beds, so N of its hinge they dip N, S of it S (satellite picture: the lines of the beds). Where a
// slope cuts through them the hard beds stand out as ledges and the soft ones lie back: the height is moved in steps along the height across the beds,
// thick beds first, thinner ones on them. The same rule draws the bent lines in the ravines and the arcs at the foot by itself. On it gullies,
// joints, rubble; then its slopes, its own shade and the shrubs go into one picture a mountain, and its height back to the land's grid.
import { DataTexture, FloatType, GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, NearestFilter, NoColorSpace, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RGBAFormat, RGFormat, Scene, UnsignedByteType, Vector2, Vector4, WebGLRenderTarget } from 'three';

export const meta = {
  id: 'bishapur/mountain-beds', name: { fa: 'لایه‌های سنگ آهک دو کوه', en: 'Limestone beds of the two mountains' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 1600, d: 2000, h: 600 },
  sources: ['places/bishapur/NOTES.md#mountains', 'satellite picture z17', 'SRTM 1 arc-second', 'b015', 'b031', 'b053', 'f178', 'f258'], budget: { tris: 440000 },
};
// x0, x1, z0, z1 of each mountain's own sheet, and its grid's step
export const SHEETS = { ne: [480, 2240, -2340, -340], se: [960, 2360, -180, 1420] }, STEP = 5;

// the ravines, off the satellite picture: from x z, to x z, how much deeper than the elevation data has them
const RAVINES = [[1260, 940, 1400, 880, 30], [1400, 880, 1480, 830, 30], [1480, 830, 1600, 825, 30], [1600, 825, 1690, 880, 30], [1690, 880, 1760, 950, 30], [1760, 950, 1900, 1000, 30], [1900, 1000, 2050, 1010, 30], [2050, 1010, 2200, 1000, 30], [1570, 810, 1700, 740, 20], [1700, 740, 1760, 690, 20], [1760, 690, 1850, 660, 20], [1850, 660, 1960, 600, 20], [1000, 490, 1200, 580, 24], [1200, 580, 1290, 610, 24], [1290, 610, 1430, 650, 24], [1430, 650, 1560, 665, 24], [1250, 590, 1420, 565, 15], [1420, 565, 1560, 500, 15], [1560, 500, 1700, 430, 15], [1700, 430, 1860, 385, 15], [1860, 385, 2000, 360, 15], [1080, 270, 1200, 290, 17], [1200, 290, 1290, 330, 17], [1290, 330, 1350, 310, 17], [1150, 440, 1250, 445, 14], [1250, 445, 1340, 460, 14], [1060, -705, 1200, -715, 22], [1200, -715, 1330, -770, 22], [700, -1250, 880, -1290, 26], [880, -1290, 950, -1350, 26], [950, -1350, 1100, -1420, 26], [1100, -1420, 1200, -1480, 26], [760, -1740, 900, -1870, 30], [900, -1870, 1100, -1910, 30], [1100, -1910, 1250, -1980, 30], [1250, -1980, 1500, -2060, 30]];
const HEAD = `precision highp float; precision highp int; precision highp sampler2D;
uniform vec4 uBox; uniform vec2 uGrid; uniform sampler2D uBase;
uint h1(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v.x; }
float hs(vec2 i) { return float(h1(uvec2(ivec2(i) + 32768)) >> 8u) / 16777215.0; }
float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p, int n) { float s = 0.0, a = 0.5, t = 0.0; for (int k = 0; k < n; k++) { s += a * vn(p); t += a; a *= 0.5; p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.03 + 17.3; } return s / t; }
// the smooth land and how far it is bare mountain, bent smoothly through the grid's points
vec2 base(vec2 w) { vec2 q = (w - uBox.xz) / ${STEP}.0, i = floor(q), f = q - i, o = vec2(0.0); vec4 X = vec4((1.0 - f.x) * (1.0 - f.x) * (1.0 - f.x), 3.0 * f.x * f.x * f.x - 6.0 * f.x * f.x + 4.0, 0.0, f.x * f.x * f.x) / 6.0, Y = vec4((1.0 - f.y) * (1.0 - f.y) * (1.0 - f.y), 3.0 * f.y * f.y * f.y - 6.0 * f.y * f.y + 4.0, 0.0, f.y * f.y * f.y) / 6.0; X.z = 1.0 - X.x - X.y - X.w; Y.z = 1.0 - Y.x - Y.y - Y.w;
  for (int b = 0; b < 4; b++) for (int a = 0; a < 4; a++) o += texelFetch(uBase, ivec2(clamp(i + vec2(a, b) - 1.0, vec2(0.0), uGrid - 1.0)), 0).rg * X[a] * Y[b]; return o; }
// height across the beds = the height + fold(): two dips, S some 33 degrees and N some 37, rounded into each other over the hinge
float fold(vec2 p) { vec2 q = p - vec2(1120.0, -590.0); float a = 0.66 * dot(q, vec2(-0.10, 0.995)), b = 0.76 * dot(q, vec2(-0.34, -0.94)), w = 95.0; float f = 0.5 * (a + b + sqrt((a - b) * (a - b) + w * w)); return f + (fb(p / 520.0 + 3.1, 2) - 0.5) * 46.0 + (fb(p / 140.0, 2) - 0.5) * 9.0; }`;
const HEIGHT = `${HEAD}
layout(location = 0) out vec4 o;
void main() {
  vec2 p = uBox.xz + gl_FragCoord.xy * uBox.yw; vec2 S = base(p), e = vec2(12.0, 0.0);
  vec2 g = vec2(base(p + e.xy).x - base(p - e.xy).x, base(p + e.yx).x - base(p - e.yx).x) / 24.0; float st = length(g), M = S.y, D = 0.0, F = fold(p);
  // gullies down the slope between the big ravines, which the elevation data has
  float lat = dot(p, vec2(0.36, 0.93)), al = dot(p, vec2(-0.93, 0.36)), run = smoothstep(0.12, 0.35, st), wv = (fb(p / 190.0 + 9.0, 3) - 0.5) * 1.5;
  float g1 = 1.0 - abs(2.0 * vn(vec2(lat / 88.0 + wv, al / 700.0)) - 1.0), g2 = 1.0 - abs(2.0 * vn(vec2(lat / 33.0 + wv * 2.0, al / 300.0 + 7.0)) - 1.0);
  D -= run * (pow(g1, 4.0) * 12.0 * smoothstep(0.38, 0.62, fb(p / 330.0 + 5.0, 2)) + pow(g2, 4.0) * 2.6 * smoothstep(0.42, 0.62, fb(p / 150.0 + 2.0, 2)));
  { float c = 0.0; vec2 pw = p + (vec2(fb(p / 60.0, 2), fb(p / 60.0 + 7.0, 2)) - 0.5) * 34.0; ${RAVINES.map(([a, b, u, v, d]) => `{ vec2 a = vec2(${a}.0, ${b}.0), d = vec2(${u}.0, ${v}.0) - a, q = pw - a; float r = length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); c = max(c, ${d}.0 * (0.62 * exp(-r / 34.0) + 0.38 * exp(-r * r / 9000.0))); }`).join(' ')} D -= c; }
  // the beds, thick to thin: a step at the edge of each hard one; some lie buried in their own rubble for a stretch
  float jt = 0.0;
  for (int k = 0; k < 4; k++) {
    float T = k == 0 ? 31.0 : k == 1 ? 11.5 : k == 2 ? 4.3 : 1.7, fk = float(k), rough = (fb(p / (T * 1.6 + 3.0) + fk * 11.0, 3) - 0.5) * (k == 0 ? 0.30 : 0.55), q = (S.x + D + F) / T; q += 1.0 * vn(vec2(q * 0.45, fk * 9.0 + 0.5)) + rough;
    float i = floor(q), f = q - i, hd = hs(vec2(i, 40.0 + fk)), w = mix(0.24, 0.42, hs(vec2(i, 50.0 + fk)));
    float on = (k == 0 ? smoothstep(0.25, 0.75, hd) : smoothstep(0.42, 0.86, hd)) * mix(k == 0 ? 0.0 : 0.16, 1.0, smoothstep(0.42, 0.62, fb(p / (T * 7.0 + 40.0) + vec2(i * 3.7, fk * 5.0), 2)));
    D += (i + smoothstep(1.0 - w, 1.0, f) - q + rough * 0.25) * T * (k == 0 ? 0.70 : k == 1 ? 0.64 : k == 2 ? 0.66 : 0.74) * on * M;
    if (k > 0) jt = max(jt, on * smoothstep(1.0 - w - 0.3, 1.0 - w, f) * smoothstep(1.0, 0.97, f)); }
  // joints across the hard edges, blocks, rubble
  { vec2 c = p / 6.5, ci = floor(c); float a = 9.0, b = 9.0, id = 0.0; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 n = ci + vec2(x, y); float d = length(c - n - 0.15 - 0.7 * vec2(hs(n), hs(n + 91.0))); if (d < a) { b = a; a = d; id = hs(n + 7.0); } else if (d < b) b = d; }
    D += ((id - 0.5) * 0.7 - 0.9 * smoothstep(0.16, 0.0, b - a)) * (0.25 + 0.75 * jt); }
  D += (fb(p / 11.0, 4) - 0.5) * 2.4;
  float s3 = vn(p / 2.3); D += 0.55 * smoothstep(0.62, 0.8, s3) * smoothstep(0.35, 0.6, fb(p / 60.0 + 4.0, 2));
  o = vec4(S.x + D * M, D * M, 0.0, 1.0); }`;
const LOOK = `${HEAD}
uniform sampler2D uH; uniform vec2 uSize; layout(location = 0) out vec4 o;
float H(ivec2 i) { return texelFetch(uH, clamp(i, ivec2(0), ivec2(uSize) - 1), 0).r; }
void main() {
  ivec2 i = ivec2(gl_FragCoord.xy); vec2 p = uBox.xz + gl_FragCoord.xy * uBox.yw; float h = H(i);
  vec3 n = normalize(vec3((H(i - ivec2(1, 0)) - H(i + ivec2(1, 0))) / (2.0 * uBox.y), 1.0, (H(i - ivec2(0, 1)) - H(i + ivec2(0, 1))) / (2.0 * uBox.w)));
  // how much of the sky each point sees: the skyline in twelve directions, out to some 60 m
  float sky = 0.0, near = 0.0; for (int k = 0; k < 12; k++) { float a = (float(k) + 0.5) * 0.5236; vec2 d = vec2(cos(a), sin(a)); float t = 0.0, t2 = 0.0; for (int s = 0; s < 7; s++) { float r = 1.6 * pow(1.82, float(s)); float e = (H(i + ivec2(round(d * r / uBox.yw))) - h) / r; t = max(t, e); if (s < 3) t2 = max(t2, e); } sky += 1.0 - t / sqrt(1.0 + t * t); near += 1.0 - t2 / sqrt(1.0 + t2 * t2); } sky /= 12.0; near /= 12.0;
  // each bed its own tone
  float F = fold(p), q = (h + F) / 11.5, q2 = (h + F) / 4.3; float tone = 1.0 + (mix(hs(vec2(floor(q), 3.0)), hs(vec2(floor(q) + 1.0, 3.0)), smoothstep(0.8, 1.0, fract(q))) - 0.5) * 0.24 + (hs(vec2(floor(q2), 5.0)) - 0.5) * 0.12;
  // slopes turned N are grey with crust and scrub, those turned S bare and pale (satellite picture)
  float north = smoothstep(0.1, 0.55, -n.z), dry = fb(p / 240.0 + 2.0, 3);
  float L = pow(sky, 1.6) * mix(0.5, 1.0, near) * tone * (1.0 - 0.32 * north) * (0.86 + 0.28 * fb(p / 27.0, 3));
  // shrubs, one by one: wild almond and konar, thickest in ravines, under ledges and on the N sides
  float veg = 0.0, dens = 0.06 + 0.44 * smoothstep(0.42, 0.62, fb(p / 170.0 + 8.0, 3)) + 0.35 * smoothstep(0.75, 0.45, sky) + 0.35 * north * smoothstep(0.35, 0.6, dry);
  for (int k = 0; k < 2; k++) { vec2 c = p / (k == 0 ? 9.0 : 6.0) + float(k) * 0.37, ci = floor(c); float r0 = hs(ci + float(k) * 401.0); if (r0 < dens * (k == 0 ? 1.0 : 0.7)) { vec2 q3 = fract(c) - 0.25 - 0.5 * vec2(hs(ci + 77.0), hs(ci + 177.0)); float r = (0.135 + 0.17 * pow(hs(ci + 277.0), 1.6)) * (0.45 + 1.1 * vn(p * 0.8)); veg = max(veg, smoothstep(r + 0.06, r - 0.04, length(q3))); } }
  o = vec4(n.xz * 0.5 + 0.5, clamp(L * 0.72, 0.0, 1.0), veg * smoothstep(0.55, 0.78, n.y)); }`;
// the height back on the land's grid, each point the mean of what lies round it
const BACK = `${HEAD}
uniform sampler2D uH; uniform vec2 uSize; layout(location = 0) out vec4 o;
void main() { vec2 p = (gl_FragCoord.xy - 0.5) * ${STEP}.0; vec2 c = p / uBox.yw; float s = 0.0; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) s += texelFetch(uH, clamp(ivec2(c + vec2(x, y) * 1.3 / uBox.yw), ivec2(0), ivec2(uSize) - 1), 0).g; o = vec4(s / 9.0); }`;
const VERT = 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';

const DONE = new WeakMap();   // the mountains are the same in both states: made once for a page
// base: Float32Array of [height, how far bare mountain] on the sheet's grid. Gives { map, D: how far the beds move each point of the grid }
export function* relief(renderer, id, base, big = 2048) {
  const store = DONE.get(renderer) || (DONE.set(renderer, {}), DONE.get(renderer)); if (store[id]) return store[id];
  const [x0, x1, z0, z1] = SHEETS[id], nx = (x1 - x0) / STEP + 1, nz = (z1 - z0) / STEP + 1, W = big, H = big, fl = renderer.extensions.has('EXT_color_buffer_float'), D = new Float32Array(nx * nz);
  const bt = new DataTexture(base, nx, nz, RGFormat, FloatType); bt.magFilter = bt.minFilter = NearestFilter; bt.needsUpdate = true;
  const box = new Vector4(x0, (x1 - x0) / W, z0, (z1 - z0) / H), U = { uBox: { value: box }, uGrid: { value: new Vector2(nx, nz) }, uBase: { value: bt } }, near = { magFilter: NearestFilter, minFilter: NearestFilter, depthBuffer: false, colorSpace: NoColorSpace };
  const hT = new WebGLRenderTarget(W, H, { ...near, format: fl ? RGFormat : RGBAFormat, type: fl ? FloatType : HalfFloatType }), map = new WebGLRenderTarget(W, H, { format: RGBAFormat, type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 8, colorSpace: NoColorSpace }), bk = new WebGLRenderTarget(nx, nz, { ...near, format: RGBAFormat, type: fl ? FloatType : HalfFloatType });
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad); const mats = [];
  const draw = (frag, target, more = {}) => { const m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: frag, uniforms: { ...U, ...more }, depthTest: false, depthWrite: false }); mats.push(m); quad.material = m; const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.render(scene, cam); renderer.setRenderTarget(was); };
  const more = { uH: { value: hT.texture }, uSize: { value: new Vector2(W, H) } };
  draw(HEIGHT, hT); yield; draw(LOOK, map, more); yield;
  if (fl) { draw(BACK, bk, more); const px = new Float32Array(nx * nz * 4); renderer.readRenderTargetPixels(bk, 0, 0, nx, nz, px); for (let i = 0; i < D.length; i++) D[i] = px[i * 4]; }
  hT.dispose(); bk.dispose(); bt.dispose(); quad.geometry.dispose(); for (const m of mats) m.dispose(); yield;
  return (store[id] = { map: map.texture, D, nx, nz });
}
// by itself: a plain sheet
export function build() { return new Mesh(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: 0xb89a72, roughness: 1 })); }
