// The limestone of the gorge (Asmari limestone): pale grey-cream where the rain washes it, grey with lichen on top, ochre
// and brown under overhangs, black and white water streaks down the tufa, green herbs on every ledge after the rain.
import { MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
import { POCKETS } from './site.js';

export const meta = {
  id: 'tang-e-tikab/rock-material', name: { fa: 'آهک آسماری', en: 'Asmari limestone' }, kind: 'material', place: 'tang-e-tikab', made: 'code',
  sources: ['places/tang-e-tikab/NOTES.md#rock', 'places/tang-e-tikab/research.md#3-geology'],
};

// three-way projected detail: slope (world space) in .xyz, height in .w; `a`: the patchy noise
export const TRI_GLSL = /* glsl */`
uniform sampler2D uTile, uBeds;
vec4 tri(vec3 p, vec3 w, float s, out float a) {   // a side that weighs little is left out: most points read the picture once or twice, not three times
  vec4 r = vec4(0.0), t; float k = 0.0; a = 0.0;
  if (w.x > 0.11) { t = texture2D(uTile, p.zy * s + 0.37); r += vec4(0.0, t.g - 0.5, t.r - 0.5, t.b) * w.x; a += t.a * w.x; k += w.x; }
  if (w.y > 0.11) { t = texture2D(uTile, p.xz * s); r += vec4(t.r - 0.5, 0.0, t.g - 0.5, t.b) * w.y; a += t.a * w.y; k += w.y; }
  if (w.z > 0.11) { t = texture2D(uTile, p.xy * s + 0.71); r += vec4(t.r - 0.5, t.g - 0.5, 0.0, t.b) * w.z; a += t.a * w.z; k += w.z; }
  a /= k; return r / k;
}
vec4 tri1(vec3 p, vec3 w, float s) {   // the same on the one side that faces the point most: for grit, where a seam does not show
  bool x = w.x > w.y && w.x > w.z, y = !x && w.y > w.z; vec4 t = texture2D(uTile, (x ? p.zy : y ? p.xz : p.xy) * s); vec2 g = t.rg - 0.5; return vec4(x ? vec3(0.0, g.y, g.x) : y ? vec3(g.x, 0.0, g.y) : vec3(g, 0.0), t.b);
}`;

// The hillside from afar, on the baked rock's rim and on the land beyond it alike, so the one passes into the other: pictures of the noise at sizes and turns
// that do not fit together, so that no patch comes back at even steps; ledges with dark feet, green on them, worn slabs between.
export const HILL_GLSL = /* glsl */`
vec3 hillside(vec3 p, vec3 n, out vec2 rough) {
  float q1 = texture2D(uTile, mat2(0.86, 0.51, -0.51, 0.86) * p.xz * 0.0063 + 0.17).a, q2 = texture2D(uTile, mat2(0.6, 0.8, -0.8, 0.6) * p.xz * 0.029 + 0.3 * q1).a; vec4 t3 = texture2D(uTile, mat2(0.95, -0.31, 0.31, 0.95) * p.xz * 0.103 + 0.22 * q2), t4 = texture2D(uTile, mat2(0.45, -0.89, 0.89, 0.45) * p.xz * 0.043 + 0.2 * q1), bd = texture2D(uBeds, vec2(dot(p.xz, vec2(0.7071)) / 31.0 + 0.2 * q1, (dot(p, vec3(-0.242, 0.94, 0.242)) + 3.0 * (q2 - 0.5)) / 13.0));
  float cutb = smoothstep(0.03, 0.25, 1.0 - abs(dot(n, vec3(-0.242, 0.94, 0.242)))), up = smoothstep(0.5, 0.8, n.y), lump = t3.b * 0.5 + t4.b * 0.5; rough = vec2(t3.b - 0.5, t4.b - 0.5);
  vec3 c = mix(vec3(0.53, 0.455, 0.34), vec3(0.70, 0.645, 0.53), smoothstep(0.35, 0.65, q2 * 0.5 + t3.a * 0.5)); c = mix(c, vec3(0.41, 0.39, 0.33), 0.6 * smoothstep(0.5, 0.62, q1 * 0.3 + t4.a * 0.45 + t3.a * 0.25));
  c *= mix(0.36, 1.1, smoothstep(0.30, 0.52, lump)) * mix(1.0, mix(0.4, 1.15, smoothstep(0.1, 0.5, bd.b)), cutb);
  return mix(c, mix(vec3(0.145, 0.175, 0.05), vec3(0.27, 0.295, 0.105), t3.a), 0.62 * up * smoothstep(0.605, 0.66, q1 * 0.08 + q2 * 0.14 + t4.a * 0.18 + t3.a * 0.34 + (1.0 - lump) * 0.26));
}`;
// daylight that comes into the caves through their mouths: each mouth a bright window, so the walls near it glow, what faces it stands out grain by
// grain, and it is dark at the back
const MOUTH_GLSL = /* glsl */`
float mouthLight(vec3 p, vec3 n, vec3 m, vec2 inward, float area, float reach) {
  float q = dot(p.xz - m.xz, inward); vec3 d = m - p; float r = dot(d, d); d /= sqrt(r); float c = 0.3 + 0.7 * max(0.0, -dot(d.xz, inward));
  return smoothstep(-2.5, 3.0, q) * smoothstep(reach, reach * 0.6, abs(dot(p.xz - m.xz, vec2(-inward.y, inward.x)))) * smoothstep(m.y + 12.0, m.y + 8.0, p.y) * area * c / (3.1416 * r + 0.35 * area) * (0.24 + 0.76 * max(0.0, dot(n, d)));
}`;

const POCKET_GLSL = `float pocket(vec2 p) { float m = 0.0; vec2 d; ${POCKETS.map(([x, z, l, w]) => `d = p - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); m = max(m, 1.0 - length(vec2(d.x + d.y, d.x - d.y) * 0.7071 / vec2(${l.toFixed(2)}, ${w.toFixed(2)})));`).join(' ')} return m; }`;

// near: the finely broken mesh round the visitor (rock-near.js), whose relief fades out with the distance
export function build(ctx, near = false) {
  shared(ctx);
  const m = new MeshLambertMaterial({ color: 0xffffff });
  return patch(m, {
    key: near ? 'rock-near' : 'rock', fine: true,
    vHead: `attribute vec2 aSky; attribute float aUp; varying vec3 vA; varying vec3 vN; ${near ? 'attribute vec3 aRelief, aFine; attribute float aHollow; uniform vec2 uNear;' : ''}`,
    vert: near ? 'float nf = smoothstep(uNear.y, uNear.x, distance((modelMatrix * vec4(position, 1.0)).xyz, cameraPosition)); transformed += aRelief * nf; vA = vec3(aSky * vec2(1.0, mix(1.0, aHollow, nf)), aUp); vN = normalize(mix(normal, aFine, nf));' : 'vA = vec3(aSky, aUp); vN = normal;\n#ifdef USE_INSTANCING\n vN = normalize(mat3(instanceMatrix) * normal);\n#endif',
    head: `uniform vec3 uSunCol, uSunDir; varying vec3 vA; varying vec3 vN; ${TRI_GLSL} ${HILL_GLSL} ${POCKET_GLSL} vec4 gF, gG, gD, gN; vec3 gBed, gFace; float gCave = -9.0, gGreen, gDirt, gJamb, gLean;
${MOUTH_GLSL}`,
    color: /* glsl */`{
      vec3 n = normalize(vN); gFace = normalize(cross(dFdx(vWP), dFdy(vWP))); gFace *= sign(dot(gFace, n)); vec3 w = n + 0.8 * gFace; w = normalize(w); w *= w; w *= w; w *= w; w /= w.x + w.y + w.z; float af, ag, ad, dist = length(vViewPosition), sky = vA.x, cav = vA.y, up = vA.z;
      gF = tri(vWP, w, 0.21, af); if (dist < 46.0) gG = tri(vWP.yzx + 3.1, w.yzx, 0.97, ag), gG.xyz = gG.zxy; else { gG = vec4(0.0, 0.0, 0.0, 0.5); ag = af; } gN = vec4(0.0, 0.0, 0.0, 0.6); if (dist < 14.0 && uNight < 0.95) { gN = mix(gN, tri1(vWP + 1.7, w, 4.3), smoothstep(14.0, 5.0, dist)); } gD = tri(vWP, w, 0.037, ad); float big = texture2D(uTile, vWP.xz * 0.0071 + vWP.y * 0.004).a;
      // the beds: courses of blocks along the strike, dipping to the south-west; only on faces that cut across them
      vec3 bn = vec3(-0.242, 0.94, 0.242); float cut = 1.0 - abs(dot(n, bn)), bc = dot(vWP, bn) + 1.1 * (ad - 0.5), bw = step(0.5, abs(n.x + n.z) * 0.707 / (abs(n.x + n.z) * 0.707 + abs(n.x - n.z) * 0.66 + 0.01));
      float bk = smoothstep(0.05, 0.26, cut) * mix(0.12, 1.0, smoothstep(8.0, 32.0, dist)) * mix(1.0, 0.35, smoothstep(0.5, 0.15, sky)); if (distance(vWP.xz, vec2(11.5, -27.5)) < 15.0) bk *= 0.3; float fd = dot(vWP.xz, vec2(0.712, 0.702)) - 48.6, foot = smoothstep(11.0, 6.0, fd) * smoothstep(-5.0, -2.0, fd) * smoothstep(60.0, 52.0, vWP.y) * smoothstep(24.0, 36.0, vWP.x); bk *= 1.0 - 0.72 * foot; float worn = vWP.x < 82.0 ? 0.0 : smoothstep(82.0, 92.0, vWP.x) * step(vWP.z, -8.0) * smoothstep(7.5, 3.0, vWP.y - 36.0 - 0.155 * (vWP.x - 84.0) + 3.0 * (ad - 0.5)); bk *= (1.0 - 0.92 * worn) * (1.0 - 0.45 * smoothstep(82.0, 96.0, vWP.x) * step(vWP.z, -8.0)); float face = smoothstep(4.0, 12.0, vWP.x) * smoothstep(68.0, 58.0, vWP.x) * smoothstep(-18.0, -25.0, vWP.z) * smoothstep(43.3, 46.3, vWP.y); bk *= 1.0 - 0.72 * face;
      vec4 bt = vec4(0.5); if (bk > 0.03) bt = texture2D(uBeds, vec2(bw > 0.5 ? dot(vWP, vec3(0.66, 0.34, -0.66)) / 26.0 + 0.4 : dot(vWP.xz, vec2(0.707)) / 26.0, bc / 13.0)); gBed = vec3(bt.xy - 0.5, bk); float bo = mix(0.58, bt.b, bk);
      float top = smoothstep(0.25, 0.85, n.y), h = gF.w * 0.55 + gG.w * 0.45; { float air = smoothstep(140.0, 260.0, dist); h = mix(h, 0.18 + 0.36 * gD.w + 0.3 * big, air); af = mix(af, big * 0.5 + ad * 0.5, air); }   // from high up the finer picture would show its own repeat
      // pale where the rain washes it, a grey skin of lichen on what faces up, ochre where it is sheltered
      vec3 pale = vec3(0.70, 0.65, 0.54), cream = vec3(0.60, 0.52, 0.395), grey = vec3(0.41, 0.395, 0.335), ochre = vec3(0.47, 0.295, 0.145), brown = vec3(0.13, 0.088, 0.055);
      vec3 c = mix(cream, pale, smoothstep(0.3, 0.7, af * 0.45 + ad * 0.35 + bt.a * 0.3 * bk));
      float skin = smoothstep(0.40, 0.62, ad * 0.5 + ag * 0.3 + af * 0.25) * (0.45 + 0.4 * top) * smoothstep(0.35, 0.7, sky) * (1.0 - 0.8 * up); c = mix(c, grey * mix(0.8, 1.35, ag), skin);
      c = mix(c, vec3(0.16, 0.155, 0.135), 0.6 * smoothstep(0.60, 0.72, ag * 0.6 + af * 0.45) * smoothstep(0.4, 0.8, sky));                          // black lichen in specks
      float sh = smoothstep(0.10, 0.6, up + 0.3 * (ad - 0.5)) * smoothstep(0.85, 0.4, sky); c = mix(c, mix(ochre, cream * 0.9, smoothstep(0.35, 0.7, af)), 0.85 * sh);
      c = mix(c, mix(ochre * 1.2, cream, 0.45), 0.6 * smoothstep(0.48, 0.68, big) * (1.0 - top) * smoothstep(0.35, 0.6, af));
      // water streaks down steep faces: black where it seeps, white lime beside it
      float steep = smoothstep(0.45, 0.1, abs(n.y)) * smoothstep(5.0, 16.0, dist), sw = step(0.5, w.x / (w.x + w.z + 0.001)); vec2 sc = sw > 0.5 ? vWP.zy : vWP.xy;
      float st = 0.5, s2 = 0.5; if (steep + foot > 0.0 || abs(vWP.x + 47.5) < 14.0) { st = texture2D(uTile, sc * vec2(0.105, 0.012)).a; s2 = texture2D(uTile, sc * vec2(0.31, 0.02) + 0.2).a; } float seep = steep * max(0.15 + 0.85 * smoothstep(0.1, 0.45, up), 0.85 * foot) * smoothstep(0.54, 0.68, st) * smoothstep(0.3, 0.55, s2 + 0.15 * up);
      c = mix(c, vec3(0.07, 0.063, 0.055), seep * 0.8); c = mix(c, vec3(0.66, 0.625, 0.54), steep * smoothstep(0.60, 0.72, s2) * (1.0 - seep) * 0.4 * smoothstep(0.2, 0.5, sky));
      // the tufa under the waterfall: wet and black where the water runs over it, ochre pillars left dry between
      float fk = smoothstep(10.0, 5.0, abs(vWP.x + 47.5 + 6.0 * (ad - 0.5))) * smoothstep(-8.0, -10.0, vWP.z) * smoothstep(-34.0, -27.0, vWP.z) * smoothstep(47.5, 44.0, vWP.y + 3.0 * (af - 0.5)), wet = 0.0;
      if (fk > 0.0) { float run = texture2D(uTile, vec2(vWP.x * 0.062 + 0.02 * sin(vWP.y * 0.5), vWP.y * 0.013 + 0.45)).a; wet = fk * smoothstep(0.36, 0.50, run * 0.75 + s2 * 0.22 + 0.12 * (0.5 - h) + 0.10 * up - 0.08 * top + 0.06); c = mix(c, ochre * mix(0.75, 1.25, af), fk * 0.75); c = mix(c, vec3(0.030, 0.029, 0.029) * mix(0.6, 2.4, ag), wet * 0.96); }
      // the walls by the caves are sheltered and warm: ochre and brown at the foot of the south wall, golden round the big mouth, its west jamb dark
      float mouth = smoothstep(27.0, 15.0, distance(vWP, vec3(20.6, 50.3, -38.0))) * (1.0 - 0.8 * top), warm = max(foot, mouth * 0.7) * smoothstep(0.2, 0.55, ad * 0.5 + af * 0.4 + 0.12);
      c = mix(c, mix(ochre * 0.92, cream * 0.86, smoothstep(0.35, 0.68, af)), warm * 0.7); c = mix(c, brown * 1.3, foot * (1.0 - top) * 0.55 * smoothstep(0.5, 0.66, ad * 0.6 + st * 0.45));
      gJamb = smoothstep(17.0, 10.0, distance(vWP.xz, vec2(11.5, -27.5))) * smoothstep(44.3, 47.3, vWP.y + 2.0 * (ad - 0.5)) * smoothstep(0.75, 0.35, n.y) * smoothstep(1.0, 0.72, sky);
      c = mix(c, mix(vec3(0.075, 0.056, 0.038), vec3(0.34, 0.27, 0.18), smoothstep(0.36, 0.66, af * 0.45 + ad * 0.3 + gG.w * 0.25)) * mix(0.45, 1.35, smoothstep(0.34, 0.62, gF.w * 0.6 + gD.w * 0.4)), gJamb * 0.92);
      float apron = smoothstep(-10.0, 0.0, vWP.x) * smoothstep(70.0, 62.0, vWP.x) * smoothstep(45.6, 43.6, vWP.y + 1.5 * (ad - 0.5)) * smoothstep(-6.0, -12.0, vWP.z); c = mix(c, mix(vec3(0.27, 0.245, 0.20), vec3(0.66, 0.605, 0.49), smoothstep(0.25, 0.7, af * 0.6 + ad * 0.4)), apron * 0.88);
      if (apron > 0.02 && dist < 28.0) {   // the worn slab: fine cracks that run and stop, rows of small pits, grey stains (tange-tikab-of-kazerun-1.jpg)
        vec2 q = mat2(0.707, -0.707, 0.707, 0.707) * vWP.xz + vec2(gF.x, gF.z) * 0.5; float t1 = texture2D(uTile, q * vec2(0.16, 0.42) + 0.13).a, t2 = texture2D(uTile, q.yx * vec2(0.37, 0.9) + 0.4).a, t3 = gG.w, k1 = fwidth(t1), k2 = fwidth(t2); if (dist < 11.0) t3 = mix(texture2D(uTile, q * vec2(1.5, 2.6)).b, t3, smoothstep(7.0, 11.0, dist)); float near = smoothstep(28.0, 20.0, dist); apron *= near;
        float cr = max((1.0 - smoothstep(0.006, 0.016 + k1, abs(t1 - 0.5))) * smoothstep(0.5, 0.56, t2) * smoothstep(0.75, 0.5, t3), 0.8 * (1.0 - smoothstep(0.008, 0.022 + k2, abs(t2 - 0.47))) * smoothstep(0.52, 0.6, af) * smoothstep(0.6, 0.45, t3)); cr = max(cr, smoothstep(0.42, 0.27, t3) * smoothstep(0.38, 0.55, ad * 0.5 + t1 * 0.5));
        c = mix(c, vec3(0.30, 0.285, 0.25), 0.55 * apron * smoothstep(0.55, 0.68, ad * 0.6 + t1 * 0.4)); c *= 1.0 - 0.78 * apron * cr; c *= mix(1.0, mix(0.66, 1.2, smoothstep(0.3, 0.66, t3)) * mix(0.55, 1.2, smoothstep(0.26, 0.56, gG.w * 0.6 + gF.w * 0.4)), apron); }
      c *= mix(vec3(1.0), vec3(0.82, 0.765, 0.70), smoothstep(-10.0, -20.0, vWP.z) * smoothstep(34.0, 52.0, dist + 30.0 * (1.0 - top)) * (1.0 - fk));
      // the caves' own walls: pale tan with rusty and sooty patches, not the ochre of the open cliff's foot (cave.jpg)
      float cq = vWP.z < -20.0 && vWP.x < 48.0 ? dot(vWP.xz - vec2(23.8, -35.4), vec2(-0.8, -0.6)) : vWP.z > 14.0 && vWP.x > 36.0 && vWP.x < 70.0 && vWP.y < 54.0 ? dot(vWP.xz - vec2(52.2, 19.4), vec2(0.367, 0.93)) : -9.0, inCave = cq < -1.5 ? 0.0 : smoothstep(-1.5, 2.5, cq) * smoothstep(0.62, 0.3, sky); gCave = cq;
      if (inCave > 0.0) { vec3 k = mix(vec3(0.42, 0.35, 0.26), vec3(0.62, 0.55, 0.435), smoothstep(0.3, 0.7, af * 0.6 + ag * 0.4)); k = mix(k, vec3(0.40, 0.235, 0.14), 0.55 * smoothstep(0.52, 0.7, ad * 0.6 + af * 0.45)); k = mix(k, vec3(0.115, 0.10, 0.085), 0.75 * smoothstep(0.56, 0.7, big * 0.5 + ad * 0.35 + ag * 0.25 + 0.10 * smoothstep(-0.2, -0.8, n.y))); c = mix(c, k, 0.82 * inCave); }
      c = mix(c, mix(vec3(0.42, 0.40, 0.36), vec3(0.70, 0.67, 0.60), smoothstep(0.3, 0.68, af * 0.6 + ag * 0.4)), 0.55 * face * smoothstep(33.0, 44.0, vWP.x) * (1.0 - inCave));   // grey-white and pitted east of the mouth
      c *= mix(1.0, mix(0.06, 0.85, smoothstep(0.32, 0.64, gF.w * 0.4 + gG.w * 0.35 + gD.w * 0.25)), gJamb);
      // hollows, joints and the feet of the ledges hold the dark
      float far = smoothstep(8.0, 60.0, dist); c *= mix(mix(0.34, 0.6, far), 1.16, smoothstep(0.30, 0.66, h)) * mix(mix(0.8, 0.55, far), 1.12, smoothstep(0.3, 0.62, gD.w)) * mix(0.26, 1.14, smoothstep(0.08, 0.50, bo)) * mix(0.38, 1.0, smoothstep(0.1, 0.75, cav)) * mix(0.55, 1.12, smoothstep(0.35, 0.66, gN.w));
      c = mix(c, c * vec3(0.8, 0.62, 0.45), (1.0 - cav) * 0.3); c = mix(c, brown, sh * smoothstep(0.55, 0.25, gD.w) * 0.4);
      // earth in the hollows of the floor
      gDirt = 0.0; if (dist < 40.0) { float pk = vWP.x > 25.0 && vWP.x < 35.0 && vWP.z > -46.0 && vWP.z < -37.0 && vWP.y < 46.0 ? pocket(vWP.xz) : -1.0; gDirt = max(smoothstep(0.0, 0.25, pk + 0.6 * (af - 0.5) + 0.3 * (ag - 0.5)), top * smoothstep(0.62, 0.40, cav + 0.35 * (af - 0.5)) * smoothstep(0.5, 0.36, gF.w)); c = mix(c, mix(vec3(0.12, 0.083, 0.052), vec3(0.33, 0.25, 0.165), ag) * mix(0.6, 1.25, gN.w), gDirt * 0.85); }
      // herbs and moss: on ledges, in hollows, where the sky is open
      float pat = big * 0.4 + texture2D(uTile, vec2(vWP.x * 0.8 - vWP.z * 0.6, vWP.x * 0.6 + vWP.z * 0.8) * 0.047 + vWP.y * 0.021).a * 0.42 + ag * 0.2;
      gGreen = smoothstep(mix(0.55, 0.42, far), mix(0.82, 0.72, far), n.y) * smoothstep(mix(0.54, 0.47, far), mix(0.66, 0.58, far), pat + 0.26 * (1.0 - cav) + 0.10 * (0.5 - h)) * smoothstep(0.25, 0.5, sky) * (1.0 - smoothstep(0.1, 0.3, up)) * smoothstep(0.75, 0.42, h - 0.5 * (pat - 0.5)) * mix(0.35, 1.0, smoothstep(12.0, 40.0, dist)) * (1.0 - fk);
      vec3 g = mix(vec3(0.13, 0.165, 0.045), vec3(0.29, 0.33, 0.105), ag); g = mix(g, vec3(0.29, 0.22, 0.14), smoothstep(0.6, 0.8, af) * 0.6); c = mix(c, g, clamp(gGreen, 0.0, 1.0) * 0.9);
      c *= mix(1.0, 1.16, far * top);
      if (cameraPosition.y > 52.0) { float rim = min(min(vWP.x + 126.0, vWP.z + 110.0), min(238.0 - vWP.x, 111.0 - vWP.z)); if (rim < 46.0) { vec2 rg; c = mix(c, hillside(vWP, n, rg), smoothstep(40.0, 6.0, rim + 46.0 * (big - 0.5)) * smoothstep(52.0, 66.0, cameraPosition.y)); } }   // seen from the air the rim of the baked block takes on the look of the land beyond
      diffuseColor.rgb = c;
    }`,
    normal: /* glsl */`{
      float dist = length(vViewPosition), soft = 1.0 - 0.5 * max(gGreen, gDirt);
      wn = normalize(vN); wn = normalize(mix(wn, gFace, 0.55 * smoothstep(6.0, 16.0, dist)));   // seen near, the smooth normal; the flat facets only give the far wall its edge
      vec3 g = soft * (gF.xyz * mix(4.2, 5.5, smoothstep(5.0, 60.0, dist)) + gG.xyz * 3.4 * smoothstep(46.0, 8.0, dist) + gN.xyz * 2.6) + gD.xyz * mix(1.2, 5.0, smoothstep(10.0, 60.0, dist)) + gBed.z * (vec3(-0.242, 0.94, 0.242) * gBed.y * 6.0 + vec3(0.5, 0.0, -0.5) * gBed.x * 4.0); g *= 1.0 / (1.0 + 0.30 * length(g) * smoothstep(20.0, 6.0, dist)); vec3 w0 = wn; wn = normalize(wn - (g - wn * dot(g, wn))); gLean = dot(wn - w0, normalize(vec3(uSunDir.x, 0.6, uSunDir.z)));
      normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
    }`,
    light: /* glsl */`{
      float s = vA.x; reflectedLight.directDiffuse *= smoothstep(0.10, 0.30, s); float ao = mix(0.02, 1.0, pow(s, 1.7)) * mix(0.5, 1.0, smoothstep(0.1, 0.9, vA.y));
      reflectedLight.indirectDiffuse *= ao * clamp(1.0 + 0.75 * gLean, 0.35, 1.6);   // the brighter side of an overcast sky picks out the grain
      reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.8, 0.56) * uSunCol * 0.036 * smoothstep(0.12, 0.5, s) * (1.0 - s) * 3.0;   // light thrown back by the sunlit rock
      // the eye outside, used to the daylight, finds the caves black; inside it opens to them
      if (uNight < 0.97 && s < 0.75 && gCave > -2.5) { float ml = vWP.z < -20.0 && vWP.x < 48.0 ? mouthLight(vWP, wn, vec3(23.8, 48.3, -35.4), vec2(-0.8, -0.6), 230.0, 24.0) * 1.75 * mix(0.05, 0.78, smoothstep(-3.0, 6.0, dot(cameraPosition.xz - vec2(23.8, -35.4), vec2(-0.8, -0.6)))) : vWP.z > 14.0 && vWP.x > 34.0 && vWP.x < 72.0 ? mouthLight(vWP, wn, vec3(52.2, 42.0, 18.4), vec2(0.367, 0.93), 62.0, 15.0) * mix(0.1, 1.0, smoothstep(-3.0, 6.0, dot(cameraPosition.xz - vec2(52.2, 19.4), vec2(0.367, 0.93)))) : 0.0;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.95, 0.86) * (0.45 + 0.55 * uSunCol) * (1.0 - uNight) * ml * 1.35 * smoothstep(0.75, 0.35, s) * mix(0.35, 1.0, smoothstep(0.1, 0.8, vA.y)); }
    }`,
  });
}
