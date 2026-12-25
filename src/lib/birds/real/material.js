// The material of the measured birds. The vertex shader moves each instance from its own numbers:
//   aAnim (wingbeat phase, amplitude, fold 0 spread..1 folded, rest 0 flying..1 standing)   aPose (gait, neck, legs, dihedral + 8 x colour form)
//   aMood (feeding, asleep, preening -1..1 (which side), extra: the species' own posture)    aStep (walking 0..1, head turned, tail fanned, -)
// Neck and head follow frames read from a table, one row of frames per posture, mixed by these numbers; legs are bent by their joints so that a
// standing foot stays where it stands; wings turn at shoulder and wrist. The feathers' colours and marks: fragment.js.
import { MeshStandardMaterial, DoubleSide, Vector2, Vector3, Vector4, DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three';
import { swap } from '../../shader.js';
import { FRAG_HEAD, FRAG_COLOR, FRAG_ROUGH, FRAG_NORMAL, FRAG_GLOW } from './fragment.js';
import { POSES } from './skin.js';

const TEX = new Map();
const table = (t) => { if (!TEX.has(t.data)) { const x = new DataTexture(t.data, t.w, t.h, RGBAFormat, FloatType); x.minFilter = x.magFilter = NearestFilter; x.needsUpdate = true; TEX.set(t.data, x); } return TEX.get(t.data); };
const rgb = (c) => { const n = parseInt(c.slice(1), 16), f = (x) => ((x & 255) / 255) ** 2.2; return new Vector3(f(n >> 16), f(n >> 8), f(n)); };

const VERT = `#include <common>
attribute vec3 aRest; attribute vec3 aRestN; attribute vec4 aPart; attribute vec4 aWing;
attribute vec4 aAnim; attribute vec4 aPose; attribute vec4 aMood; attribute vec4 aStep;
uniform highp sampler2D uNeckT; uniform highp sampler2D uSkins; uniform int uSkinRows;
uniform vec3 uShoulder; uniform vec2 uWrist; uniform vec2 uHip; uniform float uTilt[${POSES.length}]; uniform vec4 uWingK;
uniform vec4 uLegA; uniform vec4 uLegB; uniform vec4 uLegF; uniform vec4 uStepK; uniform float uSit; uniform vec4 uLook;
flat varying float vId; varying vec3 vW; varying vec4 vSkin; varying vec4 vMark; varying float vFold; varying float vShut; varying vec3 vHead; varying vec3 vPx; varying float vPart; varying float vWing; varying float vBow; uniform vec4 uPhoto; uniform vec2 uEye;
vec2 rot2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
vec3 qrot(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
void birdPose(out vec3 P, out vec3 N) {
  float form = floor((aPose.w + 4.0) / 8.0), dihedral = aPose.w - form * 8.0, rest = aAnim.w;
  int kind = int(aPart.w + 0.5);
  float w[${POSES.length}]; float calm = 1.0 - clamp(aMood.x + aMood.y + abs(aMood.z) + aMood.w, 0.0, 1.0);
  w[0] = 1.0 - rest; w[1] = rest * calm; w[2] = rest * aMood.x; w[3] = rest * aMood.y; w[4] = rest * abs(aMood.z); w[5] = rest * aMood.w;
  if (kind == 3) { float r = (1.0 - rest) * smoothstep(0.2, 1.0, aStep.z); w[0] -= r; w[1] += r; }   // coming down or getting up the body stands steep, the head stays level
  P = position; N = normal;
  if (kind == 1) {
    float sd = sign(aPart.x); vec3 p = position, n = normal; p.x *= sd; n.x *= sd;
    vec3 L = p - uShoulder; float ph = aAnim.x, amp = aAnim.y, a = dihedral + amp * sin(ph), up = max(0.0, cos(ph)) * amp, h = aPart.y;
    float a2 = amp * uWingK.y * sin(ph - 0.9) + uWingK.z * (1.0 - min(1.0, amp * 2.5)), f = up * uWingK.x * h, tw = -amp * uWingK.w * cos(ph);
    float air = -amp * cos(ph) * aPart.z * aPart.z; L.y += air * 0.9;                    // the feathers' ends bend against the air
    vec3 H = vec3(L.x - uWrist.x, L.y, L.z - uWrist.y);
    float c = cos(f), s = sin(f); H.xz = vec2(H.x * c + H.z * s, -H.x * s + H.z * c); n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c);   // the hand drawn back on the upstroke
    H.xy = rot2(H.xy, a2 * h); n.xy = rot2(n.xy, a2 * h); L = H + vec3(uWrist.x, 0.0, uWrist.y);
    float t2 = tw * clamp(L.x / uWrist.x, 0.0, 1.5); L.yz = rot2(L.yz, t2); n.yz = rot2(n.yz, t2);
    L.xy = rot2(L.xy, a); n.xy = rot2(n.xy, a);
    p = uShoulder + L; p.x *= sd; n.x *= sd;
    float k = aAnim.z, k2 = k * k * (3.0 - 2.0 * k); P = mix(p, aRest, k2); N = mix(n, aRestN, k2); P.x += sd * sin(k2 * 3.14159) * uShoulder.x * 0.8 * (1.0 - rest);
  } else if (kind == 2) { P = mix(position, aRest, aAnim.z); if (aPart.z > 0.5 && form > 0.5) P = vec3(0.0, uHip);   // (feathers only the drake shows)
    N = mix(normal, aRestN, aAnim.z); }
  else if (kind == 5) {
    P = mix(position, aRest, rest * (1.0 - aStep.z)); N = mix(normal, aRestN, rest);
    float g = aPart.x * aStep.z * uLook.z; vec2 r = rot2(vec2(P.x, P.z - uLook.w), g); P.x = r.x; P.z = uLook.w + r.y; if (aPart.z > 0.5 && form > 0.5) P = vec3(0.0, uHip);   // (the drake's curls)
  } else if (kind == 3) {
    vec3 C = vec3(0.0), J = vec3(0.0); vec4 Q = vec4(0.0); float fat = 0.0; int k = int(aPart.x + 0.5);
    for (int p = 0; p < ${POSES.length}; p++) { if (w[p] < 0.002) continue; vec4 a = texelFetch(uNeckT, ivec2(k, p * 2), 0), q = texelFetch(uNeckT, ivec2(k, p * 2 + 1), 0);
      vec3 j = k == 47 ? texelFetch(uNeckT, ivec2(46, p * 2), 0).xyz : a.xyz; if (p == 4 && aMood.z < 0.0) { a.x = -a.x; j.x = -j.x; q.y = -q.y; q.z = -q.z; }
      C += w[p] * a.xyz; J += w[p] * j; fat += w[p] * a.w; Q += w[p] * (dot(Q, q) < 0.0 ? -q : q); }
    if (aPart.z > 0.5 && form > 0.5) fat = 0.0;   // (the duck has no collar)
    Q = normalize(Q); float u = aPart.x / 47.0, y = aStep.y * u * u * calm;
    vec3 o = position * vec3(fat, fat, 1.0); P = qrot(Q, o) + C - J; N = qrot(Q, normal);
    float cy = cos(y), sy = sin(y); P.xz = vec2(P.x * cy + P.z * sy, -P.x * sy + P.z * cy); N.xz = vec2(N.x * cy + N.z * sy, -N.x * sy + N.z * cy); P += J;                    // the head turns on the end of the neck
    float f = fract(aPose.x / 3.14159265), bob = f < 0.3 ? mix(-1.0, 1.0, f / 0.3) : mix(1.0, -1.0, (f - 0.3) / 0.7);   // the head stands still, then darts forward
    P.z += bob * uLook.x * u * aStep.x * calm * rest; P.y += sin(aPose.y * 5.0) * uLook.y * u * calm * rest;
  }
  if (kind == 4) {
    float sd = aPart.x, leg = aPose.z, ph = fract(aPose.x / 6.2831853 + (sd > 0.0 ? 0.0 : 0.5));
    vec2 H = uLegA.xy, A0 = uLegA.zw, F0 = uLegB.xy; float l1 = distance(H, A0), l2 = distance(A0, F0);
    float st = ph < 0.6 ? 0.5 - ph / 0.6 : smoothstep(0.0, 1.0, (ph - 0.6) / 0.4) - 0.5, sw = ph < 0.6 ? 0.0 : sin((ph - 0.6) / 0.4 * 3.14159);
    vec2 Hs = H - vec2(0.0, uSit * aMood.y * rest * aPose.z), F = F0 + aStep.x * vec2(st * uStepK.x, sw * uStepK.y);
    if (sd * aStep.w > 0.5) F += vec2(0.3, 0.72) * abs(aStep.w) * l2 * 0.92;                  // standing on one leg
    vec2 D = F - Hs; float dl = min(length(D), (l1 + l2) * 0.999), al = atan(D.y, D.x);
    float t1 = al - acos(clamp((l1 * l1 + dl * dl - l2 * l2) / (2.0 * l1 * dl), -1.0, 1.0)); vec2 A = Hs + l1 * vec2(cos(t1), sin(t1));
    float t2 = atan(F.y - A.y, F.x - A.x), t3 = -aStep.x * sw * 0.9 - (sd * aStep.w > 0.5 ? 0.9 * abs(aStep.w) : 0.0);
    t1 = mix(uLegF.x, t1, leg); t2 = mix(uLegF.y, t2, leg); t3 = mix(uLegF.z, t3, leg); Hs = mix(H + vec2(-uStepK.w, uLegB.w), Hs, leg);
    float r1 = atan(A0.y - H.y, A0.x - H.x), r2 = atan(F0.y - A0.y, F0.x - A0.x);
    A = Hs + l1 * vec2(cos(t1), sin(t1)); F = A + l2 * vec2(cos(t2), sin(t2));
    vec2 q = position.zy, m = normal.zy; int seg = int(aPart.y + 0.5);
    if (seg == 0) { q = Hs + rot2(q - H, t1 - r1); m = rot2(m, t1 - r1); } else if (seg == 1) { q = A + rot2(q - A0, t2 - r2); m = rot2(m, t2 - r2); }
    else { vec2 o = q - F0; float close = max((1.0 - leg) * uLegF.w, sd * aStep.w > 0.5 ? abs(aStep.w) : 0.0); o.x *= 1.0 - 0.25 * close; P.x = mix(P.x, sd * uLegB.z, 0.65 * close); q = F + rot2(o, t3); m = rot2(m, t3); }
    P.zy = q; N.zy = m; if (uStepK.w > 0.0) P.x *= mix(0.42, 1.0, leg);   // (a stork's legs trail side by side)
  } else {
    float t = 0.0; for (int p = 0; p < ${POSES.length}; p++) t += w[p] * uTilt[p]; float c = cos(t), s = sin(t);
    vec2 r = vec2(P.y, P.z) - uHip; P.y = uHip.x + r.x * c + r.y * s; P.z = uHip.y - r.x * s + r.y * c; N.yz = vec2(N.y * c + N.z * s, -N.y * s + N.z * c);
    P.y -= uSit * aMood.y * rest * aPose.z; P.y += abs(sin(aPose.x)) * uStepK.z * aStep.x * rest;
  }
  vec3 R0 = kind == 0 ? position : kind == 2 ? mix(position, aRest, aAnim.z) : aRest;                                                    // where it lies on the folded, standing bird: pixels of the side photo
  if (kind == 3) { int k = int(aPart.x + 0.5); R0 = qrot(texelFetch(uNeckT, ivec2(k, 3), 0), position) + texelFetch(uNeckT, ivec2(k, 2), 0).xyz; }
  vec2 r0 = rot2(R0.yz - uHip, -uTilt[1]) + uHip; vPx = vec3(uPhoto.x + r0.y / uPhoto.z, uPhoto.y - r0.x / uPhoto.w, R0.x * 1000.0); vPart = kind == 1 ? 1.0 : kind == 4 ? 2.0 : 0.0;
  N = normalize(N + 1e-7); vHead = kind == 3 ? vec3(R0.x, vec2(uEye.y - vPx.y, (vPx.x - uEye.x) * sign(uPhoto.z)) * uPhoto.w) : vec3(-9.0);
  vWing = aAnim.z; vBow = max(1.0 - aAnim.z, aMood.x * rest); vId = aWing.w; vW = aWing.xyz; vFold = kind == 1 || kind == 2 || kind == 5 ? aAnim.z : 1.0; vShut = aMood.y * rest;
  if (aWing.z > 2.5) { int W = 512, i = gl_VertexID * 2, r = i / W + int(form) * uSkinRows; vSkin = texelFetch(uSkins, ivec2(i % W, r), 0); vMark = texelFetch(uSkins, ivec2(i % W + 1, r), 0); } else { vSkin = vec4(1.0); vMark = vec4(0.0); }
  vSkin.a += form * 16.0;
}
vec3 birdP;`;

export function realMaterial(S, info, lod) {
  const m = new MeshStandardMaterial({ roughness: S.roughness ?? 0.8, metalness: 0, side: DoubleSide }), L = info.leg, k = S.plan.motion || {}, g = S.ground || {};
  const u = {
    uNeckT: { value: table({ data: info.neck, w: info.K, h: POSES.length * 2 }) }, uSkins: { value: table(info.skins) }, uSkinRows: { value: info.skins.rows }, uPlume: { value: table(info.plumes) }, uPlumeRows: { value: info.plumes.rows },
    uShoulder: { value: new Vector3(...info.shoulder) }, uWrist: { value: new Vector2(info.wristX, info.wristZ) }, uHip: { value: new Vector2(info.hip[1], info.hip[2]) }, uTilt: { value: info.tilt },
    uWingK: { value: new Vector4(k.sweep ?? 0.5, k.hand ?? 0.5, S.wing.kink || 0, k.twist ?? 0.18) },
    uLegA: { value: new Vector4(...L.H, ...L.A) }, uLegB: { value: new Vector4(...L.P, S.plan.leg.xFoot, S.plan.leg.lift ?? 0) }, uLegF: { value: new Vector4(...(S.plan.leg.fly || [-2.9, -3.05, -2.9, 1])) },
    uStepK: { value: new Vector4((g.stepLen ?? 0.08) * 1.2, g.lift ?? 0.02, g.rise ?? 0, S.plan.leg.back ?? 0) }, uSit: { value: S.plan.sit || 0 }, uLook: { value: new Vector4(g.bob ?? 0, k.nod ?? 0.002, k.fan ?? 0, info.fanZ ?? 0) },
    uFeather: { value: new Vector4(...(S.plan.look || [0.16, 0.1, 0, 0])) }, uGlow: { value: new Vector3() }, uLid: { value: rgb(S.plan.lid || '#8f949c') }, uDay: { value: 1 },
    uPhoto: { value: new Vector4(...S.plan.photo.o, S.plan.photo.s * S.plan.photo.dir, S.plan.photo.s) },
    uEye: { value: new Vector2(...S.plan.eye.at) }, uFace: { value: S.plan.face?.kind || 0 }, uHorn: { value: rgb(S.plan.face?.horn || '#888888') }, uPlum: { value: rgb(S.plan.face?.plume || '#888888') },
    uSheen: { value: (S.plan.sheen || ['#2f7a5a', '#7a4f86', '#2b3f9a', '#1f7a70']).map(rgb) },
  };
  m.userData.u = u; m.defines = lod === 'close' ? { BIRD_CLOSE: '' } : lod === 'far' ? { BIRD_FAR: '' } : {};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    swap(sh, 'vertex', '#include <common>', VERT); swap(sh, 'vertex', '#include <beginnormal_vertex>', 'vec3 objectNormal; birdPose(birdP, objectNormal);'); swap(sh, 'vertex', '#include <begin_vertex>', 'vec3 transformed = birdP;');
    swap(sh, 'fragment', '#include <common>', FRAG_HEAD); swap(sh, 'fragment', '#include <color_fragment>', FRAG_COLOR); swap(sh, 'fragment', '#include <roughnessmap_fragment>', FRAG_ROUGH);
    swap(sh, 'fragment', '#include <normal_fragment_maps>', FRAG_NORMAL); swap(sh, 'fragment', '#include <emissivemap_fragment>', FRAG_GLOW);
  };
  m.customProgramCacheKey = () => `birds-real-6-${lod === 'close' ? 'c' : lod === 'far' ? 'f' : 'n'}`;
  return m;
}
