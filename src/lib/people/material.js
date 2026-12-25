// The one material all people share: a physical material (with cloth sheen) whose colour, roughness and sheen come
// per vertex from the person's own colours (packed per instance) by the vertex's slot; the face (eyes, brows, lips,
// nostrils, beard, hairline) and the small print of a light chador are drawn in the fragment shader from the head's
// own coordinates; walking swings legs, arms and cloth in the vertex shader.
// Per instance: iC0 = (skin, hair, top, bottom), iC1 = (shoe, acc, acc2, top roughness): sRGB packed as r*65536+g*256+b;
// (the last also carries the prints, whole numbers to 15, and how far under a roof someone is, in sixteens: option indoors);
// iP0 = (walk phase, phase rate rad/s, stride amplitude rad (+ 1: shoulders and head turn too; below 0: how someone stands, stance.js), hip height m); iP1 = (beard 0..1, hair 0..1, female, eye tone).
import { GAIT_GLSL } from './gait.js';
import { STANCE_GLSL } from './stance.js';
import { MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide, Color, ShaderChunk, Vector2 } from 'three';

// (also for the draped figures: draped/material.js)
export const UNPACK_GLSL = /* glsl */`vec3 unpackRGB(float f) { f = min(floor(f + 0.5), 16777215.0); float r = floor(f / 65536.0); f -= r * 65536.0; float g = floor(f / 256.0); float b = f - g * 256.0; return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }`;
export const FACE_GLSL = /* glsl */`// each person's own face on the shared head: nose, jaw, cheeks, chin, brow a few millimetres fuller or flatter, and a full beard's thickness
float pHash(float n) { return fract(sin(n) * 43758.5453) * 2.0 - 1.0; }
float pFace(vec3 f, vec4 p) {
  if (dot(f, f) < 1e-6 || f.z < -0.03) return 0.0; float n = floor(p.w * 97.0) * 1.37 + 1.0, ax = abs(f.x), fr = smoothstep(0.0, 0.03, f.z), d = 0.0;
  d += 0.0019 * pHash(n) * exp(-pow(ax / 0.013, 2.0) - pow((f.y + 0.020) / 0.018, 2.0)) + 0.0014 * pHash(n + 2.0) * exp(-pow((ax - 0.013) / 0.006, 2.0) - pow((f.y + 0.033) / 0.007, 2.0));
  d += 0.0014 * pHash(n + 3.0) * exp(-pow(ax / 0.008, 2.0) - pow((f.y - 0.002) / 0.012, 2.0));
  d += 0.0042 * pHash(n + 4.0) * smoothstep(0.032, 0.05, ax) * exp(-pow((f.y + 0.066) / 0.026, 2.0)) + 0.0034 * pHash(n + 5.0) * exp(-pow((ax - 0.044) / 0.02, 2.0) - pow((f.y + 0.028) / 0.022, 2.0));
  d += 0.0036 * pHash(n + 6.0) * exp(-pow(ax / 0.018, 2.0) - pow((f.y + 0.094) / 0.012, 2.0)) + 0.0014 * pHash(n + 7.0) * exp(-pow((ax - 0.024) / 0.022, 2.0) - pow((f.y - 0.032) / 0.008, 2.0));
  float ch = mix(-0.044, -0.014, smoothstep(0.028, 0.066, ax)), z = smoothstep(ch + 0.01, ch - 0.028, f.y) * (1.0 - (1.0 - smoothstep(0.018, 0.034, ax)) * smoothstep(-0.088, -0.070, f.y));
  // broader or narrower at the cheekbones and temples, a heavier or flatter brow, deeper or shallower eyes
  d += 0.0024 * pHash(n + 8.0) * smoothstep(0.045, 0.066, ax) * exp(-pow((f.y + 0.004) / 0.04, 2.0)) + (0.0016 * pHash(n + 9.0) - 0.0016 * mod(p.z, 2.0)) * exp(-pow((f.y - 0.027) / 0.007, 2.0) - pow(ax / 0.045, 2.0)) - 0.0012 * (0.5 + 0.5 * pHash(n + 10.0)) * exp(-pow((ax - 0.031) / 0.014, 2.0) - pow((f.y + 0.008) / 0.008, 2.0));
  d += mod(p.z, 2.0) * (-0.0026 * smoothstep(0.03, 0.05, ax) * exp(-pow((f.y + 0.066) / 0.024, 2.0)) - 0.0012 * exp(-pow(ax / 0.022, 2.0) - pow((f.y + 0.096) / 0.012, 2.0)) + 0.0011 * exp(-pow((ax - 0.044) / 0.016, 2.0) - pow((f.y + 0.02) / 0.016, 2.0)) - 0.0010 * exp(-pow(ax / 0.011, 2.0) - pow((f.y + 0.02) / 0.02, 2.0)));   // women: a finer jaw and chin, fuller cheeks, a smaller nose, no brow ridge
  d += 0.0010 * max(0.0, pHash(n + 12.0)) * exp(-pow((ax - 0.040) / 0.014, 2.0) - pow((f.y + 0.022) / 0.012, 2.0));   // a smile lifts the cheeks
  return (p.z > 3.5 ? 0.8 : 1.75) * d * fr * smoothstep(-0.135, -0.112, f.y) + smoothstep(0.45, 1.0, p.x) * z * (0.0034 + 0.004 * exp(-pow(ax / 0.03, 2.0)) * smoothstep(-0.07, -0.1, f.y)) * smoothstep(-0.03, 0.01, f.z) * smoothstep(-0.128, -0.110, f.y) * step(aSlot.x, 11.25);
}
// one looks grave, another smiles a little: the corners of the mouth and the brows, by person (metres in the head's own frame, on a face that looks along +z)
vec3 pMood(vec3 f, vec4 p) {
  if (f.z < 0.02) return vec3(0.0); float n = floor(p.w * 97.0) * 1.37 + 1.0, s = pHash(n + 12.0), b = pHash(n + 13.0), ax = abs(f.x), sx = sign(f.x), c = exp(-pow((ax - 0.0265) / 0.012, 2.0) - pow((f.y + 0.063) / 0.011, 2.0)), w = exp(-pow((ax - 0.030) / 0.022, 2.0) - pow((f.y - 0.029) / 0.007, 2.0));
  s = s > 0.0 ? s : 0.5 * s; vec3 o = vec3(0.0);
  // the build of the face: longer or shorter below the nose, a longer or shorter nose, eyes wider apart or closer, larger or smaller, a wider or narrower mouth
  o.y -= 0.0042 * pHash(n + 14.0) * smoothstep(-0.03, -0.095, f.y) * smoothstep(-0.17, -0.118, f.y);
  o.y -= 0.0030 * pHash(n + 15.0) * exp(-pow(ax / 0.020, 2.0) - pow((f.y + 0.034) / 0.013, 2.0));
  { float g = exp(-pow((ax - 0.0318) / 0.017, 2.0) - pow((f.y - 0.011) / 0.014, 2.0)), z = 0.10 * pHash(n + 17.0); o.x += sx * g * (0.0014 * pHash(n + 16.0) + z * (ax - 0.0318)); o.y += g * z * (f.y - 0.011); }
  o.x += f.x * 0.10 * pHash(n + 18.0) * exp(-pow((f.y + 0.063) / 0.012, 2.0)) * (1.0 - smoothstep(0.03, 0.05, ax));
  return o + vec3(sx * c * 0.0024 * max(s, 0.0), c * 0.0036 * s + w * 0.0016 * b * (0.6 + 0.4 * smoothstep(0.045, 0.01, ax)), -c * 0.0016 * max(s, 0.0));
}
vec3 fwdRotN(vec3 n, float a) { float c = cos(a), s = sin(a); return vec3(n.x, c * n.y + s * n.z, -s * n.y + c * n.z); }`;

const VERT_HEAD = /* glsl */`
attribute vec2 aSlot; attribute vec3 aFeat; attribute vec4 aSwing;
#ifdef USE_BATCHING
uniform highp sampler2D uPData;
vec4 iC0, iC1, iP0, iP1;
#else
attribute vec4 iC0; attribute vec4 iC1; attribute vec4 iP0; attribute vec4 iP1;
#endif
uniform float uTime;
varying vec3 vCol; varying vec3 vCol2; varying vec4 vMisc; varying vec3 vFeat; varying vec3 vObj; varying vec4 vP1; varying vec4 vInk;
#ifdef PEOPLE_ROOF
uniform vec2 uRoof; varying vec2 vRoof;
#endif
${UNPACK_GLSL}
${FACE_GLSL}
${GAIT_GLSL}${STANCE_GLSL}`;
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
pStance(iP0, iP1, position.y, uTime);
pSwing(aSwing, position.z, pPh, pA, iP0.w); pArms(aSwing, iP0.x);
//#gesture
vec3 objectNormal = fwdRotN(vec3(normal), pA1 + pA2 + pA3); if (pLive > 0.5) objectNormal = pTurn(objectNormal);
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif
`;
const VERT_BEGIN = /* glsl */`
vec3 transformed = vec3(position);
//#before
if (aSlot.x > 10.5) { transformed += normalize(mix(normal, vec3(0.0, 0.0, 1.0), step(0.03, aFeat.z) * exp(-pow(aFeat.x / 0.015, 2.0) - pow((aFeat.y + 0.02) / 0.03, 2.0)))) * pFace(aFeat, iP1);   // (the nose grows forward, its sides do not close in)
  if (dot(aFeat, aFeat) > 1e-6) { vec3 m = pMood(aFeat, iP1); transformed += m; } }
transformed = pMove(transformed, aSwing, iP0.w);
transformed = pStand(transformed, iP0.w);
if (pA > 0.0) transformed.y += pBobAt(pPh, pA, iP0.w);
if (aSwing.y > 7.7 && aSwing.y < 8.3) { float q = aSwing.x * sin(iP0.x + uTime * aSwing.w); if (aSwing.z > 0.5) transformed.y += q; else transformed.z += q; }   // hands at work
vObj = position; vFeat = aFeat; vP1 = iP1;
{
  float slot = aSlot.x, ink = iC1.w;
  #ifdef PEOPLE_ROOF
  { float in_ = floor(ink / 16.0); ink -= in_ * 16.0; vRoof = mix(vec2(1.0), uRoof, in_ / 15.0); }
  #endif
  float pk = iC0.x, pk2 = -1.0; vec3 col; float rough = 0.55, sheen = 0.0;
  if (slot < 0.5) { rough = 0.52; }
  else if (slot < 1.5) { pk = iC0.y; rough = 0.6; sheen = 0.25; }
  else if (slot < 2.5) { pk = iC0.z; pk2 = iC0.x; rough = fract(ink); sheen = 0.6; }
  else if (slot < 3.5) { pk = iC0.w; rough = 0.86; sheen = 0.35; }
  else if (slot < 4.5) { pk = iC1.x; rough = slot > 4.2 ? 0.92 : 0.62; sheen = slot > 4.2 ? 0.35 : 0.0; }
  else if (slot < 5.5) { pk = iC1.y; pk2 = iC0.z; rough = 0.8; sheen = 0.45; }
  else if (slot < 6.5) { pk = iC1.z; rough = 0.8; sheen = 0.3; }
  else if (slot < 7.5) { pk = -1.0; rough = slot < 6.7 ? 0.62 : slot > 7.2 ? 0.34 : 0.85; }
  else if (slot < 8.5) { pk = iC1.y; pk2 = iC1.z; rough = 0.82; sheen = 0.45; }
  else if (slot < 10.5) { pk = -1.0; rough = slot < 9.5 ? 0.3 : 0.12; }
  else { pk2 = iC0.y; rough = 0.66; }
  col = pk < 0.0 ? (slot < 6.7 ? vec3(0.085, 0.040, 0.022) : slot < 6.9 ? vec3(0.27, 0.145, 0.062) : slot > 7.2 && slot < 7.4 ? vec3(0.46, 0.31, 0.13) : slot < 7.5 ? vec3(0.03, 0.028, 0.026) : slot < 9.5 ? vec3(0.02) : vec3(0.03, 0.035, 0.045)) : unpackRGB(pk);
  if (slot < 0.5 || slot > 10.5) col = mix(col, vec3(dot(col, vec3(0.3, 0.6, 0.1))), 0.26);   // (skins picked from sunlit photos are too orange)
  vec3 col2 = pk2 < 0.0 ? col : unpackRGB(pk2); if (slot > 1.5 && slot < 2.5) col2 = mix(col2, vec3(dot(col2, vec3(0.3, 0.6, 0.1))), 0.26);   // (the throat in a shirt's opening, like the face)
  vCol = col; vCol2 = col2; vInk = vec4(ink > 1.0 ? unpackRGB(iC1.z) : vec3(0.0), floor(ink)); vMisc = vec4(slot, aSlot.y, rough, sheen);
}
`;
const FRAG_HEAD = /* glsl */`
varying vec3 vCol; varying vec3 vCol2; varying vec4 vMisc; varying vec3 vFeat; varying vec3 vObj; varying vec4 vP1; varying vec4 vInk;
float gHair = 0.0, gEye = 0.0, gSkin = 0.0, gFold = -1.0, gSeed = 0.0, gKeep = 1.0, gAmp = 1.0; vec2 gFoldD = vec2(0.0); vec3 gCl;   // gCl: where on the cloth (cloth.js)
float aas(float e, float x) { float w = fwidth(x) * 0.75 + 1e-5; return smoothstep(e - w, e + w, x); }
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gRough = -1.0, gNeck = 0.0;   // gNeck: 1 on the neck, which is painted with the face
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
// the same places as head.js
float ln(float a, float a0, float y0, float a1, float y1) { return mix(y0, y1, clamp((a - a0) / (a1 - a0), 0.0, 1.0)); }
float hairline(float th, float fem) {
  float a = abs(th), y = a < 0.75 ? (a < 0.45 ? ln(a, 0.0, 0.074, 0.45, 0.076) : ln(a, 0.45, 0.076, 0.75, 0.070)) : a < 1.18 ? (a < 0.98 ? ln(a, 0.75, 0.070, 0.98, 0.052) : ln(a, 0.98, 0.052, 1.18, 0.036))
    : a < 1.45 ? (a < 1.32 ? ln(a, 1.18, 0.036, 1.32, 0.004) : ln(a, 1.32, 0.004, 1.45, -0.012)) : a < 1.72 ? (a < 1.56 ? ln(a, 1.45, -0.012, 1.56, 0.008) : ln(a, 1.56, 0.008, 1.72, 0.022))
    : a < 2.3 ? (a < 1.95 ? ln(a, 1.72, 0.022, 1.95, -0.012) : ln(a, 1.95, -0.012, 2.3, -0.052)) : ln(a, 2.3, -0.052, 3.1416, -0.066);
  if (fem > 0.5) y = a < 1.4 ? max(y, 0.02) + 0.004 : min(y, mix(0.036, -0.13, smoothstep(1.4, 1.9, a)));
  return y;
}
float strands(vec3 f, float th) { vec2 a = vec2(f.z * 620.0 + f.x * 130.0, f.x * 55.0), b = vec2(th * 62.0 + f.y * 60.0, f.y * 45.0); return mix(vn(b) * 0.6 + vn(b * vec2(2.7, 1.3) + 5.0) * 0.4, vn(a) * 0.6 + vn(a * vec2(2.7, 1.3) + 5.0) * 0.4, smoothstep(0.045, 0.085, f.y)); }
// where a beard grows: 1 inside (cheek line from the sideburn to the corner of the mouth, moustache, chin and under the jaw)
float beardZone(vec3 f) {
  float ax = abs(f.x), cheek = -0.050 + 0.045 * pow(clamp((ax - 0.024) / 0.046, 0.0, 1.0), 1.7), z = smoothstep(cheek + 0.016, cheek - 0.022, f.y) * smoothstep(-0.03, 0.004, f.z);
  z *= smoothstep(0.80, 1.12, length(vec2(ax / 0.0262, (f.y + 0.0632) / 0.0092)));   // the mouth is bare
  z = max(z * (1.0 - smoothstep(0.0, 0.004, f.y + 0.0405) * step(ax, 0.03)), 0.0);
  float must = smoothstep(-0.0605, -0.0565, f.y + 14.0 * ax * ax * 0.35) * (1.0 - smoothstep(-0.0465, -0.0415, f.y + 9.0 * ax * ax)) * (1.0 - smoothstep(0.022, 0.033, ax)) * step(0.02, f.z) * (0.72 + 0.28 * smoothstep(0.001, 0.005, ax));
  float drop = (1.0 - smoothstep(0.004, 0.008, abs(ax - 0.0295 - 0.12 * (-0.055 - f.y)))) * smoothstep(-0.085, -0.075, f.y) * (1.0 - smoothstep(-0.056, -0.05, f.y)) * step(0.0, f.z);
  return clamp(max(z, max(must, drop * 0.8)), 0.0, 1.0) * mix(1.0, 0.7 * smoothstep(-0.140, -0.112, f.y) * smoothstep(0.004, 0.034, f.z), gNeck);   // it thins out on the throat
}
vec3 faceColor(vec3 skin, vec3 hair, vec3 f, vec4 p) {
  float age = floor(p.z * 0.5 + 0.01), old = step(0.5, age) * step(age, 1.5), kid = step(1.5, age), beard = p.x, hairAmt = p.y, fem = p.z - 2.0 * age, ax = abs(f.x), front = smoothstep(0.0, 0.03, f.z), px = length(fwidth(f)) + 1e-6, det = 1.0 - smoothstep(0.0008, 0.0025, px), id = floor(p.w * 97.0);
  vec3 c = skin; float rough = 0.6;
  // the skin: blotches, warmer cheeks, nose and ears, darker round the eyes, a shaven jaw
  float blot = vn(vec2(atan(f.x, f.z) * 0.08, f.y) * 90.0 + id) * 0.6 + vn(vec2(atan(f.x, f.z) * 0.08, f.y) * 260.0 + id) * 0.4;
  c *= mix(vec3(0.95, 0.93, 0.92), vec3(1.04, 1.03, 1.02), blot);
  { float hue = hsh(vec2(id, 11.0)) - 0.5, big = vn(f.xy * 34.0 + vec2(f.z * 20.0, id)); c *= vec3(1.0 + 0.05 * hue, 1.0 - 0.015 * hue, 1.0 - 0.09 * hue) * mix(vec3(0.96, 0.94, 0.93), vec3(1.04, 1.035, 1.03), big);   // no two skins alike, and none even
    c *= 1.0 - 0.10 * det * smoothstep(0.62, 0.95, vn(vec2(atan(f.x, f.z) * 0.08, f.y) * 900.0)); }   // pores
  float warm = exp(-pow((ax - 0.046) / 0.02, 2.0) - pow((f.y + 0.018) / 0.018, 2.0)) + 0.9 * exp(-pow(ax / 0.014, 2.0) - pow((f.y + 0.028) / 0.013, 2.0));
  c *= mix(vec3(1.0), vec3(1.05, 0.93, 0.90), warm * front);
  float sock = exp(-pow((ax - 0.030) / 0.017, 2.0) - pow((f.y - 0.010) / 0.0125, 2.0)); c *= mix(vec3(1.0), vec3(0.86, 0.79, 0.77), sock * front * mix(0.8, 0.45, fem));
  rough = mix(rough, 0.52, exp(-pow(ax / 0.02, 2.0)) * front); c *= 1.0 - 0.04 * det * step(0.82, hsh(floor(f.xy * 1500.0)));
  { float o = 0.30 * exp(-pow((ax - 0.021) / 0.010, 2.0) - pow((f.y - 0.013) / 0.010, 2.0)) + 0.20 * exp(-pow((ax - 0.017) / 0.0055, 2.0)) * smoothstep(0.012, -0.004, f.y) * smoothstep(-0.042, -0.034, f.y)
      + 0.32 * exp(-pow((f.y + 0.0425) / 0.0042, 2.0)) * (1.0 - smoothstep(0.010, 0.019, ax)) + 0.26 * exp(-pow((f.y + 0.0785) / 0.0050, 2.0)) * (1.0 - smoothstep(0.010, 0.026, ax)) + 0.20 * exp(-pow((ax - 0.029) / 0.005, 2.0) - pow((f.y + 0.063) / 0.007, 2.0));
    c *= mix(vec3(1.0), vec3(0.42, 0.27, 0.23), min(1.0, o * front)); c *= mix(vec3(1.0), vec3(0.70, 0.60, 0.57), gNeck * smoothstep(-0.165, -0.115, f.y) * smoothstep(-0.02, 0.02, f.z)); }
  float bz = beardZone(f); if (fem < 0.5) c = mix(c, c * vec3(0.80, 0.82, 0.84), bz * 0.45 * smoothstep(0.02, 0.2, beard + 0.12));
  // eyes: the lids' opening, white, iris with a dark ring, pupil, the upper lid's shade, lashes
  float ex = ax - 0.0318, side = ex / 0.0142, q = 1.0 - side * side, tilt = 0.05 * ex;
  float ey = f.y - 0.0108 - tilt, up = 0.0051 * pow(max(q, 0.0), 0.75), lo = -0.0040 * pow(max(q, 0.0), 0.9);
  float inEye = aas(0.0, q) * aas(lo, ey) * (1.0 - aas(up, ey)) * front;
  float look = (hsh(vec2(id, 3.0)) - 0.5) * 0.0036; vec2 e2 = vec2(f.x - sign(f.x) * 0.0316 - look, ey - 0.0009); float ir = length(e2), ang = atan(e2.y, e2.x);
  vec3 iris = mix(vec3(0.045, 0.022, 0.010), vec3(0.12, 0.065, 0.026), p.w) * (0.75 + 0.5 * vn(vec2(ang * 9.0, ir * 500.0)));
  vec3 eye = mix(vec3(0.46, 0.42, 0.385), vec3(0.40, 0.27, 0.24), smoothstep(0.55, 1.0, abs(side)) * 0.7);
  eye = mix(eye, iris, 1.0 - aas(0.0058, ir)); eye *= 1.0 - 0.6 * smoothstep(0.0046, 0.0057, ir) * (1.0 - aas(0.0058, ir)); eye = mix(eye, vec3(0.004), 1.0 - aas(0.0022, ir));
  eye *= 0.30 + 0.70 * smoothstep(0.0, 0.0038, up - ey);
  c = mix(c, vec3(0.42, 0.2, 0.17), (1.0 - aas(0.0016, length(vec2(ex + 0.0132, ey + 0.0004)))) * front * 0.6);
  c = mix(c, eye, inEye); gEye = inEye;
  float open = aas(0.02, q) * front;
  c = mix(c, vec3(0.018, 0.013, 0.011), (1.0 - aas(0.00075 + 0.0005 * fem, abs(ey - up - 0.0002))) * open * 0.92);
  c *= 1.0 - 0.25 * (1.0 - aas(0.0005, abs(ey - lo + 0.0002))) * open;
  c *= 1.0 - 0.34 * exp(-pow((ey - up - 0.0040 - 0.0006 * side) / 0.0009, 2.0)) * smoothstep(0.0, 0.35, q) * front;   // the fold over the lid
  // age: lines on the forehead, at the eyes' corners, from nose to mouth, under the eyes; spots
  if (old > 0.5) {
    float w = 0.0; for (int i = 0; i < 3; i++) w += (1.0 - smoothstep(0.0002, 0.0013, abs(f.y - 0.044 - 0.0075 * float(i) - 0.0016 * sin(f.x * 95.0 + float(i) * 2.0 + id)))) * (1.0 - smoothstep(0.03, 0.046, ax)) * 0.7;
    for (int i = 0; i < 3; i++) { float a = float(i) - 1.0; w += (1.0 - smoothstep(0.0002, 0.0011, abs(ey - a * (ax - 0.044) * 0.45 - a * 0.0008))) * smoothstep(0.046, 0.049, ax) * (1.0 - smoothstep(0.055, 0.062, ax)) * 0.7; }
    float nl = 0.0205 + 0.36 * (-0.034 - f.y); w += (1.0 - smoothstep(0.0003, 0.0022, abs(ax - nl))) * smoothstep(-0.066, -0.058, f.y) * (1.0 - smoothstep(-0.034, -0.029, f.y)) * 0.9;
    w += (1.0 - smoothstep(0.0003, 0.0016, abs(ey + 0.0105 - 0.004 * side * side))) * (1.0 - smoothstep(0.7, 1.1, abs(side))) * 0.8 + (1.0 - smoothstep(0.0003, 0.0014, abs(ey + 0.0068 - 0.0025 * side * side))) * (1.0 - smoothstep(0.6, 1.0, abs(side))) * 0.6;
    c *= 1.0 - 0.36 * min(w, 1.0) * front; c = mix(c, c * vec3(0.72, 0.6, 0.5), 0.42 * smoothstep(0.70, 0.96, vn(f.xy * 95.0 + f.z * 40.0 + id) * (0.8 + 0.3 * vn(f.xy * 420.0))));
  }
  // brows: hairs, thicker toward the nose
  float bx = (ax - 0.0105) / 0.041, arch = 0.0288 + 0.0055 * sin(clamp(bx, 0.0, 1.0) * 2.5) - 0.002 * bx, bw = mix(0.0047, 0.0017, smoothstep(0.35, 1.0, bx)) * mix(1.0, 0.68, max(fem, kid)) * (0.85 + 0.4 * hsh(vec2(id, 7.0))) * smoothstep(-0.06, 0.10, bx);
  float br = (1.0 - smoothstep(bw * 0.35, bw * 1.25, abs(f.y - arch))) * step(0.0, bx + 0.06) * (1.0 - smoothstep(0.88, 1.0, bx));
  float hs = vn(vec2(f.x * sign(f.x) * 700.0 - f.y * 900.0, f.y * 260.0 + id)); br *= mix(0.8, smoothstep(0.12, 0.6, hs + br * 0.55), det);
  c = mix(c, mix(hair * 0.8, c * 0.4, 0.22), br * mix(0.62, 0.85, smoothstep(0.0, 0.3, bx)) * front);
  // nostrils, lips
  float nos = 1.0 - smoothstep(0.0016, 0.0034, length(vec2((ax - 0.0078) * 0.75, (f.y + 0.0382) * 1.5 + 0.12 * (ax - 0.0078)))); c *= 1.0 - 0.72 * nos * front;
  c *= 1.0 - 0.16 * exp(-pow((f.y + 0.0415) / 0.0022, 2.0) - pow(ax / 0.014, 2.0)) * front;
  float lx = ax / 0.0262, lw = max(0.0, 1.0 - lx * lx), mid = f.y + 0.0625 - 0.0012 * lx * lx, bow = 0.0012 * exp(-pow(ax / 0.0038, 2.0)) - 0.0008 * exp(-pow((ax - 0.007) / 0.005, 2.0));
  float lipU = 0.0066 * pow(lw, 0.8) - bow, lipL = -0.0088 * pow(lw, 0.62), lip = smoothstep(-0.0008 - px, 0.0008 + px, mid - lipL) * (1.0 - smoothstep(-0.0007 - px, 0.0007 + px, mid - lipU)) * step(0.0, 1.0 - lx * lx) * front;
  vec3 lipC = skin * mix(vec3(0.83, 0.62, 0.60), vec3(0.86, 0.54, 0.54), fem) * (0.92 + 0.12 * vn(vec2(f.x * 1400.0, f.y * 200.0))); c = mix(c, lipC, lip * mix(0.7, 0.9, fem)); rough = mix(rough, 0.36, lip);
  c *= 1.0 - mix(0.62, 0.4, lx * lx) * (1.0 - smoothstep(0.0002, 0.0011 + px, abs(mid))) * aas(0.0, 1.0 - lx * lx * 0.86) * front;
  // hair on the head: strands from the parting, an edge that thins out in single hairs
  float th = atan(f.x, f.z), recede = (1.0 - hairAmt) * 0.05 * (1.0 - smoothstep(0.5, 1.7, abs(th)));
  float st = strands(f, th), st2 = vn(vec2(th * 95.0, f.y * 120.0));
  float tem = exp(-pow((abs(th) - 0.62) / 0.24, 2.0)) * (1.0 - fem) * (1.0 - kid) * (0.001 + 0.019 * pow(fract(id * 0.61), 2.0));   // the temples run back, more in some
  float hl = f.y - hairline(th, fem) - recede - tem - (0.007 * fract(id * 0.37) + 0.005 * sin(th * 4.0 + id) - 0.002) * (1.0 - smoothstep(0.6, 1.1, abs(th))), edge = mix(0.010, 0.0025, fem) * mix(0.5, 1.0, det), fine = vn(vec2(th * 210.0 + f.y * 45.0, f.y * 95.0 + id)), hm = smoothstep(-edge, edge * 1.6, hl + (mix(st2, fine, 0.6) - 0.5) * mix(0.034, 0.012, max(fem, 0.75 * smoothstep(0.12, 0.35, hair.g))) * det);   // single hairs, and skin between them
  float thin = smoothstep(0.0, 0.45, hairAmt); hm *= 1.0 - (1.0 - thin) * smoothstep(0.05, 0.085, f.y + 0.02 * cos(th));
  vec3 hc = hair * mix(0.9, mix(0.5, 1.45, st), det * 0.9); hc = mix(mix(c, hc, 0.72), hc, smoothstep(0.0, 0.022, hl)); hc = mix(hc, vec3(0.42, 0.40, 0.38), (1.0 - smoothstep(0.0, 0.04, hl)) * step(0.55, fract(id * 0.23)) * (1.0 - kid) * (1.0 - fem) * 0.35 * smoothstep(0.5, 1.2, abs(th)) * step(0.55, fine));   // it thins toward the skin; some grey at the temples
  hm *= smoothstep(-0.106, -0.092, f.y) * (1.0 - gNeck * max(fem, 0.0)); c = mix(c, hc, hm); rough = mix(rough, 0.74, hm); gHair = hm * det;
  // the beard: stubble to full, its edge in single hairs
  if (beard > 0.01) {
    float full = smoothstep(0.3, 0.85, beard), lat = th * 0.075, n1 = vn(vec2(lat * 1700.0 + f.y * 260.0 * sign(f.x), f.y * 300.0)) * 0.6 + vn(vec2(lat * 3100.0 - f.y * 500.0 * sign(f.x), f.y * 520.0 + 7.0)) * 0.4, n2 = hsh(floor(f.xy * 1300.0 + f.z * 400.0));
    float m = smoothstep(0.08, 0.98, bz + (n1 - 0.5) * 1.3 * det * step(0.02, bz) * (1.0 - bz * bz)) * (1.0 - inEye) * (1.0 - lip);
    vec3 bc = hair * mix(1.0, mix(0.6, 1.3, n1), det); c = mix(c, mix(mix(c, hair, 0.42 + 0.3 * n2 * det), bc, full), m * mix(0.55, 0.90, full) * mix(0.62, 1.0, smoothstep(0.35, 1.0, bz)) * smoothstep(0.0, 0.3, beard)); rough = mix(rough, 0.7, m); gHair = max(gHair, m * full * det);
  }
  gRough = rough; gSkin = (1.0 - hm) * (1.0 - smoothstep(0.3, 0.8, beard) * bz); return c;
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
// what is sewn on clothes: fronts, lapels, buttons, pockets, and woven or printed patterns, all from the cloth's own coordinates (cloth.js)
const FRAG_CLOTH = /* glsl */`
float seam(float d, float w) { return 1.0 - aas(w, abs(d)); }
float bandp(float x, float at, float w) { float e = fwidth(x) + 1e-4, d = abs(fract(x - at + 0.5) - 0.5); return (1.0 - smoothstep(w - e, w + e, d)) * min(1.0, w / e); }
float gPx = 0.001; float button(vec2 p, float r) { return 1.0 - smoothstep(r - gPx, r + gPx, length(p)); }
vec3 shirtFront(vec3 c, vec3 skin, vec2 q) {
  float ax = abs(q.x), below = 1.0 - aas(0.44, q.y);
  c *= 1.0 - 0.28 * seam(ax - 0.0165, 0.0008) * below;
  float n = floor((0.432 - q.y) / 0.083), y = 0.432 - (n + 0.5) * 0.083 - q.y; if (n >= 0.0) { float b = button(vec2(q.x, y), 0.0056); c = mix(c, mix(c, vec3(0.75), 0.45) * 0.8, b); c *= 1.0 - 0.3 * (button(vec2(q.x, y + 0.0012), 0.0066) - b) * step(b, 0.5); }
  float v = aas(0.0, (q.y - 0.455) * 0.8 - ax); return mix(c, skin * 0.86, v);
}
vec3 fronts(vec3 c, vec3 c2, float code, vec3 f, float s) {
  gPx = 0.6 * length(fwidth(vec2(f.x, s))) + 1e-5;
  if (code > 5.5) { float hem = step(0.479, s); c *= (1.0 - 0.34 * seam(s - 0.479, 0.0009)) * (1.0 - 0.07 * hem); return f.z < 0.0 ? c : c * (1.0 - 0.45 * seam(f.x - 0.004, 0.0014) * step(0.405, s)); }   // a tunic: a turned hem round the neck, a slit to put it on by
  if (code > 4.5) { float nb = step(0.507, s); return c * (1.0 - 0.3 * seam(s - 0.507, 0.0009)) * (1.0 - 0.05 * nb * (0.5 + 0.5 * sin(atan(f.x, f.z) * 220.0))); }   // a T-shirt's ribbed band
  if (f.z < 0.0) { if (code < 1.5) c *= 1.0 - 0.14 * seam(s - 0.405, 0.0008); else if (code < 2.5) c *= 1.0 - 0.25 * seam(f.x, 0.0009); return c; }
  vec2 q = vec2(f.x, s); float ax = abs(f.x);
  if (code < 1.5) { c = shirtFront(c, c2, q); vec2 k = vec2(f.x - 0.082, s - 0.315); if (k.y < 0.055 && k.y > -0.06 && abs(k.x) < 0.045) c *= 1.0 - 0.2 * max(seam(abs(k.x) - 0.042, 0.0008), max(seam(k.y - 0.05, 0.0012), seam(k.y + 0.055 - 0.4 * max(0.0, 0.02 - abs(k.x)) * -0.5, 0.0008))); }
  else if (code < 2.5 || code > 3.5) {   // a jacket: the shirt between its lapels; a coat: buttoned higher
    float b0 = code < 2.5 ? 0.13 : 0.3, u = clamp((s - b0) / (0.47 - b0), 0.0, 1.0), w = (code < 2.5 ? 0.082 : 0.055) * pow(u, 0.8) + 0.002, open = step(b0, s);
    float in0 = open * (1.0 - aas(w, ax));
    vec3 sh = shirtFront(c2, c2, q) * (1.0 - 0.55 * smoothstep(w - 0.016, w, ax));
    float lw = w + 0.012 + 0.052 * smoothstep(0.0, 0.62, u) * (1.0 - 0.55 * smoothstep(0.80, 0.86, u));
    float lap = open * (1.0 - aas(lw, ax));
    c *= 1.0 + 0.05 * lap; c *= 1.0 - 0.5 * open * seam(ax - lw, 0.0013) - 0.35 * open * smoothstep(0.010, 0.0, ax - lw) * step(lw, ax);
    c *= 1.0 - 0.45 * (1.0 - open) * seam(f.x - 0.012, 0.0011);
    for (int i = 0; i < (code < 2.5 ? 2 : 4); i++) c = mix(c, c * 0.35 + 0.01, button(vec2(f.x + 0.004, s - b0 + 0.015 + 0.1 * float(i)), 0.0085));
    vec2 k = vec2(ax - 0.115, s + 0.02 - 0.12 * (ax - 0.115)); if (abs(k.x) < 0.07) { c *= 1.0 - 0.4 * seam(k.y, 0.0014); c *= 1.0 - 0.3 * seam(k.y + 0.05, 0.0010); }
    if (f.x > 0.0) { vec2 h = vec2(f.x - 0.105, s - 0.31); if (abs(h.x) < 0.045) c *= 1.0 - 0.35 * seam(h.y - 0.1 * h.x, 0.0016); }
    c = mix(c, sh, in0);
  } else { c *= 1.0 - 0.4 * seam(f.x - 0.014, 0.0011); }
  return c;
}
float vn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
vec3 flowers(vec3 c, vec3 ink, vec2 r) {   // small flowers and leaves strewn over it
  vec2 i = floor(r), h = vec2(hsh(i), hsh(i + 7.3)), l = fract(r) - 0.5 - (h - 0.5) * 0.4; float e = length(l), n = atan(l.y, l.x), w = fwidth(r.y) + 0.02, m = 1.0 - smoothstep(-w, w, e - 0.22 - 0.07 * cos(5.0 * n + h.x * 6.0));
  float fade = 1.0 - smoothstep(0.3, 1.2, w); vec3 a = h.x > 0.5 ? ink : mix(ink, vec3(0.16, 0.25, 0.12), 0.7);
  c = mix(c, a, m * step(0.25, h.y) * mix(0.35, 0.85, fade)); return mix(c, c * 0.55, (1.0 - smoothstep(0.06, 0.06 + w, e)) * m * fade);
}
vec3 pattern(vec3 c, vec3 ink, float kind, vec2 q) {   // q in metres on the cloth: 1 checks, 2 stripes, 3 flowers
  if (kind < 0.5) return c;
  if (kind < 1.5) { vec2 k = q / 0.052; float d = 0.5 * (bandp(k.x, 0.25, 0.2) + bandp(k.y, 0.25, 0.2)); c = mix(c, ink, 0.8 * d); return mix(c, vec3(0.8), 0.35 * max(bandp(k.x, 0.75, 0.03), bandp(k.y, 0.75, 0.03))); }
  if (kind < 2.5) return mix(c, ink, 0.7 * bandp(q.x / 0.021, 0.0, 0.14));
  return flowers(c, ink, q / 0.03);
}
`;
// folds of cloth finer than the mesh: long ones that hang from the shoulders and hips, slanting ones over the body
// (only with the option `folds`): a height in metres
const FRAG_FOLDS = /* glsl */`
float fHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
vec4 fNoiseD(vec3 x) {   // the same noise, with its slope
  vec3 i = floor(x), f = fract(x), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = fHash(i), b = fHash(i + vec3(1, 0, 0)), c = fHash(i + vec3(0, 1, 0)), d = fHash(i + vec3(1, 1, 0)), e = fHash(i + vec3(0, 0, 1)), g = fHash(i + vec3(1, 0, 1)), h = fHash(i + vec3(0, 1, 1)), k = fHash(i + vec3(1, 1, 1));
  float p = b - a, q = c - a, r = e - a, pq = a - b - c + d, qr = a - c - e + h, rp = a - b - e + g, w = b + c - a - d + e - g - h + k;
  return vec4(a + p * u.x + q * u.y + r * u.z + pq * u.x * u.y + qr * u.y * u.z + rp * u.z * u.x + w * u.x * u.y * u.z, du * vec3(p + pq * u.y + rp * u.z + w * u.y * u.z, q + qr * u.z + pq * u.x + w * u.z * u.x, r + rp * u.x + qr * u.y + w * u.x * u.y));
}
// 0 in the valleys, 1 on the ridges; ox, oy: how o changes from one pixel to the next; dh: how the height does
float foldH(vec3 o, vec3 ox, vec3 oy, float seed, out vec2 dh) {
  float l = length(o.xz), iv = 1.0 / (l + 0.03); vec2 d = o.xz * iv, n = o.xz / max(l, 1e-4), dx = (ox.xz - d * dot(n, ox.xz)) * iv, dy = (oy.xz - d * dot(n, oy.xz)) * iv, oyy = vec2(ox.y, oy.y);
  vec4 A = fNoiseD(vec3(d * 1.6 + seed, o.y * 1.7)); vec2 da = vec2(dot(A.yz, dx), dot(A.yz, dy)) * 1.6 + A.w * 1.7 * oyy;
  vec4 H = fNoiseD(vec3(d * 4.0 + A.x * 1.6 + seed * 3.0, o.y * 0.9 + seed)); vec2 hd = vec2(dot(H.yz, dx), dot(H.yz, dy)) * 4.0 + (H.y + H.z) * 1.6 * da + H.w * 0.9 * oyy;
  float hang = 1.0 - abs(2.0 * H.x - 1.0), h1 = hang * hang * (3.0 - 2.0 * hang); hd *= -2.0 * clamp((2.0 * H.x - 1.0) * 25.0, -1.0, 1.0);
  dh = 6.0 * hang * (1.0 - hang) * hd; if (o.y <= 0.75) return h1;
  float t = clamp((o.y - 0.75) * 4.0, 0.0, 1.0), up = t * t * (3.0 - 2.0 * t);
  vec4 S = fNoiseD(vec3(d * 2.3 + seed * 5.0, o.y * 9.0 + d.x * 5.5 + A.x * 3.0)); vec2 sd = vec2(dot(S.yz, dx), dot(S.yz, dy)) * 2.3 + S.w * (9.0 * oyy + 5.5 * vec2(dx.x, dy.x) + 3.0 * da);
  float slant = 1.0 - abs(2.0 * S.x - 1.0), h2 = 0.45 * hang + 0.55 * slant; sd *= -2.0 * clamp((2.0 * S.x - 1.0) * 25.0, -1.0, 1.0);
  dh = mix(dh, 0.45 * hd + 0.55 * sd, up) + 24.0 * t * (1.0 - t) * oyy * (h2 - h1); return mix(h1, h2, up);
}
`;
const FRAG_FOLD_NORMAL = /* glsl */`
#include <normal_fragment_maps>
if (gHair > 0.01) { vec3 t = normalize(cross(normal, vec3(0.0, 1.0, 0.13))); float th = atan(vFeat.x, vFeat.z), n = strands(vFeat, th); normal = normalize(normal + t * (n - 0.5) * 0.9 * gHair); }
if (vMisc.x > 10.5 && gHair < 0.4) { float px = length(fwidth(vFeat)) + 1e-6, k = (1.0 - smoothstep(0.0004, 0.0016, px)) * (1.0 - gEye); if (k > 0.0) { vec2 q = vec2(atan(vFeat.x, vFeat.z) * 0.08, vFeat.y) * 480.0, e = vec2(0.35, 0.0); float h0 = vn(q) + 0.5 * vn(q * 2.6); vec2 g = vec2(vn(q + e.xy) + 0.5 * vn((q + e.xy) * 2.6) - h0, vn(q + e.yx) + 0.5 * vn((q + e.yx) * 2.6) - h0); vec3 t = normalize(cross(normal, vec3(0.0, 1.0, 0.13))); normal = normalize(normal + (t * g.x + cross(t, normal) * g.y) * 0.13 * k); } }
{ float nv = abs(dot(normal, normalize(vViewPosition))); gKeep = smoothstep(0.02, 0.35, nv);   // where a surface turns away: no folds and little sheen, or it is all specks
  if (gFold >= 0.0) { vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); det *= float(gl_FrontFacing) * 2.0 - 1.0;
    vec2 dh = gFoldD * 0.011 * gAmp; vec3 g = sign(det) * (dh.x * r1 + dh.y * r2);
    float px = length(fwidth(vViewPosition)), jump = length(fwidth(gCl)) / (px + 1e-6), keep = smoothstep(0.1, 0.45, nv) * (1.0 - smoothstep(1.7, 2.6, jump)) * (1.0 - smoothstep(0.004, 0.012, px));
    normal = normalize(abs(det) * normal + keep * clamp(g, -0.7 * abs(det), 0.7 * abs(det))); } }
`;
const FRAG_COLOR = /* glsl */`
#include <color_fragment>
{
  vec3 alb = vCol; float slot = vMisc.x;
  if (slot > 10.5) { gNeck = step(11.25, slot); alb = faceColor(vCol, vCol2, vFeat, vP1); gSkin *= 1.0 - gEye; } else if (slot < 0.5) { gSkin = 1.0; vec3 q = vObj * 34.0; alb *= vec3(0.97, 0.935, 0.91) * mix(0.95, 1.05, vn(q.xy + q.z)); }   // the same skin as the face
  else if (slot < 1.5) { float a = atan(vObj.x, vObj.z), w = 2.0 * vn(vec2(a * 5.0, vObj.y * 34.0)), d = 1.0 - smoothstep(0.0012, 0.005, length(fwidth(vObj))); alb *= mix(1.0, 0.55 + 0.62 * vn(vec2(a * 46.0 + w * 3.0, vObj.y * 26.0)) + 0.42 * vn(vec2(a * 120.0 + w * 8.0, vObj.y * 40.0)), d); }   // hair in strands that wave
  else if (slot > 7.5 && slot < 8.5) { vec2 q = vFeat.y > 7.0 ? vec2(vFeat.x * vFeat.z * 1.25, vFeat.y - 9.0) : vec2(vObj.x + vObj.z * 0.75, vObj.y); alb = printColor(vCol, vCol2, vec3(q, 0.0)); }
  else if (slot > 1.5 && slot < 6.5) alb *= 0.94 + 0.06 * hsh(floor(vObj.xy * 420.0 + vObj.z * 97.0));   // the weave
  if (slot > 1.5 && slot < 8.6) {
    float code = floor((vFeat.y + 8.0) / 20.0), sv = vFeat.y - 20.0 * code, part = sv < 1.35 ? 0.0 : sv < 4.0 ? 1.0 : sv < 7.5 ? 2.0 : 3.0; bool has = dot(vFeat, vFeat) > 1e-6;
    gAmp = part > 2.5 ? 1.0 : part < 0.5 ? 0.60 : part < 1.5 ? 0.38 : 0.46 * mix(0.3, 1.0, smoothstep(0.015, 0.07, abs(sv - 5.135)));   // (calm where sleeve and shoulder meet)
    if (part > 2.5) gAmp *= mix(0.3, 1.0, smoothstep(-0.02, 0.16, sv - 9.0)) * mix(0.35, 1.0, smoothstep(0.085, 0.11, vFeat.z));
    float al = part < 0.5 ? sv : part < 1.5 ? sv - 2.0 : part < 2.5 ? sv - 5.0 : sv - 9.0; vec2 q = part > 2.5 ? vec2(vFeat.x * vFeat.z, al) : vec2(atan(vFeat.x, vFeat.z) * (part < 0.5 ? 0.14 : part < 1.5 ? 0.075 : 0.055), al);
    if (has && vInk.w > 0.5 && (slot < 2.5 || (slot > 4.5 && slot < 5.5))) alb = pattern(alb, vInk.xyz, slot < 2.5 ? mod(vInk.w, 4.0) : floor(vInk.w / 4.0), q);
    if (code > 0.5 && part < 0.5) alb = fronts(alb, vCol2, code, vFeat, al);
    gCl = !has ? vObj : part > 2.5 ? vec3(-sin(vFeat.x) * 0.16, 1.12 - al, -cos(vFeat.x) * 0.16) : vec3(vFeat.x, 0.86 + 0.75 * al, vFeat.z);
  }
  #ifdef PEOPLE_FOLDS
  if ((slot > 1.5 && slot < 3.5) || (slot > 4.5 && slot < 5.5) || (slot > 7.5 && slot < 8.5)) { gSeed = floor(vP1.w * 64.0) * 0.11; float px = length(fwidth(vViewPosition)); if (px < 0.012) { gFold = foldH(gCl, dFdx(gCl), dFdy(gCl), gSeed, gFoldD); alb *= mix(1.0, mix(1.0 - 0.22 * gAmp, 1.04, smoothstep(0.05, 0.62, gFold)), 1.0 - smoothstep(0.004, 0.012, px)); } }
  #endif
  diffuseColor.rgb = alb * mix(1.0, vMisc.y, 0.9);
}
`;

// light that enters skin comes out again a few millimetres on, red furthest: past the edge of the shadow it goes on, warm, instead of ending
const FRAG_SKIN = /* glsl */`
void RE_Direct_Skin(const in IncidentLight l, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 cN, const in PhysicalMaterial m, inout ReflectedLight r) {
  RE_Direct_Physical(l, P, N, V, cN, m, r);
  if (gSkin > 0.0) { float d = dot(N, l.direction); vec3 w = vec3(0.30, 0.16, 0.11), f = clamp((vec3(d) + w) / (1.0 + w), 0.0, 1.0); f = f * f * (1.0 + w) * mix(vec3(1.0), 1.0 / (0.35 + 0.65 * f + 1e-3), 0.55); r.directDiffuse += gSkin * max(vec3(0.0), f - max(d, 0.0)) * l.color * RECIPROCAL_PI * m.diffuseColor; }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Skin
`;

// under a roof (option indoors): what reaches a figure of the sun and moon, and of the light of the sky, by person; lamps are left as they are
export const roofed = (f) => f.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', '$&\n\t\tdirectLight.color *= vRoof.x;'))
  .replace('#include <lights_fragment_end>', 'irradiance = inHall(irradiance) * vRoof.y;\n#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= vRoof.y;').replace('vec3 amb = ambientLightColor + uFill * 2.0;', 'vec3 amb = ambientLightColor;').replace('  reflectedLight.indirectDiffuse += amb /', '  amb = inHall(amb) * vRoof.y + uFill * 2.0;\n  reflectedLight.indirectDiffuse += amb /');

// folds: also the fine folds of the clothes, drawn per pixel (for people seen from close; off by default)
export function peopleMaterial(far = false, shared = null, { folds = false, roof = false } = {}) {
  const uniforms = shared || { uTime: { value: 0 }, uFill: { value: new Color(0, 0, 0) }, uRoof: { value: new Vector2(0, 0.75) } };
  const m = far ? new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, side: DoubleSide })
    : new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new Color(0.3, 0.3, 0.3), side: DoubleSide });
  if (folds) m.defines = { ...m.defines, PEOPLE_FOLDS: 1 };
  if (roof) m.defines = { ...m.defines, PEOPLE_ROOF: 1 };
  m.onBeforeCompile = (sh) => {
    if (roof) sh.uniforms.uRoof = uniforms.uRoof;
    sh.uniforms.uTime = uniforms.uTime; sh.uniforms.uFill = uniforms.uFill; if (m.userData.pdata) sh.uniforms.uPData = m.userData.pdata;
    sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <beginnormal_vertex>', VERT_NORMAL).replace('#include <begin_vertex>', VERT_BEGIN);
    sh.fragmentShader = FRAG_HEAD + FRAG_CLOTH + (folds ? FRAG_FOLDS : '') + 'uniform vec3 uFill;\n' + sh.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + FRAG_SKIN)
      .replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <normal_fragment_maps>', folds ? FRAG_FOLD_NORMAL : '#include <normal_fragment_maps>')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(vMisc.z, 0.18, gEye); if (gRough > 0.0) roughnessFactor = mix(gRough, 0.12, gEye);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vMisc.x > 9.5 && vMisc.x < 10.5) totalEmissiveRadiance += vec3(0.42, 0.5, 0.62) * 0.55;\ntotalEmissiveRadiance += diffuseColor.rgb * uFill;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ // the bloom of cloth in light from all round (sky, lit walls, paving): dark cloth keeps its folds and outline at night, without turning grey
  float nv = abs(dot(normal, normalize(vViewPosition))), rim = pow(1.0 - nv, 2.5) * mix(1.0, 0.4, smoothstep(0.9, 1.0, 1.0 - nv)); vec3 amb = ambientLightColor + uFill * 2.0;
  #if NUM_HEMI_LIGHTS > 0
    amb += getHemisphereLightIrradiance(hemisphereLights[0], normal);
  #endif
  reflectedLight.indirectDiffuse += amb / (1.0 + 0.65 * amb) * vMisc.w * vMisc.y * (0.034 + 0.16 * rim) * (0.45 + 0.7 * max(0.0, dot(normal, vec3(0.42, 0.62, 0.66)))) * (gFold < 0.0 ? 1.0 : mix(0.3, 1.6, smoothstep(0.1, 0.75, gFold))); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nmaterial.sheenColor = vec3(vMisc.w * 0.32 * mix(0.3, 1.0, gKeep)) * (0.6 + 0.4 * diffuseColor.rgb / max(0.04, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))));\n#endif');
    if (roof) sh.fragmentShader = roofed(sh.fragmentShader).replace('uniform vec3 uFill;', 'uniform vec3 uFill; varying vec2 vRoof;\nvec3 inHall(vec3 c) { return mix(c, dot(c, vec3(0.3, 0.6, 0.1)) * vec3(1.05, 1.0, 0.92), clamp((1.0 - vRoof.y) * 4.0, 0.0, 1.0)); }   // (light that came in off walls and floor, no longer the blue of the sky)\n');
  };
  m.customProgramCacheKey = () => ((far ? 'people-far-v13' : 'people-v13') + (folds ? 'f' : '') + (roof ? 'r' : ''));
  m.userData.uniforms = uniforms;
  return m;
}
