// How people walk: each foot is planted on the ground for 60% of a step cycle and moves back under the body at exactly the
// walking pace (so nothing slides), then rolls off the toes, swings forward low over the floor and lands on the heel. The
// knee and hip angles follow from where the foot is (two-bone IK). Once in JavaScript (stride and pace for a speed) and
// once in GLSL (the pose at a moment): change both together.
export const DUTY = 0.6, REACH = 1.84;   // share of the cycle a foot is planted; leg length to the ankle is REACH / 2 of the hip's height

// the leg's swing each way (radians) for a pace v (m/s) and a hip height L: short, shuffling steps when slow, never over 0.4
export const strideAmp = (v, L = 0.87) => Math.asin(Math.min(Math.sin(0.4), (DUTY * (0.32 + 0.82 * v)) / (REACH * L)));
// the phase's rate (rad/s) that keeps the planted foot still on the ground
export const strideRate = (v, L, A, scale = 1) => (A > 0 ? (2 * Math.PI * DUTY * v) / (REACH * L * Math.sin(A) * scale) : 0);

export const GAIT_GLSL = /* glsl */`
// phase, amplitude, hip and knee heights, side -> (thigh forward, knee bend, foot's pitch in the world (toe up +), hip-to-ankle line forward)
vec4 pGait(float ph, float A, float hipY, float kneeY, float s) {
  float p = fract(ph / 6.2831853 + (s > 0.0 ? 0.0 : 0.5)), l1 = (hipY - kneeY) / 0.985, l2 = 0.955 * l1, L = l1 + l2, S = ${REACH.toFixed(2)} * hipY * sin(A), roll = A / 0.36;
  float z, tip, lift = 0.0;
  if (p < ${DUTY.toFixed(2)}) { float u = p / ${DUTY.toFixed(2)}; z = S * (0.5 - u); tip = 0.2 * (1.0 - smoothstep(0.0, 0.18, u)) - 0.6 * smoothstep(0.66, 1.0, u); }
  else { float v = (p - ${DUTY.toFixed(2)}) / ${(1 - DUTY).toFixed(2)}, w = v * v; z = S * (-0.5 + w * (3.0 - 2.0 * v) - ${((1 - DUTY) / DUTY).toFixed(3)} * (2.0 * w * v - 3.0 * w + v)); tip = mix(-0.6, 0.2, smoothstep(0.0, 0.75, v)); lift = 0.035 * sin(3.14159 * v); }
  tip *= roll; lift = lift * roll + 0.13 * sin(max(-tip, 0.0)) + 0.05 * sin(max(tip, 0.0));
  float bob = -0.4 * hipY * (1.0 - cos(A)) * (0.5 + 0.5 * cos(2.0 * ph - 0.6)) + 0.010 * hipY;
  float h = 0.985 * L + bob - lift, d = min(length(vec2(z, h)), 0.998 * L);
  float line = atan(z, h), a = acos(clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)), k = 3.14159265 - acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2.0 * l1 * l2), -1.0, 1.0));
  return vec4(line + a - 0.1695, k - 0.3470, tip, line);
}
float pBobAt(float ph, float A, float hipY) { return -0.4 * hipY * (1.0 - cos(A)) * (0.5 + 0.5 * cos(2.0 * ph - 0.6)) + 0.010 * hipY; }
vec3 pRot(vec3 p, float py, float pz, float a) { float c = cos(a), s = sin(a), dy = p.y - py, dz = p.z - pz; return vec3(p.x, py + c * dy + s * dz, pz - s * dy + c * dz); }
vec4 pLegL, pLegR;   // both legs of a walker, for the cloth that hangs round them
float pA1, pA2, pA3, pKnee;   // about the hip or shoulder, the knee or elbow, the ankle; the knee's place forward of the hip
// the angles of one point: sw = its (side, kind, pivot, second pivot or weight), z = how far forward it is
void pSwing(vec4 sw, float z, float ph, float A, float hipY) {
  pA1 = pA2 = pA3 = 0.0; pKnee = 0.0; if (A <= 0.0) return; float kind = sw.y;
  if (kind < 0.5) return;
  if (kind < 2.5 || (kind > 6.95 && kind < 7.5)) { vec4 g = pGait(ph, A, sw.z, sw.w, sw.x); pA1 = g.x; pKnee = 0.196 * (sw.z - sw.w); if (kind > 1.5) pA2 = -g.y; if (kind > 6.5) pA3 = g.z - (g.x - g.y); }
  else if (kind < 4.5) { float c = cos(ph - 0.25) * sw.x; pA1 = -A * 0.62 * c - 0.03 * abs(sw.x); if (kind > 3.5) pA2 = 0.1 + 0.5 * A * max(0.0, 0.3 - c); }
  else if (kind < 5.5) {   // cloth over the legs: its front goes with the leg in front, its back with the one behind
    float kn = hipY * 0.48; pLegL = pGait(ph, A, hipY, kn, 1.0); pLegR = pGait(ph, A, hipY, kn, -1.0); float l = pLegL.w, r = pLegR.w, own = mix(r, l, 0.5 + 0.5 * sw.x), f = clamp(z * 7.0, -1.0, 1.0);
    pA1 = mix(own, f > 0.0 ? max(l, r) : min(l, r), 0.65 * abs(f)) * sw.w;
  }
}
// how far cloth must stay from one leg: the leg's middle and half its thickness at this height; a soft limit that keeps the order of layers
float pClear(float z, vec3 p, vec4 g, float s, float hipY, float f) {
  float th = g.x + 0.1695, l1 = hipY * 0.52, d = hipY - p.y, dk = l1 * cos(th), sh = th - g.y - 0.3470;
  float zc = d < dk ? d * tan(th) : l1 * sin(th) + (d - dk) * tan(clamp(sh, -1.1, 1.1));
  float r = hipY * (hipY < 0.7 ? 1.12 : 1.0) * mix(0.142, 0.116, clamp(d / (hipY * 0.9), 0.0, 1.0)), q = (p.x - s * 0.1 * hipY) / (1.9 * r), w = clamp(1.25 * (1.0 - q * q), 0.0, 1.0) * smoothstep(-0.02, 0.13, d / hipY);
  float u = f * (z - zc) - r;   // how far outside the leg, on the side this cloth hangs
  return z + f * w * (0.5 * (u + sqrt(u * u + 0.0004)) - u);
}
vec3 pMove(vec3 p, vec4 sw, float hipY) {
  float pz0 = p.z;
  if (pA3 != 0.0) p = pRot(p, sw.z - (sw.z - sw.w) * 1.955, 0.02, pA3);
  if (pA2 != 0.0) p = pRot(p, sw.w, pKnee, pA2);
  if (pA1 != 0.0) { p = pRot(p, sw.z, 0.0, pA1);
    if (sw.y > 4.5 && sw.y < 5.5 && abs(pz0) > 0.03) { float f = sign(pz0); p.z = pClear(pClear(p.z, p, pLegL, 1.0, hipY, f), p, pLegR, -1.0, hipY, f); } }
  return p;
}
`;
