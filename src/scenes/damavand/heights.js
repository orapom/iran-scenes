// The land's heights, made on the graphics card from the elevation data and read back for walking and planting.
// Three nested squares, each a texture of heights and one of slopes:
//   far   90 km, the Alborz out to the horizon            (44 m a texel)
//   core  19 x 27 km, the mountain and the Lar plain       (10 m)
//   near  1.5 km round the visitor, made again as they go  (1.5 m)
// Each takes its heights from the one above, smoothly, and adds what the data is too coarse to hold: gullies that run
// down the real slopes and branch (stripes of noise laid along the fall line, finer on each other), broken rock on steep
// ground, hummocks on the plain, the beds and banks of the real rivers, and the roads' and paths' level treads.
// Heights are packed in 24 bits of an 8-bit texture (every device can draw to that); x, z as in the scene, metres.
import { WebGLRenderTarget, DataTexture, RedFormat, RGBAFormat, FloatType, HalfFloatType, UnsignedByteType, NearestFilter, LinearFilter, LinearMipmapLinearFilter, ShaderMaterial, GLSL3, Mesh, PlaneGeometry, Scene, OrthographicCamera, BufferGeometry, InstancedBufferGeometry, InstancedBufferAttribute, Float32BufferAttribute, Vector2, Vector4, Vector3, Color, ShapeUtils, DoubleSide, NoBlending } from 'three';
import { FRAME, CORE, FAR } from './data/dem.js';
import { grid } from './data/decode.js';

// the summit crater («دور کاسه», the mapped path round its rim): middle and radius; and level ground cut for the huts:
// x, z, radius, the width of the bank round it
export const CRATER = { x: 2352, z: -12052, r: 88 };
export const PADS = [[4298.1, -10317.7, 17, 12], [4354.4, -10221.5, 8, 7]];
const LO = -2600, SPAN = 6000, K24 = 16777215, REACH = 48;   // REACH: how far from a line its distance is known

export const UNPACK = /* glsl */`
  float unH(vec4 c) { return dot(floor(c.rgb * 255.0 + 0.5), vec3(65536.0, 256.0, 1.0)) / ${K24}.0 * ${SPAN}.0 + ${LO}.0; }
  // a packed height texture read between its texels: b = (x0, z0, texel size), p in metres
  float hTex(sampler2D t, vec4 b, vec2 p) {
    ivec2 n = textureSize(t, 0) - 2; vec2 q = clamp((p - b.xy) / b.z - 0.5, vec2(0.0), vec2(n) + 0.999), f = fract(q); ivec2 i = ivec2(q);
    return mix(mix(unH(texelFetch(t, i, 0)), unH(texelFetch(t, i + ivec2(1, 0), 0)), f.x), mix(unH(texelFetch(t, i + ivec2(0, 1), 0)), unH(texelFetch(t, i + ivec2(1, 1), 0)), f.x), f.y);
  }`;

const NOISE = /* glsl */`
  vec2 hash2(vec2 p) { uvec2 q = uvec2(ivec2(p) + 65536) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u; return vec2(uvec2(n, n * 48271u)) / 4294967295.0; }
  float vnoise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i).x, hash2(i + vec2(1, 0)).x, f.x), mix(hash2(i + vec2(0, 1)).x, hash2(i + vec2(1, 1)).x, f.x), f.y) * 2.0 - 1.0; }
  float fbm(vec2 p, int n) { float s = 0.0, a = 0.5; for (int i = 0; i < n; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s; }
  // stripes of waves along 'side' (across the fall line), jittered from cell to cell: gullies and spurs. value, d/dx, d/dz
  vec3 gully(vec2 p, vec2 side) {
    vec2 ip = floor(p), fp = p - ip; vec3 s = vec3(0.0); float w = 0.0;
    for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) {
      vec2 o = vec2(i, j), d = fp - o - (hash2(ip + o) - 0.5); float k = exp(-dot(d, d) * 2.0), a = dot(d, side) * 6.2831853;
      s += vec3(cos(a), -sin(a) * side * 6.2831853) * k; w += k;
    }
    return s / w;
  }`;

const FULL = `out vec2 vP; uniform vec4 uBox; uniform vec2 uSize; void main() { vP = uBox.xy + (position.xy * 0.5 + 0.5) * uSize; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function makeHeights(renderer, lines, small) {
  const t0 = performance.now();
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  renderer.extensions.has('OES_texture_float_linear');
  const demTex = (D) => { const t = new DataTexture(grid(D), D.nx, D.nz, RedFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t; };
  const demC = demTex(CORE), demF = demTex(FAR);
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new Mesh(new PlaneGeometry(2, 2)), qs = new Scene(); quad.frustumCulled = false; qs.add(quad);

  // ------------------------------------------------------------------ the lines, as distances
  // one quad per segment, REACH wide; where several overlap the nearest wins (its distance is the depth). Targets:
  // 0: the distance (16 bits), the half width / 24, the kind; 1: the water's height (24 bits)
  function lineMesh(list, dim) {
    const a = [], b = [], k = [];
    for (const l of list) for (let s = 0; s + dim < l.p.length; s += dim) { a.push(l.p[s], l.p[s + 1], dim === 3 ? l.p[s + 2] : 0); b.push(l.p[s + dim], l.p[s + dim + 1], dim === 3 ? l.p[s + 5] : 0); k.push(l.hw, l.kind); }
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aA', new InstancedBufferAttribute(new Float32Array(a), 3)); g.setAttribute('aB', new InstancedBufferAttribute(new Float32Array(b), 3)); g.setAttribute('aK', new InstancedBufferAttribute(new Float32Array(k), 2));
    const m = new ShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, blending: NoBlending, uniforms: { uBox: { value: new Vector4() }, uSize: { value: new Vector2() } },
      vertexShader: `in vec3 aA, aB; in vec2 aK; uniform vec4 uBox; uniform vec2 uSize; out vec2 vP; flat out vec3 vA, vB; flat out vec2 vK;
        void main() { vec2 d = aB.xy - aA.xy; float l = max(length(d), 1e-3); d /= l; vec2 p = (position.x < 0.0 ? aA.xy : aB.xy) + (d * position.x + vec2(-d.y, d.x) * position.y) * ${REACH}.0;
          vP = p; vA = aA; vB = aB; vK = aK; gl_Position = vec4((p - uBox.xy) / uSize * 2.0 - 1.0, 0.0, 1.0); }`,
      fragmentShader: `precision highp float; in vec2 vP; flat in vec3 vA, vB; flat in vec2 vK; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
        vec3 pack(float v) { v = floor(clamp(v, 0.0, 1.0) * ${K24}.0 + 0.5); float r = floor(v / 65536.0), g = floor((v - r * 65536.0) / 256.0); return vec3(r, g, v - r * 65536.0 - g * 256.0) / 255.0; }
        void main() { vec2 d = vB.xy - vA.xy; float t = clamp(dot(vP - vA.xy, d) / max(dot(d, d), 1e-6), 0.0, 1.0), r = distance(vP, vA.xy + d * t); if (r > ${REACH}.0) discard;
          float v = floor(r / ${REACH}.0 * 65535.0); o0 = vec4(floor(v / 256.0) / 255.0, mod(v, 256.0) / 255.0, vK.x / 24.0, (vK.y + 1.0) / 8.0);
          o1 = vec4(pack((mix(vA.z, vB.z, t) - ${LO}.0) / ${SPAN}.0), 1.0); gl_FragDepth = max(0.0, r - vK.x) / ${REACH}.0; }` });
    const mesh = new Mesh(g, m); mesh.frustumCulled = false; const s = new Scene(); s.add(mesh); return { s, m };
  }
  const LW = lineMesh(lines.waters, 3), LR = lineMesh(lines.ways, 2);
  // the lakes: a flat shape, distance 0 all over
  const lake = lines.lakes.find((l) => l.y != null), shore = []; for (let i = 0; i < lake.p.length - 2; i += 2) shore.push(new Vector2(lake.p[i], lake.p[i + 1]));
  const lakeGeo = new BufferGeometry(); lakeGeo.setAttribute('position', new Float32BufferAttribute(shore.flatMap((v) => [v.x, lake.y, v.y]), 3));
  { const tri = ShapeUtils.triangulateShape(shore, []); lakeGeo.setIndex(tri.flat()); }
  const LK = { m: new ShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, uniforms: { uBox: { value: new Vector4() }, uSize: { value: new Vector2() } },
    vertexShader: `uniform vec4 uBox; uniform vec2 uSize; void main() { gl_Position = vec4((position.xz - uBox.xy) / uSize * 2.0 - 1.0, 0.0, 1.0); }`,
    fragmentShader: `precision highp float; out vec4 o; void main() { o = vec4(0.0, 0.0, 1.0, 1.0); }` }), s: new Scene() };
  { const m = new Mesh(lakeGeo, LK.m); m.frustumCulled = false; LK.s.add(m); }

  // ------------------------------------------------------------------ the heights
  const hMat = new ShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending,
    uniforms: { uBox: { value: new Vector4() }, uSize: { value: new Vector2() }, uDemC: { value: demC }, uDemF: { value: demF }, uUp: { value: null }, uUpBox: { value: new Vector4() }, uW0: { value: null }, uW1: { value: null }, uR0: { value: null }, uLk: { value: null }, uLevel: { value: 0 } },
    vertexShader: `in vec3 dummy; ${FULL}`.replace('in vec3 dummy; ', ''),
    fragmentShader: /* glsl */`precision highp float; precision highp sampler2D; precision highp int;
      in vec2 vP; out vec4 o; uniform vec4 uBox, uUpBox; uniform sampler2D uDemC, uDemF, uUp, uW0, uW1, uR0, uLk; uniform int uLevel;
      ${UNPACK} ${NOISE}
      vec4 cr(float t) { float a = t * t, b = a * t; return vec4(-t + 2.0 * a - b, 2.0 - 5.0 * a + 3.0 * b, t + 4.0 * a - 3.0 * b, b - a) * 0.5; }
      float dem(sampler2D s, vec3 g, vec2 p) {   // the data, a smooth curve through its points
        ivec2 n = textureSize(s, 0) - 1; vec2 q = (p - g.xy) / g.z; ivec2 i = ivec2(floor(q)); vec4 wx = cr(q.x - floor(q.x)), wy = cr(q.y - floor(q.y)); float r = 0.0;
        for (int b = 0; b < 4; b++) for (int a = 0; a < 4; a++) r += wx[a] * wy[b] * texelFetch(s, clamp(i + ivec2(a - 1, b - 1), ivec2(0), n), 0).r;
        return r;
      }
      const vec3 GC = vec3(${CORE.x0}.0, ${CORE.z0}.0, ${CORE.d}.0), GF = vec3(${FAR.x0}.0, ${FAR.z0}.0, ${FAR.d}.0);
      float coreW(vec2 p) { vec2 a = p - GC.xy, b = GC.xy + vec2(${CORE.nx - 1}.0, ${CORE.nz - 1}.0) * GC.z - p; return smoothstep(40.0, 900.0, min(min(a.x, a.y), min(b.x, b.y))); }
      float base(vec2 p) {
        if (uLevel == 2) return hTex(uUp, uUpBox, p);
        float w = uLevel == 1 ? coreW(p) : 0.0;
        float f = w < 1.0 ? dem(uDemF, GF, p) : 0.0;
        return w > 0.0 ? mix(f, dem(uDemC, GC, p), w) : f;
      }
      void main() {
        float e = uLevel == 0 ? 60.0 : uLevel == 1 ? 14.0 : 6.0;
        float h = base(vP); vec2 g = vec2(base(vP + vec2(e, 0)) - base(vP - vec2(e, 0)), base(vP + vec2(0, e)) - base(vP - vec2(0, e))) / (2.0 * e);
        float s0 = length(g), P = uLevel == 0 ? 900.0 : uLevel == 1 ? 120.0 : 17.0; int n = uLevel == 0 ? 4 : 3;
        // how broken the ground is: none on the plain, most on steep rock; more on the folded limestone ranges than on
        // the volcano's scree
        float volc = 1.0 - smoothstep(5200.0, 7600.0, distance(vP, vec2(${FRAME.summit[0]}.0, ${FRAME.summit[1]}.0)));
        float A = smoothstep(0.1, 0.62, s0) * mix(1.25 + 0.9 * smoothstep(-900.0, -2300.0, vP.x), 0.8, volc) * (0.7 + 0.6 * vnoise(vP / (P * 6.0)));
        vec2 G = g;
        for (int i = 0; i < n; i++) {
          float s = length(G); vec2 side = vec2(-G.y, G.x) / max(s, 1e-3) * min(1.0, s * 2.6);
          vec3 q = gully(vP / P, side); float a = A * P * (uLevel == 2 ? 0.03 : 0.034);
          h += a * q.x; G += a * q.yz / P; P *= 0.47;
        }
        if (uLevel == 2) {
          float flat_ = 1.0 - smoothstep(0.1, 0.3, s0), rock = smoothstep(0.45, 0.95, s0);
          // the plain is hummocky turf; slopes are lumpy with stones; steep rock is broken in blocks
          h += flat_ * (0.16 * fbm(vP / 11.0, 3) + 0.1 * fbm(vP / 3.7, 2)) + (1.0 - flat_) * 0.4 * fbm(vP / 7.0, 4);
          float bl = fbm(vP / 13.0 + 3.0, 3); h += rock * (1.4 * abs(bl) + 0.5 * floor(bl * 6.0) / 6.0 + 0.5 * fbm(vP / 2.6, 2));
        }
        if (uLevel == 1 && volc > 0.0) {   // the volcano's own ribs and gullies, fanning out from the summit
          vec2 v = vP - vec2(${FRAME.summit[0]}.0, ${FRAME.summit[1]}.0); float r = length(v), k = log2(max(r, 60.0) / 60.0), l = floor(k), an = atan(v.y, v.x) / 6.2831853 + 0.5; k -= l;
          float a = 0.0; for (int i = 0; i < 2; i++) { float q = l + float(i), c = 6.0 * exp2(q); a += (i == 0 ? 1.0 - k : k) * (1.0 - 2.0 * abs(vnoise(vec2(an * c + 0.8 * vnoise(vP / 500.0) + q * 17.0, r / 700.0 + q * 5.0)))); }
          h += volc * smoothstep(0.2, 0.5, s0) * smoothstep(80.0, 500.0, r) * 9.0 * (a - 0.4);
        }
        {   // the crater: a bowl of ash inside a broken rim, craggy to the north-east
          vec2 v = vP - vec2(${CRATER.x}.0, ${CRATER.z}.0); float r = length(v) / ${CRATER.r}.0, sidek = dot(normalize(v + 1e-3), vec2(0.75, -0.66));
          if (uLevel == 1) h += 12.0 * exp(-pow((r - 1.0) / 0.45, 2.0)) - 27.0 * (1.0 - smoothstep(0.1, 1.0, r));
          if (uLevel == 2 && r < 1.8) { float c = exp(-pow((r - 1.02) / 0.2, 2.0)), b = fbm(vP / 9.0, 4); h += c * smoothstep(-0.2, 0.7, sidek + 0.5 * vnoise(vP / 40.0)) * (5.0 + 5.0 * smoothstep(-0.35, 0.35, b) + 1.6 * vnoise(vP / 5.0) + floor(b * 7.0) * 0.6) + 0.35 * fbm(vP / 5.0, 3); }
        }
        ${PADS.map(([x, z, r, w]) => `if (uLevel > 0) { float d = distance(vP, vec2(${x.toFixed(1)}, ${z.toFixed(1)})); if (d < ${(r + w).toFixed(1)}) h = mix(base(vec2(${x.toFixed(1)}, ${z.toFixed(1)})), h, smoothstep(${r.toFixed(1)}, ${(r + w).toFixed(1)}, d)); }`).join('\n        ')}
        ivec2 px = ivec2(gl_FragCoord.xy);
        if (uLevel > 0) {
          // the roads and the paths: a level tread
          vec4 r0 = texelFetch(uR0, px, 0);
          if (r0.a > 0.0 && uLevel == 2) { float d = (r0.r * 255.0 * 256.0 + r0.g * 255.0) / 65535.0 * ${REACH}.0, hw = r0.b * 24.0; h = mix(base(vP) - 0.12, h, smoothstep(hw, hw + (hw > 1.0 ? 3.0 : 1.2), d)); }
          // the rivers: a flat of gravel and turf beside the water, a low cut bank; the land itself is the water's surface there (material.js paints it)
          vec4 w0 = texelFetch(uW0, px, 0);
          if (w0.a > 0.0) {
            float d = (w0.r * 255.0 * 256.0 + w0.g * 255.0) / 65535.0 * ${REACH}.0, hw = w0.b * 24.0, y = unH(texelFetch(uW1, px, 0));
            float wob = uLevel == 2 ? 1.1 * vnoise(vP / 6.0) * min(1.0, hw / 3.0) : 0.0, reach = hw > 2.0 ? 30.0 : 7.0;
            float fl = y + 0.35 + 0.02 * max(0.0, d - hw) + (uLevel == 2 ? 0.12 * vnoise(vP / 3.0) : 0.0);
            h = mix(fl, max(h, y + 0.3), smoothstep(hw + 2.0, hw + reach, d));
            h = mix(y, h, smoothstep(hw - 0.9 * min(1.0, hw) + wob, hw + 0.8 + wob, d));
          }
          if (texelFetch(uLk, px, 0).a > 0.0) h = ${lake.y}.0;
        }
        float v = floor(clamp((h - ${LO}.0) / ${SPAN}.0, 0.0, 1.0) * ${K24}.0 + 0.5), r = floor(v / 65536.0), gg = floor((v - r * 65536.0) / 256.0);
        o = vec4(vec3(r, gg, v - r * 65536.0 - gg * 256.0) / 255.0, 1.0);
      }` });
  // the slopes: normal x, z; and how hollow the ground is (metres below its surroundings, near and wide)
  const nMat = new ShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { uBox: { value: new Vector4() }, uSize: { value: new Vector2() }, uH: { value: null }, uR: { value: new Vector2() }, uHalf: { value: half ? 1 : 0 } }, vertexShader: FULL,
    fragmentShader: /* glsl */`precision highp float; precision highp sampler2D; in vec2 vP; out vec4 o; uniform sampler2D uH; uniform vec4 uBox; uniform vec2 uR; uniform float uHalf; ${UNPACK}
      float at(ivec2 p) { return unH(texelFetch(uH, clamp(p, ivec2(0), textureSize(uH, 0) - 1), 0)); }
      void main() { ivec2 p = ivec2(gl_FragCoord.xy); float h = at(p), d = uBox.z;
        vec2 g = vec2(at(p + ivec2(1, 0)) - at(p - ivec2(1, 0)), at(p + ivec2(0, 1)) - at(p - ivec2(0, 1))) / (2.0 * d);
        vec2 a = vec2(0.0); for (int i = 0; i < 12; i++) { float t = float(i) * 0.5236; vec2 c = vec2(cos(t), sin(t)); a += vec2(at(p + ivec2(round(c * uR.x / d))), at(p + ivec2(round(c * uR.y / d)))) - h; }
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y)); vec4 v = vec4(n.x, n.z, clamp(a / 12.0 / uR * 4.0, -1.0, 1.0)); o = uHalf > 0.5 ? v : v * 0.5 + 0.5; }` });

  const levels = [];
  function level(i, x0, z0, d, nx, nz, R) {
    const o = { depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false };
    const L = { i, box: new Vector4(x0, z0, d, 0), size: new Vector2(nx * d, nz * d), nx, nz, R,
      h: new WebGLRenderTarget(nx, nz, o), n: new WebGLRenderTarget(nx, nz, { depthBuffer: false, type: half ? HalfFloatType : UnsignedByteType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, anisotropy: 8 }),
      H: new Float32Array(nx * nz) };
    if (i) { L.w = new WebGLRenderTarget(nx, nz, { ...o, count: 2, depthBuffer: true }); L.r = new WebGLRenderTarget(nx, nz, { ...o, count: 2, depthBuffer: true, minFilter: LinearFilter, magFilter: LinearFilter }); L.k = new WebGLRenderTarget(nx, nz, { ...o, minFilter: LinearFilter, magFilter: LinearFilter }); }
    levels[i] = L; return L;
  }
  const raw = new Map();
  function bake(L) {
    const pt = renderer.getRenderTarget(), cc = renderer.getClearColor(new Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    const draw = (target, mat, sc) => { if (mat.uniforms.uBox) { mat.uniforms.uBox.value.copy(L.box); mat.uniforms.uSize.value.copy(L.size); } renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); if (!sc) quad.material = mat; renderer.render(sc || qs, cam); };
    if (L.i) { draw(L.w, LW.m, LW.s); draw(L.r, LR.m, LR.s); draw(L.k, LK.m, LK.s); }
    const u = hMat.uniforms; u.uLevel.value = L.i; u.uUp.value = null;
    if (L.i) { u.uW0.value = L.w.textures[0]; u.uW1.value = L.w.textures[1]; u.uR0.value = L.r.textures[0]; u.uLk.value = L.k.texture; }
    if (L.i === 2) { u.uUp.value = levels[1].h.texture; u.uUpBox.value.copy(levels[1].box); }
    draw(L.h, hMat);
    nMat.uniforms.uH.value = L.h.texture; nMat.uniforms.uR.value.set(...L.R); draw(L.n, nMat);
    // read the heights back
    if (!raw.has(L)) raw.set(L, new Uint8Array(L.nx * L.nz * 4));
    const px = raw.get(L); renderer.readRenderTargetPixels(L.h, 0, 0, L.nx, L.nz, px);
    const H = L.H, k = SPAN / K24; for (let q = 0, p = 0; q < H.length; q++, p += 4) H[q] = (px[p] * 65536 + px[p + 1] * 256 + px[p + 2]) * k + LO;
    if (L.i < 2) raw.delete(L);
    renderer.setRenderTarget(pt); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sh;
  }
  const f = small ? 0.5 : 1, dF = 45 / f, dC = 10 / f;
  bake(level(0, FAR.x0, FAR.z0, dF, Math.round(90000 / dF), Math.round(90000 / dF), [180, 700]));
  bake(level(1, CORE.x0, CORE.z0, dC, Math.floor((CORE.nx - 1) * CORE.d / dC), Math.floor((CORE.nz - 1) * CORE.d / dC), [40, 160]));
  const NEAR = 1536, nN = small ? 768 : 1024, near = level(2, 0, 0, NEAR / nN, nN, nN, [5, 24]);
  // the near square follows: centred (to 192 m) on (x, z); true if it moved
  const at = new Vector3(1e9, 0, 0);
  function follow(x, z) {
    if (Math.max(Math.abs(x - at.x), Math.abs(z - at.z)) < 230) return false;
    at.set(Math.round(x / 192) * 192, 0, Math.round(z / 192) * 192);
    near.box.set(at.x - NEAR / 2, at.z - NEAR / 2, NEAR / nN, 0); bake(near); return true;
  }

  // ------------------------------------------------------------------ on the processor: the same land, for feet and roots
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function read(L, x, z) {
    const u = Math.min(L.nx - 1.001, Math.max(0, (x - L.box.x) / L.box.z - 0.5)), v = Math.min(L.nz - 1.001, Math.max(0, (z - L.box.y) / L.box.z - 0.5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * L.nx + i, H = L.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + L.nx] * (1 - a) + H[k + L.nx + 1] * a) * b;
  }
  const inset = (L, x, z) => Math.min(x - L.box.x, z - L.box.y, L.box.x + L.size.x - x, L.box.y + L.size.y - z);
  function height(x, z) {
    const wn = smooth(20, 140, inset(near, x, z)); if (wn >= 1) return read(near, x, z);
    const wc = smooth(20, 600, inset(levels[1], x, z)); let h = wc > 0 ? read(levels[1], x, z) : 0; if (wc < 1) h += (read(levels[0], x, z) - h) * (1 - wc);
    return wn > 0 ? h + (read(near, x, z) - h) * wn : h;
  }
  const uniforms = {
    uHF: { value: levels[0].h.texture }, uHC: { value: levels[1].h.texture }, uHN: { value: near.h.texture },
    uNF: { value: levels[0].n.texture }, uNC: { value: levels[1].n.texture }, uNN: { value: near.n.texture },
    uBF: { value: levels[0].box }, uBC: { value: levels[1].box }, uBN: { value: near.box }, uSF: { value: levels[0].size }, uSC: { value: levels[1].size }, uSN: { value: near.size },
    uWN: { value: near.w.textures[0] }, uWC: { value: levels[1].w.textures[0] }, uRN: { value: near.r.textures[0] }, uRC: { value: levels[1].r.textures[0] }, uKC: { value: levels[1].k.texture }, uNs: { value: half ? 0 : 1 },
  };
  return { height, follow, uniforms, levels, near, lake: { geo: lakeGeo, y: lake.y }, ms: () => performance.now() - t0, dispose() { for (const L of levels) for (const k of ['h', 'n', 'w', 'r', 'k']) L[k]?.dispose(); } };
}

// GLSL: the land's height at p (scene x, z), and the weights of the three squares there
export const LAND_GLSL = /* glsl */`
  precision highp sampler2D;
  uniform sampler2D uHF, uHC, uHN; uniform vec4 uBF, uBC, uBN; uniform vec2 uSF, uSC, uSN;
  ${UNPACK}
  float insetOf(vec4 b, vec2 s, vec2 p) { vec2 a = min(p - b.xy, b.xy + s - p); return min(a.x, a.y); }
  vec2 landW(vec2 p) { return vec2(smoothstep(20.0, 140.0, insetOf(uBN, uSN, p)), smoothstep(20.0, 600.0, insetOf(uBC, uSC, p))); }   // near, core
  float landH(vec2 p) {
    vec2 w = landW(p); if (w.x >= 1.0) return hTex(uHN, uBN, p);
    float h = w.y > 0.0 ? hTex(uHC, uBC, p) : 0.0; if (w.y < 1.0) h = mix(hTex(uHF, uBF, p), h, w.y);
    return w.x > 0.0 ? mix(h, hTex(uHN, uBN, p), w.x) : h;
  }`;
