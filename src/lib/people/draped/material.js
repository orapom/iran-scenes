// The material of the draped figures: colours by slot from each person (as ../material.js, whose walk, stance and faces it shares), and drawn per pixel from places on the face or on the garment's pattern:
// skin, brows, lids, lips, beard, hair, eyes; weave, seams, plackets, pockets, stripes, checks, flowers. The light round every corner is baked in the figure's file: how much of the sky it sees (aL0.x)
// and from where (nine numbers), so a chin shades its throat and a sleeve its side without a shadow map.
// aA: kind * 16 + slot, then the corner's own share of the colour; aB: which limb (1 leg, 2 arm, 3 cloth over the legs, 4 head) and how far it goes along; aPat: place on the face (0.01 mm) or on the pattern (0.1 mm).
import { MeshPhysicalMaterial, DoubleSide, Color, ShaderChunk, Vector2, Vector4, Matrix3 } from 'three';
import { GAIT_GLSL } from '../gait.js';
import { STANCE_GLSL } from '../stance.js';
import { UNPACK_GLSL, FACE_GLSL, roofed } from '../material.js';

// these figures stand on straight legs, the others with a little bend in the knee: the walk and the stance leave out what makes up for it
const GAIT = GAIT_GLSL.replaceAll('0.1695', '0.0').replaceAll('0.3470', '0.0'), STANCE = STANCE_GLSL.replace(/p\.z \+= q \* \(0\.034[^;]*;/, '').replace('int(clamp(b.z + 0.5, 0.0, 5.0))', 'int(mod(b.z + 0.5, 2.0))');

const VERT_HEAD = /* glsl */`
attribute vec4 aA; attribute vec4 aB; attribute vec4 aPat; attribute vec4 aL0; attribute vec4 aL1;
attribute vec4 iC0; attribute vec4 iC1; attribute vec4 iP0; attribute vec4 iP1;
uniform float uTime, uPx; uniform mat3 uHead; uniform vec4 uAt; uniform vec2 uLimb[3];
varying vec4 vCol; varying vec4 vCol2; varying vec4 vMisc; varying vec4 vPat; varying vec4 vL0; varying vec4 vL1; varying vec4 vL2; varying vec4 vP1; varying vec4 vInk;
#ifdef PEOPLE_ROOF
uniform vec2 uRoof; varying vec2 vRoof;
#endif
const vec2 aSlot = vec2(11.0, 1.0);
${UNPACK_GLSL}
${FACE_GLSL}
${GAIT}${STANCE}
float dElbow = 0.0;
// how far this corner turns at each joint: its share of the limb's own turn, so cloth bends softly over knee and elbow
void dSwing(vec4 b, float z, float ph, float A, float hipY) {
  vec3 w = b.yzw / 120.0; pA1 = pA2 = pA3 = 0.0; pKnee = 0.0; dElbow = 0.0;
  if (b.x > 1.5 && b.x < 2.5) { float s = sign(w.x), k = abs(w.x);
    if (A > 0.0) { float c = cos(ph - 0.25) * s; pA1 = (-A * 0.62 * c - 0.03) * k; pA2 = (0.06 + 0.5 * A * max(0.0, 0.3 - c)) * w.y; }
    else if (pLive > 0.5) { float r = pH1(ph + s * 2.7); pA1 = (0.08 * r - 0.05) * k; pA2 = 0.16 * pH1(ph * 1.7 + s) * w.y; } return; }
  if (A <= 0.0) return;
  if (b.x > 0.5 && b.x < 1.5) { vec4 g = pGait(ph, A, uLimb[0].x, uLimb[0].y, sign(w.x)); pA1 = g.x * abs(w.x); pA2 = -g.y * w.y; pA3 = (g.z - (g.x - g.y)) * w.z; }
  else if (b.x > 2.5 && b.x < 3.5) pSwing(vec4(w.x, 5.0, hipY, w.y), z, ph, A, hipY);
}
vec3 dMove(vec3 p, vec4 b, float hipY) {
  if (b.x < 0.5 || b.x > 3.5) return p; if (b.x > 2.5) return mix(p, pMove(p, vec4(b.y / 120.0, 5.0, hipY, b.z / 120.0), hipY), smoothstep(0.0, 0.14, b.z / 120.0));   // (eased in below the hip, or the cloth tears there)
  if (b.x < 1.5) { if (pA3 != 0.0) p = pRot(p, uLimb[0].y - (uLimb[0].x - uLimb[0].y) * 0.957, 0.0, pA3); if (pA2 != 0.0) p = pRot(p, uLimb[0].y, 0.0, pA2); return pA1 != 0.0 ? pRot(p, uLimb[0].x, 0.0, pA1) : p; }
  if (pA2 != 0.0) p = pRot(p, uLimb[2].x, uLimb[2].y, pA2); return pA1 != 0.0 ? pRot(p, uLimb[1].x, uLimb[1].y, pA1) : p;
}
// the head of this figure measured as the shared faces are: eyes at 10.8 mm, mouth at -62.5
vec3 dFace(vec3 m) { return vec3(m.x, m.y * (iP1.z - 2.0 * floor(iP1.z * 0.5 + 0.01) > 0.5 ? 1.19 : 1.086) + 10.8, m.z + 85.0) * 0.001; }
// is all the hair covered? under a chador always, else with a black scarf (as worn at shrines and in mourning)
float dCover() {
  #ifdef DRAPED_VEIL
  return 1.0;
  #else
  return step(0.5, iP1.z - 2.0 * floor(iP1.z * 0.5 + 0.01)) * step(dot(unpackRGB(iC1.y), vec3(0.3, 0.6, 0.1)), 0.012);
  #endif
}
float dGrow(vec3 f) { return 0.8 * pFace(f, iP1); }
`;
const VERT_NORMAL = /* glsl */`
float pPh = iP0.x + uTime * iP0.y, dKind = floor(aA.x / 16.0), dSlot = aA.x - 16.0 * dKind;
pStance(iP0, iP1, position.y, uTime); dSwing(aB, position.z, pPh, pA, iP0.w);
vec3 objectNormal = vec3(normal), dF = vec3(0.0); float dOut = 0.0;
if (dKind > 0.5 && dKind < 1.5) { dF = dFace(aPat.xyz * 0.01); dOut = dGrow(dF);
  if (dF.z > 0.0 && aB.z < 60.0) { vec3 n = transpose(uHead) * objectNormal, t = normalize(cross(vec3(0.0, 1.0, 0.0), n)), b = cross(n, t); n -= (dGrow(dF + 0.0015 * t) - dOut) / 0.0015 * t + (dGrow(dF + 0.0015 * b) - dOut) / 0.0015 * b; objectNormal = uHead * normalize(n); } }
objectNormal = fwdRotN(objectNormal, pA1 + pA2 + pA3); if (pLive > 0.5) objectNormal = pTurn(objectNormal);
`;
const VERT_BEGIN = /* glsl */`
vec3 transformed = vec3(position); vec4 pat = aPat; float strand = 0.0;
{
  float age = floor(iP1.z * 0.5 + 0.01), old = step(0.5, age) * step(age, 1.5);
  if (dKind > 0.5 && dKind < 1.5) {   // a face of one's own, and as much hair as one has
    float vol = 0.72 + 0.5 * pH1(floor(iP1.w * 97.0) + 4.0), hairy = aB.y / 120.0 * 0.024, thinner = (1.0 - iP1.y) * max(smoothstep(48.0, 80.0, aPat.y * 0.01), smoothstep(-95.0, -10.0, aPat.z * 0.01) * smoothstep(10.0, 40.0, aPat.y * 0.01));
    transformed += normal * (hairy * (vol * mix(0.45, 1.0, iP1.y) * (1.0 - thinner) - 1.0)) + mix(normal, uHead[2], step(0.03, dF.z) * exp(-pow(dF.x / 0.015, 2.0) - pow((dF.y + 0.02) / 0.03, 2.0))) * dOut + uHead * pMood(dF, iP1) * 1.25;
  } else if (dKind > 1.5 && dKind < 2.5) transformed += uHead * pMood(dFace(vec3(sign(aPat.w) * 31.5, 0.0, 0.0)), iP1) * 1.25;   // (the ball goes with its lids)
  #ifdef DRAPED_HAIR
  else if (dKind > 4.5) {   // a strand: a ribbon turned to the eye, never thinner than a pixel; instead fewer of them are drawn
    float vol = 0.72 + 0.5 * pH1(floor(iP1.w * 97.0) + 4.0), id = aB.w / 120.0, beard = step(0.5, aB.y), t = aB.z / 120.0, w = aPat.w * 1e-7;
    vec3 wp = (modelViewMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz, tv = mat3(modelViewMatrix) * mat3(instanceMatrix) * pTurn(aPat.xyz / 30000.0); float px = -wp.z * uPx, thin = min(1.0, 2.2 * mix(0.27, 0.19, beard) * 1e-3 / (0.55 * uPx * -(modelViewMatrix * instanceMatrix * vec4(0.0, 1.6, 0.0, 1.0)).z));   // (one answer for the whole strand)
    bool gone = dCover() > 0.5 ? true : beard > 0.5 ? id + 0.009 > smoothstep(0.30, 0.95, iP1.x) * thin : (id > mix(0.6, 1.0, iP1.y) * thin || aA.w / 120.0 > iP1.y + 0.3 + 0.3 * id);
    vec3 f = dFace(transpose(uHead) * (position - uAt.xyz) * uAt.w), n0 = normal;   // it goes with the face it grows on, and with the hair under it
    transformed += beard > 0.5 ? n0 * dGrow(f) + uHead * pMood(f, iP1) * 1.25 : n0 * (aA.z / 120.0 * 0.024 * (vol * mix(0.45, 1.0, iP1.y) - 1.0) + dGrow(f)); w = sign(w) * max(abs(w), 0.55 * px);
    vec3 side = normalize(cross(tv, wp)); side = transpose(mat3(instanceMatrix)) * (transpose(mat3(modelViewMatrix)) * side); float c = cos(-pTw), s = sin(-pTw); side = vec3(c * side.x + s * side.z, side.y, -s * side.x + c * side.z);
    transformed = gone ? vec3(0.0, 1.2, 0.0) : transformed + normalize(side) * w; strand = id; pat = vec4(tv, t);
  }
  #endif
}
transformed = dMove(transformed, aB, iP0.w); transformed = pStand(transformed, iP0.w); if (pA > 0.0) transformed.y += pBobAt(pPh, pA, iP0.w);
{
  float ink = iC1.w;
  #ifdef PEOPLE_ROOF
  { float in_ = floor(ink / 16.0); ink -= in_ * 16.0; vRoof = mix(vec2(1.0), uRoof, in_ / 15.0); }
  #endif
  float slot = dSlot, pk = iC0.x, pk2 = iC0.y, rough = 0.56; vec3 own = pow(aA.yzw / 160.0, vec3(2.2)), ck = vec3(1.0);
  if (slot < 0.5) {} else if (slot < 1.5) { pk = iC0.y; own = own.xxx; } else if (slot < 2.5) { pk = iC0.z; rough = 0.86; } else if (slot < 3.5) { pk = iC0.w; rough = 0.88; } else if (slot < 4.5) { pk = iC1.x; rough = 0.5; }
  else if (slot < 5.5) { pk = iC1.y; rough = 0.84; } else if (slot < 6.5) pk = iC1.z; else if (slot < 7.5) { pk = 16777215.0; rough = 0.35; } else if (slot > 11.5) { pk = iC0.y; own = own.xxx; }
  if (dKind > 4.5) pk = iC0.y;
  #ifdef DRAPED_VEIL
  if (dKind > 2.5 && dKind < 3.5 && slot > 1.5 && slot < 2.5) { pk = DRAPED_VEIL > 1.5 ? iC1.y : pk; rough = DRAPED_VEIL > 1.5 ? 0.84 : fract(ink); }
  #endif
  vec3 col = unpackRGB(pk) * (dKind > 0.5 && dKind < 2.5 ? vec3(1.0) : own), skin = unpackRGB(iC0.x); skin = mix(skin, vec3(dot(skin, vec3(0.3, 0.6, 0.1))), 0.12); if (slot < 0.5) col = skin * own; else if (dKind > 0.5 && dKind < 1.5) col = skin;
  vCol = vec4(col, rough); vCol2 = vec4(unpackRGB(iC0.y), (pA > 0.0 || pLive > 0.5) ? 1.0 : 0.0); vInk = vec4(unpackRGB(iC1.z), floor(ink)); vP1 = iP1;
  vMisc = vec4(dKind, dSlot, dKind > 4.5 ? strand : aB.z / 120.0, dCover()); vPat = dKind > 4.5 ? pat : dKind > 2.5 && dKind < 3.5 ? vec4(aPat.xy * 1e-4, aPat.zw) : vec4(aPat.xyz * 0.01, aPat.w);
  float yaw = pTw, c = cos(yaw), s = sin(yaw); vec3 ex = mat3(modelMatrix) * instanceMatrix[0].xyz; ex /= length(ex); vL0 = aL0; { vec3 h = floor((aL1.xyz + 128.0) / 256.0), l = aL1.xyz - h * 256.0; vL1 = vec4(h.x, l.x, h.y, l.y) * 0.0129; vL2 = vec4(h.z, l.z, 0.0, 0.0) * 0.0129; } vL0.yzw *= 1.64;
  vec2 e = normalize(vec2(ex.x, -ex.z)); vL2.zw = vec2(e.x * c - e.y * s, e.y * c + e.x * s);   // how the baked light lies in the world: a turn about the upright
  if (dKind > 4.5) vL0.x *= 0.55 + 0.45 * pat.w;
}
`;
const FRAG_HEAD = /* glsl */`
varying vec4 vCol; varying vec4 vCol2; varying vec4 vMisc; varying vec4 vPat; varying vec4 vL0; varying vec4 vL1; varying vec4 vL2; varying vec4 vP1; varying vec4 vInk;
float gRough = 0.6, gSkin = 0.0, gH = 0.0, gHk = 0.0, gSheen = 0.0, gHair = 0.0, gEar = 0.0, gKind = 0.0; vec3 gHairDir = vec3(0.0, 1.0, 0.0);
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
// how open the way to a light is: what this corner sees of the sky, asked in the light's direction
float openTo(vec3 l) { vec3 w = (vec4(l, 0.0) * viewMatrix).xyz; vec3 d = vec3(vL2.z * w.x - vL2.w * w.z, w.y, vL2.w * w.x + vL2.z * w.z);
  float s = 0.282095 * vL0.y + 0.488603 * (d.y * vL0.z + d.z * vL0.w + d.x * vL1.x) + 1.092548 * (d.x * d.y * vL1.y + d.y * d.z * vL1.z) + 0.315392 * (3.0 * d.z * d.z - 1.0) * vL1.w + 1.092548 * d.x * d.z * vL2.x + 0.546274 * (d.x * d.x - d.y * d.y) * vL2.y; return smoothstep(0.18, 0.80, s); }
vec3 bumpN(vec3 n, float h, float k) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1) * (float(gl_FrontFacing) * 2.0 - 1.0); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - k * g); }
float bell(vec2 q, vec2 c, vec2 r) { q = (q - c) / r; return exp(-dot(q, q)); }
float ln(float a, float a0, float y0, float a1, float y1) { return mix(y0, y1, clamp((a - a0) / (a1 - a0), 0.0, 1.0)); }
// where a beard grows (hair.js: beardAt)
float beardAt(vec3 m, float n) {
  float ax = abs(m.x), y0 = -67.5, c = ax < 30.0 ? ln(ax, 20.0, -48.0, 30.0, -52.0) : ax < 54.0 ? ln(ax, 42.0, -52.0, 54.0, -40.0) : ax < 63.0 ? ln(ax, 54.0, -40.0, 63.0, -22.0) : ln(ax, 63.0, -22.0, 72.0, 4.0), q = m.y - c + 4.0 * n;
  float b = (0.25 * smoothstep(5.0, -4.0, q) + 0.75 * smoothstep(-2.0, -17.0, q)) * smoothstep(-86.0, -78.0, m.z) * smoothstep(-140.0, -122.0, m.y + 0.45 * max(0.0, -m.z - 30.0));
  float must = smoothstep(-2.0, 2.0, m.y - y0 - 6.0) * smoothstep(3.0, -2.0, m.y + 49.0 + 0.02 * ax * ax) * smoothstep(33.0, 26.0, ax), mouth = smoothstep(1.35, 1.08, length(vec2(ax / 27.0, (m.y - y0 + 1.5) / 11.5)));
  return max(b * (1.0 - mouth), must) * smoothstep(-88.0, -76.0, m.z) * (1.0 - 0.75 * bell(vec2(ax, m.y), vec2(10.0, y0 - 15.0), vec2(5.0, 4.0)) * smoothstep(4.0, 7.0, ax)) * (1.0 - 0.9 * step(length(vec2((m.y + 5.0) / 30.0, (m.z + 92.0) / 19.0)), 1.02) * step(66.0, ax));
}
vec3 headColor(vec3 skin, vec3 hair, vec3 m, vec4 p, float sc, float ear) {
  float age = floor(p.z * 0.5 + 0.01), old = step(0.5, age) * step(age, 1.5), fem = step(0.5, p.z - 2.0 * age), id = floor(p.w * 97.0), ax = abs(m.x), y = m.y, fr = smoothstep(-45.0, -15.0, m.z), px = length(fwidth(m)) + 1e-4, det = 1.0 - smoothstep(0.35, 1.5, px); vec2 q = vec2(ax, y); vec3 c = skin;
  float n1 = vn3(m / 14.0 + id) * 2.0 - 1.0, n2 = vn3(m / 4.5 + id) * 2.0 - 1.0, ny = mix(-36.0, -33.0, fem), hue = hsh(vec2(id, 11.0)) - 0.5;
  c *= vec3(1.0 + 0.05 * hue, 1.0 - 0.015 * hue, 1.0 - 0.09 * hue) * mix(vec3(1.0), vec3(1.03, 0.95, 0.92), clamp(n1 * 0.8 + 0.4, 0.0, 1.0)) * (1.0 + 0.045 * n2);
  c *= mix(vec3(1.0), vec3(1.08, 0.84, 0.80), clamp(bell(q, vec2(44.0, -24.0), vec2(19.0, 15.0)) + 0.9 * bell(q, vec2(0.0, ny), vec2(11.0, 9.0)) + 0.35 * bell(q, vec2(0.0, -100.0), vec2(14.0, 10.0)), 0.0, 1.0) * fr);   // cheeks, nose, chin redder
  c *= mix(vec3(1.0), vec3(1.08, 0.80, 0.76), ear); c *= mix(vec3(1.0), vec3(0.86, 0.76, 0.76), clamp(bell(q, vec2(31.0, 4.0), vec2(19.0, 11.0)) + 0.8 * bell(q, vec2(20.0, -2.0), vec2(7.0, 9.0)), 0.0, 1.0) * fr * mix(1.0, 0.6, fem)); c *= mix(vec3(1.0), vec3(0.90, 0.82, 0.84), bell(q, vec2(27.0, -11.0), vec2(13.0, 5.0)) * fr);
  // the lids: their opening as sculpted (head.py), its rims, the line of the lashes
  float up = fem > 0.5 ? (ax < 26.5 ? ln(ax, 15.0, -2.5, 21.5, 2.7) + 1.3 * smoothstep(21.5, 26.5, ax) : ln(ax, 31.0, 4.1, 47.6, 0.2) + 0.9 * bell(q, vec2(38.0, y), vec2(5.0, 1.0))) : (ax < 27.0 ? ln(ax, 15.6, -2.4, 22.0, 1.9) + 1.3 * smoothstep(22.0, 27.0, ax) : ln(ax, 31.5, 3.3, 47.4, -0.9) + 0.7 * bell(q, vec2(38.0, y), vec2(5.0, 1.0)));
  float lo = -2.9 - 1.9 * sin(clamp((ax - 15.0) / 32.0, 0.0, 1.0) * 3.1416), open = smoothstep(14.5, 18.0, ax) * smoothstep(49.5, 46.0, ax) * fr;
  c *= mix(vec3(1.0), vec3(0.78, 0.58, 0.55), 0.8 * open * max(smoothstep(1.8, 0.2, abs(y - up)), 0.7 * smoothstep(1.5, 0.2, abs(y - lo))));
  c = mix(c, hair * 0.25, open * (0.55 + 0.3 * fem) * smoothstep(1.1 + px, 0.2, abs(y - up - 0.35)) * smoothstep(17.0, 24.0, ax)); c *= 1.0 - 0.22 * open * smoothstep(1.2 + px, 0.0, abs(y - up - 4.6));
  // lips
  float y0 = mix(-67.5, -61.5, fem), w = mix(25.5, 23.5, fem), h = mix(1.0, 1.2, fem) * (0.88 + 0.26 * hsh(vec2(id, 5.0))), t = clamp(ax / w, 0.0, 1.0), lu = y0 + h * (8.2 * (1.0 - pow(t, 1.7)) - 1.5 * exp(-ax * ax / 10.2)) + 0.2, ll = y0 - h * 10.4 * pow(max(0.0, 1.0 - pow(t, 2.2)), 0.8) - 0.3;
  float lip = smoothstep(-0.9 - px, 0.9 + px, lu - y + 0.4 * n2) * smoothstep(-0.9 - px, 0.9 + px, y - ll) * step(ax, w + 1.0) * smoothstep(-6.0, 2.0, m.z); vec3 lc = skin * mix(vec3(0.68, 0.47, 0.47), vec3(0.74, 0.38, 0.42), fem) * (0.92 + 0.14 * vn(vec2(m.x * 1.4, y * 0.2)));
  c = mix(c, lc, lip * mix(0.62, 0.72, fem)); c *= 1.0 - 0.55 * lip * exp(-pow((y - y0 + 0.6) / 1.1, 2.0));
  gRough = 0.56 - 0.10 * bell(q, vec2(0.0, -20.0), vec2(14.0, 40.0)) * fr - 0.05 * bell(q, vec2(0.0, 45.0), vec2(40.0, 25.0)) * fr - 0.14 * lip;
  if (old > 0.5) {   // lines on the forehead, at the eyes' corners, from nose to mouth
    float l = 0.0; for (int i = 0; i < 3; i++) l += smoothstep(1.2, 0.1, abs(y - 40.0 - 7.5 * float(i) - 1.5 * sin(m.x * 0.095 + float(i) * 2.0 + id))) * smoothstep(46.0, 30.0, ax) * 0.7;
    for (int i = 0; i < 3; i++) { float a = float(i) - 1.0; l += smoothstep(1.1, 0.1, abs(y - a * (ax - 47.0) * 0.45 - a)) * smoothstep(48.0, 51.0, ax) * smoothstep(64.0, 57.0, ax) * 0.7; } l += smoothstep(2.2, 0.2, abs(ax - 21.0 - 0.36 * (-38.0 - y))) * smoothstep(-72.0, -62.0, y) * smoothstep(-32.0, -38.0, y) * 0.8;
    c *= 1.0 - 0.32 * min(l, 1.0) * fr; }
  // brows: painted, in fine hairs that lean outward
  { float s = 0.6 + 0.8 * hsh(vec2(id, 7.0)), by = fem > 0.5 ? (ax < 26.0 ? ln(ax, 8.0, 15.0, 26.0, 21.6) : ax < 38.0 ? ln(ax, 26.0, 21.6, 38.0, 22.8) : ln(ax, 38.0, 22.8, 53.0, 15.0)) : (ax < 26.0 ? ln(ax, 8.0, 13.8, 26.0, 19.8) : ax < 38.0 ? ln(ax, 26.0, 19.8, 38.0, 20.3) : ln(ax, 38.0, 20.3, 53.0, 12.5)), bt = mix(3.4, 1.0, smoothstep(20.0, 53.0, ax)) * mix(1.0, 0.62, fem) * (0.8 + 0.35 * s) * smoothstep(5.0, 13.0, ax), d = abs(y - by) / max(bt, 0.1);
    float an = mix(1.15, 0.12, smoothstep(9.0, 34.0, ax)); vec2 g = vec2(cos(an) * ax + sin(an) * y, -sin(an) * ax + cos(an) * y); float hs = 0.6 * vn(vec2(g.x * 0.22, g.y * 2.3) + id) + 0.4 * vn(vec2(g.x * 0.4, g.y * 4.6) + 9.0);
    float b = smoothstep(1.25, 0.35, d + (hs - 0.45) * 1.1 * det) * smoothstep(55.0, 49.0, ax) * smoothstep(-30.0, -24.0, m.z) * step(0.0, y); c = mix(c, hair * 0.75, b * mix(0.72, mix(0.45, 0.92, hs), det) * smoothstep(5.0, 14.0, ax)); gRough = mix(gRough, 0.75, b); }
  // stubble and beard: skin darkened under the strands
  float bz = 0.0; if (fem < 0.5) { bz = beardAt(m, n2) * (1.0 - lip); float full = smoothstep(0.30, 0.85, p.x), st = 0.6 * vn(vec2(m.x * 2.4 + m.z * 1.7, y * 0.34) + id) + 0.4 * vn(vec2(m.x * 5.0 + m.z * 3.5, y * 0.8)); c = mix(c, c * vec3(0.78, 0.80, 0.83), bz * 0.55 * smoothstep(0.0, 0.25, p.x + 0.1));
    c = mix(c, mix(hair * 0.9 + 0.004, hair * mix(0.45, 1.5, st), det), smoothstep(0.02, 0.8, bz + (st - 0.5) * 0.7 * det * step(0.02, bz)) * full * 0.92); gRough = mix(gRough, 0.72, bz * full); gHair = bz * full * det * 0.6; }
  // hair of the head: an edge of single hairs, strands combed back, a parting
  float back = (1.0 - p.y) * 60.0 * smoothstep(-95.0, -10.0, m.z) * step(20.0, y) + (1.0 - fem) * 7.0 * hsh(vec2(id, 2.0)) * bell(q, vec2(40.0, 48.0), vec2(16.0, 22.0)), s0 = clamp(sc - back / 26.0 * step(0.001, sc), 0.0, 1.0);
  vec2 cb = fem > 0.5 ? vec2(m.z * 0.9 + ax * 0.45, ax * 0.10) : mix(vec2(m.z * 1.1 - y * 0.35, y * 0.07), vec2(m.x * 0.95 + m.z * 0.30, m.z * 0.05), smoothstep(45.0, 72.0, y)); float st = 0.55 * vn(cb * vec2(0.9, 1.0) + id) + 0.45 * vn(cb * vec2(2.7, 2.0) + 3.0), hm = smoothstep(0.30, 0.62, s0 + (st - 0.5) * 0.7 * det * step(0.02, s0));
  float bald = (1.0 - smoothstep(0.0, 0.45, p.y)) * smoothstep(50.0, 85.0, y); hm *= 1.0 - bald; vec3 hc = hair * mix(1.0, mix(0.42, 1.65, st), det); if (fem > 0.5) hc = mix(hc, skin * 0.55, 0.5 * smoothstep(1.4, 0.3, ax) * step(20.0, y));
  c = mix(c, hc, hm); gRough = mix(gRough, 0.62, hm); gHair = max(gHair, hm * det); gHairDir = fem > 0.5 ? vec3(sign(m.x) * 0.8, -0.4, -0.45) : mix(vec3(0.0, -0.85, -0.5), vec3(-0.55, 0.0, -0.75), smoothstep(45.0, 72.0, y));
  if (vMisc.w > 0.5) { float ln_ = 43.0 - 40.0 * pow(ax / 62.0, 4.0), wd = 0.8 + px, on = max(smoothstep(-wd, wd, y - ln_) * step(-112.0, m.z), smoothstep(0.10, 0.14, sc)); vec3 band = mix(vec3(0.012, 0.012, 0.014), vec3(0.10, 0.095, 0.09), step(0.72, hsh(vec2(id, 21.0)))) * (0.9 + 0.2 * vn(m.xy * 0.9));   // a headband under the chador or a black scarf: no hair is seen
    c = mix(c, band, on) * (1.0 - 0.35 * bell(vec2(0.0, y), vec2(0.0, ln_ - 1.5), vec2(1.0, 1.6)) * (1.0 - on)); gRough = mix(gRough, 0.88, on); gHair *= 1.0 - on; hm = on; det *= 1.0 - on; }
  // pores and small marks
  c *= 1.0 + (1.0 - hm) * (det * (0.10 * (vn3(m * 1.1) - 0.5) + 0.07 * (vn3(m * vec3(2.6, 2.2, 2.6)) - 0.5)) + 0.07 * (vn3(m * 0.42 + 7.0) - 0.5)); gH = det * (0.5 * vn3(m * vec3(2.6, 2.2, 2.6)) + 0.5 * vn3(m * 1.1)) + hm * det * st * 1.6; gHk = 0.00016;
  gSkin = (1.0 - hm) * (1.0 - 0.8 * bz * smoothstep(0.3, 0.85, p.x)); gEar = ear; return c;
}
vec3 eyeColor(vec3 m, float side, vec4 p) {   // m: place on the ball, mm from its middle
  float id = floor(p.w * 97.0), fem = step(0.5, p.z - 2.0 * floor(p.z * 0.5 + 0.01)); vec3 d = normalize(m); d.x += (hsh(vec2(id, 3.0)) - 0.5) * 0.16; d.y += (hsh(vec2(id, 4.0)) - 0.6) * 0.05; float r = asin(clamp(length(d.xy), 0.0, 1.0)) * 12.0, a = atan(d.y, d.x), px = fwidth(length(m.xy)) + 1e-4, ang = vn(vec2(a * 14.0, r * 0.8)) * 0.6 + vn(vec2(a * 34.0, r * 1.7)) * 0.4;
  vec3 iris = mix(mix(vec3(0.024, 0.012, 0.006), vec3(0.075, 0.036, 0.015), p.w), mix(vec3(0.075, 0.036, 0.015), vec3(0.17, 0.095, 0.042), p.w), ang * smoothstep(1.9, 4.2, r)); iris *= 1.0 - 0.6 * smoothstep(4.7, 5.7, r); vec3 white = vec3(0.62, 0.57, 0.53) * mix(vec3(1.0), vec3(0.95, 0.68, 0.62), smoothstep(7.5, 12.5, abs(m.x)) * 0.8);
  vec3 c = mix(iris, white, smoothstep(5.45 - px, 6.05 + px, r)); c = mix(vec3(0.004), c, smoothstep(1.75 - px, 2.0 + px, r));
  float top = mix(3.2, 4.0, fem) - 0.012 * m.x * m.x; return c * mix(0.30, 1.0, smoothstep(-0.3, 3.6, top - m.y)) * mix(0.6, 1.0, smoothstep(-5.6, -3.4, m.y)) * smoothstep(-0.1, 0.38, vL0.x + 0.12);   // the upper lid's shadow, the lower lid's rim
}
float seam(float d, float w, float fw) { return 1.0 - smoothstep(w, w + fw + 0.0003, abs(d)); }
vec3 flower(vec3 c, vec3 ink, vec3 ink2, vec2 u, float size) { vec2 g = u / size, id = floor(g), f = fract(g) - 0.5; float t = hsh(id), r = length(f + 0.12 * vec2(t - 0.5, hsh(id + 4.0) - 0.5)), a = atan(f.y, f.x), w = fwidth(g.x) + 0.02, fl = smoothstep(w, -w, r - 0.22 - 0.07 * cos(a * 5.0 + t * 6.0)); c = mix(c, t > 0.5 ? ink : ink2, fl * 0.8); return mix(c, c * 0.5, 0.8 * smoothstep(w, -w, r - 0.06)); }
vec3 clothColor(vec3 c, vec4 pat, float slot) {
  vec2 u = pat.xy; float pid = floor(pat.z + 0.5), gid = floor(pat.w + 0.5), fw = length(fwidth(u)) + 1e-6, near = 1.0 - smoothstep(0.0004, 0.0016, fw), id = floor(vP1.w * 97.0), who = hsh(vec2(id, 21.0)), lum = dot(c, vec3(0.3, 0.6, 0.1)), l = 0.0;
  float slub = vn(u * vec2(900.0, 60.0)) + vn(u * vec2(60.0, 900.0)) - 1.0; c *= 1.0 + 0.05 * slub * near + 0.06 * (vn(u * 9.0 + pid * 3.0) - 0.5);
  vec2 ur = mat2(0.8, 0.6, -0.6, 0.8) * u; float crease = vn(ur * vec2(23.0, 34.0) + 11.0 + id) * 0.65 + vn(mat2(0.6, -0.8, 0.8, 0.6) * u * vec2(61.0, 74.0) + id) * 0.35; gH = crease * 0.0016 + slub * near * 0.00005; gHk = 1.0;
  // woven or printed: as the person's palette says, else a fine stripe on some shirts, flowers or a border on some scarves
  float kind = gid < 2.5 || gid > 5.5 ? mod(vInk.w, 4.0) : gid > 3.5 && gid < 4.5 ? floor(vInk.w / 4.0) : 0.0; vec3 ink = vInk.xyz;
  if (kind > 0.5) { if (kind < 1.5) { vec2 k = abs(fract(u / 0.052) - 0.5), e = fwidth(u / 0.052) + 0.01; float d = 0.5 * (smoothstep(0.2 + e.x, 0.2 - e.x, k.x) + smoothstep(0.2 + e.y, 0.2 - e.y, k.y)); c = mix(c, ink, 0.75 * d); } else if (kind < 2.5) c = mix(c, ink, 0.7 * smoothstep(0.14 + fw / 0.021, 0.14 - fw / 0.021, abs(fract(u.x / 0.021) - 0.5))); else c = flower(c, ink, mix(ink, vec3(0.16, 0.25, 0.12), 0.6), u, 0.04); }
  else if ((gid < 1.5 || gid > 5.5) && lum > 0.25 && who < 0.4) c = mix(c, c * vec3(0.52, 0.62, 0.80), (1.0 - smoothstep(0.0007, 0.0011 + fw, abs(fract(u.x / 0.009) - 0.5) * 0.009)) * smoothstep(0.006, 0.003, fw) * 0.55);
  else if (gid > 3.5 && gid < 4.5 && lum > 0.02) { vec3 a = lum > 0.2 ? c * vec3(0.22, 0.30, 0.42) : vec3(0.62, 0.50, 0.32), b = lum > 0.2 ? c * vec3(0.75, 0.34, 0.24) : c * 0.25; if (who < 0.42) c = flower(c, a, b, u, 0.052); else if (who < 0.7) { float e = min(u.y, (0.60 - abs(u.x) - u.y) * 0.7071); c = mix(c, a, 0.75 * (seam(e - 0.035, 0.004, fw) + seam(e - 0.052, 0.0015, fw))); } }
  #ifdef DRAPED_VEIL
  if (DRAPED_VEIL > 1.5 && slot > 1.5 && slot < 2.5) c = flower(c, mix(c, ink, 0.75), mix(c, ink, 0.45), u, 0.034);
  #endif
  if (gid < 2.5) {
    if (pid < 0.5) { l = max(seam(u.x - 0.016, 0.0009, fw), 0.45 * seam(abs(u.x) - 0.012, 0.0006, fw)); gH += 0.0009 * smoothstep(0.016, 0.0148, u.x) * smoothstep(-0.024, -0.020, u.x);
      if (gid < 1.5) { vec2 p = abs(u - vec2(0.098, -0.255)) - vec2(0.056, 0.064); float d = max(p.x, p.y + 0.35 * max(0.0, abs(u.x - 0.098) - 0.02) * step(u.y, -0.255)); l = max(l, 0.8 * seam(d, 0.0007, fw)); gH += 0.0006 * smoothstep(0.0008, -0.0008, d); } }
    else if (pid > 1.5) { float e = u.y + (gid < 1.5 ? 0.48 : 0.44); l = 0.8 * seam(e - 0.062, 0.0008, fw); gH += 0.0008 * smoothstep(0.063, 0.061, e); }
  }
  c *= 1.0 - 0.38 * l; return c * (gl_FrontFacing ? 1.0 : 0.72);
}
`;
const FRAG_COLOR = /* glsl */`
#include <color_fragment>
gKind = floor(vMisc.x + 0.5); gRough = vCol.a; { float slot = floor(vMisc.y + 0.5); vec3 c = vCol.rgb;
  if (gKind < 0.5) { vec3 m = vPat.xyz; float far = 1.0 - smoothstep(0.25, 1.1, length(fwidth(m))); c *= 1.0 + far * (0.10 * (vn3(m * 1.1) - 0.5) + 0.07 * (vn3(m * 2.4) - 0.5)) + 0.08 * (vn3(m * 0.42 + 7.0) - 0.5); gH = far * (0.5 * vn3(m * 2.4) + 0.5 * vn3(m * 1.1)); gHk = 0.00016; gSkin = 1.0; }
  else if (gKind < 1.5) c = headColor(c, vCol2.rgb, vPat.xyz, vP1, vMisc.z, clamp(vPat.w / 100.0, 0.0, 1.0));
  else if (gKind < 2.5) { c = eyeColor(vPat.xyz, sign(vPat.w), vP1); gRough = 0.22; }
  else if (gKind < 3.5) { c = clothColor(c, vPat, slot); gSheen = 0.35; }
  else if (gKind < 4.5) { if (slot > 3.5 && slot < 4.5) { c *= 0.9 + 0.2 * vn3(vPat.xyz * 0.12); gRough = mix(gRough, 0.85, step(50.0, vPat.w)); } }
  else { c = c * mix(0.9, 1.7, vPat.w) + 0.004; gRough = 0.5; }
  diffuseColor.rgb = c; }
`;
const FRAG_NORMAL = /* glsl */`
#include <normal_fragment_maps>
if (gKind < 1.5 || (gKind > 2.5 && gKind < 3.5)) normal = bumpN(normal, gH, gHk);
#ifdef DRAPED_HAIR
if (gKind > 4.5) { vec3 v = normalize(vViewPosition), t = normalize(vPat.xyz), up = normalize(vNormal);
#ifdef FLIP_SIDED
  up = -up;
#endif
  up = normalize(mix(up, normalize(v - t * dot(v, t)), 0.35)); normal = normalize(up - t * dot(up, t) * 0.8); }
#endif
`;
// three's own loop over the lights, every one asked whether its way is open; skin lets some red light on past the shadow's edge and through the ears; hair shines in a band across its strands
const LIGHTS = `directLight.color *= mix(openTo(directLight.direction), 1.0, 0.3 * step(gKind, 1.5));
if (gSkin > 0.0) { float nl = dot(geometryNormal, directLight.direction); vec3 w = vec3(0.24, 0.10, 0.06), wr = clamp((vec3(nl) + w) / (1.0 + w), 0.0, 1.0); reflectedLight.directDiffuse += gSkin * max(vec3(0.0), wr * wr - vec3(clamp(nl, 0.0, 1.0))) * directLight.color * diffuseColor.rgb * RECIPROCAL_PI; reflectedLight.directDiffuse += gEar * clamp(-nl, 0.0, 1.0) * directLight.color * vec3(0.55, 0.10, 0.04) * 0.30; }
if (gHair > 0.0 || gKind > 4.5) { vec3 t = gKind > 4.5 ? normalize(vPat.xyz) : normalize(cross(cross(vNormal, (viewMatrix * vec4(gHairDir, 0.0)).xyz), vNormal)), hv = normalize(directLight.direction + geometryViewDir); t = normalize(t + normalize(vNormal) * (vMisc.z - 0.5) * 0.45 * step(4.5, gKind)); float th = dot(t, hv), s = sqrt(max(0.0, 1.0 - th * th)); reflectedLight.directSpecular += (gKind > 4.5 ? 1.0 : 0.7 * gHair) * directLight.color * smoothstep(-0.3, 0.5, dot(normalize(vNormal), directLight.direction)) * (0.0045 * pow(s, 70.0) + 0.02 * pow(s, 16.0) * (diffuseColor.rgb * 5.0 + 0.02)); }`;

// one for each figure's file (the turn of its head and its joints differ); all share the crowd's uniforms. veil: 0 none, 1 a plain chador, 2 a printed one
export function drapedMaterial(meta, uniforms, { roof = false, hair = false, veil = 0 } = {}) {
  const m = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: 0.75, sheenColor: new Color(0.12, 0.12, 0.12), side: DoubleSide }); m.defines = { ...m.defines, ...(roof && { PEOPLE_ROOF: 1 }), ...(hair && { DRAPED_HAIR: 1 }), ...(veil && { DRAPED_VEIL: veil.toFixed(1) }) };
  const L = meta.limb, own = { uHead: { value: new Matrix3().fromArray(meta.head) }, uAt: { value: new Vector4(...meta.at, 1000 / meta.hs) }, uLimb: { value: [new Vector2(L[0], L[1]), new Vector2(L[2], L[3]), new Vector2(L[4], L[5])] } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, { uTime: uniforms.uTime, uFill: uniforms.uFill, uPx: uniforms.uPx }); if (roof) sh.uniforms.uRoof = uniforms.uRoof;
    sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <beginnormal_vertex>', VERT_NORMAL).replace('#include <begin_vertex>', VERT_BEGIN);
    sh.fragmentShader = 'uniform vec3 uFill;\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_HEAD)
      .replace('#include <color_fragment>', FRAG_COLOR).replace('#include <normal_fragment_maps>', FRAG_NORMAL)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, 0.05, 1.0);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uFill * vL0.x;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.sheenColor = vec3(gSheen * 0.35); material.specularColorBlended *= gKind < 1.5 ? 0.75 - 0.4 * gHair : gKind < 2.5 ? 1.0 : gKind < 3.5 ? 0.45 : gKind < 4.5 ? 1.0 : 0.2;\nif (gKind > 1.5 && gKind < 2.5) material.roughness = 0.12;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if (gSheen > 0.0) { // the bloom of cloth in light from all round: dark cloth keeps its folds and outline at night
  float nv = abs(dot(normal, normalize(vViewPosition))), rim = pow(1.0 - nv, 2.5) * mix(1.0, 0.4, smoothstep(0.9, 1.0, 1.0 - nv)); vec3 amb = ambientLightColor + uFill * 2.0;
  #if NUM_HEMI_LIGHTS > 0
    amb += getHemisphereLightIrradiance(hemisphereLights[0], normal);
  #endif
  reflectedLight.indirectDiffuse += amb / (1.0 + 0.65 * amb) * 0.5 * (0.034 + 0.16 * rim) * (0.45 + 0.7 * max(0.0, dot(normal, vec3(0.42, 0.62, 0.66)))); }`)
      .replace('#include <aomap_fragment>', '{ float ao = clamp(vL0.x * 1.02, 0.0, 1.0); reflectedLight.indirectDiffuse *= pow(vec3(ao), vec3(1.0) - 0.45 * clamp(diffuseColor.rgb, 0.0, 1.0)); reflectedLight.indirectSpecular *= ao * ao; }');
    if (roof) sh.fragmentShader = roofed(sh.fragmentShader).replace('uniform vec3 uFill;', 'uniform vec3 uFill; varying vec2 vRoof;\nvec3 inHall(vec3 c) { return mix(c, dot(c, vec3(0.3, 0.6, 0.1)) * vec3(1.05, 1.0, 0.92), clamp((1.0 - vRoof.y) * 4.0, 0.0, 1.0)); }\n');
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin).replace(/(get(?:Point|Directional|Spot)LightInfo\([^;]*;)/g, `$1\n${LIGHTS}`);
  };
  m.customProgramCacheKey = () => 'draped-v1' + (roof ? 'r' : '') + (hair ? 'h' : '') + veil;
  return m;
}
