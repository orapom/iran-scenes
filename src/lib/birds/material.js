// The birds' material: a standard (lit) material whose vertex shader moves each instance's bird from its own numbers:
//   aAnim = (wingbeat phase, wingbeat amplitude, wing fold 0 spread..1 folded, rest 0 flight body..1 rest body)
//   aPose = (gait phase, neck bend (+ head down), legs 0 tucked/trailing..1 standing, wing dihedral (radians, + up))
// The wing turns at the shoulder and again at the wrist (the hand lags the arm and is swept back and in on the upstroke,
// as real wings flex); folded, it lies on the flank. Legs swing about the hip with a foot lift; the neck bends about its
// base (feeding, pecking); the head bobs on each step (pigeons). The underside of wings and tail has its own colour,
// chosen by the face that is seen; fine feather lines on the flight feathers fade out with distance.
import { MeshStandardMaterial, DoubleSide, Vector2, Vector3, Vector4, Color, DataTexture, RGBAFormat, FloatType, NearestFilter } from 'three';

export function birdMaterial(sp, info, morphs) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: sp.roughness ?? 0.8, metalness: 0, side: DoubleSide });
  const g = sp.ground || {};
  const u = {
    uShoulder: { value: new Vector3(...info.shoulder) },
    uWristX: { value: info.wristX },
    uHip: { value: new Vector3(...info.hip) },
    uNeck: { value: new Vector3(...info.neck) },
    uGait: { value: new Vector4(g.stride ?? 0.5, (sp.legs.tibia + sp.legs.tarsus) * 0.18, g.bob ?? 0, sp.wing.flex ?? 0.45) },
    uKink: { value: sp.wing.kink || 0 },
    uPitch: { value: info.pitch || 0 },
    uGlow: { value: new Color(0, 0, 0) },
    uMorphs: { value: null },
    uFeather: { value: sp.feather ?? 0.1 },   // how strongly the body feathers' edges show
    uStreak: { value: new Vector2(...(sp.streak || [0, 0])) },   // dark streaks: strength, and 1 when the breast has them too
    uHand: { value: sp.wing.wrist },
  };
  if (morphs) {
    const t = new DataTexture(morphs.data, morphs.w, morphs.h, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true;
    u.uMorphs.value = t; m.defines = { BIRD_MORPHS: '' };
  }
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 aRest; attribute vec3 aRestN; attribute vec3 aCol2; attribute vec4 aPart; attribute vec3 aWing;
attribute vec4 aAnim; attribute vec4 aPose;
uniform vec3 uShoulder; uniform float uWristX; uniform vec3 uHip; uniform vec3 uNeck; uniform vec4 uGait; uniform float uKink; uniform float uPitch;
#ifdef BIRD_MORPHS
uniform highp sampler2D uMorphs;
#endif
float dihedral; float morph;
varying vec3 vCol2; varying vec3 vWing; varying float vFold;
vec2 rot2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
void flapWing(inout vec3 p, inout vec3 n, float sd) {
  p.x *= sd; n.x *= sd;
  vec3 L = p - uShoulder;
  if (L.x > 1e-5) {
    float ph = aAnim.x, amp = aAnim.y;
    float a = dihedral + amp * sin(ph);
    float upk = max(0.0, cos(ph)) * amp;                       // the upstroke: the wing flexes
    float a2 = amp * 0.55 * sin(ph - 0.9) + uKink * (1.0 - min(1.0, amp * 2.5));
    float wx = uWristX - uShoulder.x;
    if (L.x <= wx) { L.xy = rot2(L.xy, a); n.xy = rot2(n.xy, a); }
    else {
      vec3 H = vec3(L.x - wx, L.y, L.z);
      float f = upk * uGait.w;                                   // hand swept back and in
      float c = cos(f), s = sin(f);
      H.xz = vec2(H.x * c + H.z * s, -H.x * s + H.z * c); n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c);
      vec2 W = rot2(vec2(wx, 0.0), a);
      L.xy = W + rot2(H.xy, a + a2); L.z = H.z; n.xy = rot2(n.xy, a + a2);
    }
  }
  p = uShoulder + L; p.x *= sd; n.x *= sd;
}
vec3 birdP;
void birdPose(out vec3 P, out vec3 N) {
  morph = floor((aPose.w + 4.0) / 8.0); dihedral = aPose.w - morph * 8.0;
  vec3 pf = position, nf = normal;
  float k = aAnim.w;
  if (aPart.x != 0.0) { flapWing(pf, nf, sign(aPart.x)); k = aAnim.z; }
  else if (aPart.y != 0.0) k = aPose.z;
  P = mix(pf, aRest, k); N = normalize(mix(nf, aRestN, k) + 1e-6);
  if (aPart.y == 0.0 && uPitch != 0.0) {                       // the body raised at rest, about the hip
    float pa = uPitch * aAnim.w, c = cos(pa), s = sin(pa);
    vec2 r = vec2(P.y - uHip.y, P.z - uHip.z); P.y = uHip.y + r.x * c + r.y * s; P.z = uHip.z - r.x * s + r.y * c;
    N.yz = vec2(N.y * c + N.z * s, -N.y * s + N.z * c);
  }
  if (aPart.y != 0.0 && aPose.z > 0.0) {                       // walking legs
    float sd = sign(aPart.y), t = abs(aPart.y);
    float g = aPose.x + (sd > 0.0 ? 0.0 : 3.14159265);
    float sw = uGait.x * sin(g) * aPose.z;
    vec2 r = P.yz - uHip.yz; P.yz = uHip.yz + rot2(r, sw); N.yz = rot2(N.yz, sw);
    P.y += uGait.y * max(0.0, cos(g)) * t * aPose.z;
  }
  if (aPart.z > 0.0) {
    float b = aPose.y * sqrt(aPart.z);   // more of the bend near the base, as a neck lowers                                // the neck bends about its base
    if (b != 0.0) { vec2 r = vec2(P.z - uNeck.z, P.y - uNeck.y); r = rot2(r, -b); P.z = uNeck.z + r.x; P.y = uNeck.y + r.y; vec2 nn = rot2(vec2(N.z, N.y), -b); N.z = nn.x; N.y = nn.y; }
    if (uGait.z > 0.0 && aPose.z > 0.0) {                       // the head holds still, then thrusts forward
      float f = fract(aPose.x / 3.14159265);
      float o = f < 0.25 ? mix(-1.0, 1.0, f / 0.25) : mix(1.0, -1.0, (f - 0.25) / 0.75);
      P.z += o * uGait.z * aPart.z * aPose.z * step(0.001, uGait.x);
    }
  }
}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal; birdPose(birdP, objectNormal);\nvCol2 = aCol2; vWing = aWing; vFold = aAnim.z;\n#ifdef BIRD_MORPHS\n{ int r = int(morph) * 2; vColor.rgb = texelFetch(uMorphs, ivec2(gl_VertexID, r), 0).rgb; vCol2 = texelFetch(uMorphs, ivec2(gl_VertexID, r + 1), 0).rgb; }\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed = birdP;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vCol2; varying vec3 vWing; varying float vFold; uniform vec3 uGlow; uniform float uFeather; uniform float uHand; uniform vec2 uStreak;
// rows of rounded feathers, each over the next: x across, y toward the bill; -1 deep under its neighbour .. +1 the pale fringe
float feathers(vec2 g) {
  float row = floor(g.y), c = (fract(g.x + 0.5 * mod(row, 2.0)) - 0.5) * 2.0, e = fract(g.y) - 0.52 * c * c;
  float aa = max(fwidth(g.x), fwidth(g.y));
  float v = e < 0.0 ? -1.0 + smoothstep(-0.4, 0.0, e) * 0.35 : 0.75 * (1.0 - smoothstep(0.04, 0.3, e)) - 0.25 * smoothstep(0.3, 1.0, e);
  return v * (1.0 - smoothstep(0.22, 0.6, aa));
}
float shafts(vec2 g) {   // a dark streak along each feather's middle
  float row = floor(g.y), c = abs(fract(g.x + 0.5 * mod(row, 2.0)) - 0.5) * 2.0, aa = max(fwidth(g.x), fwidth(g.y));
  return (1.0 - smoothstep(0.16, 0.5, c)) * smoothstep(0.05, 0.4, fract(g.y)) * (1.0 - smoothstep(0.3, 0.8, aa));
}
float edges(float x, float w) { float aa = fwidth(x), e = abs(fract(x) - 0.5) * 2.0; return smoothstep(1.0 - w - aa, 1.0, e) * (1.0 - smoothstep(0.25, 0.6, aa)); }`)
      .replace('#include <color_fragment>', `diffuseColor.rgb *= gl_FrontFacing ? vColor.rgb : vCol2;
diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, 0.82);   // plumage is duller than flat paint
float kind = floor(vWing.z + 0.5);
if (kind == 1.0) {                                             // wings: coverts in rows, then the flight feathers
  float hand = smoothstep(uHand - 0.01, uHand + 0.01, vWing.x), quill = smoothstep(0.42, 0.5, vWing.y);
  float open = edges(vWing.x * 22.0, 0.2), shut = edges(vWing.y * 6.0, 0.22);
  float line = mix(open, shut, hand * smoothstep(0.5, 0.9, vFold)) * max(quill, hand * smoothstep(0.5, 0.9, vFold));
  float cov = feathers(vec2(vWing.x * 20.0, -vWing.y * 11.0)) * (1.0 - quill) * (1.0 - hand * vFold);
  diffuseColor.rgb *= (1.0 - 0.34 * line) * (1.0 + 0.16 * cov) * (1.0 - 0.6 * uStreak.x * shafts(vec2(vWing.x * 20.0, -vWing.y * 6.0)) * (1.0 - hand));
} else if (kind == 2.0) diffuseColor.rgb *= (1.0 + uFeather * feathers(vec2(vWing.y, vWing.x))) * (1.0 - uStreak.x * (vWing.z > 2.15 ? 0.25 : 1.0) * shafts(vec2(vWing.y, vWing.x)) * mix(smoothstep(4.5, 6.0, vWing.y) * smoothstep(11.5, 10.0, vWing.y), smoothstep(1.2, 2.6, vWing.y) * smoothstep(14.8, 13.4, vWing.y), uStreak.y));
else if (kind == 5.0) diffuseColor.rgb *= 1.0 - 0.3 * edges(vWing.x * 6.0, 0.16) * smoothstep(0.1, 0.4, vWing.y);
else if (kind == 4.0) diffuseColor.rgb *= 1.0 - 0.16 * edges(vWing.x, 0.3);
`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vWing.z > 2.5 && vWing.z < 3.5) roughnessFactor = 0.08; else if (vWing.z > 3.5 && vWing.z < 4.5) roughnessFactor = 0.42;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlow * diffuseColor.rgb;');
  };
  m.customProgramCacheKey = () => (morphs ? 'birds-m3' : 'birds-v3');
  return m;
}
