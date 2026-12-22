// The shader code every indoor material shares (indoor.js): the lamps' light read from the floor's plan map, the polish that
// follows a reflected ray through the same map to the columns, lamps and ceiling it meets, and the carved relief maps.
import { MAP } from './plan-map.js';

export const VERT = `varying vec3 vL, vN; varying vec2 vU, vC; varying float vK;
void main(){
  vec4 p = vec4(position, 1.0); vec3 n = normal; vK = 0.0; vC = vec2(0.0);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; mat3 im = mat3(instanceMatrix); n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
    vC = instanceMatrix[3].xz; vK = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
  #endif
  vL = p.xyz; vN = normalize(n); vU = uv;
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;
const f = (x) => x.toFixed(5);
export const COMMON = `uniform vec3 uEye, uTint; uniform float uLamp; uniform sampler2D uP, uQ; varying vec3 vL, vN; varying vec2 vU, vC; varying float vK;
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float hs(){ float y = vL.y; return y > 23.3 ? y - 23.4 : y > 13.1 ? y - 13.2 : y; }   // height over the floor of this storey
float line(float d, float w){ float f = fwidth(d); return 1.0 - smoothstep(w, w + f * 1.5, abs(d)); }
vec2 muv(vec2 p){ return (p - vec2(${f(MAP.x0)}, ${f(MAP.z0)})) * vec2(${f(1 / MAP.w)}, ${f(1 / MAP.d)}); }
vec4 mapP(vec2 p){ return textureLod(uP, muv(p), 0.0); }
vec4 mapQ(vec2 p){ return textureLod(uQ, muv(p), 0.0); }
vec3 lampCol(float warm){ return mix(vec3(1.0, 0.985, 0.93), vec3(1.0, 0.87, 0.68), warm); }
#ifdef MIRROR
// what a polished face mirrors: a ray walked through the plan
vec3 mirror(vec2 p, float h, vec3 R, bool up, float warm0, float dull){
  float k = max(length(R.xz), 1e-3), H = up ? 9.1 : 12.1, s = 0.35, soft = 1.0; vec2 d = R.xz / k; float slope = R.y / k;
  float sMax = slope > 0.0 ? (H - h) / slope : h / max(-slope, 1e-4), hit = 0.0; sMax = min(sMax, 70.0);
  for (int i = 0; i < 15; i++) { if (s >= sMax) break; float e = mapP(p + d * s).r; if (e < 0.05 && s > 0.5) { hit = 1.0; break; } s += max(e * 0.97, 0.14); }
  s = min(s, sMax); vec2 q = p + d * s; vec4 A = mapP(q); float hy = h + slope * s;
  float E = 0.3 + 0.75 * A.b; vec3 c;
  if (hit > 0.5) c = (hy > 6.0 ? vec3(0.8, 0.76, 0.66) : vec3(0.74, 0.74, 0.71)) * E * (0.75 + 0.3 * smoothstep(0.0, 2.0, hy));
  else if (slope < 0.0 && s >= sMax - 0.01) c = vec3(0.72, 0.71, 0.67) * E;
  else { c = vec3(0.6, 0.56, 0.48) * E;
    if (A.a > 0.3) { vec2 g = abs(fract(q / 5.6) - 0.5); float m = max(g.x, g.y); c = mix(c, vec3(1.5, 1.36, 1.0) * mix(1.0, 0.4, smoothstep(0.3 - 0.012 * s, 0.3 + 0.012 * s, m)), A.a); } }
  if (slope > 0.0) {   // the lamps hang in a layer of their own; cuts through it draw each one's glow out along the polish
    float g = 0.0, warm = 0.0, far = min(s, 60.0), a0 = -1.0, s0 = 0.0, rl = warm0 > 0.4 ? 0.5 : 1.5; for (int i = 0; i < 5; i++) {
      float y = up ? 4.9 + float(i) * 0.4 : 6.7 + float(i) * 0.52, sl = max((y - h) / slope, 0.0); if (sl > far) break;
      vec2 ql = p + d * sl; float b = mapP(ql).g + rl, m = b, ds = sl - s0; if (a0 > 0.0 && ds > 0.01) { float t = clamp((a0 * a0 - b * b + ds * ds) / (2.0 * ds), 0.0, ds); m = min(m, sqrt(max(a0 * a0 - t * t, 0.0))); }   // how near it passes between two cuts
      float w = 0.06 + sl * 0.02 + dull * 1.1, v = smoothstep(w, -w, m - rl) * (0.3 + 0.7 * smoothstep(60.0, 10.0, sl)); if (v > g) { g = v; warm = mapQ(ql).b; } a0 = b; s0 = sl; }
    c += lampCol(warm) * (10.0 - dull * 6.4) * g; }
  return c;
}
#endif
vec3 lit(vec3 c, vec3 n, float gloss){
  float h = hs(); bool up = vL.y > 13.1; vec4 A = mapP(vL.xz), B = mapQ(vL.xz);
  vec2 dir = B.rg * 2.0 - 1.0; float m = min(length(dir), 1.0), lift = up ? 5.6 : 7.6;
  vec3 Ld = normalize(vec3(dir.x * 1.35, (1.15 - m) * clamp((lift - h) * 0.5, -1.0, 1.0) + 0.04, dir.y * 1.35));
  float dn = dot(n, Ld), E = A.b * (0.24 + 0.76 * max(dn * 0.85 + 0.15, 0.0)); vec3 lc = lampCol(B.b);
  float ao = n.y > 0.6 && h < 0.3 ? mix(0.45, 1.0, smoothstep(-0.1, 1.5, A.r)) : mix(0.66, 1.0, smoothstep(0.0, 1.7, h));
  vec3 L = lc * E * 1.62 / (1.0 + 0.42 * A.b) + mix(vec3(0.22, 0.215, 0.205), lc * 0.24, 0.4) * (0.92 + 0.16 * n.x + 0.1 * n.z);
  L += lc * min(A.b, 1.2) * 0.26 * max(-n.y * 0.6 + 0.35, 0.0) + vec3(1.0, 0.93, 0.72) * A.a * (0.2 + 0.22 * n.y);
  L += vec3(0.8, 0.9, 1.0) * B.a * (1.0 - uLamp) * (0.32 + 0.3 * n.y);
  L *= ao * (1.0 + 0.08 * uLamp) * mix(1.0, mix(0.6, 0.86, B.b), smoothstep(lift - 0.5, lift + 3.5, h));   // the vaults over the lamps stay in shade
  L = mix(L, L * L * 1.12, 0.45);
  if (gloss < 0.02) return c * L;
  vec3 V = normalize(uEye - vL); float fr = gloss * (0.05 + 0.95 * pow(1.0 - max(dot(n, V), 0.0), 5.0)); fr = min(fr, 0.62);
  float far = length(uEye - vL); vec3 e = vec3(0.62, 0.58, 0.5) * (0.35 + 0.7 * A.b);
  #ifdef MIRROR
  if (far < 75.0 && fr > 0.012) e = mix(mirror(vL.xz + n.xz * 0.05, max(h, 0.02), reflect(-V, n), up, B.b, step(0.6, n.y)), e, smoothstep(50.0, 75.0, far));
  #else
  { vec3 R = reflect(-V, n); e += lampCol(B.b) * 2.6 * smoothstep(0.86, 0.98, dot(R, normalize(vec3(dir.x, 0.8, dir.y)))) * min(A.b, 1.0); }   // small things: just a glint of the nearest lamps
  #endif
  return c * L * (1.0 - fr) + e * fr;
}
// a relief map (relief.js) on a face with its own uv: bends n, gives back shade and mask
vec2 carve(sampler2D t, vec2 uv, inout vec3 n, float k){
  vec4 s = texture2D(t, uv); vec3 p1 = dFdx(vL), p2 = dFdy(vL); vec2 u1 = dFdx(uv), u2 = dFdy(uv); float det = u1.x * u2.y - u2.x * u1.y; det = abs(det) < 1e-12 ? 1e-12 : det;
  vec3 T = (p1 * u2.y - p2 * u1.y) / det, B = (p2 * u1.x - p1 * u2.x) / det; vec2 g = (s.rg * 2.0 - 1.0) * k;
  n = normalize(n + T / (length(T) + 1e-5) * g.x + B / (length(B) + 1e-5) * g.y); return vec2(s.b, s.a);
}
vec3 gild(vec3 n){ float k = 0.5 + 0.5 * abs(dot(n, normalize(uEye - vL))); return vec3(0.74, 0.54, 0.22) * (0.4 + 0.75 * k * k); }
float marble(vec2 q){ float w = vn(q * 0.7) * 3.0 + vn(q * 2.3) * 1.1 + vn(q * 6.0) * 0.3; float a = pow(1.0 - abs(sin(q.x * 0.9 + q.y * 1.5 + w)), 18.0), b = pow(1.0 - abs(sin(q.x * 2.1 - q.y * 1.1 + w * 1.7)), 26.0); return a * 0.16 * vn(q * 1.3 + 7.0) + b * 0.1 * vn(q * 1.9) + (vn(q * 1.6 + 3.0) - 0.5) * 0.07; }`;
export const END = `
  float dist = length(uEye - vL); c = mix(c, vec3(0.7, 0.66, 0.57), 0.45 * (1.0 - exp(-dist * 0.0042)));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
