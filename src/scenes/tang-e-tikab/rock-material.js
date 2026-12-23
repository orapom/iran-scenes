// The limestone of the gorge (Asmari limestone): pale grey-cream where the rain washes it, grey with lichen on top, ochre
// and brown under overhangs, black and white water streaks down the tufa, green herbs on every ledge after the rain.
import { MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
import { POCKETS, MOUTH } from './site.js';
import { PASS, holeXZ } from './hole-field.js';
// the crust by the hole, in metres: scales of 2 to 8 cm that lie each at its own height and slant, their edges chipped, small pits, tops rubbed smooth (cave.jpg).
// All of it is read in space, in no direction: noise laid on the wall from one side drew itself out to hair wherever the rock turns away
const CRUST_GLSL = `float ch(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(ch(i), ch(i + vec2(1.0, 0.0)), f.x), mix(ch(i + vec2(0.0, 1.0)), ch(i + 1.0), f.x), f.y); }
float h3(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(1.0, 0.0);
  return mix(mix(mix(h3(i), h3(i + e.xyy), f.x), mix(h3(i + e.yxy), h3(i + e.xxy), f.x), f.y), mix(mix(h3(i + e.yyx), h3(i + e.xyx), f.x), mix(h3(i + e.yxx), h3(i + 1.0), f.x), f.y), f.z); }
const mat3 TURN = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
float f3(vec3 p) { float s = 0.5 * n3(p); p = TURN * p * 2.03 + 1.7; s += 0.27 * n3(p); p = TURN * p * 2.11 + 4.1; s += 0.15 * n3(p); p = TURN * p * 2.07 + 2.3; return s + 0.08 * n3(p); }
// scales: x how far from the edge between two of them, y the scale's height with its slant, z its number
vec3 scale(vec3 p) { vec3 b = floor(p - 0.5), id = vec3(0.0), dv = vec3(0.0); float d1 = 9.0, d2 = 9.0;
  for (int k = 0; k < 8; k++) { vec3 c = b + vec3(k & 1, (k >> 1) & 1, k >> 2), r = h33(c), d = c + 0.15 + 0.7 * r - p; float q = dot(d, d); if (q < d1) { d2 = d1; d1 = q; id = r; dv = d; } else if (q < d2) d2 = q; }
  return vec3(sqrt(d2) - sqrt(d1), id.x + 0.9 * dot(dv, id.yzx - 0.5), id.z); }
vec3 crust(vec3 p, float rubbed, float fine) {   // x height, y how low it lies in its neighbourhood (0 dark .. 1), z the scale's number
  vec3 w = vec3(n3(p * 17.0), n3(p * 17.0 + 7.7), n3(p * 17.0 + 15.1)) - 0.5; float n1 = n3(p * 10.0 + 3.3), n2 = n3(TURN * p * 23.0 + 1.1), n4 = n3(TURN * p * 51.0 + 6.0), m = n3(p * 5.0 + 3.0); w = w * 0.085 + 0.022 * (vec3(n4, n2, 1.0 - n4) - 0.5);
  vec3 A = scale((p + w) * 17.0); float lie = smoothstep(0.34, 0.58, m), chip = 0.22 + 0.55 * n4, e1 = smoothstep(0.02, chip, A.x), up = smoothstep(0.35, 0.75, A.z) * (0.35 + 0.95 * n2);   // some scales still sit on the wall, others have fallen: a step at the edge, no joint round every one
  float h = lie * e1 * up * (0.0060 + 0.0060 * A.y) + 0.016 * n1 + 0.010 * n2 + 0.0050 * n4 * (1.0 - 0.5 * rubbed), low = n1 * 0.30 + n2 * 0.38 + n4 * 0.32 + 0.14 * (lie * e1 * up - 0.3), dark = smoothstep(0.26, 0.56, low);
  if (fine > 0.0) { float g = n3(p * 97.0 + 1.9), pit = smoothstep(0.30, 0.16, n3((p + 0.3 * w) * 62.0 + 4.0)) * smoothstep(0.45, 0.62, n3(p * 13.0 + 8.0) + 0.10 * rubbed) * fine; h += fine * (0.0030 * g + 0.0019 * n3(p * 210.0) + 0.0008 * n3(p * 430.0)) - 0.0035 * pit; dark *= 1.0 - 0.45 * pit; }
  return vec3(h, dark, A.z * lie * e1);
}`;
const v3 = (u, y, q) => { const [x, z] = holeXZ(u, q); return `vec3(${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)})`; };
// metres from the hole's middle line (halal-haram-hole.js)
const HOLE_GLSL = `float seg(vec3 p, vec3 a, vec3 b) { vec3 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); } float holeD(vec3 p) { return min(${PASS.slice(0, -1).map((a, i) => `seg(p, ${v3(a[0], a[1], a[2])}, ${v3(PASS[i + 1][0], PASS[i + 1][1], PASS[i + 1][2])})`).reduce((m, e) => `min(${m}, ${e})`)}, 9.0); }`;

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
  vec3 c = mix(vec3(0.43, 0.365, 0.275), vec3(0.62, 0.56, 0.45), smoothstep(0.35, 0.65, q2 * 0.5 + t3.a * 0.5)); c = mix(c, vec3(0.41, 0.39, 0.33), 0.6 * smoothstep(0.5, 0.62, q1 * 0.3 + t4.a * 0.45 + t3.a * 0.25));
  c *= mix(0.66, 1.08, smoothstep(0.30, 0.52, lump)) * mix(1.0, mix(0.4, 1.15, smoothstep(0.1, 0.5, bd.b)), cutb);
  // the bones of the mountain, off the satellite picture: dark cliff bands that cross the slope north-eastward every sixty metres or so, lesser ledges between them, and close joints
  // straight across from band to band
  float s1 = dot(p.xz, vec2(0.63, 0.78)) + 52.0 * (q1 - 0.5) + 13.0 * (q2 - 0.5) + 3.0 * (t3.a - 0.5), al = dot(p.xz, vec2(0.78, -0.63)) + 9.0 * (q2 - 0.5), b1 = abs(fract(s1 / 61.0) - 0.5) * 122.0, b2 = abs(fract(s1 / 17.0 + 0.3) - 0.5) * 34.0; float jt = texture2D(uTile, vec2(al * 0.074, s1 * 0.0085) + 0.1 * q1).a, js = smoothstep(0.42, 0.60, q2 * 0.5 + t4.a * 0.5);
  c *= 1.0 - 0.72 * smoothstep(3.4, 0.6, b1) * smoothstep(0.36, 0.52, q2 * 0.6 + q1 * 0.4) - 0.42 * smoothstep(1.7, 0.4, b2) * smoothstep(0.44, 0.58, t4.a * 0.6 + q2 * 0.4); c *= mix(1.0, mix(0.50, 1.10, smoothstep(0.36, 0.50, jt)), 0.45 + 0.55 * js); c = mix(c, c * vec3(1.05, 0.90, 0.74), 0.7 * smoothstep(0.50, 0.66, q1 * 0.5 + t4.a * 0.5)); rough.x += 0.35 * (jt - 0.5);
  // slopes that look north keep their damp: lichen and scrub make them darker and browner, as the satellite picture shows
  float nor = smoothstep(-0.08, -0.5, n.z); c *= mix(vec3(1.0), vec3(0.60, 0.575, 0.53), 0.85 * nor * smoothstep(0.3, 0.6, q2 * 0.5 + t4.a * 0.5 + 0.12));
  return mix(c, mix(vec3(0.135, 0.155, 0.055), vec3(0.255, 0.265, 0.115), t3.a), (0.40 + 0.18 * nor) * up * smoothstep(0.605, 0.66, q1 * 0.08 + q2 * 0.14 + t4.a * 0.18 + t3.a * 0.34 + (1.0 - lump) * 0.26));
}`;
// daylight that comes into the caves through their mouths: each mouth a bright window, so the walls near it glow, what faces it stands out grain by
// grain, and it is dark at the back
const MOUTH_GLSL = /* glsl */`
float mouthLight(vec3 p, vec3 n, vec3 m, vec2 inward, float area, float reach) {
  float q = dot(p.xz - m.xz, inward); vec3 d = m - p; float r = dot(d, d); d /= sqrt(r); float c = 0.3 + 0.7 * max(0.0, -dot(d.xz, inward));
  return smoothstep(-2.5, 3.0, q) * smoothstep(reach, reach * 0.6, abs(dot(p.xz - m.xz, vec2(-inward.y, inward.x)))) * smoothstep(m.y + 12.0, m.y + 8.0, p.y) * area * c / (3.1416 * r + 0.35 * area) * (0.24 + 0.76 * max(0.0, dot(n, d)));
}`;

const POCKET_GLSL = `float pocket(vec2 p) { float m = 0.0; vec2 d; ${POCKETS.map(([x, z, l, w, t]) => `d = p - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); m = max(m, 1.0 - length(vec2(dot(d, vec2(${Math.cos(t).toFixed(3)}, ${Math.sin(t).toFixed(3)})), dot(d, vec2(${(-Math.sin(t)).toFixed(3)}, ${Math.cos(t).toFixed(3)}))) / vec2(${l.toFixed(2)}, ${w.toFixed(2)})));`).join(' ')} return m; }`;

// Three things belong to one place each: the hole's look, the lamp deep in the big cave, the slopes upstream. Written into the shader of all the rock they cost every
// point half a millisecond a frame, so a piece of rock gets them only if it lies there: 'all', 'cave' (the lamp alone) or 'open' (none), by its box in plan.
const HC = holeXZ(-16.4, 5.2);
export const byHole = (x, z) => Math.hypot(x - HC[0], z - HC[1]) < 5.0;
export function modeAt(x0, z0, x1, z1, rest = false) {   // rest: of what lies further from the hole than its look reaches
  if (x1 > 231 || !rest && Math.hypot(Math.max(x0 - HC[0], 0, HC[0] - x1), Math.max(z0 - HC[1], 0, HC[1] - z1)) < 5.2) return 'all';
  return x0 < 48 && z0 < -20 && x1 > -60 && (x0 - 23.8) * -0.8 + (z0 + 35.4) * -0.6 > 2.5 ? 'cave' : 'open';   // measured at the corner that lies furthest into the hill
}
const without = (s, mode) => { if (mode !== 'all') s = s.replace('if (dist < 60.0 && dH < 4.6)', 'if (false)').replace('if (vWP.x > 232.0 && n.y > 0.45)', 'if (false)'); return mode === 'open' ? s.replace('if (gCave > 3.0 && vWP.z < -20.0)', 'if (false)') : s; };

// near: the finely broken mesh round the visitor (rock-near.js), whose relief fades out with the distance
export function build(ctx, near = false, mode = 'all') {
  shared(ctx);
  const m = new MeshLambertMaterial({ color: 0xffffff });
  return patch(m, {
    key: (near ? 'rock-near-' : 'rock-') + mode, fine: true,
    vHead: `attribute vec2 aSky; attribute float aUp; varying vec3 vA; varying vec3 vN; ${near ? 'attribute vec3 aRelief, aFine; attribute float aHollow; uniform vec2 uNear; float nf = 0.0;' : ''}`,
    vert: near ? 'nf = smoothstep(uNear.y, uNear.x, distance((modelMatrix * vec4(position, 1.0)).xyz, cameraPosition)); transformed += aRelief * nf; vA = vec3(aSky * vec2(1.0, mix(1.0, aHollow, nf)), aUp); vN = normalize(mix(normal, aFine, nf));' : 'vA = vec3(aSky, aUp); vN = normal;\n#ifdef USE_INSTANCING\n vN = normalize(mat3(instanceMatrix) * normal);\n#endif',
    head: `uniform vec3 uSunCol, uSunDir; varying vec3 vA; varying vec3 vN; ${TRI_GLSL} ${HILL_GLSL} ${POCKET_GLSL} ${HOLE_GLSL} ${CRUST_GLSL} float gWorn = 0.0, gHole = 0.0, gLens = 9.0, gGlow = 0.0; vec3 gCrust = vec3(0.0); vec4 gF, gG, gD, gN; vec3 gBed, gFace; float gCave = -9.0, gGreen, gDirt, gJamb, gLean, gLow = 0.0;
${MOUTH_GLSL}`,
    color: without(/* glsl */`{
      vec3 n = normalize(vN); gFace = normalize(cross(dFdx(vWP), dFdy(vWP))); gFace *= sign(dot(gFace, n)); float dH = distance(vWP, ${v3(-16.4, 44.4, 5.2)}), reg = smoothstep(4.6, 3.0, dH); vec3 w = n + 0.8 * (1.0 - reg) * gFace; w = normalize(w); w *= w; w *= w; w *= w; w /= w.x + w.y + w.z; vec3 wl = n * n; wl *= wl; wl *= wl; wl /= wl.x + wl.y + wl.z;   // the wide patches lie by the smooth normal: laid by each triangle's own face they broke off at its edges (the twin cave from 5 m)
      float af, ag, ad, dist = length(vViewPosition), sky = vA.x, cav = vA.y, up = vA.z;
      gF = tri(vWP, wl, 0.21, af); if (dist < 46.0) gG = tri(vWP.yzx + 3.1, w.yzx, 0.97, ag), gG.xyz = gG.zxy; else { gG = vec4(0.0, 0.0, 0.0, 0.5); ag = af; } gN = vec4(0.0, 0.0, 0.0, 0.6); if (dist < 14.0 && uNight < 0.95 && (n.y < 0.6 || vWP.y > 46.0)) { gN = mix(gN, tri1(vWP + 1.7, w, 4.3), smoothstep(14.0, 5.0, dist)); } gD = tri(vWP, wl, 0.037, ad); float big = texture2D(uTile, vWP.xz * 0.0071 + vWP.y * 0.004).a;
      if (vWP.x > 232.0 && n.y > 0.45) { vec4 u1 = texture2D(uTile, mat2(0.6, 0.8, -0.8, 0.6) * vWP.xz * 0.087 + 0.2 * big), u2 = texture2D(uTile, mat2(0.83, -0.56, 0.56, 0.83) * vWP.xz * 0.37 + 0.3 * big); af = mix(af, u1.a, 0.72); gF.w = mix(gF.w, u1.b, 0.72); ag = mix(ag, u2.a, 0.65); gG.w = mix(gG.w, u2.b, 0.65); ad = mix(ad, big, 0.5); }   // wide smooth slopes: a second picture at another turn and size, so that no patch comes back in rows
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
      float steep = smoothstep(0.45, 0.1, abs(n.y)) * smoothstep(5.0, 16.0, dist), sw = smoothstep(0.32, 0.68, n.x * n.x / (n.x * n.x + n.z * n.z + 0.0001));   // by the smooth normal and in a slow passage: chosen triangle by triangle the dark runs broke off at straight edges (the twin cave from 5 m)
      float st = 0.5, s2 = 0.5; if (steep + foot > 0.0 || abs(vWP.x + 47.5) < 14.0) { vec2 q1 = vec2(0.0), q2 = vec2(0.0); if (sw < 1.0) q1 = vec2(texture2D(uTile, vWP.xy * vec2(0.105, 0.012)).a, texture2D(uTile, vWP.xy * vec2(0.31, 0.02) + 0.2).a); if (sw > 0.0) q2 = vec2(texture2D(uTile, vWP.zy * vec2(0.105, 0.012)).a, texture2D(uTile, vWP.zy * vec2(0.31, 0.02) + 0.2).a); q1 = mix(q1, q2, sw); st = q1.x; s2 = q1.y; } float seep = steep * max(0.15 + 0.85 * smoothstep(0.1, 0.45, up), 0.85 * foot) * smoothstep(0.54, 0.68, st) * smoothstep(0.3, 0.55, s2 + 0.15 * up);
      c = mix(c, vec3(0.07, 0.063, 0.055), seep * 0.8); c = mix(c, vec3(0.66, 0.625, 0.54), steep * smoothstep(0.60, 0.72, s2) * (1.0 - seep) * 0.4 * smoothstep(0.2, 0.5, sky));
      // the tufa under the waterfall: wet and black where the water runs over it, ochre pillars left dry between
      float fk = smoothstep(10.0, 5.0, abs(vWP.x + 47.5 + 6.0 * (ad - 0.5))) * smoothstep(-8.0, -10.0, vWP.z) * smoothstep(-34.0, -27.0, vWP.z) * smoothstep(47.5, 44.0, vWP.y + 3.0 * (af - 0.5)), wet = 0.0;
      if (fk > 0.0) { float run = texture2D(uTile, vec2(vWP.x * 0.062 + 0.02 * sin(vWP.y * 0.5), vWP.y * 0.013 + 0.45)).a; wet = fk * smoothstep(0.36, 0.50, run * 0.75 + s2 * 0.22 + 0.12 * (0.5 - h) + 0.10 * up - 0.08 * top + 0.06); c = mix(c, ochre * mix(0.75, 1.25, af), fk * 0.75); c = mix(c, vec3(0.030, 0.029, 0.029) * mix(0.6, 2.4, ag), wet * 0.96); }
      // the walls by the caves are sheltered and warm: ochre and brown at the foot of the south wall, golden round the big mouth, its west jamb dark
      float mouth = smoothstep(27.0, 15.0, distance(vWP, vec3(20.6, 50.3, -38.0))) * (1.0 - 0.8 * top), warm = max(foot, mouth * 0.7) * smoothstep(0.2, 0.55, ad * 0.5 + af * 0.4 + 0.12);
      c = mix(c, mix(mix(ochre, vec3(0.36, 0.29, 0.205), 0.62), cream * 0.88, smoothstep(0.35, 0.68, af)), warm * 0.72); c = mix(c, brown * 1.3, foot * (1.0 - top) * 0.62 * smoothstep(0.47, 0.60, ad * 0.55 + st * 0.5)); c *= mix(1.0, mix(0.30, 1.22, smoothstep(0.38, 0.56, gD.w * 0.4 + gF.w * 0.4 + st * 0.2)), foot * (1.0 - 0.6 * top));
      gJamb = smoothstep(17.0, 10.0, distance(vWP.xz, vec2(11.5, -27.5))) * smoothstep(44.3, 47.3, vWP.y + 2.0 * (ad - 0.5)) * smoothstep(0.75, 0.35, n.y) * smoothstep(1.0, 0.72, sky);
      if (gJamb > 0.0) {   // grey and dark brown, streaked along its slanting folds, rust in patches, paler towards the foot (tange-tikab-of-kazerun-1.jpg)
        float sk = texture2D(uTile, vec2(dot(vWP.xz, vec2(0.62, -0.78)) + 0.34 * vWP.y, vWP.y * 0.22) * 0.31).a, low = smoothstep(51.5, 46.0, vWP.y + 3.0 * (ad - 0.5)), m1 = smoothstep(0.34, 0.66, af * 0.4 + sk * 0.35 + gG.w * 0.25);
        vec3 j = mix(vec3(0.085, 0.076, 0.064), vec3(0.33, 0.295, 0.24), m1); j = mix(j, mix(vec3(0.26, 0.145, 0.075), vec3(0.45, 0.30, 0.165), af), 0.75 * smoothstep(0.50, 0.66, ad * 0.6 + sk * 0.4)); j = mix(j, vec3(0.045, 0.041, 0.037), 0.7 * smoothstep(0.56, 0.68, sk * 0.65 + big * 0.35)); j = mix(j, mix(vec3(0.34, 0.275, 0.185), vec3(0.56, 0.475, 0.35), af), 0.72 * low); gLow = low * gJamb; j *= mix(0.42, 1.2, smoothstep(0.38, 0.56, gG.w * 0.55 + gF.w * 0.45));
        c = mix(c, j * mix(0.55, 1.3, smoothstep(0.34, 0.62, gF.w * 0.6 + gD.w * 0.4)), gJamb * 0.94); }
      float apron = smoothstep(-10.0, 0.0, vWP.x) * smoothstep(70.0, 62.0, vWP.x) * smoothstep(45.6, 43.6, vWP.y + 1.5 * (ad - 0.5)) * smoothstep(-6.0, -12.0, vWP.z); c = mix(c, mix(vec3(0.42, 0.365, 0.275), vec3(0.68, 0.61, 0.48), smoothstep(0.22, 0.66, af * 0.6 + ad * 0.4)), apron * 0.88);
      if (apron > 0.02 && dist < 28.0) {   // the worn slab: rills and rows of small pits drawn out along the beds' strike, a few cracks that run and stop, grey stains (tange-tikab-of-kazerun-1.jpg)
        vec2 q = mat2(0.88, -0.47, 0.47, 0.88) * vWP.xz + vec2(gF.x, gF.z) * 0.35; float t1 = texture2D(uTile, q * vec2(0.11, 0.33) + 0.13).a, r1 = texture2D(uBeds, q * vec2(0.19, 0.66) + 0.3).b, r2 = dist < 13.0 ? mix(texture2D(uTile, q * vec2(0.85, 2.7) + 0.4).b, 0.56, smoothstep(8.0, 13.0, dist)) : 0.56, k1 = fwidth(t1), near = smoothstep(28.0, 18.0, dist); apron *= near;
        float cr = 0.75 * (1.0 - smoothstep(0.004, 0.012 + k1, abs(t1 - 0.5))) * smoothstep(0.52, 0.60, af) * smoothstep(0.62, 0.5, r1), rill = smoothstep(0.46, 0.20, r1) * smoothstep(0.32, 0.52, t1 + 0.35 * (ad - 0.5)), pit = smoothstep(0.535, 0.40, r2) * smoothstep(0.36, 0.56, af * 0.6 + (1.0 - r1) * 0.45);
        c = mix(c, vec3(0.33, 0.31, 0.27), 0.5 * apron * smoothstep(0.58, 0.70, ad * 0.6 + t1 * 0.4)); c *= 1.0 - apron * clamp(0.72 * cr + 0.80 * rill + 0.62 * pit, 0.0, 0.86); c *= mix(1.0, mix(0.80, 1.14, smoothstep(0.35, 0.66, r2)) * mix(0.72, 1.12, smoothstep(0.28, 0.58, r1 * 0.6 + gF.w * 0.4)), apron); }
      c *= mix(vec3(1.0), vec3(0.82, 0.765, 0.70), smoothstep(-10.0, -20.0, vWP.z) * smoothstep(34.0, 52.0, dist + 30.0 * (1.0 - top)) * (1.0 - fk));
      // the caves' own walls: pale tan with rusty and sooty patches, not the ochre of the open cliff's foot (cave.jpg)
      float cq = vWP.z < -20.0 && vWP.x < 48.0 ? dot(vWP.xz - vec2(23.8, -35.4), vec2(-0.8, -0.6)) : vWP.z > 14.0 && vWP.x > 36.0 && vWP.x < 70.0 && vWP.y < 54.0 ? dot(vWP.xz - vec2(52.2, 19.4), vec2(0.367, 0.93)) : -9.0, inCave = cq < -1.5 ? 0.0 : smoothstep(-1.5, 2.5, cq) * smoothstep(0.62, 0.3, sky); gCave = cq;
      if (inCave > 0.0) { vec3 k = mix(vec3(0.42, 0.35, 0.26), vec3(0.62, 0.55, 0.435), smoothstep(0.3, 0.7, af * 0.6 + ag * 0.4)); k = mix(k, vec3(0.40, 0.235, 0.14), 0.55 * smoothstep(0.52, 0.7, ad * 0.6 + af * 0.45)); k = mix(k, vec3(0.115, 0.10, 0.085), 0.75 * smoothstep(0.56, 0.7, big * 0.5 + ad * 0.35 + ag * 0.25 + 0.10 * smoothstep(-0.2, -0.8, n.y)));
        // black runs down the walls and black knobs along the roof, pits with dark floors, a dark, trodden ground (nc-big-cave-inside-wide.webp, -person.webp)
        float run = texture2D(uTile, vec2(dot(vWP.xz, vec2(0.8, -0.6)) * 0.17 + 0.05 * ad, vWP.y * 0.024 + 0.2)).a, roof9 = smoothstep(-0.1, -0.6, n.y), pits9 = smoothstep(0.36, 0.55, gG.w * 0.5 + gF.w * 0.5);
        k = mix(k, vec3(0.062, 0.055, 0.048), 0.86 * smoothstep(0.50, 0.63, run * 0.62 + ad * 0.38 + 0.13 * roof9) * (1.0 - smoothstep(0.35, 0.7, n.y))); k = mix(k, vec3(0.60, 0.545, 0.45), 0.55 * smoothstep(0.60, 0.70, 1.0 - run) * (1.0 - roof9) * (1.0 - smoothstep(0.35, 0.7, n.y))); k *= mix(0.34, 1.16, pits9); k = mix(k, mix(vec3(0.105, 0.08, 0.057), vec3(0.27, 0.215, 0.155), ag), 0.82 * top * smoothstep(4.0, 9.0, cq)); c = mix(c, k, 0.9 * inCave); }
      c = mix(c, mix(vec3(0.42, 0.40, 0.36), vec3(0.70, 0.67, 0.60), smoothstep(0.3, 0.68, af * 0.6 + ag * 0.4)), 0.55 * face * smoothstep(33.0, 44.0, vWP.x) * (1.0 - inCave));   // grey-white and pitted east of the mouth
      c *= mix(1.0, mix(0.16, 1.0, smoothstep(0.32, 0.60, gF.w * 0.4 + gG.w * 0.35 + gD.w * 0.25)), gJamb);
      // hollows, joints and the feet of the ledges hold the dark
      float far = smoothstep(8.0, 60.0, dist); c *= mix(mix(0.34, 0.6, far), 1.16, smoothstep(0.30, 0.66, h)) * mix(mix(0.8, 0.55, far), 1.12, smoothstep(0.3, 0.62, gD.w)) * mix(0.26, 1.14, smoothstep(0.08, 0.50, bo)) * mix(0.38, 1.0, smoothstep(0.1, 0.75, cav)) * mix(0.55, 1.12, smoothstep(0.35, 0.66, gN.w));
      c = mix(c, c * vec3(0.8, 0.62, 0.45), (1.0 - cav) * 0.3); c = mix(c, brown, sh * smoothstep(0.55, 0.25, gD.w) * 0.4);
      // earth in the hollows of the floor
      gDirt = 0.0; if (dist < 40.0) { float pk = vWP.x > 25.0 && vWP.x < 35.0 && vWP.z > -46.0 && vWP.z < -37.0 && vWP.y < 46.0 ? pocket(vWP.xz) : -1.0; gDirt = max(smoothstep(0.0, 0.25, pk + 0.6 * (af - 0.5) + 0.3 * (ag - 0.5)), top * smoothstep(0.62, 0.40, cav + 0.35 * (af - 0.5)) * smoothstep(0.5, 0.36, gF.w)); c = mix(c, mix(vec3(0.12, 0.083, 0.052), vec3(0.33, 0.25, 0.165), ag) * mix(0.6, 1.25, gN.w), gDirt * 0.85); }
      // herbs and moss: on ledges, in hollows, where the sky is open
      float pat = big * 0.4 + texture2D(uTile, vec2(vWP.x * 0.8 - vWP.z * 0.6, vWP.x * 0.6 + vWP.z * 0.8) * 0.047 + vWP.y * 0.021).a * 0.42 + ag * 0.2;
      gGreen = smoothstep(mix(0.55, 0.42, far), mix(0.82, 0.72, far), n.y) * smoothstep(mix(0.54, 0.47, far), mix(0.66, 0.58, far), pat + 0.26 * (1.0 - cav) + 0.10 * (0.5 - h)) * smoothstep(0.25, 0.5, sky) * (1.0 - smoothstep(0.1, 0.3, up)) * smoothstep(0.75, 0.42, h - 0.5 * (pat - 0.5)) * mix(0.35, 1.0, smoothstep(12.0, 40.0, dist)) * (1.0 - fk);
      if (vWP.x > 232.0) { float upk = smoothstep(232.0, 250.0, vWP.x), nor = smoothstep(0.0, -0.45, n.z); gGreen *= 1.0 - 0.5 * upk; c *= mix(vec3(1.0), vec3(0.70, 0.675, 0.63), upk * nor * smoothstep(0.35, 0.6, ad * 0.6 + big * 0.4)); 
        float soil = smoothstep(326.0, 345.0, vWP.x) * smoothstep(52.0, 72.0, vWP.z) * smoothstep(0.50, 0.75, n.y) * smoothstep(0.26, 0.50, ad * 0.4 + af * 0.35 + big * 0.25 + 0.08) * smoothstep(0.80, 0.87, sky); c = mix(c, mix(vec3(0.235, 0.165, 0.105), vec3(0.45, 0.345, 0.235), ag * 0.6 + gN.w * 0.4), 0.85 * soil); }   // brown soil between the joints round the ruin (satellite picture)   // upstream: drier, its north-facing slopes dark with lichen
      vec3 g = mix(vec3(0.13, 0.165, 0.045), vec3(0.29, 0.33, 0.105), ag); g = mix(g, vec3(0.29, 0.22, 0.14), smoothstep(0.6, 0.8, af) * 0.6); c = mix(c, g, clamp(gGreen, 0.0, 1.0) * 0.9);
      c *= mix(1.0, 1.16, far * top);
      if (cameraPosition.y > 52.0) { float rim = vWP.x > 240.0 ? min(462.0 - vWP.x, min(vWP.z + 158.0, 158.0 - vWP.z)) : min(vWP.x + 126.0, min(vWP.z + 110.0, 111.0 - vWP.z)); if (rim < 46.0) { vec2 rg; c = mix(c, hillside(vWP, n, rg), smoothstep(40.0, 6.0, rim + 46.0 * (big - 0.5)) * smoothstep(52.0, 66.0, cameraPosition.y)); } }   // seen from the air the rim of the baked block takes on the look of the land beyond
      // the hole in the west jamb: pale pitted rock with moss above it outside, brown and rubbed smooth round the passage by all who crept through
      if (dist < 60.0 && dH < 4.6) { float hd = holeD(vWP), uu = dot(vWP.xz - vec2(${MOUTH.c[0]}, ${MOUTH.c[2]}), vec2(${MOUTH.u[0]}, ${MOUTH.u[1]})), ins = smoothstep(-16.3, -15.7, uu), n1 = smoothstep(0.32, 0.68, af * 0.55 + ag * 0.45); gHole = reg; gLens = hd;
        // the crust: one height, read four times in space
        vec3 AU = vec3(${MOUTH.u[0]}, 0.0, ${MOUTH.u[1]}), AQ = vec3(${MOUTH.n[0]}, 0.0, ${MOUTH.n[1]}); float qq = dot(vWP.xz - vec2(${MOUTH.c[0]}, ${MOUTH.c[2]}), AQ.xz), side = qq - 5.4, hy = vWP.y - 44.5, b1 = f3(vWP * 2.3 + 4.0), b2 = f3(vWP * 7.3 + 8.0), b3 = f3(vWP * 24.0 + 2.0), bm = b1 * 0.45 + b2 * 0.33 + b3 * 0.22;
        float rubd = smoothstep(1.15, 0.35, length(vec2(side - 0.05, (hy + 0.42) * 1.15)) + 0.6 * (b1 - 0.5)) * ins, fine = smoothstep(6.5, 2.5, dist), ce = max(0.0025, 0.0011 * dist); vec3 h0 = vec3(0.0, 0.72, 0.5); if (dist < 16.0) h0 = crust(vWP, rubd, fine);
        if (dist < 16.0) gCrust = reg * smoothstep(16.0, 7.0, dist) * (vec3(crust(vWP + vec3(ce, 0.0, 0.0), rubd, fine).x, crust(vWP + vec3(0.0, ce, 0.0), rubd, fine).x, crust(vWP + vec3(0.0, 0.0, ce), rubd, fine).x) - h0.x) / ce;
        float hi = h0.y * mix(0.94, 1.08, h0.z);
        // outside (hh-b, hh-c): tan and brown, flaked, grey-white where the rain reaches it, dark stains, green streaks of moss from above
        float out1 = (1.0 - ins) * smoothstep(3.6, 2.0, distance(vWP, ${v3(-18.6, 44.7, 4.4)})), lowr = smoothstep(0.2, -0.7, hy + 0.5 * (b1 - 0.5));
        vec3 ow = mix(vec3(0.30, 0.225, 0.15), vec3(0.62, 0.53, 0.40), smoothstep(0.32, 0.64, bm)); ow = mix(ow, mix(vec3(0.42, 0.40, 0.36), vec3(0.74, 0.71, 0.645), b2), 0.85 * smoothstep(0.42, 0.66, b1 * 0.5 + b2 * 0.3 + b3 * 0.1 + 0.26 * lowr * n.y)); ow = mix(ow, vec3(0.40, 0.265, 0.165), 0.5 * smoothstep(0.52, 0.70, b1 * 0.55 + b2 * 0.45)); ow *= mix(0.58, 1.03, hi);
        c = mix(c, ow, 0.93 * out1); float streak = cn(vec2((uu * 0.8 - qq * 0.6) * 6.0, vWP.y * 1.1)) * 0.55 + b2 * 0.45;
        c = mix(c, mix(vec3(0.075, 0.115, 0.028), vec3(0.22, 0.30, 0.075), b3), 0.88 * out1 * smoothstep(45.2, 46.0, vWP.y + 1.0 * (b1 - 0.5)) * smoothstep(0.50, 0.60, streak)); c = mix(c, vec3(0.055, 0.05, 0.045), 0.72 * out1 * smoothstep(0.52, 0.66, streak) * smoothstep(43.9, 44.5, vWP.y) * smoothstep(45.6, 45.0, vWP.y));
        // inside (cave.jpg): brown and rust to the left, tan and grey to the right, soot in patches above, a rusty band over the lens, brown-pink and rubbed under it
        vec3 iw = mix(vec3(0.46, 0.34, 0.205), vec3(0.76, 0.63, 0.44), smoothstep(0.30, 0.68, bm + 0.10 * smoothstep(-0.9, 1.4, side) - 0.02)); iw = mix(iw, iw * vec3(0.84, 0.75, 0.62), smoothstep(0.1, -0.8, side + 0.5 * hy + 0.8 * (b1 - 0.5)));
        iw = mix(iw, mix(vec3(0.34, 0.185, 0.10), vec3(0.62, 0.38, 0.235), b2), 0.75 * smoothstep(0.55, 0.15, length(vec2(side + 0.1 + 0.9 * (hy - 0.4), 1.6 * (hy - 0.42 + 0.45 * side)) * vec2(0.55, 1.0)) + 0.5 * (b2 - 0.5)));
        iw = mix(iw, vec3(0.42, 0.25, 0.15), 0.5 * smoothstep(0.52, 0.70, b1 * 0.5 + b2 * 0.25 + b3 * 0.25)); iw = mix(iw, mix(vec3(0.44, 0.27, 0.165), vec3(0.80, 0.60, 0.43), smoothstep(0.3, 0.7, b2 * 0.6 + b3 * 0.4)), 0.85 * rubd);
        float soot = smoothstep(0.48, 0.68, b1 * 0.6 + b2 * 0.25 + b3 * 0.15 + 0.03) * smoothstep(0.15, 0.7, hy + 0.35 * side) * (1.0 - rubd); iw = mix(iw, mix(vec3(0.10, 0.092, 0.08), vec3(0.27, 0.25, 0.215), b3), 0.62 * soot);
        iw *= mix(0.54, 1.04, hi) * mix(0.42, 1.0, smoothstep(0.15, 0.75, cav)); c = mix(c, iw, 0.96 * reg * ins);
        gWorn = 0.8 * smoothstep(0.50, 0.25, hd) * smoothstep(0.0, -0.08, hy) * smoothstep(-0.1, 0.5, n.y); c = mix(c, mix(vec3(0.42, 0.27, 0.165), vec3(0.72, 0.54, 0.37), b2) * mix(0.6, 1.05, hi), 0.8 * gWorn * ins);
        // the upper lip: thin dark layers, wet-black between them
        float lipd = ins * smoothstep(0.34, 0.12, hd) * smoothstep(-15.05, -15.25, uu) * smoothstep(0.1, -0.35, n.y); c = mix(c, mix(vec3(0.028, 0.024, 0.021), vec3(0.26, 0.19, 0.125), smoothstep(0.55, 0.85, cn(vec2((uu + 0.16 * side) * 48.0, side * 5.0)))), 0.88 * lipd);
        c *= mix(1.0, 0.22, smoothstep(-18.35, -17.5, uu + 0.5 * (b2 - 0.5)) * smoothstep(-15.7, -16.3, uu) * smoothstep(1.2, 0.8, hd));   // the hollow is dark between its two ends (hh-c)
        vec2 gp = vec2(side, hy); float gm = 9.0, gt = 0.0; { vec2 g0 = vec2(-0.30, 0.10), g1 = vec2(-0.52, 0.42), g2 = vec2(-0.83, 0.72); vec2 e1 = g1 - g0, e2 = g2 - g1; float t1 = clamp(dot(gp - g0, e1) / dot(e1, e1), 0.0, 1.0), t2 = clamp(dot(gp - g1, e2) / dot(e2, e2), 0.0, 1.0), m1 = length(gp - g0 - e1 * t1), m2 = length(gp - g1 - e2 * t2); gm = min(m1, m2); gt = m1 < m2 ? 0.5 * t1 : 0.5 + 0.5 * t2; }
        c *= mix(1.0, mix(0.16, 0.10, gt), ins * smoothstep(-15.40, -15.52, uu) * smoothstep(0.30, 0.13, gm + 0.16 * (b2 - 0.5)));   // sooty hollow up to the left
        gGlow = ins * smoothstep(-15.25, -15.75, uu) * smoothstep(0.62, 0.30, hd) * smoothstep(0.05, 0.6, n.y + 0.35 * max(0.0, -dot(n, AU))); }
      diffuseColor.rgb = c;
    }`, mode),
    normal: /* glsl */`{
      float dist = length(vViewPosition), soft = (1.0 - 0.5 * max(gGreen, gDirt)) * (1.0 - 0.62 * gWorn);
      wn = normalize(vN); wn = normalize(mix(wn, gFace, 0.55 * smoothstep(6.0, 16.0, dist)));   // seen near, the smooth normal; the flat facets only give the far wall its edge
      vec3 g = soft * (gF.xyz * mix(4.2, 5.5, smoothstep(5.0, 60.0, dist)) * (1.0 - 0.75 * gHole) + gG.xyz * 3.4 * smoothstep(46.0, 8.0, dist) * (1.0 - 0.85 * gHole) + gN.xyz * 2.6 * (1.0 - 0.8 * gHole)) + gD.xyz * mix(1.2, 5.0, smoothstep(10.0, 60.0, dist)) + gBed.z * (1.0 - gHole) * (vec3(-0.242, 0.94, 0.242) * gBed.y * 6.0 + vec3(0.5, 0.0, -0.5) * gBed.x * 4.0) + gCrust * 1.15; g *= 1.0 / (1.0 + 0.30 * length(g) * smoothstep(20.0, 6.0, dist)); vec3 w0 = wn; wn = normalize(wn - (g - wn * dot(g, wn))); gLean = dot(wn - w0, normalize(vec3(uSunDir.x, 0.6, uSunDir.z)));
      normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
    }`,
    light: without(/* glsl */`{
      float s = vA.x; reflectedLight.directDiffuse *= smoothstep(0.10, 0.30, s); float ao = mix(0.02, 1.0, pow(s, 1.7)) * mix(0.5, 1.0, smoothstep(0.1, 0.9, vA.y));
      reflectedLight.indirectDiffuse *= ao * clamp(1.0 + 0.75 * gLean, 0.35, 1.6) * (1.0 + 1.3 * gLow);   // the brighter side of an overcast sky picks out the grain
      reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.8, 0.56) * uSunCol * 0.036 * smoothstep(0.12, 0.5, s) * (1.0 - s) * 3.0;   // light thrown back by the sunlit rock
      // deep in the cave no daylight is left: there the visitor's own lamp lights the rock near by
      if (gCave > 3.0 && vWP.z < -20.0) { float deep = smoothstep(3.0, 7.0, gCave) * smoothstep(10.0, 19.0, dot(cameraPosition.xz - vec2(23.8, -35.4), vec2(-0.8, -0.6))) * step(cameraPosition.y, 62.0); if (deep > 0.0) { vec3 L = cameraPosition + vec3(0.0, 0.25, 0.0) - vWP; float r2 = dot(L, L); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.95, 0.88) * deep * 1.7 / (1.0 + 0.055 * r2) * (0.12 + 0.88 * max(dot(wn, L / sqrt(r2)), 0.0)) * mix(0.45, 1.0, smoothstep(0.1, 0.8, vA.y)); } }
      if (gGlow > 0.0) reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.98, 0.92) * (0.35 + 0.65 * uSunCol) * (1.0 - uNight) * gGlow * 2.4;   // the daylight that falls in over the lower lip
      if (gHole > 0.0 && uNight > 0.0) reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.55, 0.68, 1.0) * uNight * gHole * 0.10 * smoothstep(1.1, 0.15, gLens);   // by night a little of the sky's light comes through the hole
      // the eye outside, used to the daylight, finds the caves black; inside it opens to them
      if (uNight < 0.97 && s < 0.75 && gCave > -2.5) { float ml = vWP.z < -20.0 && vWP.x < 48.0 ? mouthLight(vWP, wn, vec3(23.8, 48.3, -35.4), vec2(-0.8, -0.6), 230.0, 24.0) * 1.75 * mix(max(0.05, 0.9 * smoothstep(7.0, 3.0, distance(cameraPosition, vec3(11.6, 44.5, -27.0)))), 0.78, smoothstep(-3.0, 6.0, dot(cameraPosition.xz - vec2(23.8, -35.4), vec2(-0.8, -0.6)))) * (1.0 + 2.1 * smoothstep(4.5, 2.0, distance(vWP, vec3(11.6, 44.6, -27.6)))) : vWP.z > 14.0 && vWP.x > 34.0 && vWP.x < 72.0 ? mouthLight(vWP, wn, vec3(52.2, 42.0, 18.4), vec2(0.367, 0.93), 62.0, 15.0) * mix(0.1, 1.0, smoothstep(-3.0, 6.0, dot(cameraPosition.xz - vec2(52.2, 19.4), vec2(0.367, 0.93)))) : 0.0;
        if (vWP.z > 14.0 && gCave > 0.6) reflectedLight.indirectDiffuse *= mix(1.0, mix(0.22, 1.0, smoothstep(-3.0, 4.0, dot(cameraPosition.xz - vec2(52.2, 19.4), vec2(0.367, 0.93)))), smoothstep(0.6, 2.2, gCave));   // from outside both mouths are black
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.95, 0.86) * (0.45 + 0.55 * uSunCol) * (1.0 - uNight) * ml * 1.35 * smoothstep(0.75, 0.35, s) * mix(0.35, 1.0, smoothstep(0.1, 0.8, vA.y)); }
    }`, mode),
  });
}
