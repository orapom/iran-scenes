// The faces, drawn point by point: where feathers end and horn begins, bare skin, the lines through an eye, the grain of the short feathers that
// lie away from the bill. Places are millimetres from the eye, forward and up, read off the head photos (SOURCES.md): sharp from half a metre,
// where colours given at the corners of the mesh would run. `plan.face`: 1 rock pigeon, 2 mallard (form 0 drake, 1 duck), 3 white stork.
export const FACE_HEAD = `
uniform vec3 uHorn; uniform vec3 uPlum;
float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * t) - mix(ra, rb, t); }
float inside(float d) { float w = max(fwidth(d), 0.12); return 1.0 - smoothstep(-w, w, d); }
// how far a point lies on the horn's side of the feathers' edge (mm)
float hornSide(vec2 p) {
  if (uFace == 1) return p.x - (p.y > -6.4 ? mix(17.6, 26.0, smoothstep(-6.4, -2.2, p.y)) : p.y > -12.5 ? mix(17.6, 20.0, (-6.4 - p.y) / 6.1) : mix(20.0, 25.5, smoothstep(-12.5, -14.5, p.y)));
  if (uFace == 2) return p.x - (p.y > -8.0 ? mix(20.0, 27.0, smoothstep(-8.0, -3.0, p.y)) : mix(20.0, 14.8, smoothstep(-8.0, -23.0, p.y)));
  return p.x - 19.0 - (p.y + 45.0) * 1.12;   // (the stork's: a slanting line from forehead to chin, where the bill's own mesh begins)
}
void face(inout vec3 c, inout float sheen, int form, bool horn) {
  vec2 p = vHead.zy * 1000.0; float away = 1.0 - smoothstep(uFace == 3 ? 28.0 : uFace == 2 ? 26.0 : 17.0, uFace == 3 ? 62.0 : uFace == 2 ? 60.0 : 32.0, length(p)); vec2 o = p - (uFace == 3 ? vec2(40.0, -34.0) : uFace == 2 ? vec2(20.0, -12.0) : vec2(19.0, -8.0)); float r = length(o), a = atan(o.y, o.x) + vHead.x * 12.0, sc = uFace == 3 ? 1.0 : 2.0;
  float px = fwidth(r) * sc, fine = 1.0 - smoothstep(0.35, 1.2, px), h1 = bn(vec2(a * r * 1.5 * sc, r * (uFace == 2 && form == 1 ? 1.0 : 0.42) * sc)), h2 = bn(vec2(a * r * 3.1 * sc + 7.0, r * 0.8 * sc)), hair = h1 * 0.6 + h2 * 0.4 - 0.5;   // short feathers, away from the bill
  float jag = (h2 - 0.5) * (uFace == 3 ? 1.3 : 1.4), edge = hornSide(p) + jag; if (uFace == 1) edge -= 14.0 * smoothstep(4.2, 6.5, abs(vHead.x) * 1000.0);
  if (uFace == 1) {                                                                          // bare skin over the nostril, white and chalky, the slit below it, the corner of the mouth
    float white = inside(-(p.y + 8.0 + 0.05 * (p.x - 16.0))) * inside(p.x - 26.5); vec3 ce = vec3(0.58, 0.55, 0.51) * (0.8 + 0.4 * h1); if (horn) c = mix(c, ce, white); else c = mix(c, ce, white * (1.0 - inside(edge)));
    if (horn) c *= 1.0 - 0.8 * inside(seg(p, vec2(26.0, -8.6), vec2(17.5, -8.5), 0.35, 0.2));
  }
  if (horn) { { float f = inside(edge); c = mix(c, (uFace == 2 && form == 1 ? vec3(0.27, 0.19, 0.115) : uPlum) * (0.8 + 0.4 * h2), f); if (f > 0.5) bRough = 0.85; }
    if (uFace == 2) {                                                                        // a duck's bill: the hollow round the nostril, the groove over the lip, the nail that caps the tip
      float n = length((p - vec2(35.2, -22.0)) * vec2(0.42, 1.0) - vec2(0.0, 0.0)) , lat = abs(vHead.x) * 1000.0; if (lat > 2.5) c *= 1.0 - 0.45 * smoothstep(3.6, 1.6, n) * smoothstep(-24.6, -21.0, p.y); if (lat > 2.5) c *= 1.0 + 0.25 * smoothstep(0.8, 0.0, abs(n - 2.9)) * step(p.y, -22.5);
      c *= 1.0 - 0.4 * inside(seg(p, vec2(30.0, -28.3), vec2(61.0, -34.6), 0.12, 0.25)) * step(3.0, lat); c *= 1.0 + 0.2 * (h1 - 0.5) + 0.16 * smoothstep(40.0, 24.0, p.x) * (h2 - 0.4);
      float nail = smoothstep(-0.5, 0.5, p.x - 66.6 - 0.14 * lat * lat + 0.8 * (h1 - 0.5)); c = mix(c, vec3(0.075, 0.066, 0.052) * (0.8 + 0.4 * h1), nail * 0.92); }
    return; }
  if (uFace == 1) { c = mix(c, c * 0.45, 0.65 * inside(seg(p, vec2(22.0, -11.2), vec2(9.5, -6.6), 0.4, 0.1) + jag * 0.3)); c = mix(c, c * 1.14, smoothstep(-6.0, -12.0, p.y) * 0.5); }
  else if (uFace == 2 && form == 0) { bHair = hair * fine * away; float dark = max(smoothstep(0.0, 16.0, p.x + 0.35 * p.y + jag * 2.0), smoothstep(5.0, 15.0, p.y + 0.25 * p.x + jag * 2.0) * 0.85); c *= 1.0 - 0.7 * dark; bHue = 0.8 * smoothstep(-10.0, 18.0, p.y - 0.25 * p.x + 5.0 * (h1 - 0.5)) * smoothstep(12.0, -8.0, p.x); if (sheen > 1.0) sheen = 1.01 + (sheen - 1.01) * (1.0 - 0.88 * dark); }
  else if (uFace == 2) {
    float n = jag * 1.5, line = max(inside(seg(p, vec2(21.0, -7.0), vec2(4.0, -0.5), 2.0, 2.2) + n * 1.6), inside(seg(p, vec2(-4.0, 0.5), vec2(-25.0, 3.0), 2.6, 0.9) + n * 1.6)), crown = smoothstep(-4.5, 4.5, p.y - 6.6 - 0.07 * p.x + n), brow = smoothstep(4.2, 2.0, abs(p.y - 4.2 - 0.03 * p.x)) * step(-26.0, p.x);
    c = mix(c, vec3(0.60, 0.42, 0.25), 0.55 * brow); c = mix(c, vec3(0.036, 0.022, 0.014), min(1.0, crown * (0.86 + 1.5 * hair) + line * 0.9)); c = mix(c, vec3(0.07, 0.045, 0.028), smoothstep(-0.05, 0.16, hair) * mix(0.95, 0.3, smoothstep(-15.0, -28.0, p.y)) * fine);
  } else if (uFace == 3) {
    float d = min(length(p * vec2(0.9, 1.0)) - 7.6, min(seg(p, vec2(2.0, -1.0), vec2(19.0, -18.0), 5.8, 2.0), seg(p, vec2(19.0, -18.0), vec2(24.0, -28.0), 2.0, 0.6))); d = min(d, seg(p, vec2(-3.0, 2.0), vec2(-13.0, 7.0), 3.6, 0.3));
    c = mix(c, vec3(0.012, 0.010, 0.011) * (1.0 + 1.6 * h2), inside(d + jag * 0.5));
  }
  float hornIn = (uFace == 3 ? 0.0 : 1.0) * (1.0 - inside(edge)) * smoothstep(uFace == 3 ? -66.0 : uFace == 2 ? -34.0 : -21.0, uFace == 3 ? -60.0 : uFace == 2 ? -30.0 : -18.5, p.y);   // (the breast lies further forward, but is no bill)
  if (uFace != 1 || p.y < -8.0) c = mix(c, (uFace == 2 && form == 1 ? vec3(0.52, 0.17, 0.035) : uHorn) * (uFace == 3 ? 0.97 + 0.08 * h1 : 0.85 + 0.3 * h1), hornIn); if (uFace == 3 && hornIn > 0.5) bRough = 0.5;
  float g = (uFace == 3 ? 0.16 : uFace == 2 && form == 0 ? 0.5 : 0.26) * away * fine * (1.0 - hornIn) * (uFace == 3 ? smoothstep(-34.0, -8.0, p.x) : 1.0); c *= 1.0 + g * 2.0 * hair; bSlope = vec2(hair * 0.35 * away * fine * (1.0 - hornIn), 0.0);
}`;
