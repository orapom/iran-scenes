// What the eye sees of a measured bird, point by point: the marks of every feather (from the table), the rows of small feathers and the
// hair-like ones of head and neck, the wet eye, scales of the legs, and the colours that change with the angle (neck, head, speculum).
// A feather's row in the table, eight texels: 0 base, sheen | 1 underside, shaft (- dark, + pale) | 2 edge, its width in metres | 3 bar, where it begins |
// 4 where it ends, softness, where the tip colour begins, pattern | 5 tip, how much of the marks shows below | 6 pattern colour, strength | 7 length, half width, chance, lap shade
// Patterns: 1 fine waves  2 a pale loop inside a dark feather (duck)  3 pale outer web (stork's secondaries)  4 chequer: dark with two pale notches
//           5 shaded toward the lower web  6 a dark centre  7 two narrow dark drops  8, 9 by its place on the bird: drake, duck (coat.js)
// A half width below nought: the feather's end is frayed (loose barbs), as on neck and breast.
import { FACE_HEAD } from './face.js';
import { COAT_HEAD } from './coat.js';
export const FRAG_HEAD = `#include <common>
flat varying float vId; varying vec3 vW; varying vec4 vSkin; varying vec4 vMark; varying float vFold; varying float vShut; varying float vPart; varying vec3 vHead; varying float vWing; uniform int uFace;
uniform highp sampler2D uPlume; uniform int uPlumeRows; uniform vec4 uFeather; uniform vec3 uGlow; uniform float uDay; uniform vec3 uLid; uniform vec3 uSheen[4];
float bHue = 0.0, bHair = 0.0, bMetal = 0.0, bRough = -1.0, bGlint = 0.0; vec2 bSlope = vec2(0.0);
float bh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float bn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bh(i), bh(i + vec2(1, 0)), f.x), mix(bh(i + vec2(0, 1)), bh(i + vec2(1, 1)), f.x), f.y); }
vec4 plume(int id, int form, int k) { return texelFetch(uPlume, ivec2((id % 64) * 8 + k, id / 64 + form * uPlumeRows), 0); }
float line(float d, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }
${COAT_HEAD}
#ifndef BIRD_FAR${FACE_HEAD}
#endif`;

export const FRAG_COLOR = `
int look = int(vW.z + 0.5), form = int(floor(vSkin.a / 16.0 + 0.02)); bool top = gl_FrontFacing; float sheen = 0.0, bias = 0.0; vec3 bc;
float ndv = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
#ifdef BIRD_CLOSE
if (uFace == 2 && form == 0 && vWing > 0.98 && vPx.x > 575.0 && ((vPart > 0.5 && vPart < 1.5) || (look == 1 && plume(int(vId + 0.5), 0, 4).x > 3.5)) && vPx.y - bandLow(vPx.x) > (vPart > 0.5 ? -7.0 : 2.0) + 5.0 * (bn(vW.xy * vec2(3.0, 5.0) + vId) - 0.5)) discard;   // a drake's folded wing lies under the feathers of the flank
#endif
if (uFace == 2 && look == 1 && vPart < 0.5) {                                              // where one kind of feather begins over another no ruled line is left: some start sooner, some later
  if (form == 1 && vHead.x > -5.0 && bh(vec2(vId, 2.3)) > smoothstep(486.0, 575.0, vPx.y)) discard;
  if (vWing < 0.5 && vPx.x > 770.0 && vPx.y < 720.0 && vHead.x < -5.0 && vW.y < 0.12 + 0.75 * bn(vec2(vW.x * 1.6 + vId * 3.0, vId))) discard;
}
if (look <= 2) {
  float x = vW.x, v = vW.y; int id = int(vId + 0.5); if (look == 2) { id = int(floor(vW.x)); x = fract(vW.x) * 2.0 - 1.0; }
  vec4 a0 = plume(id, form, 0), a1 = plume(id, form, 1), a2 = plume(id, form, 2), a3 = plume(id, form, 3), a4 = plume(id, form, 4), a5 = plume(id, form, 5), a6 = plume(id, form, 6), a7 = plume(id, form, 7);
  float cutAt = 1.0; bool disc = a7.y > 0.5; if (disc) a7.y -= 1.0;
  float L = a7.x, W = abs(a7.y), ax = abs(x), px = max(fwidth(vW.y) * L, 1e-6), near = 1.0 - smoothstep(0.0006, 0.0022, px), show = top ? 1.0 : a5.a;
  float rag = (bn(vec2(x * 7.0 + a7.z * 40.0, v * 3.0)) - 0.5) * 0.05, vj = v + rag;       // no mark on a feather is ruled
  bc = top ? a0.rgb : a1.rgb;
#ifdef BIRD_CLOSE
  if (disc && look == 1) { float r = max(0.0, v - 0.5) / (0.5 - (L < 0.021 ? 0.1 * a7.z : 0.0)); cutAt = (0.6 + 0.4 * smoothstep(0.0, 0.3, v)) * pow(max(0.0, 1.0 - r * r), L > 0.07 ? 0.66 : 0.5); if (ax + (L < 0.021 ? 0.12 : 0.03) * (bn(vec2(x * 9.0 + a7.z * 50.0, v * 2.0)) - 0.5) > cutAt) discard; }
  if (a7.y < 0.0 && look == 1) { float cut = bn(vec2(x * 4.5 + a7.z * 60.0, v * 1.2)) * 0.6 + bn(vec2(x * 11.0 + a7.z * 90.0, v * 1.5)) * 0.4; if (v > 0.99 - 0.62 * cut * cut * (0.6 + 0.8 * a7.z)) discard; }
#endif
  int pat = int(a4.a + 0.5); float mk = a6.a * show, own = -1.0;
  bool calm = pat == 8; if (pat == 9) { bc = duckCoat(vPx.xy, vPx.z, a7.z, bn(vec2(x * 4.0 + a7.z * 40.0, v * 3.0)) + bn(vec2(x * 11.0, v * 5.0 + a7.z * 20.0)) - 1.0); if (!top) bc = a1.rgb; }
  if (pat == 8) { float wv, st = (bn(vec2(x * 3.0 + a7.z * 40.0, v * 2.0)) + bn(vec2(x * 9.0 + a7.z * 70.0, v * 2.5)) - 1.0); bc = drakeCoat(vPx.xy + (vec2(a7.z, fract(a7.z * 5.7)) - 0.5) * a6.a * vec2(9.0, 7.0), vPx.z, a4.x > 3.5 ? 1.0 : 0.0, fract(a7.z * 3.3), st, wv, own); a2.rgb = bc * 1.05; a6.rgb = bc * 0.52; mk = wv * show; pat = 1; if (!top) bc = mix(bc, a1.rgb, 1.0 - a5.a); }
  if (pat == 1) { float s = sin((v * L + 0.0016 * sin(x * 5.0 + a7.z * 6.0 + v * 9.0) + 0.0016 * bn(vec2(x * 6.0 + a7.z * 50.0, v * L * 900.0))) * 8600.0); bc = mix(bc, a6.rgb, mk * mix(0.42, smoothstep(-0.2, 0.7, s), 1.0 - smoothstep(0.0003, 0.0009, px))); }
  else if (pat == 2) { float r = length(vec2(x / 0.6, (vj - 0.62 + 0.3 * ax * (1.0 - v)) / 0.3)); bc = mix(bc, a6.rgb, mk * smoothstep(0.1, 0.5, a7.z + 0.35 * a7.x / 0.05) * line(r - 1.0, 0.1 + 0.13 * bn(vec2(x * 2.0 + a7.z * 9.0, v * 3.0)), 0.08) * step(0.25, v)); }
  else if (pat == 3) bc = mix(bc, a6.rgb, mk * smoothstep(0.0, 0.18, x) * smoothstep(1.0, 0.72, x) * smoothstep(0.1, 0.3, v) * smoothstep(0.92, 0.8, vj));
  else if (pat == 4) { float n = smoothstep(0.42, 0.56, ax + (a7.z - 0.5) * 0.3) * smoothstep(0.66, 0.76, vj + ax * 0.1); bc = mix(bc, a6.rgb, mk * (1.0 - n) * smoothstep(0.2, 0.32, vj)); }
  else if (pat == 5) bc = mix(bc, a6.rgb, mk * smoothstep(-0.7, 0.75, x + (bn(vec2(x * 3.0, v * 9.0)) - 0.5) * 0.25));
  else if (pat == 6) { float r = length(vec2(x / 0.66, (vj - 0.52) / 0.4)) * (0.82 + 0.4 * a7.z); bc = mix(bc, a6.rgb, mk * (1.0 - smoothstep(0.75, 1.1, r))); }
  else if (pat == 7) { float r = length(vec2((ax - 0.44) / 0.25, (vj - 0.68 + 0.09 * sign(x)) / 0.23)) * (0.6 + 0.6 * fract(a7.z * 5.0 + (x > 0.0 ? 0.37 : 0.0))); bc = mix(bc, a6.rgb, mk * (1.0 - smoothstep(0.7, 1.15, r))); }
  float so = max(a4.y, fwidth(v)); bc = mix(bc, a3.rgb, show * smoothstep(a3.a - so, a3.a + so, vj) * (1.0 - smoothstep(a4.x - so, a4.x + so, vj)));
  bc = mix(bc, a5.rgb, show * smoothstep(a4.z - so, a4.z + so, vj));
  if (a2.a > 0.0009) a2.a *= 0.35 + 1.1 * bn(vec2(x * 1.7 + a7.z * 31.0, v * 4.0));
  float d = min((cutAt - ax) * W * (disc ? mix(1.0, 0.6, smoothstep(0.6, 1.0, v)) : 1.0), (1.0 - v) * L * 0.8), aa = max(px * 0.7, pat == 2 ? a2.a * 0.45 : 0.0002);
  bc = mix(bc, a2.rgb, (top ? 1.0 : 0.35) * min(1.0, a2.a / (px * 1.2)) * step(1e-6, a2.a) * (1.0 - smoothstep(a2.a - aa, a2.a + aa, d + rag * 0.01)));
  sheen = top ? a0.a * smoothstep(a3.a - 0.02, a3.a + 0.02, v) * (1.0 - smoothstep(a4.x - 0.02, a4.x + 0.02, v)) : 0.0;
  if (own > 0.0) sheen = own;
  bias = pat == 0 ? mk : 0.0;
  if (look == 1) {
    float sh = line(x * W, 0.00035 + 0.0004 * (1.0 - v), aa) * near; bc = a1.a < 0.0 ? bc * (1.0 + a1.a * 2.0 * sh) : mix(bc, vec3(0.75, 0.72, 0.66), a1.a * sh);
    float lap = mix(0.62, 1.0, smoothstep(0.0, 0.45, v)) * mix(0.72, 1.0, smoothstep(-1.0, -0.45, x));   // it lies under the next one
    bc *= mix(1.0, lap, a7.a * (top ? 1.0 : 0.7)); bc *= 1.0 - 0.16 * a7.a * (1.0 - smoothstep(0.0, 0.0011, d)) * near;
#ifdef BIRD_CLOSE
    float fine = 1.0 - smoothstep(0.00012, 0.0004, px), barb = (v * L * 0.75 - ax * W * 0.9) / 0.00075, b = sin(barb * 6.2831853), clump = bn(vec2(barb * 0.33, ax * 2.0 + a7.z * 30.0)) - 0.5;
    b *= 0.35 + 0.65 * bn(vec2(barb * 0.21, x * 5.0 + a7.z * 9.0)); if (calm) clump *= 0.35; bc *= 1.0 + (0.034 * b * fine + 0.11 * clump * near) * (top ? 1.0 : 0.6); bSlope = vec2(sign(x) * (0.05 * b * fine + 0.2 * clump * near), 0.0);
#endif
  }
  if (!top && look == 1 && vFold > 0.9) bc *= uFace == 3 ? 0.88 : 0.55;                                          // under a folded wing it is dark
  if (!calm) bc *= 0.94 + 0.12 * fract(a7.z * 7.31 + 0.5); bRough = -1.0;
} else if (look == 3) {                                                                      // plumage grown together: rows of rounded feathers, hair-fine on head and neck
  float k = vSkin.a - float(form) * 16.0; vec2 g = vW.xy; float row = floor(g.y), cx = (fract(g.x + 0.5 * mod(row, 2.0)) - 0.5) * 2.0, e = fract(g.y) - 0.45 * cx * cx, aa = max(fwidth(g.x), fwidth(g.y)), fade = 1.0 - smoothstep(0.2, 0.7, aa);
  bc = vSkin.rgb; float inside = e < 0.0 ? 1.0 : smoothstep(0.1, 0.34, e) ; inside *= 1.0 - smoothstep(0.55, 0.95, abs(cx));
  if (uFeather.z > 0.0) inside = mix(inside, smoothstep(0.42, 0.66, bn(vec2(vW.x * 6.2, vW.y * 1.1) + bn(vW.xy * 1.7) * 0.7)), uFeather.z);   // streaks instead of scales
  bc = mix(bc, vMark.rgb, k * mix(0.5, inside, fade));
  bc *= 1.0 + uFeather.x * fade * (e < 0.0 ? -0.7 : 0.4 * (1.0 - smoothstep(0.02, 0.3, e)));
#ifdef BIRD_CLOSE
  vec2 hq = vec2(vW.x * 9.0, vW.y * 1.3) + vec2(bn(vW.xy * 2.0) * 2.5, 0.0); float hf = 1.0 - smoothstep(0.25, 0.8, max(fwidth(hq.x), fwidth(hq.y))) * (vHead.x > -5.0 ? smoothstep(0.03, 0.06, length(vHead.yz)) : 1.0), hr = (bn(hq) + 0.5 * bn(hq * vec2(2.3, 1.7)) - 0.75) * hf;
  bc *= 1.0 + uFeather.y * 2.0 * hr; bSlope = vec2(hr * uFeather.y * 3.0, 0.0);
#endif
  sheen = vMark.a;
  if (uFace == 2 && form == 0 && vPart < 0.5) { float wv, own; vec3 dc = drakeCoat(vPx.xy, vPx.z, 0.0, bn(vW.xy * 0.7), (bn(vW.xy * vec2(5.0, 2.0)) - 0.5) * 1.4, wv, own); bc = dc * (bc / max(vSkin.rgb, vec3(0.004))); if (own > 0.0 && sheen < 1.0) sheen = own; }
#ifndef BIRD_FAR
  if (uFace == 2 && form == 1 && vPart < 0.5) bc = mix(bc, duckCoat(vPx.xy, vPx.z, bn(vW.xy * 0.7), (bn(vW.xy * vec2(5.0, 2.0)) - 0.5) * 1.4), smoothstep(905.0, 870.0, vPx.x) * smoothstep(655.0, 690.0, vPx.y));
  if (vHead.x > -5.0) face(bc, sheen, form, false);
#endif
} else if (look == 5) {                                                                      // the eye: pupil, iris with its ring, wet
  float c = vW.x, ir = bn(vec2(vW.y * 60.0, c * 5.0)); bc = mix(vSkin.rgb, vMark.rgb, smoothstep(0.45, 0.85, c + (ir - 0.5) * 0.25)) * (0.85 + 0.3 * ir);
  bc = mix(vec3(0.004), bc, smoothstep(vSkin.a - float(form) * 16.0 - 0.03, vSkin.a - float(form) * 16.0 + 0.04, c)); bc *= 1.0 - 0.85 * smoothstep(0.86, 1.0, c); bc *= 1.0 - 0.6 * smoothstep(0.25, 0.85, c * sin(vW.y * 6.2831853)); bRough = 0.06; if (vShut > 0.5) { bc = uLid * (0.8 + 0.25 * sin(c * 14.0)); bRough = 0.8; }
} else {
  bc = vSkin.rgb; float f = fwidth(vW.x), fade = 1.0 - smoothstep(0.25, 0.7, f);
  if (look == 6) { float row = floor(vW.x), y = fract(vW.x), side = abs(fract(vW.y * 3.0 + 0.5 * mod(row, 2.0)) - 0.5) * 2.0; float gap = smoothstep(0.78, 0.97, abs(y - 0.5) * 2.0) + 0.6 * smoothstep(0.86, 0.98, side); bc = mix(bc, vMark.rgb, min(1.0, gap) * fade * 0.15); bc *= 0.92 + 0.16 * bn(vW.xy * vec2(0.9, 5.0)); bc = mix(bc, vMark.rgb, 0.3 * smoothstep(0.55, 0.9, bn(vW.xy * vec2(0.23, 2.0)))); bSlope = vec2(0.0, (y - 0.5) * 0.26 * fade); bRough = 0.55; }
  else if (look == 7) { bc *= 0.86 + 0.28 * bn(vec2(vW.x * 26.0, vW.y * 5.0)); bRough = 0.85; }
  else { bc *= 0.86 + 0.22 * bn(vec2(vW.x * 9.0, vW.y * 7.0)) + 0.08 * bn(vec2(vW.x * 70.0, vW.y * 16.0)); bRough = 0.5; if (uFace == 3) bc = mix(bc, vec3(0.62, 0.40, 0.32), 0.55 * smoothstep(0.55, 0.85, bn(vec2(vW.x * 5.0, vW.y * 9.0)) * 0.6 + bn(vec2(vW.x * 22.0, vW.y * 26.0)) * 0.4) * smoothstep(0.1, 0.6, vW.x));
#ifndef BIRD_FAR
    if (vHead.x > -5.0) { bc *= 1.0 - 0.75 * line(vW.y, 0.045, max(fwidth(vW.y), 0.02)) * step(0.02, 1.0 - vW.x);   // the line of the mouth
      face(bc, sheen, form, true); }
#endif
  }
}
if (sheen > 0.0) {                                                                           // colour of structure, not of paint: it turns with the angle
  float am = sheen - ceil(sheen) + 1.0, n = bn(vW.xy * vec2(3.0, 6.0) + vId) * 0.36 - 0.18, t = clamp(ndv + n, 0.0, 1.0);
  if (sheen <= 1.0) {                                                                        // a pigeon's neck: single feathers flash green or purple, their neighbours stay dark
    float who = look <= 2 ? bh(vec2(vId, 3.7)) : 0.5, g = smoothstep(0.42, 1.05, who * 0.28 + 0.16 + bn(vec2(vW.x * 6.0 + vId * 3.0, vW.y * 2.2)) * 0.62 + ndv * 0.12) * am * (look <= 2 ? smoothstep(0.1, 0.7, vW.y) : 0.7);
    bc = mix(bc, mix(uSheen[1], uSheen[0], smoothstep(0.5, 0.74, t + (who - 0.5) * 0.16 + (bn(vec2(vW.x * 5.0 + vId, vW.y)) - 0.5) * 0.3 - bias)), g * 0.8) * (0.72 + 1.1 * g * who * who * who); bMetal = 0.2 * g; bRough = 0.42;
  } else if (sheen <= 2.0) {                                                               // a drake's head: black in the shade, green where light and eye meet, violet beside it
    float d = clamp(dot(normalize(vNormal), normalize(normalize(vViewPosition) + normalize((viewMatrix * vec4(-0.35, 0.75, 0.45, 0.0)).xyz))) + n * 0.45 + bHair * 0.45 + (bn(vPx.xy * vec2(0.055, 0.075) + 3.0) - 0.5) * 0.22 - (vHead.x > -5.0 ? 0.13 * smoothstep(-0.004, 0.02, vHead.z) : 0.0) - 0.03, 0.0, 1.0);
    vec3 s2 = mix(uSheen[1], uSheen[0], smoothstep(0.38, 0.95, d + 0.25 * (ndv - 0.6) - 0.42 * bHue)); bc = mix(bc, mix(bc * 0.6, s2, 0.06 + 0.94 * smoothstep(0.56, 1.06, d)), am); bMetal = 0.18 * am; bRough = 0.58; }
  else { bc = mix(bc, mix(uSheen[3], uSheen[2], smoothstep(0.3, 0.85, t)), am * 0.96); bMetal = 0.5 * am; bRough = 0.36; }
}
diffuseColor.rgb = bc;`;

export const FRAG_ROUGH = `#include <roughnessmap_fragment>
if (bRough >= 0.0) roughnessFactor = bRough;`;

export const FRAG_NORMAL = `#include <normal_fragment_maps>
#ifdef BIRD_CLOSE
if (dot(bSlope, bSlope) > 1e-6) {
  vec3 e1 = dFdx(-vViewPosition), e2 = dFdy(-vViewPosition); vec2 u1 = dFdx(vW.xy), u2 = dFdy(vW.xy); float dt = u1.x * u2.y - u1.y * u2.x;
  if (abs(dt) > 1e-14) { vec3 T = (e1 * u2.y - e2 * u1.y) * sign(dt), B = (e2 * u1.x - e1 * u2.x) * sign(dt); normal = normalize(normal - (T / (length(T) + 1e-12) * bSlope.x + B / (length(B) + 1e-12) * bSlope.y)); }
}
#endif`;

export const FRAG_GLOW = `#include <emissivemap_fragment>
metalnessFactor = max(metalnessFactor, bMetal);
totalEmissiveRadiance += uGlow * mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, 0.55 + 0.45 * uDay);   // by night the colours are half gone
if (vFold < 0.5 && (look <= 2 ? !gl_FrontFacing : look == 3 && dot(normal, viewMatrix[1].xyz) < 0.0)) totalEmissiveRadiance += diffuseColor.rgb * 0.17 * uDay;   // the sun comes through a spread wing
if (look == 5 && vShut < 0.5) { vec3 h = normalize(normalize(vViewPosition) + normalize((viewMatrix * vec4(-0.35, 0.9, 0.35, 0.0)).xyz)); totalEmissiveRadiance += vec3(0.75, 0.82, 0.9) * uDay * smoothstep(0.978, 0.99, dot(normal, h)); }`;
