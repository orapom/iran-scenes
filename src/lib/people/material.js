// The one material all people share: a physical material (with cloth sheen) whose colour, roughness and sheen come
// per vertex from the person's own colours (packed per instance) by the vertex's slot; the face (eyes, brows, lips,
// nostrils, beard, hairline) and the small print of a light chador are drawn in the fragment shader from the head's
// own coordinates; walking swings legs, arms and cloth in the vertex shader.
// Per instance: iC0 = (skin, hair, top, bottom), iC1 = (shoe, acc, acc2, top roughness): sRGB packed as r*65536+g*256+b;
// iP0 = (walk phase, phase rate rad/s, stride amplitude rad, hip height m); iP1 = (beard 0..1, hair 0..1, female, eye tone).
import { GAIT_GLSL } from './gait.js';
import { MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide, Color } from 'three';

const VERT_HEAD = /* glsl */`
attribute vec2 aSlot; attribute vec3 aFeat; attribute vec4 aSwing;
#ifdef USE_BATCHING
uniform highp sampler2D uPData;
vec4 iC0, iC1, iP0, iP1;
#else
attribute vec4 iC0; attribute vec4 iC1; attribute vec4 iP0; attribute vec4 iP1;
#endif
uniform float uTime;
varying vec3 vCol; varying vec3 vCol2; varying vec4 vMisc; varying vec3 vFeat; varying vec3 vObj; varying vec4 vP1;
vec3 unpackRGB(float f) { f = min(floor(f + 0.5), 16777215.0); float r = floor(f / 65536.0); f -= r * 65536.0; float g = floor(f / 256.0); float b = f - g * 256.0; return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
vec3 fwdRotN(vec3 n, float a) { float c = cos(a), s = sin(a); return vec3(n.x, c * n.y + s * n.z, -s * n.y + c * n.z); }
${GAIT_GLSL}
`;
const VERT_NORMAL = /* glsl */`
#ifdef USE_BATCHING
{
  int id = int(getIndirectIndex(gl_DrawID)), w = textureSize(uPData, 0).x, j = id * 4;
  ivec2 at = ivec2(j % w, j / w);
  iC0 = texelFetch(uPData, at, 0); iC1 = texelFetch(uPData, at + ivec2(1, 0), 0);
  iP0 = texelFetch(uPData, at + ivec2(2, 0), 0); iP1 = texelFetch(uPData, at + ivec2(3, 0), 0);
}
#endif
float pPh = iP0.x + uTime * iP0.y;
pSwing(aSwing, position.z, pPh, iP0.z, iP0.w);
//#gesture
vec3 objectNormal = fwdRotN(vec3(normal), pA1 + pA2 + pA3);
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif
`;
const VERT_BEGIN = /* glsl */`
vec3 transformed = vec3(position);
//#before
transformed = pMove(transformed, aSwing, iP0.w);
if (iP0.z > 0.0) transformed.y += pBobAt(pPh, iP0.z, iP0.w);
vObj = position; vFeat = aFeat; vP1 = iP1;
{
  float slot = aSlot.x;
  float pk = iC0.x, pk2 = -1.0; vec3 col; float rough = 0.55, sheen = 0.0;
  if (slot < 0.5) { rough = 0.52; }
  else if (slot < 1.5) { pk = iC0.y; rough = 0.6; sheen = 0.25; }
  else if (slot < 2.5) { pk = iC0.z; rough = iC1.w; sheen = 0.6; }
  else if (slot < 3.5) { pk = iC0.w; rough = 0.86; sheen = 0.35; }
  else if (slot < 4.5) { pk = iC1.x; rough = 0.42; }
  else if (slot < 5.5) { pk = iC1.y; rough = 0.8; sheen = 0.45; }
  else if (slot < 6.5) { pk = iC1.z; rough = 0.8; sheen = 0.3; }
  else if (slot < 7.5) { pk = -1.0; rough = 0.85; }
  else if (slot < 8.5) { pk = iC1.y; pk2 = iC1.z; rough = 0.82; sheen = 0.45; }
  else if (slot < 10.5) { pk = -1.0; rough = slot < 9.5 ? 0.3 : 0.12; }
  else { pk2 = iC0.y; rough = 0.66; }
  col = pk < 0.0 ? (slot < 7.5 ? vec3(0.03, 0.028, 0.026) : slot < 9.5 ? vec3(0.02) : vec3(0.03, 0.035, 0.045)) : unpackRGB(pk);
  vec3 col2 = pk2 < 0.0 ? col : unpackRGB(pk2);
  vCol = col; vCol2 = col2; vMisc = vec4(slot, aSlot.y, rough, sheen);
}
`;
const FRAG_HEAD = /* glsl */`
varying vec3 vCol; varying vec3 vCol2; varying vec4 vMisc; varying vec3 vFeat; varying vec3 vObj; varying vec4 vP1;
float gEye = 0.0, gFold = -1.0, gSeed = 0.0;
float aas(float e, float x) { float w = fwidth(x) * 0.75 + 1e-5; return smoothstep(e - w, e + w, x); }
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hairline(float th, float fem) {
  float a = abs(th);
  float y = a < 0.7 ? mix(0.064, 0.05, a / 0.7) : a < 1.25 ? mix(0.05, 0.034, (a - 0.7) / 0.55) : a < 1.5 ? mix(0.034, 0.036, (a - 1.25) / 0.25)
    : a < 1.9 ? mix(0.036, -0.025, (a - 1.5) / 0.4) : a < 2.4 ? mix(-0.025, -0.06, (a - 1.9) / 0.5) : mix(-0.06, -0.068, (a - 2.4) / 0.74);
  if (fem > 0.5) y = a < 1.4 ? y + 0.004 : min(y, mix(0.036, -0.13, smoothstep(1.4, 1.9, a)));
  return y;
}
vec3 faceColor(vec3 skin, vec3 hair, vec3 f, vec4 p) {
  float beard = p.x, hairAmt = p.y, fem = p.z;
  vec3 c = skin;
  float ax = abs(f.x), front = smoothstep(0.0, 0.03, f.z);
  // the scalp: hair above the hairline (receding and thinning on top with less hair)
  float th = atan(f.x, f.z);
  float recede = (1.0 - hairAmt) * 0.05 * (1.0 - smoothstep(0.5, 1.7, abs(th)));
  float hm = aas(hairline(th, fem) + recede, f.y);
  hm *= 1.0 - (1.0 - smoothstep(0.0, 0.45, hairAmt)) * smoothstep(0.05, 0.085, f.y + 0.02 * cos(th));
  float tex = 0.78 + 0.22 * hsh(floor(vec2(th * 140.0, f.y * 160.0))) * (0.7 + 0.3 * hsh(floor(vec2(th * 300.0, f.y * 40.0))));
  c = mix(c, hair * tex, hm);
  // brows
  float bx = ax - 0.031, by = f.y - (0.0315 + 0.0035 * (1.0 - (bx / 0.022) * (bx / 0.022)));
  float brow = (1.0 - aas(0.021, abs(bx + 0.002))) * (1.0 - aas(0.0016 + 0.0013 * (1.0 - clamp((bx + 0.02) / 0.04, 0.0, 1.0)), abs(by)));
  c = mix(c, hair * 0.75, brow * 0.85 * front);
  // eyes: an almond between the lids, the iris and pupil, the upper lid's shadow and lashes
  float ex = ax - 0.031, ey = f.y - 0.0115, q = 1.0 - (ex / 0.0128) * (ex / 0.0128);
  float up = 0.0058 * q, lo = -0.0036 * q;
  float inEye = aas(0.0, q) * aas(lo, ey) * (1.0 - aas(up, ey));
  float ir = length(vec2(ex + 0.0006, (ey - 0.0004) * 1.05));
  vec3 iris = mix(vec3(0.075, 0.04, 0.02), vec3(0.16, 0.1, 0.045), p.w);
  vec3 eye = mix(vec3(0.42, 0.39, 0.36), iris, 1.0 - aas(0.0047, ir));
  eye = mix(eye, vec3(0.01), 1.0 - aas(0.0021, ir));
  eye *= 0.5 + 0.5 * smoothstep(up, up - 0.0035, ey);
  c = mix(c, eye, inEye * front);
  float lash = (1.0 - aas(0.0011 + 0.0005 * fem, abs(ey - up - 0.0004))) * aas(0.05, q);
  c = mix(c, vec3(0.02, 0.016, 0.014), lash * front * 0.9);
  c *= 1.0 - 0.12 * exp(-pow(ex / 0.016, 2.0) - pow((ey - 0.009) / 0.006, 2.0)) * front * (1.0 - inEye);   // lid crease shading
  gEye = inEye * front;
  // nostrils
  float nos = 1.0 - aas(0.0026, length(vec2(ax - 0.0082, (f.y + 0.0392) * 1.7)));
  c *= 1.0 - 0.55 * nos * front;
  // lips and the line of the mouth
  float lx = ax / 0.0245, ly = f.y + 0.0525, w = max(0.0, 1.0 - lx * lx);
  float lip = aas(0.0, 1.0 - lx * lx) * aas(-0.0074 * w, ly) * (1.0 - aas(0.0056 * w - 0.0012 * exp(-pow(f.x / 0.0045, 2.0)), ly));
  vec3 lipC = skin * mix(vec3(0.8, 0.6, 0.57), vec3(0.78, 0.5, 0.5), fem);
  c = mix(c, lipC, lip * front);
  c *= 1.0 - 0.55 * (1.0 - aas(0.0008, abs(ly + 0.0006))) * aas(0.0, 1.0 - lx * lx * 0.9) * front;
  // a little warmth on the cheeks
  c *= mix(vec3(1.0), vec3(1.04, 0.97, 0.95), exp(-pow((ax - 0.045) / 0.02, 2.0) - pow((f.y + 0.02) / 0.02, 2.0)) * front);
  // beard and moustache
  if (beard > 0.01) {
    float zone = smoothstep(-0.026, -0.04, f.y + 0.034 * smoothstep(0.03, 0.07, ax)) * smoothstep(-0.05, -0.02, f.z);
    zone *= 1.0 - smoothstep(0.0, 0.004, f.y - 0.0 + 0.0) * 0.0;
    float must = (1.0 - aas(0.0045, abs(f.y + 0.0425))) * (1.0 - aas(0.027, ax)) * front;
    float m = max(zone * (1.0 - lip), must) * (1.0 - inEye);
    float stub = hsh(floor(f.xy * 1400.0 + f.z * 300.0));
    float full = smoothstep(0.35, 0.9, beard);
    c = mix(c, mix(mix(c * 0.7, hair, 0.55), hair * (0.8 + 0.3 * stub), full), m * mix(0.45 + 0.3 * stub, 0.95, full) * smoothstep(0.0, 0.3, beard));
  }
  return c;
}
vec3 printColor(vec3 base, vec3 motif, vec3 o) {
  vec2 q = vec2(o.x * 0.8 + o.z * 0.6, o.y) / 0.034;
  q.x += floor(q.y) * 0.5;
  vec2 cell = floor(q), f = fract(q) - 0.5;
  float h = hsh(cell);
  float r = length(f), a = atan(f.y, f.x);
  float petal = 0.2 + 0.09 * cos(5.0 * a + h * 6.28);
  float m = (1.0 - aas(petal, r)) * step(0.3, h);
  float dot2 = 1.0 - aas(0.06, length(f - vec2(0.35, 0.3)));
  vec3 c = mix(base, motif, m * 0.8);
  c = mix(c, motif * 0.7, dot2 * 0.6);
  c = mix(c, base * 0.85, (1.0 - aas(0.05, r)) * m);
  return c;
}
`;
// folds of cloth finer than the mesh: long ones that hang from the shoulders and hips, slanting ones over the body
// (only with the option `folds`): a height in metres
const FRAG_FOLDS = /* glsl */`
float fHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(fHash(i), fHash(i + vec3(1, 0, 0)), f.x), mix(fHash(i + vec3(0, 1, 0)), fHash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(fHash(i + vec3(0, 0, 1)), fHash(i + vec3(1, 0, 1)), f.x), mix(fHash(i + vec3(0, 1, 1)), fHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float foldH(vec3 o, float seed) {   // 0 in the valleys, 1 on the ridges
  vec2 d = o.xz / (length(o.xz) + 0.03); float up = smoothstep(0.75, 1.0, o.y), a = fNoise(vec3(d * 1.6 + seed, o.y * 1.7));
  float hang = fNoise(vec3(d * 4.0 + a * 1.6 + seed * 3.0, o.y * 0.9 + seed)), slant = fNoise(vec3(d * 2.3 + seed * 5.0, o.y * 9.0 + d.x * 5.5 + a * 3.0));
  hang = 1.0 - abs(2.0 * hang - 1.0); slant = 1.0 - abs(2.0 * slant - 1.0);
  return mix(hang * hang * (3.0 - 2.0 * hang), 0.45 * hang + 0.55 * slant, up);
}
`;
const FRAG_FOLD_NORMAL = /* glsl */`
#include <normal_fragment_maps>
if (gFold >= 0.0) { vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); det *= float(gl_FrontFacing) * 2.0 - 1.0;
  vec3 e = vec3(0.004, 0.0, 0.0), gr = (vec3(foldH(vObj + e, gSeed), foldH(vObj + e.yxz, gSeed), foldH(vObj + e.yzx, gSeed)) - gFold) * (0.014 / e.x * (1.0 - 0.7 * smoothstep(1.3, 1.45, vObj.y)));
  vec2 dh = vec2(dot(gr, dFdx(vObj)), dot(gr, dFdy(vObj))); vec3 g = sign(det) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(det) * normal + clamp(g, -abs(det), abs(det))); }
`;
const FRAG_COLOR = /* glsl */`
#include <color_fragment>
{
  vec3 alb = vCol; float slot = vMisc.x;
  if (slot > 10.5) alb = faceColor(vCol, vCol2, vFeat, vP1);
  else if (slot > 7.5 && slot < 8.5) alb = printColor(vCol, vCol2, vObj);
  else if (slot > 1.5 && slot < 6.5) alb *= 0.94 + 0.06 * hsh(floor(vObj.xy * 420.0 + vObj.z * 97.0));   // the weave
  #ifdef PEOPLE_FOLDS
  if ((slot > 1.5 && slot < 3.5) || (slot > 4.5 && slot < 5.5) || (slot > 7.5 && slot < 8.5)) { gSeed = floor(vP1.w * 64.0) * 0.11; gFold = foldH(vObj, gSeed); alb *= mix(0.74, 1.04, smoothstep(0.05, 0.62, gFold)); }
  #endif
  diffuseColor.rgb = alb * mix(1.0, vMisc.y, 0.9);
}
`;

// folds: also the fine folds of the clothes, drawn per pixel (for people seen from close; off by default)
export function peopleMaterial(far = false, shared = null, { folds = false } = {}) {
  const uniforms = shared || { uTime: { value: 0 }, uFill: { value: new Color(0, 0, 0) } };
  const m = far ? new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, side: DoubleSide })
    : new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new Color(0.3, 0.3, 0.3), side: DoubleSide });
  if (folds) m.defines = { ...m.defines, PEOPLE_FOLDS: 1 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime; sh.uniforms.uFill = uniforms.uFill; if (m.userData.pdata) sh.uniforms.uPData = m.userData.pdata;
    sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <beginnormal_vertex>', VERT_NORMAL).replace('#include <begin_vertex>', VERT_BEGIN);
    sh.fragmentShader = FRAG_HEAD + (folds ? FRAG_FOLDS : '') + 'uniform vec3 uFill;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <normal_fragment_maps>', folds ? FRAG_FOLD_NORMAL : '#include <normal_fragment_maps>')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(vMisc.z, 0.18, gEye);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vMisc.x > 9.5 && vMisc.x < 10.5) totalEmissiveRadiance += vec3(0.42, 0.5, 0.62) * 0.55;\ntotalEmissiveRadiance += diffuseColor.rgb * uFill;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nmaterial.sheenColor = vec3(vMisc.w * 0.32) * (0.6 + 0.4 * diffuseColor.rgb / max(0.04, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))));\n#endif');
  };
  m.customProgramCacheKey = () => ((far ? 'people-far-v2' : 'people-v2') + (folds ? 'f' : ''));
  m.userData.uniforms = uniforms;
  return m;
}
