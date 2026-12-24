// The skins of the grounds: small height pictures with their colours, computed by the graphics card once at start-up from rules (no picture is shipped, none comes from a photo).
// skin(renderer, name, px) → { a: colour (square root of linear) with the height in alpha, b: lean x, lean z, hollow, mask; metres, relief }. All close on themselves.
import { GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RepeatWrapping, RGBAFormat, Scene, UnsignedByteType, WebGLRenderTarget } from 'three';
import { SKINS } from './skins.js';

const HEAD = /* glsl */`precision highp float; precision highp int;
uvec3 pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 h3(ivec2 c, int s) { return vec3(pcg(uvec3(uint(c.x), uint(c.y), uint(s))) >> 8u) / 16777216.0; }
ivec2 wrap(ivec2 c, int n) { return ((c % n) + n) % n; }
// smooth noise that closes after n cells; u in 0..1
float vn(vec2 u, int n, int s) { vec2 p = u * float(n), f = fract(p); ivec2 i = ivec2(floor(p)); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(h3(wrap(i, n), s).x, h3(wrap(i + ivec2(1, 0), n), s).x, f.x), mix(h3(wrap(i + ivec2(0, 1), n), s).x, h3(wrap(i + 1, n), s).x, f.x), f.y); }
float fb(vec2 u, int n, int o, int s) { float a = 0.5, t = 0.0, w = 0.0; for (int k = 0; k < o; k++) { t += a * vn(u, n, s + k * 17); w += a; a *= 0.55; n *= 2; } return t / w; }
`;
const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'in vec3 position; out vec2 vU; void main() { vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (R, fs, uniforms, to) => { const m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }), g = new PlaneGeometry(2, 2), s = new Scene(); s.add(new Mesh(g, m)); s.children[0].frustumCulled = false;
  const was = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, need = R.shadowMap.needsUpdate, ac = R.autoClear; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; R.setRenderTarget(to); R.render(s, cam); R.setRenderTarget(was); R.shadowMap.autoUpdate = auto; R.shadowMap.needsUpdate = need; R.autoClear = ac; m.dispose(); g.dispose(); };

const made = new WeakMap();
export function skin(R, name, px = 2048) {
  if (!made.has(R)) made.set(R, new Map()); const M = made.get(R), key = name + px; if (M.has(key)) return M.get(key);
  const S = SKINS[name], out = new WebGLRenderTarget(px, px, { count: 2, type: UnsignedByteType, format: RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  for (const t of out.textures) { t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; }
  const bake = () => {
  const raw = new WebGLRenderTarget(px, px, { count: 2, type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
  pass(R, `${HEAD}in vec2 vU; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; const float M = ${S.metres.toFixed(3)};\n${S.glsl}
    void main() { vec3 c = vec3(0.5); float h = 0.0, m = 0.0; skin(vU, c, h, m); o0 = vec4(sqrt(max(c, 0.0)), h); o1 = vec4(m, 0.0, 0.0, 1.0); }`, {}, raw);
  for (const t of raw.textures) t.wrapS = t.wrapT = RepeatWrapping;
  // heights in metres → lean, and the hollow: how much lower a spot lies than what is round it (two rings)
  pass(R, `precision highp float; in vec2 vU; uniform sampler2D tA, tM; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
    float H(ivec2 p) { return texelFetch(tA, (p + ${px * 4}) % ${px}, 0).a; }
    void main() { ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(tA, p, 0); float t = ${(S.metres / px).toFixed(8)};
      vec2 g = vec2(H(p + ivec2(1, 0)) - H(p - ivec2(1, 0)), H(p + ivec2(0, 1)) - H(p - ivec2(0, 1))) / (2.0 * t);
      float o = 0.0; for (int k = 0; k < 16; k++) { float a = float(k) * 0.3927 + (k > 7 ? 0.2 : 0.0), r = (k > 7 ? ${(0.0085).toFixed(4)} : 0.0032) / t; float d = H(p + ivec2(round(vec2(cos(a), sin(a)) * r))) - c.a; o += clamp(d / (r * t) , 0.0, 1.2); }
      vec2 n = -g / sqrt(1.0 + dot(g, g));
      o0 = vec4(c.rgb, clamp(c.a / ${S.relief.toFixed(4)}, 0.0, 1.0)); o1 = vec4(n * 0.5 + 0.5, clamp(1.0 - o / 16.0 * 1.6, 0.0, 1.0), texelFetch(tM, p, 0).r); }`,
  { tA: { value: raw.textures[0] }, tM: { value: raw.textures[1] } }, out);
  raw.dispose(); };
  bake(); R.domElement?.addEventListener?.('webglcontextrestored', () => setTimeout(bake, 0));   // (a lost picture is computed again)
  const s = { a: out.textures[0], b: out.textures[1], metres: S.metres, relief: S.relief, target: out }; M.set(key, s); return s;
}
