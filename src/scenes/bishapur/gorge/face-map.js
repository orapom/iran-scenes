// The relief of the N mountain's rock in Tang-e Chogan, one picture for the wall at the path (cliff.js) and the face over it (dome.js):
// s metres along the foot line, y metres up. Beds some 6 m thick rising to the east at ~19 degrees, each an upright broken front with a
// ledge on top and a hollow under it, cut into blocks; the dark clefts and caves where b097 and f148 have them, measured from relief VI.
// Drawn once by the graphics card into a small canvas of its own and read back: metres out of the mean face for the sheets' shape
// (`height`), and slope, shade and tone at 0.2 m for the shader (`map`). Both states share it.
import { WebGLRenderer, WebGLRenderTarget, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, DataTexture, FloatType, RGBAFormat, NearestFilter, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, GLSL3, MeshStandardMaterial, Vector2 } from 'three';

export const meta = {
  id: 'bishapur/gorge-face-relief', name: { fa: 'برجستگی‌های سنگ کوه شمالی', en: 'Relief of the N mountain\'s rock' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 800, d: 14, h: 160 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b097', 'f148', 'f308', 'f151'], budget: { tris: 2 },
};
export const FACE = { s0: 250, y0: 4, w: 800, h: 160 };
const HEAD = `precision highp float; precision highp int; in vec2 vUv; out vec4 o;
uint hs(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; return v.x; }
float h2(float a, float b, float c) { return float(hs(uvec3(ivec3(int(a) + 4096, int(b) + 4096, int(c) + 64))) >> 8u) / 16777216.0; }
float vn(vec2 p, float k) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i.x, i.y, k), h2(i.x + 1.0, i.y, k), f.x), mix(h2(i.x, i.y + 1.0, k), h2(i.x + 1.0, i.y + 1.0, k), f.x), f.y); }
float fb(vec2 p, float k, int n) { float s = 0.0, a = 0.5, t = 0.0; for (int i = 0; i < n; i++) { s += a * vn(p, k + float(i)); t += a; a *= 0.5; p = p * 2.03 + 3.7; } return s / t; }
`;
const HEIGHT = HEAD + `uniform vec4 uBox;
// broken pieces: each cell a flat face tilted its own way; y: how near its edge
vec2 piece(vec2 p, float k) { vec2 i = floor(p); float a = 9.0, b = 9.0, h = 0.0; for (int m = -1; m < 2; m++) for (int l = -1; l < 2; l++) { vec2 c = i + vec2(l, m); float r = h2(c.x, c.y, k), g = h2(c.x, c.y, k + 1.0); vec2 d = p - c - vec2(r, g); float q = dot(d, d); if (q < a) { b = a; a = q; h = (h2(c.x, c.y, k + 2.0) - 0.5) * 1.1 + (r - 0.5) * 1.5 * d.x + (g - 0.35) * 1.2 * d.y; } else if (q < b) b = q; } return vec2(h, sqrt(b) - sqrt(a)); }
// clefts: middle at the foot, half width, depth, how high it reaches, how much it leans to the west going up
const int NC = 9; const vec4 CL[9] = vec4[9](vec4(669.0, 4.2, 9.0, 56.0), vec4(711.0, 5.4, 11.0, 50.0), vec4(731.0, 3.6, 11.0, 64.0), vec4(757.0, 6.4, 12.0, 68.0), vec4(792.0, 5.0, 10.0, 52.0), vec4(826.0, 5.0, 8.0, 34.0), vec4(541.0, 2.6, 4.5, 24.0), vec4(520.0, 0.0, 0.0, 1.0), vec4(866.0, 5.0, 7.0, 26.0));
const float LEAN[9] = float[9](0.10, 0.34, 0.06, 0.02, 0.22, 0.2, 0.3, 0.0, 0.2);
// hollows under the ledges, long the way the beds run, sharp above and running out below: s, metres over the foot, half width, depth
const vec4 CV[11] = vec4[11](vec4(603.0, 17.0, 4.6, 5.5), vec4(625.0, 29.0, 5.5, 5.5), vec4(630.0, 19.0, 3.4, 4.0), vec4(573.0, 33.0, 4.0, 5.0), vec4(560.0, 21.0, 5.0, 6.0), vec4(664.0, 47.0, 7.0, 6.5), vec4(700.0, 58.0, 6.0, 6.0), vec4(735.0, 74.0, 8.0, 6.0), vec4(768.0, 70.0, 7.0, 7.0), vec4(590.0, 48.0, 5.0, 4.0), vec4(690.0, 80.0, 6.0, 4.5));
void main() {
  vec2 p = uBox.xy + vUv * uBox.zw; float s = p.x, y = p.y, v = y - 8.4 - (s - 290.0) * 0.0055, tone = 0.5;
  float west = 1.0 - smoothstep(420.0, 540.0, s), big = smoothstep(0.4, 5.0, v), wall = mix(0.55, 1.0, smoothstep(12.0, 24.0, v));
  float w1 = fb(p * 0.021, 1.0, 3) - 0.5, w2 = fb(p * vec2(0.11, 0.17), 5.0, 3) - 0.5;
  float b = y - 0.345 * (s - 650.0) + w1 * 9.0 + w2 * 2.2, q = b / 6.4; q += 0.42 * sin(q * 1.17 + 0.6) + 0.17 * sin(q * 2.63 + 2.0); float i = floor(q), f = q - i, hard = h2(i, 7.0, 9.0);
  float d = (fb(p * 0.028 + 2.0, 11.0, 2) - 0.5) * 7.0 * big;
  // a bed: blocks along it, each standing out by its own measure, upright (so farther out at its top than the leaning mean face), rounded at the lip
  float len = 5.5 + 13.0 * h2(i, 2.0, 9.0), cx = s / len + h2(i, 5.0, 9.0) * 9.0 + (vn(p * vec2(0.09, 0.2), 14.0) - 0.5) * 1.0, c = floor(cx), cf = cx - c, jut = h2(c, i, 15.0), ed = min(cf, 1.0 - cf) * len;
  float on = smoothstep(0.22, 0.5, vn(vec2(s * 0.028, i * 0.77), 16.0)) * (0.35 + 0.9 * hard);
  float lip = 1.0 - smoothstep(0.95, 1.0, f) * (0.5 + 0.5 * hard);
  float bed = (f * lip - 0.42) * (2.6 + 2.6 * jut) * wall * mix(0.45, 1.0, on) + (jut - 0.5) * 3.4 * on;
  bed -= on * (1.0 + 1.5 * jut) * smoothstep(0.22, 0.15, f) * smoothstep(-0.01, 0.03, f);           // the soft hollow at its foot
  float joint = smoothstep(0.55, 0.0, ed) * step(0.35, h2(c + floor(cf + 0.5), i, 17.0)); bed -= joint * 1.3 * (1.0 - 0.75 * west);
  d += bed * big;
  // thinner beds within it, their own smaller blocks
  float q2 = q * 3.4 + 0.3 * sin(q * 7.0), i2 = floor(q2), f2 = q2 - i2, l2 = 1.8 + 4.5 * h2(i2, 3.0, 19.0), x2 = s / l2 + h2(i2, 4.0, 19.0) * 7.0 + (vn(p * 0.5, 20.0) - 0.5) * 0.7, c2 = floor(x2), g2 = x2 - c2, j2 = h2(c2, i2, 21.0), o2 = smoothstep(0.3, 0.62, vn(vec2(s * 0.06, i2 * 0.63), 22.0));
  float sub = ((f2 * (1.0 - smoothstep(0.92, 1.0, f2)) - 0.4) * 1.15 + (j2 - 0.5) * 0.95 - 0.42 * (1.0 - 0.8 * west) * smoothstep(0.3, 0.0, min(g2, 1.0 - g2) * l2)) * o2 * (1.0 + 0.5 * west); d += sub * mix(0.35, 1.0, big);
  // broken pieces and roughness
  vec2 pr = vec2(p.x + w2 * 3.0, p.y - 0.345 * p.x), a1 = piece(pr / vec2(6.5, 4.2), 30.0), a2 = piece(pr / vec2(2.3, 1.6) + w1 * 2.0, 34.0), a3 = piece(pr / vec2(0.95, 0.7), 38.0); float br = smoothstep(0.35, 0.65, vn(p * 0.07, 42.0));
  d += a1.x * 1.9 * (1.0 - 0.6 * west) * mix(0.6, 1.0, big) + a2.x * 0.95 * mix(0.5, 1.0, br) + a3.x * 0.32 - 0.12 * smoothstep(0.07, 0.0, a2.y) * br + (fb(p * 0.9, 44.0, 4) - 0.5) * 0.4;
  // the clefts, their edges broken by the beds
  float jag = (jut - 0.5) * 0.55 + (vn(p * vec2(0.2, 0.33), 50.0) - 0.5) * 0.55 + (a2.x) * 0.2, deep = 0.0;
  for (int k = 0; k < NC; k++) { vec4 C = CL[k]; if (C.y <= 0.0) continue; float up = clamp(v / C.w, 0.0, 1.3), m = C.x - LEAN[k] * v + (vn(vec2(v * 0.045, float(k)), 52.0) - 0.5) * 8.0 * up, wd = C.y * (1.15 - 0.55 * up) * (1.0 - smoothstep(0.75, 1.15, up)), e = abs(s - m) / max(wd, 0.01) + jag; if (wd > 0.05) deep = max(deep, C.z * smoothstep(1.12, 0.62, e) * smoothstep(1.15, 0.7, up)); }
  for (int k = 0; k < 11; k++) { vec4 C = CV[k]; vec2 e = vec2(s - C.x, v - C.y) ; e.y -= 0.345 * e.x; float r = length(e / vec2(C.z * 1.7, C.z * (e.y > 0.0 ? 0.32 : 0.95))) + jag * 0.8; deep = max(deep, C.w * 0.75 * smoothstep(1.1, e.y > 0.0 ? 0.8 : 0.2, r)); }
  deep *= smoothstep(1.2, 5.0, v); d -= deep;
  tone = clamp(0.5 + (jut - 0.5) * 0.35 * on + (j2 - 0.5) * 0.25 * o2 + a1.x * 0.25 - 0.3 * smoothstep(0.24, 0.08, f) * on, 0.0, 1.0);
  d *= 1.0 - 0.35 * west;   // W of the bend the face is lower and more worn (f138, f269)
  o = vec4(d, tone, f, deep);
}`;
const LIGHT = HEAD + `uniform sampler2D uH; uniform vec2 uN, uM;
float H(vec2 uv) { return texture(uH, clamp(uv, vec2(0.0), vec2(1.0))).r; }
float S(vec2 uv) { vec4 q = texture(uH, clamp(uv, vec2(0.0), vec2(1.0))); return q.r + 0.55 * q.a; }   // the deep places as the sheets have them: shallower than they are, their depth is in the shade (a sheet drawn far in would tear)
void main() {
  vec2 px = 1.0 / uN; vec4 C = texture(uH, vUv); float h0 = C.r, gx = (S(vUv + vec2(px.x, 0.0)) - S(vUv - vec2(px.x, 0.0))) / (2.0 * uM.x), gy = (S(vUv + vec2(0.0, px.y)) - S(vUv - vec2(0.0, px.y))) / (2.0 * uM.y);
  vec3 n = normalize(vec3(-gx, -gy, 1.0)); float sum = 0.0, W = 0.0, rot = h2(floor(vUv.x * uN.x), floor(vUv.y * uN.y), 3.0);
  for (int k = 0; k < 14; k++) { float a = (float(k) + rot) / 14.0 * 6.28318; vec2 dir = vec2(cos(a), sin(a)); float top = 0.0, r = 0.35; for (int j = 0; j < 9; j++) { float q = (H(vUv + dir * r / uM * px) - h0) / r; top = max(top, q / sqrt(1.0 + q * q)); r *= 1.62; } float w = 0.75 + 0.55 * dir.y; sum += (1.0 - top) * w; W += w; }
  o = vec4(n.xy * 0.5 + 0.5, clamp(sum / W * mix(1.0, 0.1, smoothstep(1.2, 6.5, C.a)), 0.0, 1.0), C.g);
}`;
let one = null;
export function* steps(small = typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 600) {
  if (one) return one; const NX = small ? 2048 : 4096, NY = small ? 512 : 1024, T = 512;
  const R = new WebGLRenderer({ antialias: false, depth: false, powerPreference: 'high-performance' }); R.setSize(4, 4, false);
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const mat = (fragmentShader, uniforms) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader, uniforms, depthTest: false, depthWrite: false });
  R.getContext().getExtension('EXT_color_buffer_float'); R.getContext().getExtension('OES_texture_float_linear');
  const a = new WebGLRenderTarget(NX, NY, { type: FloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter }), b = new WebGLRenderTarget(NX, NY, { depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
  const M1 = mat(HEIGHT, { uBox: { value: [FACE.s0, FACE.y0, FACE.w, FACE.h] } }), M2 = mat(LIGHT, { uH: { value: a.texture }, uN: { value: new Vector2(NX, NY) }, uM: { value: new Vector2(FACE.w / NX, FACE.h / NY) } });
  const height = new Float32Array(NX * NY), map = new Uint8Array(NX * NY * 4), F = new Float32Array(T * NY * 4), B = new Uint8Array(T * NY * 4);
  for (const [m, t, buf] of [[M1, a, F], [M2, b, B]]) { quad.material = m; t.scissorTest = true; for (let x = 0; x < NX; x += T) { t.scissor.set(x, 0, T, NY); R.setRenderTarget(t); R.render(scene, cam); yield; R.readRenderTargetPixels(t, x, 0, T, NY, buf); for (let j = 0; j < NY; j++) if (m === M1) for (let i = 0; i < T; i++) height[j * NX + x + i] = buf[(j * T + i) * 4] + 0.55 * buf[(j * T + i) * 4 + 3]; else map.set(buf.subarray(j * T * 4, (j + 1) * T * 4), (j * NX + x) * 4); yield; } }
  a.dispose(); b.dispose(); M1.dispose(); M2.dispose(); quad.geometry.dispose(); R.dispose(); R.forceContextLoss();
  const tex = new DataTexture(map, NX, NY, RGBAFormat); tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  return (one = { map: tex, data: { height, NX, NY }, ...reader({ height, NX, NY }) });
}
// metres out of the mean face at (s, y), averaged over about `e` metres, so that a coarse sheet does not pick single stones (its numbers alone are enough: jobs.js reads them beside the page)
export function reader({ height, NX, NY }) {
  const get = (i, j) => height[Math.min(NY - 1, Math.max(0, j)) * NX + Math.min(NX - 1, Math.max(0, i))], at = (s, y) => { const u = (s - FACE.s0) / FACE.w * NX - 0.5, v = (y - FACE.y0) / FACE.h * NY - 0.5, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j; return (get(i, j) * (1 - p) + get(i + 1, j) * p) * (1 - q) + (get(i, j + 1) * (1 - p) + get(i + 1, j + 1) * p) * q; };
  return { at, height: (s, y, e = 0) => (e > 0 ? (at(s, y) * 2 + at(s - e, y) + at(s + e, y) + at(s, y - e) + at(s, y + e)) / 6 : at(s, y)) };
}
export function faceMap() { const g = steps(); for (;;) { const q = g.next(); if (q.done) return q.value; } }
export function build() { return new MeshStandardMaterial({ map: faceMap().map, roughness: 0.95 }); }
