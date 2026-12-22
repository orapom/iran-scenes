// The mountain's rock, computed once on the graphics card: one shader describes the limestone cliff (the smooth slabs on
// the left, the spur, the carved bulk with its flat top, the jointed and rubbly face on the right, the fallen blocks at
// the foot) and writes (a) a height map, read back to build the mesh, and (b) a skin: the fine relief's slopes,
// the hollows' shade and the warm / grey mix, sampled by the cliff's material. The massif behind uses the same shader.
import { WebGLRenderTarget, ShaderMaterial, Mesh, PlaneGeometry, Scene, OrthographicCamera, Vector4, NearestFilter, LinearFilter, LinearMipmapLinearFilter, NoBlending, UnsignedByteType, RGBAFormat } from 'three';

// the piece of wall each map covers (x0, y0, width, height), metres
export const CLIFF = [-125, -3, 200, 100], MASSIF = [-420, -20, 1040, 320];

const GLSL = /* glsl */`
  precision highp float; varying vec2 vUv; uniform vec4 uR; uniform float uMode, uMassif; uniform vec2 uPx;
  float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.0), f.x), f.y); }
  float fbm(vec2 p, int n) { float s = 0.0, a = 0.5, t = 0.0; for (int i = 0; i < 7; i++) { if (i >= n) break; s += a * vn(p); t += a; a *= 0.5; p = p * 2.03 + 17.3; } return s / t; }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  // broken stone: cells, each a tilted flat face at its own depth, with open joints between: (height, distance to the joint, random)
  vec3 blocks(vec2 p, float tilt, float w) {
    vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; vec2 c1 = vec2(0.0), r1 = vec2(0.0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = h2(i + g), r = g + o * 0.86 + 0.07 - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; c1 = i + g; r1 = r; } else if (d < d2) d2 = d; }
    vec2 q = h2(c1 + 71.7) - 0.5; float e = sqrt(d2) - sqrt(d1); return vec3((dot(-r1, q) * tilt * 2.0 + (h1(c1 + 5.5) - 0.5)) * smoothstep(0.0, w, e), e, h1(c1 + 9.1)); }
  vec3 blocks(vec2 p, float tilt) { return blocks(p, tilt, 0.05); }
  float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * t); }
  float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }

  // where each kind of rock lies: x right-hand rubble, y smooth slab, z the dressed and carved block, w fallen blocks at the foot
  vec4 kinds(vec2 p) {
    float w = fbm(p * 0.06 + 3.1, 3) - 0.5, spur = 7.3 + (21.0 - p.y) / 0.78 + w * 6.0, up = 14.0 - (p.y - 21.0) * 0.78 + w * 6.0;
    float right = smoothstep(-1.5, 1.5, p.x - (p.y < 21.0 ? spur : max(up, spur)));
    float carved = smoothstep(-10.5, -8.5, p.x + w * 3.0) * smoothstep(16.5, 13.5, p.x + w * 3.0) * smoothstep(17.5, 15.0, p.y + w * 3.0);
    carved = max(carved, smoothstep(22.5, 23.3, p.x) * smoothstep(29.7, 29.0, p.x) * smoothstep(7.6, 7.0, p.y));
    float foot = smoothstep(-13.0, -18.0, p.x + w * 6.0) * smoothstep(15.0, 9.0, p.y + w * 8.0 - max(0.0, -p.x - 40.0) * 0.12);
    foot = max(foot, smoothstep(12.0, 15.0, p.x) * smoothstep(2.6, 1.2, p.y + w * 2.0));
    return vec4(right * (1.0 - foot), (1.0 - right) * (1.0 - carved) * (1.0 - foot), carved, foot * (1.0 - carved)); }

  float macro(vec2 p, vec4 K) {
    float w = fbm(p * 0.045, 4) - 0.5, y = max(p.y, 0.0);
    float zb = 1.05 - 0.02 * y + (fbm(p * 0.10 + 9.0, 3) - 0.5) * 2.0 * (1.0 - K.z);                                  // the bulk, nearly upright
    float zs = 2.0 - 0.33 * y + w * 5.0 + min(0.0, p.x + 45.0) * -0.10;                                                // the great slab, leaning back
    float inB = smoothstep(-11.0, -8.3, p.x + w * 3.0) * smoothstep(21.8, 20.2, y + w * 4.0 + (vn(p * 0.5) - 0.5) * 1.2);
    float zl = mix(zs, zb, inB), over = p.x - (7.3 + (21.0 - y) / 0.78) + w * 5.0;
    float zr = 1.0 - 0.02 * y - 0.75 * 0.5 * (over + sqrt(over * over + 3.0)) + w * 4.0;                               // the face that falls away to the right
    float z = smin(zl, zr, 1.4);
    // big blocks: long beds dipping to the right on the right face, steep flakes on the slab
    vec2 pw = p + (vec2(fbm(p * 0.09 + 2.0, 3), fbm(p * 0.09 + 44.0, 3)) - 0.5) * 4.0; vec3 B = blocks(rot(0.66) * pw * vec2(0.075, 0.21), 1.0), S = blocks(rot(-1.02) * (p + w * 5.0) * vec2(0.055, 0.17), 1.0);
    z += K.x * (B.x * 2.7 - 0.9 * exp(-B.y * 14.0)) + K.y * (S.x * 1.5 - 0.5 * exp(-S.y * 14.0));
    vec3 F = blocks(p * vec2(0.42, 0.55) + w * 2.0, 1.2); z += K.w * (F.x * 1.5 + 0.6 - 1.0 * exp(-F.y * 6.0) + smoothstep(13.0, 0.0, y) * 4.5 * smoothstep(-13.0, -20.0, p.x));
    // the long diagonal clefts of the slab
    vec2 q = p + (vec2(vn(p * 0.35), vn(p * 0.35 + 40.0)) - 0.5) * 2.6;
    float cl = min(min(seg(q, vec2(-31, 17), vec2(-6, 47)), seg(q, vec2(-22, 14), vec2(-14, 31)) + 0.1), min(seg(q, vec2(-58, 20), vec2(-30, 62)), seg(q, vec2(-16, 8), vec2(-8.6, 23)) + 0.15));
    z -= K.y * 1.5 * exp(-cl * cl * 2.2);
    float cr = min(seg(q, vec2(10, 23), vec2(30, 9)), min(seg(q, vec2(14.2, 17), vec2(17.6, 1)), seg(q, vec2(4, 40), vec2(40, 10)))); z -= (1.0 - K.z) * 1.1 * exp(-cr * cr * 3.0);
    return z; }

  // the fine relief laid over the mesh (metres), and how hollow it is. Flat broken faces between straight joints: long
  // plates along the dip on the right, great smooth slabs with a few open cracks on the left, blocks at the foot.
  float detail(vec2 p, vec4 K, out float hol, out float rnd) {
    vec2 q = p + (vec2(vn(p * 0.7), vn(p * 0.7 + 31.0)) - 0.5) * 0.5;
    vec3 a = blocks(rot(0.62) * q * vec2(0.20, 0.62), 1.0, 0.10), b = blocks(rot(0.45) * q * vec2(0.62, 1.7), 1.0, 0.24), c = blocks(rot(-1.05) * q * vec2(0.055, 0.30), 0.8), d = blocks(q * vec2(0.9, 1.15), 1.2, 0.14);
    float g = fbm(p * 1.9, 5) - 0.5, broken = smoothstep(0.46, 0.62, fbm(p * 0.13 + 7.0, 3)), some = smoothstep(0.40, 0.62, fbm(p * 0.17 + 51.0, 3));
    float ja = exp(-a.y * 8.0), jb = exp(-b.y * 4.5) * broken, jc = exp(-c.y * 20.0) * some, jd = exp(-d.y * 10.0);
    // old rain channels down the slab, and the pecked, weathered skin of the dressed block
    float run = smoothstep(0.55, 0.8, fbm(vec2(p.x * 0.75 + p.y * 0.18, p.y * 0.05) + 5.0, 4));
    float h = K.x * (a.x * 0.80 - 0.42 * ja * (0.35 + some) + (b.x * 0.26 - 0.16 * jb) * (0.25 + broken)) + K.y * (c.x * 0.55 - 0.45 * jc - 0.30 * run + broken * (b.x * 0.30 - 0.20 * jb))
      + K.w * (d.x * 0.55 - 0.4 * jd + b.x * 0.12) + K.z * ((fbm(p * 0.45 + 8.0, 4) - 0.5) * 0.6 + broken * (b.x * 0.16 - 0.1 * jb)) + g * (0.13 + 0.10 * K.z + 0.12 * broken);
    hol = K.x * (0.75 * ja * (0.3 + some) + 0.45 * jb) + K.y * (0.95 * jc + 0.4 * jb + 0.12 * run) + K.w * 0.6 * jd + K.z * 0.3 * jb; rnd = K.x * a.z + K.y * c.z + K.w * d.z + K.z * 0.5; return h; }

  // the massif: gently stepped beds under a long level crest, gullies, screes at the foot
  float massif(vec2 p, out float hol) {
    float w = fbm(p * 0.006, 4) - 0.5; vec2 q = p + w * 60.0; float bed = q.y * 0.085 + q.x * 0.010 + (fbm(p * 0.02, 4) - 0.5) * 1.4, st = floor(bed) + smoothstep(0.15, 0.95, fract(bed));
    float gl = pow(1.0 - abs(2.0 * fbm(vec2(p.x * 0.011 + p.y * 0.004, p.y * 0.0032) + 5.0, 4) - 1.0), 3.0);
    hol = 0.35 * smoothstep(0.10, 0.0, abs(fbm(q * vec2(0.03, 0.07) + 70.0, 5) - 0.5)) + gl * 0.55 + 0.5 * (1.0 - smoothstep(0.0, 0.25, fract(bed)));
    return st * 5.0 - gl * 26.0 - abs(fbm(q * vec2(0.03, 0.07) + 70.0, 5) - 0.5) * 16.0 + (fbm(p * 0.09, 6) - 0.5) * 12.0; }

  vec4 pack(float v) { v = clamp(v, 0.0, 0.999999); vec3 e = fract(v * vec3(1.0, 255.0, 65025.0)); e.xy -= e.yz / 255.0; return vec4(e, 1.0); }
  void main() {
    vec2 p = uR.xy + vUv * uR.zw; float hol, rnd = 0.5;
    if (uMassif > 0.5) {
      if (uMode < 0.5) { gl_FragColor = pack(massif(p, hol) / 400.0 + 0.5); return; }
      vec2 e = uPx; float h = massif(p, hol), hx, a = massif(p + vec2(e.x, 0.0), hx), b = massif(p + vec2(0.0, e.y), hx); vec2 s = vec2(a - h, b - h) / e;
      gl_FragColor = vec4(clamp(s * 0.22, -1.0, 1.0) * 0.5 + 0.5, clamp(0.82 - hol * 0.36 + (fbm(p * 0.05, 5) - 0.5) * 0.5, 0.0, 1.0), clamp(0.5 + (fbm(p * 0.012 + 3.0, 4) - 0.5) * 2.4, 0.0, 1.0)); return;
    }
    vec4 K = kinds(p);
    if (uMode < 0.5) { gl_FragColor = pack(macro(p, K) / 200.0 + 0.7); return; }
    vec2 e = uPx * 2.0; float h = detail(p, K, hol, rnd), q, r2, hx = detail(p + vec2(e.x, 0.0), K, q, r2), hy = detail(p + vec2(0.0, e.y), K, q, r2); vec2 s = vec2(hx - h, hy - h) / e;
    // tone: joints and hollows dark, each block a little its own; rain streaks down the bulk from its flat top and under the clefts
    float st = fbm(vec2(p.x * 0.9, p.y * 0.05) + 11.0, 4), under = smoothstep(4.0, 20.0, p.y) * smoothstep(22.0, 19.0, p.y) * smoothstep(-8.0, -5.0, p.x) * smoothstep(20.0, 8.0, p.x);
    float tone = 0.80 - 0.42 * hol + (rnd - 0.5) * 0.16 + (fbm(p * 0.5 + 3.0, 5) - 0.5) * 0.42;
    tone -= smoothstep(0.52, 0.72, st) * (0.10 + 0.34 * under + 0.12 * K.y); tone -= 0.55 * smoothstep(0.50, 0.66, fbm(vec2(p.x * 0.5, p.y * 0.12) + 4.0, 3)) * smoothstep(13.6, 14.6, p.y) * smoothstep(18.6, 16.6, p.y) * smoothstep(-6.0, -4.0, p.x) * smoothstep(7.5, 6.0, p.x);
    tone -= 0.30 * smoothstep(-15.0, -10.0, p.x) * smoothstep(-6.5, -8.5, p.x) * smoothstep(8.0, 4.5, p.y) * smoothstep(0.35, 0.6, st) + 0.12 * K.w;
    float warm = clamp(0.5 + (fbm(p * 0.07 + 20.0, 4) - 0.5) * 2.2 + K.y * 0.16 + K.z * 0.12 - K.x * 0.10 - K.w * 0.30, 0.0, 1.0);
    gl_FragColor = vec4(clamp(s * 0.4, -1.0, 1.0) * 0.5 + 0.5, clamp(tone, 0.0, 1.0), warm);
  }`;

function run(renderer, target, R, mode, massif) {
  const m = new ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: GLSL, blending: NoBlending, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { uR: { value: new Vector4(...R) }, uMode: { value: mode }, uMassif: { value: massif ? 1 : 0 }, uPx: { value: { x: R[2] / target.width, y: R[3] / target.height } } } });
  const q = new Mesh(new PlaneGeometry(2, 2), m), s = new Scene(); q.frustumCulled = false; s.add(q);
  const old = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.render(s, new OrthographicCamera(-1, 1, 1, -1, 0, 1)); renderer.setRenderTarget(old); m.dispose(); q.geometry.dispose();
}

// the height map as a function z(x, y), bilinear between its cells
export function rockHeights(renderer, R, W, H, massif = false) {
  const t = new WebGLRenderTarget(W, H, { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false }); run(renderer, t, R, 0, massif);
  const px = new Uint8Array(W * H * 4), Z = new Float32Array(W * H); renderer.readRenderTargetPixels(t, 0, 0, W, H, px); t.dispose();
  for (let i = 0; i < Z.length; i++) { const v = (px[i * 4] + px[i * 4 + 1] / 255 + px[i * 4 + 2] / 65025) / 255; Z[i] = massif ? (v - 0.5) * 400 : (v - 0.7) * 200; }
  return (x, y) => {
    const u = Math.min(W - 1.001, Math.max(0, (x - R[0]) / R[2] * W - 0.5)), v = Math.min(H - 1.001, Math.max(0, (y - R[1]) / R[3] * H - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i;
    return (Z[k] * (1 - a) + Z[k + 1] * a) * (1 - b) + (Z[k + W] * (1 - a) + Z[k + W + 1] * a) * b;
  };
}
export function rockSkin(renderer, R, W, H, massif = false) {
  const t = new WebGLRenderTarget(W, H, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false, type: UnsignedByteType, format: RGBAFormat, anisotropy: 8 });
  run(renderer, t, R, 1, massif); return t.texture;
}
