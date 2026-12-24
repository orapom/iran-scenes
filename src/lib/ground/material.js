// The shader of all grounds, put into a MeshStandardMaterial (a new one or the scene's own), so that lights, shadows, fog and the shared weather work on it as on anything else.
import { DataTexture, MeshStandardMaterial, RGBAFormat, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three';
import { skin } from './bake.js';
import { layout } from './slabs.js';
import { KINDS } from './kinds.js';
import { sunOf } from './sun.js';

const f = (v) => Number(v).toFixed(5), v3 = (c) => `vec3(${c.map(f).join(', ')})`;
let none = null; const empty = () => { if (!none) { none = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat, UnsignedByteType); none.needsUpdate = true; } return none; };
const plans = new Map();

const HEAD = /* glsl */`
  varying vec3 vGdW; uniform sampler2D gdA, gdB, gdN, gdF; uniform vec4 gdBox, gdAt; uniform vec3 gdSun; uniform vec3 gdAmb;
  vec3 gdLean = vec3(0.0); float gdR = 0.9, gdLit = 1.0, gdO = 1.0;
  // a straight ramp: enough where nobody sees its ends, and half the work of a smooth one
  #define ramp(a, b, x) clamp(((x) - (a)) * (1.0 / ((b) - (a))), 0.0, 1.0)
  const mat2 GDA = mat2(0.8, 0.6, -0.6, 0.8), GDB = mat2(0.28, -0.96, 0.96, 0.28);

`;
// the plan's joints, each slab's own piece of the skin
const slabGlsl = (K, S) => /* glsl */`
  vec2 q = p + (abs(fract(p * vec2(0.37, 0.31) + 0.2) - 0.5) - 0.25) * 0.34 + (s2.rg - 0.5) * 0.010;   // (stretched here, drawn together there: the slabs are not whole tenths of a metre)
  vec2 cq = q * 10.0; uvec2 tb = texelFetch(gdT, ivec2(floor(cq)) & 511, 0).rg; uint ta = tb.r, tc = tb.g;
  vec2 sz = vec2(float((ta >> 10u) & 31u), float((ta >> 15u) & 31u)) * 0.1, l = vec2(float(ta & 31u), float((ta >> 5u) & 31u)) * 0.1 + fract(cq) * 0.1; float rn = float(ta >> 20u) / 4096.0; vec3 rk = fract(rn * vec3(17.31, 71.7, 233.1));
  vec3 tone = vec3(float(tc & 255u), float((tc >> 8u) & 255u), float((tc >> 16u) & 255u)) / 127.5; bool up = ((tc >> 24u) & 1u) == 1u; float sawn = float((tc >> 25u) & 1u), rub = float((tc >> 26u) & 7u) / 7.0, flk = float((tc >> 29u) & 7u) / 7.0;
  { if (fw > 0.02) tone = mix(tone, textureLod(gdL, q / 51.2, log2(max(fg * 10.0, 1.0))).rgb * 2.0, smoothstep(0.02, 0.07, fw)); }
  // each a hair out of square and smaller than its place
  vec2 m0 = l - sz * 0.5; l += m0.yx * (rk.xy - 0.5) * vec2(0.012, -0.012);
  // the skin: its own piece of the big sheet, its own direction
  vec2 su = (up ? l.yx : l) + floor(rk.xy * 48.0) * 0.05 + rk.yz * 2.4, dx = (up ? gx.yx : gx) / gdM, dy = (up ? gy.yx : gy) / gdM; su /= gdM;
  vec4 A = textureGrad(gdA, su, dx, dy), B = textureGrad(gdB, su, dx, dy); vec3 c = A.rgb * A.rgb; vec2 lean = B.xy * 2.0 - 1.0; float h = A.a * gdRel, ao = B.z;
  float feet = clamp(F.r * 0.75 + ramp(0.45, 0.75, s1.r) * 0.45, 0.0, 1.0), flat_ = clamp(max(sawn * 0.9, rub * rub * 0.75) + feet * 0.35, 0.0, 0.92), gone = 0.0;
  if (close > 0.0) { vec4 mi = textureLod(gdA, su * 5.37 + 0.31, lod + 2.42); c *= 1.0 + (mi.g - 0.77) * 1.0 * close; lean += (mi.rb - 0.72) * 0.35 * close; }
  // where the worked skin has come away in sheets: smooth, yellower
  if (flk > 0.1) { float cut = 0.90 - flk * 0.50 - 0.05 * feet; gone = smoothstep(cut, cut + max(0.055, fw * 3.0), B.a + (A.g - 0.75) * 0.30) * (1.0 - sawn); flat_ = max(flat_, gone * 0.8); }
  const vec3 mean = ${v3([0.630, 0.552, 0.460])}; c = mix(c, mean, 0.55 * flat_) * (tone * (1.0 - vec3(0.034, 0.089, 0.178) * gone) * (1.0 + sawn * (s3.g - 0.5) * 0.22)); lean *= 1.0 - 0.8 * flat_; ao = mix(ao, 1.0, flat_ * 0.7);
  // the sun in the point's grooves
  if (near > 0.0) { vec2 sl = up ? L.yx : L; float s = 0.0065; float h2 = textureLod(gdA, su + sl * s / gdM, lod).a * gdRel; gdLit = 1.0 - 0.75 * smoothstep(0.0, 0.0009, h2 - h - s * tanA) * near * (1.0 - flat_); }
  if (up) lean = lean.yx;
  // joints: from a hair to 8 mm, waving, in some stretches packed with black dirt, in others smeared with pale mortar, here and there fallen empty
  vec2 e = min(l, sz - l); float jn = 0.0;
  if (min(e.x, e.y) < 0.09 + fw) {   // (nothing of all this in the middle of a slab)
    bvec2 far_ = greaterThan(l, sz * 0.5); vec4 je = fract(rn * vec4(5.7, 13.3, 29.9, 61.3)); vec2 jw = mix(vec2(${f(K.joint[0])}), vec2(${f(K.joint[1])}), vec2(far_.x ? je.x : je.y, far_.y ? je.z : je.w)) * (0.16 + 1.5 * smoothstep(0.46, 0.78, s3.r * 0.55 + s2.r * 0.45)) * 0.6;
    // a smooth border left round the worked middle on some, edges that wander and crumble
    { float bd = step(0.55, je.x) * smoothstep(0.012, 0.0, min(e.x, e.y) - 0.022 - 0.012 * je.y); lean *= 1.0 - 0.7 * bd; c = mix(c, c * 0.5 + 0.5 * mean * tone, bd * 0.7); }
    float ag = A.g - 0.74; e += (ag * 0.013 + (s3.b - 0.5) * 0.010 + (B.a - 0.5) * 0.008) * near; vec2 px = max(fx, vec2(1e-5));
    vec2 cov = clamp((jw - e) / px + 0.5, 0.0, 1.0) * min(vec2(1.0), jw * 2.0 / px + 0.12); jn = max(cov.x, cov.y); float ed = min(e.x, e.y), pale = smoothstep(0.50, 0.62, s2.b * 0.55 + s3.a * 0.45);
    if (near > 0.0) {   // broken corners and nibbled edges, dirt along them, mortar smeared over them
      float cr = e.x + e.y + (rk.z > 0.72 ? 0.0 : 0.2), chip = min(1.0, ramp(0.004, 0.0, cr - 0.075 * rk.x * (0.3 + s3.r + ag * 1.5)) + ramp(0.52, 0.72, s3.g + ag * 0.6) * smoothstep(0.024 * s3.b, 0.0, ed)) * near, soot = smoothstep(0.055, 0.0, ed) * (0.25 + 0.75 * s3.b) * near;
      c *= (1.0 - 0.32 * soot * (1.0 - 0.6 * pale)) * (1.0 - 0.3 * chip); lean += (e.x < e.y ? vec2(far_.x ? 1.0 : -1.0, 0.0) : vec2(0.0, far_.y ? 1.0 : -1.0)) * (ramp(0.007, 0.0, ed) * 0.35 * near);
      c = mix(c, ${v3(K.mortar)} * (0.72 + 0.4 * s3.g), smoothstep(0.022 * s3.a, 0.0, ed + ag * 0.02) * pale * 0.8 * near); }
    c = mix(c, mix(${v3(K.dirt)}, ${v3(K.mortar.map((v) => v * 0.8))}, pale * 0.8) * (0.7 + 0.6 * s3.r), jn * (0.86 - 0.35 * pale)); ao = min(ao, 1.0 - 0.35 * jn); }
  // each lies a little out of level
  lean += (rk.zx - 0.5) * 0.014;
  // dust, damp and use over all of them
  c *= (vec3(0.915, 0.905, 0.895) + vec3(0.13, 0.135, 0.135) * ramp(0.3, 0.7, s1.g * 0.55 + s2.a * 0.45)) * (1.0 - vec3(0.187, 0.204, 0.23) * smoothstep(0.48, 0.72, s2.g * 0.5 + s3.g * 0.4 + (A.g - 0.72) * 0.5)) * (1.0 + vec3(0.018, 0.012, 0.0) * feet);
${K.field ? /* glsl */`  { c *= 1.0 - vec3(0.34, 0.37, 0.41) * min(0.8, F.g * (0.36 + 0.72 * s3.b)); c = mix(c, ${v3(K.dust)} * (0.75 + 0.5 * A.g), min(0.45, F.g * F.g * 0.84 * s2.b)); c *= 1.0 - vec3(0.44, 0.46, 0.49) * min(0.85, F.b * (0.35 + 1.1 * s3.r)); }` : ''}
  gdR = mix(${f(K.rough[0])}, ${f(K.rough[1])}, clamp(feet * 0.6 + rub * 0.4 - gone * 0.3, 0.0, 1.0)); gdR = mix(gdR, 0.96, max(jn, F.g * 0.6));
`;
// earth, lime: one skin without joints; every spot mixes two places of it, chosen by a slow number, the higher grain winning
const looseGlsl = (K, name) => /* glsl */`
  vec2 u0 = GDB * p / gdM; float kq = s1.a * 7.0 + s2.r * 1.5, ki = floor(kq), kf = fract(kq); vec2 dx = GDB * gx * (0.75 / gdM), dy = GDB * gy * (0.75 / gdM), ua = u0 + sin(vec2(3.0, 7.0) * ki) * 0.5, ub = u0 + sin(vec2(3.0, 7.0) * (ki + 1.0)) * 0.5;
  // (two readings only where one passes into the other)
  float w = smoothstep(0.36, 0.64, kf); vec4 A, B; vec2 us = w > 0.5 ? ub : ua; if (w <= 0.0 || w >= 1.0) { A = textureGrad(gdA, us, dx, dy); B = textureGrad(gdB, us, dx, dy); } else { vec4 A1 = textureGrad(gdA, ua, dx, dy), A2 = textureGrad(gdA, ub, dx, dy); w = smoothstep(0.3, 0.7, w + 0.8 * (A2.a - A1.a)); us = w > 0.5 ? ub : ua; A = mix(A1, A2, w); B = mix(textureGrad(gdB, ua, dx, dy), textureGrad(gdB, ub, dx, dy), w); }
  vec3 c = A.rgb * A.rgb; vec2 lean = (B.xy * 2.0 - 1.0) * GDB; float ao = B.z, hs = A.a * gdRel;
  if (near > 0.0) { vec2 sl = GDB * L; float ha = textureLod(gdA, us + sl * 0.008 / gdM, lod).a * gdRel, hb = textureLod(gdA, us + sl * 0.022 / gdM, lod).a * gdRel; gdLit = 1.0 - 0.85 * max(smoothstep(0.0, 0.0016, ha - hs - 0.008 * tanA), smoothstep(0.0, 0.003, hb - hs - 0.022 * tanA)) * near; }
  if (close > 0.0) { vec4 mi = textureLod(gdA, us * 5.37 + 0.31, lod + 2.42); c *= 1.0 + (mi.g - 0.68) * 1.3 * close; lean += (mi.rb - 0.66) * 0.35 * close; }
  float feet = clamp(F.r + smoothstep(0.52, 0.8, s1.r) * 0.3, 0.0, 1.0), side = F.g;
${name === 'earth' ? /* glsl */`
  c = mix(c, vec3(0.425, 0.372, 0.317), 0.95 * smoothstep(0.007, 0.03, fg));   // from the air grit and crust run together
  float lum = dot(c, vec3(0.33)); vec3 dust = ${v3(K.dust)} * (0.93 + 0.14 * s3.r);
  // feet press the grit in and lay dust over it; beside the way it lies loose and darker
  c = mix(c, dust * (0.55 + 0.45 * lum / 0.32), 0.18 + 0.42 * feet); lean *= 1.0 - 0.45 * feet; ao = mix(ao, 1.0, 0.35 * feet);
  c *= (1.0 - ${v3(K.dark.map((v) => 0.9 * (1 - v)))} * ((1.0 - feet) * smoothstep(0.36, 0.70, s1.g * 0.6 + s2.g * 0.3 + s3.g * 0.1))) * (1.0 + (s1.b - 0.5) * 0.26 + (s2.b - 0.5) * 0.12 + (s3.b - 0.5) * 0.06) * (1.0 + vec3(0.03, -0.021, -0.072) * ramp(0.5, 0.75, s1.b * 0.6 + s2.a * 0.4)) * (1.0 - vec3(0.11, 0.127, 0.149) * side);
${K.crack ? `  { float ck = B.a * ${f(K.crack)} * smoothstep(0.38, 0.62, s2.a * 0.6 + s1.r * 0.4 + feet * 0.2); c *= 1.0 - 0.5 * ck; ao *= 1.0 - 0.3 * ck; }` : ''}` : /* glsl */`
  // worn through to the grey bed under it, first where feet and rain go, ragged at the edge
  float th = 0.80 - ${f(K.worn)} * (0.45 * smoothstep(0.3, 0.7, s1.g * 0.4 + s2.g * 0.6) + 0.25 * feet + 0.35 * side), bm = B.a * 0.62 + s3.g * 0.38 + (A.g - 0.72) * 0.95 * near, bare = smoothstep(th - 0.05, th + 0.11 + fw * 2.0, bm), rim = smoothstep(th - 0.10, th - 0.03, bm) * (1.0 - bare);
  c = mix(c, c * ${v3(K.dark)}, bare * 0.72); c *= 1.0 + rim * 0.10 * near; lean *= 1.0 + bare * 0.5; c *= 1.0 + (s2.b - 0.5) * 0.17 + (s3.b - 0.5) * 0.12; c = mix(c, c * vec3(1.05, 0.985, 0.90), smoothstep(0.45, 0.7, s1.b * 0.4 + s2.a * 0.6) * 0.7);
  c = mix(c, ${v3(K.dust)} * (0.8 + 0.4 * A.g), 0.25 * feet * (1.0 - bare)); { float g = clamp(sqrt(side) * 1.5 + smoothstep(0.55, 0.80, s2.g * 0.6 + s3.r * 0.4) * 0.6, 0.0, 1.3) * (0.4 + 0.9 * s3.a); c = mix(c, c * vec3(0.48, 0.47, 0.40), min(0.9, g * smoothstep(0.25, 0.6, 0.35 + g * 0.5 + (A.g - 0.75) * 1.2))); }`}
  // what grows low: dry mats, and this year's green in them, in clumps with bare ground between
${K.field ? /* glsl */`  if (F.a > 0.02) { float g = F.a, gn = s3.a * 0.5 + s3.r * 0.2 + (A.g - 0.2) * 0.35, mat_ = smoothstep(0.62, 0.72, g * 0.42 + gn * 0.72) * smoothstep(0.02, 0.25, g); vec3 gc = mix(${v3(K.grass[0])}, ${v3(K.grass[1])}, ${f(K.green)} * smoothstep(0.3, 0.7, s2.a * 0.5 + s3.g * 0.5)) * (0.55 + 0.9 * B.z * A.g); c = mix(c, gc, mat_ * 0.6); }
  { float w2 = F.b * (0.35 + 1.1 * s3.r); c = mix(c, c * vec3(0.66, 0.63, 0.60), min(0.8, w2)); }` : ''}
  gdR = mix(${f(K.rough[0])}, ${f(K.rough[1])}, feet);
`;

// opts: turn (radians: the laying's own direction), at [x, z] (its start), field (field.js), material (the scene's own, taken over), px, tint [r, g, b], and any number of the kind (kinds.js)
export function groundMaterial(ctx, kind, opts = {}) {
  const K = { ...KINDS[kind], ...opts, slabs: KINDS[kind].slabs && { ...KINDS[kind].slabs, ...opts.slabs } }, R = ctx.renderer, phone = opts.px ? false : typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 500, px = opts.px || (phone ? 1024 : 2048);
  const S = skin(R, K.skin, px), N = skin(R, 'slow', 512), m = opts.material || new MeshStandardMaterial({ roughness: 1, metalness: 0 }); let P = null;
  if (K.slabs) { const k = JSON.stringify(K.slabs); P = plans.get(k); if (!P) plans.set(k, (P = layout(K.slabs))); }
  const F = opts.field, t = opts.turn || 0, at = opts.at || [0, 0];
  const U = { gdA: { value: S.a }, gdB: { value: S.b }, gdN: { value: N.a }, gdF: { value: F ? F.tex : empty() }, gdBox: { value: F ? new Vector4(F.box[0], F.box[1], 1 / (F.box[2] - F.box[0]), 1 / (F.box[3] - F.box[1])) : new Vector4(0, 0, 0, 0) }, gdAt: { value: new Vector4(at[0], at[1], Math.cos(t), Math.sin(t)) }, gdSun: { value: new Vector3(0.4, 0.8, 0.4).normalize() }, gdAmb: opts.ambient || { value: new Vector3() }, ...(P ? { gdT: { value: P.tab }, gdL: { value: P.tone } } : {}) };
  const was = m.onBeforeCompile, key = opts.material ? m.customProgramCacheKey() : '', own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
  const RF = '#include <roughnessmap_fragment>', NF = '#include <normal_fragment_maps>', LF = '#include <lights_fragment_end>';
  m.onBeforeCompile = (sh, r) => { if (own) was.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGdW;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 gw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        gw = instanceMatrix * gw;
      #endif
      vGdW = (modelMatrix * gw).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}${P ? 'uniform highp usampler2D gdT; uniform sampler2D gdL;' : ''}\nconst float gdM = ${f(S.metres)}, gdRel = ${f(S.relief)};`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 pw = vGdW.xz - gdAt.xy, p = vec2(pw.x * gdAt.z - pw.y * gdAt.w, pw.x * gdAt.w + pw.y * gdAt.z); vec2 gx = dFdx(p), gy = dFdy(p), fx = abs(gx) + abs(gy); float fw = max(fx.x, fx.y), fm = min(fx.x, fx.y), fg = sqrt(fw * max(fm, fw * 0.1)), near = 1.0 - smoothstep(0.004, 0.03, fg), close = 1.0 - smoothstep(0.0005, 0.0016, fg), lod = log2(max(fg * ${f(px / S.metres)}, 1.0));   // (the small extra readings take a plain level: a reading with slopes costs much more)
        vec4 F = ${K.field ? 'texture2D(gdF, (vGdW.xz - gdBox.xy) * gdBox.zw)' : 'vec4(0.0)'};
        // metres to tens of metres: each reading bent by the slower one, so that none is ever seen to come round
        vec4 s1 = texture2D(gdN, GDA * p * 0.0163), s2 = texture2D(gdN, GDB * p * 0.071 + s1.gb * 0.45), s3 = mix(texture2D(gdN, GDA * p * 0.61 + s2.ra * 0.3), vec4(0.5), smoothstep(0.03, 0.2, fw));
        float sl0 = max(length(gdSun.xz), 1e-3), tanA = max(gdSun.y, 0.02) / sl0; vec2 L = gdSun.xz / sl0; L = vec2(L.x * gdAt.z - L.y * gdAt.w, L.x * gdAt.w + L.y * gdAt.z);
        ${P ? slabGlsl(K, S) : looseGlsl(K, K.skin)}
        c = c * ${v3(K.tint)} * mix(1.0, ao, 0.75) + ${f(K.sheen)}; gdO = ao;
        diffuseColor.rgb = ${opts.material ? 'c' : 'diffuseColor.rgb * c'}; gdLean = vec3(lean.x * gdAt.z + lean.y * gdAt.w, 0.0, -lean.x * gdAt.w + lean.y * gdAt.z); }`)
      .replace(RF, `${RF}\n roughnessFactor = gdR;`)
      .replace(NF, `{ vec3 gn = mat3(viewMatrix) * gdLean; normal = normalize(normal + gn - dot(gn, normal) * normal); }\n${NF}`)
      .replace(LF, `${LF}\n reflectedLight.directDiffuse *= gdLit; reflectedLight.directSpecular *= gdLit; reflectedLight.indirectDiffuse += gdAmb * diffuseColor.rgb * mix(0.6, 1.0, gdO);`); };
  m.customProgramCacheKey = () => `ground-${kind}-${key}-${JSON.stringify({ ...K, material: 0, field: !!K.field, at: 0, turn: 0, ambient: 0, loose: 0 })}`;
  m.onBeforeRender = (r, scene) => { const l = sunOf(scene); if (l) U.gdSun.value.subVectors(l.position, l.target.position).normalize(); };
  m.userData.ground = { uniforms: U, sun: (d) => U.gdSun.value.copy(d).normalize(), kind }; return m;
}
