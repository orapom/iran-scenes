// The materials of the old cemetery, drawn in the shader from world position so nothing tiles. Buildings carry `aK`: what a
// surface is (KIND) and two numbers for it (dirt, or the place on a patterned panel), so a whole tomb is one mesh.
import { MeshLambertMaterial, DoubleSide, FrontSide, Mesh, SphereGeometry, Vector3, Vector4, DataTexture } from 'three';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-materials', name: { fa: 'اندود آهک و خاک کهن', en: 'Limewash and old earth' }, kind: 'material', place: 'baqi', made: 'code', size: { w: 2, d: 2, h: 2 },
  sources: ['src/scenes/baqi/PLAN.md#33-the-imams-tomb-outside-from-old-commons-khalili-c'], budget: { tris: 500 },
};
export const KIND = { wash: 0, dark: 1, pale: 2, lead: 3, wood: 4, black: 5, tympanum: 6, carved: 7, rubble: 8, green: 9, basalt: 10, earthen: 11, zigzag: 12, brass: 13, lattice: 14, shade: 15, room: 16, flame: 17 };
// the oil lamps of the night: the great tomb's door, the town gate, the cemetery's gate (a guess: no picture of a night exists)
export const LAMPS = [[283.55, 6.25, 20.09, 6], [217.7, 4.6, -26.8, 3.4], [243.7, 2.5, -9.5, 1.6]];
export const FILL = { value: 0 }, NIGHT = { value: 0 }, BODY = { value: new Vector3(0, 1, 0) };
// random numbers for the value noise: each texel holds those of its cell's four corners, so that one fetch gives the noise exactly
const RND = { value: null }, S = 512;
function corners() {
  if (RND.value) return RND; const r = rng(1910), v = Uint8Array.from({ length: S * S }, () => r() * 256), d = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4, i1 = (i + 1) % S, j1 = (j + 1) % S * S; d[k] = v[j * S + i]; d[k + 1] = v[j * S + i1]; d[k + 2] = v[j1 + i]; d[k + 3] = v[j1 + i1]; }
  RND.value = new DataTexture(d, S, S); RND.value.needsUpdate = true; return RND;
}
const N = `varying vec3 vWp, vLoc, vK; uniform float uFill, uNight; uniform vec3 uBody; uniform highp sampler2D uRnd; uniform vec4 uOil[3]; float gH = 0.0;
float h21(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 t = texelFetch(uRnd, ivec2(i) & 511, 0); return mix(mix(t.x, t.y, f.x), mix(t.z, t.w, f.x), f.y); }
// rough stones: how far from the joint, a number for the stone (nearest and second nearest of scattered points)
vec3 stones(vec2 s){ vec2 ci = floor(s); float d1 = 9.0, d2 = 9.0, id = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = ci + vec2(i, j); float hh = h21(o); vec2 v = o + 0.5 + 0.46 * vec2(sin(hh * 40.0), cos(hh * 57.0)) - s; float d = length(v) * (0.8 + 0.4 * fract(hh * 11.0)); if (d < d1) { d2 = d1; d1 = d; id = hh; } else if (d < d2) d2 = d; } return vec3(d2 - d1, id, d1); }
float px(){ return 0.45 * sqrt(length(dFdx(vWp)) * length(dFdy(vWp))) + 0.55 * max(length(dFdx(vWp)), length(dFdy(vWp))); }
vec4 washA(vec2 q); vec4 washB(vec2 q);
float fade(float s){ return 1.0 - smoothstep(0.25, 0.9, px() * s); }
vec4 washA(vec2 q){ return vec4(vn(q * 0.42 + 7.0), vn(q * 2.1 + 4.0), vn(q * 6.3 + 9.0), vn(vec2(q.x * 2.6, q.y * 0.2 + 3.0)) * 0.6 + vn(vec2(q.x * 8.0, q.y * 0.4)) * 0.4); }
vec4 washB(vec2 q){ return vec4(vn(q * 0.85 + 0.55 * vn(q * 3.1 + 2.0) + 13.0), vn(q * 0.31 + 23.0), 0.62 * vn(q * 0.7 + 31.0) + 0.38 * vn(q * 2.6 + 5.0), 0.0); }`;
const CODE = {
  build: `vec3 sn = inverseTransformDirection(normalize(vNormal), viewMatrix), an = abs(sn); float top = smoothstep(0.62, 0.92, an.y), sideX = smoothstep(-0.2, 0.2, an.x - an.z); vec2 qx = vWp.zy + vec2(40.0, 0.0), qz = vWp.xy, q = an.x > an.z ? qx : qz; int k = int(vK.x + 0.5); vec3 c; vec2 q2 = vec2(0.0);
    vec4 w1 = vec4(0.0), w2 = vec4(0.0); if (k == 0 || k == 8) { if (top < 1.0) { if (sideX > 0.0) { w1 += sideX * washA(qx); w2 += sideX * washB(qx); } if (sideX < 1.0) { w1 += (1.0 - sideX) * washA(qz); w2 += (1.0 - sideX) * washB(qz); } } if (top > 0.0) { w1 = mix(w1, washA(vWp.xz), top); w2 = mix(w2, washB(vWp.xz), top); } }   // seen from the side it faces, blended round a dome or a turret: no seam
    float g = vn(q * 21.0), l = w1.x, m = k == 0 || k == 8 ? w1.y : vn(q * 2.1 + 4.0), f = w1.z, hi = vLoc.y - vK.z;
    if (k == 0 || k == 8) {
      float low = 1.0 - smoothstep(0.3, 3.4, hi + 1.6 * (l - 0.5)), thin = smoothstep(0.52, 0.80, 0.5 * l + 0.3 * m + 0.2 * f + 0.12 * vK.y + 0.16 * low);
      c = mix(vec3(0.80, 0.755, 0.67), vec3(0.62, 0.545, 0.435), thin * (0.22 + 0.5 * low)) * (0.95 + 0.08 * m) * (1.0 + (g - 0.5) * 0.07 * fade(21.0) + (vn(q * 83.0) - 0.5) * 0.10 * fade(83.0));   // coats of limewash, thin and warm lower down
      c = mix(c, vec3(0.36, 0.30, 0.235), min(0.75, 0.05 + 0.85 * vK.y * vK.y) * smoothstep(0.42, 0.80, w1.w) * (1.0 - top));                    // rain runs, below ledges and on tops
      float foot = 1.0 - smoothstep(0.0, 1.0 + 1.1 * l, hi + 0.7 * (f - 0.5)); c = mix(c, vec3(0.36, 0.28, 0.205), 0.72 * foot);   // earth and damp at the foot
      c *= mix(vec3(1.0), vec3(0.84, 0.79, 0.71), top * (0.35 + 0.6 * vK.y));                                // dust on flat tops
      float crack = fade(34.0) <= 0.0 ? 0.0 : (1.0 - smoothstep(0.0, 0.0045, abs(w2.x - 0.5))) * smoothstep(0.66, 0.74, w2.y) * smoothstep(0.42, 0.62, f) * fade(34.0); c *= 1.0 - 0.22 * crack;   // a few hair cracks, broken
      float gz = w2.z - 0.22 + 0.30 * smoothstep(0.35, 1.0, low) + 0.16 * (f - 0.5) + 0.16 * max(vK.y - 0.3, 0.0), gs = k == 0 && gz < 0.59 ? 0.5 : 0.5 * vn(q * mat2(0.8, 0.6, -0.6, 0.8) * 13.0) + 0.3 * vn(q * mat2(0.6, -0.8, 0.8, 0.6) * 37.0) + 0.2 * vn(q * 91.0), gone = smoothstep(0.66, 0.72, gz + 0.12 * (gs - 0.5)) * (1.0 - top); vec3 under = mix(vec3(0.37, 0.29, 0.21), vec3(0.52, 0.435, 0.335), gs) ; c = mix(c, under, 0.62 * gone);   // render flaked off: ragged edges, the gritty coat beneath
      gH = 0.050 * l + 0.012 * m + 0.0045 * f + 0.0016 * g * fade(21.0) + 0.0005 * vn(q * 60.0) * fade(60.0) - 0.002 * crack - 0.006 * gone + 0.006 * gone * gs * fade(13.0);
      float bare = k == 8 ? smoothstep(0.44, 0.60, 0.45 * l + 0.3 * m + 0.25 * gs + 0.35 * vK.y) : 0.0; if (bare > 0.003) { vec3 rb = stones(q * vec2(3.1, 4.3)); float e = smoothstep(0.03, 0.20, rb.x + 0.10 * (gs - 0.5)), fd = mix(0.3, 0.85, fade(3.4));   // field stones lost and found under smeared lime
        c = mix(c, mix(vec3(0.44, 0.365, 0.275), vec3(0.335, 0.285, 0.235) * (0.72 + 0.55 * rb.y) * (0.85 + 0.3 * gs), e), bare * fd); gH += (0.030 * smoothstep(0.0, 0.5, rb.x) + 0.006 * gs) * bare * fade(4.0); }
    } else if (k == 1) c = vec3(0.075, 0.062, 0.055) * (0.8 + 0.5 * m);
    else if (k == 2) c = vec3(0.56, 0.48, 0.375) * (0.82 + 0.3 * m);
    else if (k == 3 || k == 9) { c = (k == 3 ? vec3(0.50, 0.475, 0.43) : vec3(0.150, 0.205, 0.158)) * (0.72 + 0.45 * vn(vec2(q.x * 1.3, q.y * 0.5))); c = mix(c, vec3(0.34, 0.33, 0.28), (k == 9 ? 0.42 : 0.12) * smoothstep(0.5, 0.8, vn(q * 0.7 + 3.0)));   // lapped lead sheets, plain or once painted green; vK.y: ribs round
      float n = vK.y > 1.0 ? vK.y : 16.0, u = abs(fract(atan(sn.x, sn.z) * n * 0.159155) - 0.5); c *= 1.0 - 0.5 * smoothstep(0.42, 0.485, u) * step(0.02, sn.y) * step(0.0, vK.y) * fade(3.0); }
    else if (k == 10 || k == 11) {   // coursed dark lava stone in lime; 11: under a coat of mud and lime, fallen in places
      vec2 w = q + 0.7 * vec2(vn(q * 1.3 + 3.0), vn(q * 1.3 + 19.0)); float wear = 0.45 * vn(w * 0.31 + vK.y * 9.0) + 0.27 * vn(w * 0.83 + 5.0) + 0.16 * vn(w * 2.3) + 0.12 * vn(w * 6.1);
      float low = 1.0 - smoothstep(0.5, 5.0, vLoc.y - vK.z), lime = smoothstep(0.60, 0.68, wear), bare = k == 10 ? 1.0 - 0.999 * lime : smoothstep(0.615, 0.65, wear + 0.07 * low), fd = fade(3.6), gs = 0.0; vec3 rb = vec3(0.5), st = vec3(0.0);
      if (bare > 0.003) {   // (the stones are only worked out where they show)
        rb = stones(vec2(q.x * 2.5, q.y * 3.9) + 0.7 * vec2(vn(q * 1.3 + 5.0), vn(q * 1.3 + 19.0))); gs = 0.6 * f + 0.4 * vn(q * mat2(0.8, 0.6, -0.6, 0.8) * 27.0); float hh = rb.y, j = smoothstep(0.015, 0.15, rb.x + 0.16 * (gs - 0.5) - 0.05 * fract(hh * 17.0));   // rubble in rough beds, no two alike, joints smeared flush
        st = mix(vec3(0.265, 0.225, 0.180) * (0.75 + 0.5 * gs), mix(vec3(0.165, 0.150, 0.133), vec3(0.265, 0.220, 0.175), fract(hh * 23.0) * 0.8) * (0.62 + 0.75 * hh) * (0.75 + 0.5 * gs), mix(0.8, j, fd)) * (0.9 + 0.25 * f); }
      if (k == 10) { c = mix(st, vec3(0.50, 0.44, 0.35), 0.75 * lime); gH = (0.026 * smoothstep(0.0, 0.5, rb.x) + 0.006 * gs) * fd * (1.0 - lime); }
      else { c = mix(vec3(0.53, 0.45, 0.355), vec3(0.655, 0.58, 0.475), smoothstep(0.3, 0.7, 0.6 * vn(w * 0.19 + 11.0) + 0.4 * vn(w * 0.9 + 2.0))) * (0.93 + 0.10 * f) * (1.0 + (g - 0.5) * 0.10 * fade(21.0)); c *= 1.0 - 0.15 * smoothstep(0.5, 0.9, 0.5 * vn(vec2(w.x * 0.9, q.y * 0.13)) + 0.5 * vn(vec2(w.x * 2.7 + 7.0, q.y * 0.3)));
        c = mix(c, st * 1.25, 0.8 * bare); c *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 2.2, vLoc.y - vK.z + 1.2 * (f - 0.5))); gH = 0.012 * vn(w * 1.4) - 0.012 * bare + bare * fd * (0.022 * smoothstep(0.0, 0.5, rb.x) + 0.006 * gs) + 0.0012 * g * fade(21.0); } }
    else if (k == 12) { float u = abs(fract(q.x * 0.95) - 0.5) * 2.0, v = fract(vLoc.y * 1.25 + 0.42 * u); c = mix(vec3(0.76, 0.71, 0.62), vec3(0.17, 0.12, 0.095), smoothstep(0.44, 0.50, v) * smoothstep(1.0, 0.94, v)); }
    else if (k == 15) c = vec3(0.40, 0.355, 0.295) * (0.85 + 0.2 * m);   // plaster that never sees the sun, behind the pierced parapet
    else if (k == 16) c = vec3(0.0);
    else if (k == 17) c = vec3(0.5, 0.45, 0.36);
    else if (k == 13) c = vec3(0.52, 0.36, 0.13) * (0.7 + 0.5 * m);
    else if (k == 14) { vec2 w = abs(fract(vec2(q.x + q.y, q.x - q.y) * 5.0) - 0.5); float o = smoothstep(0.16, 0.24, min(w.x, w.y)); c = vec3(0.25, 0.185, 0.125) * (0.75 + 0.5 * m) * mix(1.0, mix(0.66, 0.25 + 0.75 * (1.0 - o), fade(8.0)), step(an.y, 0.5)); }   // turned lattice of the wooden bays
    else if (k == 4) { c = vec3(0.145, 0.10, 0.066) * (0.6 + 0.8 * vn(vec2(q.x * 14.0, q.y * 1.2))); }
    else if (k == 5) c = vec3(0.012, 0.010, 0.008);
    else if (k == 6) { vec2 u = vec2(abs(vK.y), vK.z), w = u / 0.44; w.y += 0.5 * mod(floor(w.x), 2.0); vec2 o = fract(w) - 0.5; float sg = mod(floor(w.x) + floor(w.y), 2.0) * 2.0 - 1.0, r = length(o), t = atan(o.y, o.x) * sg;   // leaf scrolls (doc: photo; the drawing is ours)
      float v = smoothstep(0.62, 0.92, abs(sin(t * 1.0 + r * 13.0))) * smoothstep(0.62, 0.45, r) + smoothstep(0.75, 0.95, sin(t * 5.0) * 0.5 + 0.5) * smoothstep(0.17, 0.12, abs(r - 0.42)); c = mix(vec3(0.060, 0.048, 0.038), vec3(0.30, 0.235, 0.155), clamp(v, 0.0, 1.0) * mix(0.45, 1.0, fade(9.0))) * (0.8 + 0.4 * m); }
    else { vec2 w = fract(vK.yz * vec2(3.2, 3.2)) - 0.5; float d = abs(abs(w.x) + abs(w.y) - 0.36), r = length(w); c = vec3(0.034, 0.026, 0.020) * (0.7 + 0.7 * m) * (1.0 + (0.8 * smoothstep(0.09, 0.03, d) + 0.6 * smoothstep(0.14, 0.09, r)) * fade(3.0)); }
    diffuseColor.rgb = c;`,
  // trodden earth: dusty and pale on the ways, darker and gritty beside them, with gravel lying in it
  earth: `vec2 p = mat2(0.8, 0.6, -0.6, 0.8) * (vWp.xz + vWp.y * 0.7); float a = vn(p * 0.045) * 0.5 + vn(p * 0.21 + 9.0) * 0.5, g = vn(p * 9.0), s = vn(p * 47.0), w = vn(p * 0.9), way = smoothstep(1.1, -0.7, vK.x + (w - 0.5) * 1.8 + (g - 0.5) * 0.4);
    vec3 c = mix(vec3(0.255, 0.198, 0.145), vec3(0.355, 0.285, 0.215), smoothstep(0.2, 0.8, a * 0.7 + w * 0.3)); c = mix(c, vec3(0.44, 0.365, 0.285) * (0.94 + 0.12 * a), way * 0.72);
    c *= 1.0 + (g - 0.5) * 0.20 * fade(9.0) + (vn(p * 3.1 + 11.0) - 0.5) * 0.16 + (s - 0.5) * 0.30 * fade(47.0) + (h21(floor(p * 90.0)) - 0.5) * 0.30 * fade(90.0);
    for (int z = 0; z < 2; z++) { float sc = z == 0 ? 7.0 : 19.0, fd = fade(sc * 0.8); if (fd <= 0.04) continue; vec2 u = p * sc + float(z) * 37.0, ci = floor(u), o = fract(u) - 0.5; float hh = h21(ci); vec2 e = o - 0.28 * vec2(sin(hh * 40.0), cos(hh * 57.0)); e.x *= 0.75 + 0.5 * fract(hh * 7.0); float sz = 0.08 + 0.15 * fract(hh * 13.0), d = length(e), on = step(z == 0 ? 0.62 : 0.45, fract(hh * 29.0) + 0.25 * (w - 0.5) - 0.22 * way) * smoothstep(sz, sz * 0.75, d) * fd;   // gravel, two sizes
      c = mix(c, vec3(0.40, 0.335, 0.265) * (0.68 + 0.42 * fract(hh * 5.0)), on * 0.85); gH += on * (1.0 - d * d / (sz * sz)) * 0.55 * sz / sc; }
    gH += 0.05 * w + 0.010 * g * fade(9.0) * (1.0 - 0.6 * way);
    float dry = smoothstep(0.52, 0.74, vn(p * 0.45 + 21.0)) * (1.0 - way); c = mix(c, vec3(0.40, 0.335, 0.215), 0.30 * dry * (0.6 + 0.8 * s * fade(47.0)));   // withered grass
    float yard = vK.y * (1.0 - way), spk = vn(p * 2.7 + 40.0) * 0.6 + vn(p * 6.9) * 0.4; c = mix(c, vec3(0.185, 0.155, 0.125) * (0.6 + 0.9 * spk) * (0.85 + 0.3 * g), 0.62 * yard * smoothstep(0.25, 0.65, 0.6 * w + 0.4 * a + 0.12)); c = mix(c, vec3(0.42, 0.37, 0.30), 0.55 * yard * smoothstep(0.66, 0.78, spk) * mix(1.0, 0.6, fade(7.0)));   // the crowded ground: dark, stony, stone upon stone
    float fur = sin((vWp.z * 0.96 + vWp.x * 0.14) * 7.0 + 1.5 * w); c = mix(c, vec3(0.150, 0.112, 0.082) * (0.85 + 0.3 * a + 0.16 * fur * fade(2.4)) * (0.9 + 0.2 * g), 0.88 * smoothstep(0.3, 0.7, vK.z + 0.3 * (w - 0.5)) * (1.0 - way)); gH += 0.05 * fur * vK.z * fade(2.4);   // ploughed and watered
    float out1 = (1.0 - vK.y) * (1.0 - way) * smoothstep(20.0, 90.0, length(max(abs(vWp.xz - vec2(-95.0, -85.0)) - vec2(315.0, 265.0), 0.0))); float pat = vn(p * 0.014 + 2.0) * 0.6 + vn(p * 0.05 + 8.0) * 0.4; c = mix(c, mix(vec3(0.205, 0.170, 0.130), mix(vec3(0.185, 0.165, 0.115), vec3(0.375, 0.305, 0.225), smoothstep(0.45, 0.62, pat)), smoothstep(0.30, 0.46, pat)) * (0.85 + 0.3 * a), 0.8 * out1 * (1.0 - vK.z)); diffuseColor.rgb = c;`,
  // stones and timber of the graves; the instance's colour is what it is made of
  clod: `float a = vn(vWp.xz * 2.1), g = vn(vWp.xz * 9.0 + vWp.y * 5.0), s = vn(vWp.xz * 41.0 + vWp.y * 23.0); diffuseColor.rgb *= (0.84 + 0.22 * a) * (1.0 + (g - 0.5) * 0.24 * fade(9.0) + (s - 0.5) * 0.34 * fade(41.0)) * mix(0.84, 1.0, smoothstep(-0.05, 0.10, vLoc.y));`,   // rubble and heaps: the ground's own dust
  thing: `float a = vn(vWp.xz * 5.0 + vWp.y * 7.0), g = vn(vWp.xz * 38.0 + vWp.y * 31.0); diffuseColor.rgb *= (0.80 + 0.36 * a) * (1.0 + (g - 0.5) * 0.30 * fade(38.0)) * mix(0.55, 1.0, smoothstep(-0.05, 0.28, vLoc.y + 0.1 * (a - 0.5)));`,
};
export function material(kind, opt = {}) {
  const m = new MeshLambertMaterial(opt), attr = kind !== 'thing' && kind !== 'clod';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFill: FILL, uNight: NIGHT, uBody: BODY, uRnd: corners(), uOil: { value: LAMPS.map((l) => new Vector4(...l)) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp, vLoc, vK;${attr ? ' attribute vec3 aK;' : ''}`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq = vec4(transformed, 1.0); vLoc = position; vK = ${attr ? 'aK' : 'vec3(0.0)'};
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWp = (modelMatrix * wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + N).replace('#include <color_fragment>', `#include <color_fragment>\n{ ${CODE[kind]} }`)
      // the hand-made unevenness: the surface tilted by the height drawn above, fading out where it would only shimmer
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${attr ? `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec3 gr = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2); normal = normalize(abs(det) * normal - gr * 1.3 * fade(1.6)); }` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nw = inverseTransformDirection(normal, viewMatrix); float ms = max(dot(nw, uBody), 0.0);
        // the even light of the sky, and what the sunlit earth throws back up
        totalEmissiveRadiance += diffuseColor.rgb * uFill * mix(vec3(0.62, 0.70, 0.86) * (0.72 + 0.28 * nw.y) + vec3(0.40, 0.31, 0.22) * (0.5 - 0.5 * nw.y), vec3(0.50, 0.62, 0.95) * (0.75 + 0.25 * nw.y) + vec3(0.55, 0.70, 1.0) * ms, uNight);
        if (uNight > 0.01 && vWp.x > 196.0 && vWp.x < 304.0) for (int i = 0; i < 3; i++) { vec3 L = uOil[i].xyz - vWp; float d2 = dot(L, L); if (d2 < 400.0) totalEmissiveRadiance += uNight * diffuseColor.rgb * vec3(1.0, 0.52, 0.19) * uOil[i].w * (0.25 + 0.75 * max(dot(nw, L) / sqrt(d2), 0.0)) / (d2 + 0.6) * (1.0 - d2 / 400.0); }
        ${kind === 'build' ? `int kk = int(vK.x + 0.5); if (kk == 16) totalEmissiveRadiance = mix(vec3(0.115, 0.098, 0.078), vec3(0.030, 0.016, 0.007), uNight) * vK.y; else if (kk == 17) totalEmissiveRadiance = vec3(3.2, 1.55, 0.5) * uNight;
        else if (kk == 5 && vK.y > 6.0 && h21(floor(vWp.xz / 2.6) + floor(vWp.y / 3.0)) > 0.945) totalEmissiveRadiance = vec3(0.85, 0.40, 0.13) * uNight;` : ''} }`);   // here and there a window with a lamp behind it
  };
  if (kind === 'build') m.shadowSide = FrontSide;   // thin or half-sunk walls: no line of light along their feet
  m.customProgramCacheKey = () => 'baqi-old-' + kind; return m;
}
export const shared = (ctx) => ctx.baqiOld || (ctx.baqiOld = { build: material('build'), earth: material('earth'), thing: material('thing'), clod: material('clod'), leaf: material('thing', { side: DoubleSide }), palm: material('thing', { side: DoubleSide, vertexColors: true }) });
export function build(ctx) { const g = new SphereGeometry(1, 24, 12), m = shared(ctx).thing; const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
