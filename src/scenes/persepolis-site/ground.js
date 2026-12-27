// Part 1c: the ground the terrace stands in. The plain of Marvdasht at the foot of the west front (dry, pale
// loam with sparse dry grass and thorn scrub, sloping gently away to the west), the visitors' plaza of large square
// slabs in front of the stairway with the avenue coming in from the west on its axis, the rising spur north of the
// terrace, and Kuh-e Rahmat behind it: bare grey-tan limestone in beds dipping gently, ledges and gullies, scree
// fans at its foot. Terrace frame for the near ground (5 m grid), site frame for the far land (30 m grid).
import { quarterUp } from './south-levels.js';
import { completeLight, torchU } from './complete-light.js';
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, MathUtils } from 'three';
import { GB } from './geo.js';
import { ST, terraceGroup, inside, edgeDist, toTerrace, topH } from './frame.js';
import { aroundSoil } from './around-soil.js';
import { plainSoil } from './plain-soil.js';
import { noiseTex, lampU, LAMP_GLSL } from './stone.js';
import { rng } from '../../tex.js';
import { GRAIN_GLSL, grainU } from './ground-grain.js';
import { DEM } from './dem.js';
import { whole } from './slices.js';

const SS = MathUtils.smoothstep;
// the plaza and the avenue (terrace frame)
// (from the satellite, turned into the terrace frame) the paved square in front of the stair, 38 m deep and 71 m
// along the wall, and the paved entrance walk coming in from the visitors' buildings in the west, 20 m wide, a little
// south of the stair's axis; everything round them is gravel (inGravel)
export const PLAZA = { x0: -46, x1: ST.xOut, z0: -38, z1: 33 };
export const AVENUE = { x0: -175, x1: -46, z0: -7, z1: 13 };
const gravelD = (x, z) => Math.min(Math.max(-140 - x, x + 46, -220 - z, z - 260), Math.max(-47 - x, x + 2, -70 - z, z - 62));
// the mountain face's finer mesh (terrace frame)
const MT = { x0: 460, x1: 2700, z0: -900, z1: 2400 };
export const inGravel = (x, z) => gravelD(x, z) < 0.5;
const inPave = (x, z, m = 0) => (x > PLAZA.x0 - m && x < PLAZA.x1 + m && z > PLAZA.z0 - m && z < PLAZA.z1 + m) || (x > AVENUE.x0 - m && x < AVENUE.x1 + m && z > AVENUE.z0 - m && z < AVENUE.z1 + m);

// smooth value noise for the land
function vnoise(seed) {
  const r = rng(seed), v = new Float32Array(4096); for (let i = 0; i < 4096; i++) v[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = (xi & 63) * 64, b = (xi + 1 & 63) * 64, c = yi & 63, d = yi + 1 & 63, A = v[a + c], B = v[b + c], C = v[a + d], D = v[b + d];
    return A + (B - A) * u + (C - A) * w + (A - B - C + D) * u * w; };
}
const nA = vnoise(3), nB = vnoise(4), nC = vnoise(5);
const fbm = (n, x, y, o = 5) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; a *= 0.5; x *= 2.03; y *= 2.03; } return s / t; };
const ridged = (n, x, y, o = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { const q = 1 - Math.abs(2 * n(x, y) - 1); s += a * q * q; t += a; a *= 0.5; x *= 2.1; y *= 2.1; } return s / t; };

// the elevation grid (dem.js): Catmull-Rom between its samples; held at its edge value outside and faded out over
// 2.5 km there, so the ridges do not end in a cliff
const DEMA = (() => { const b = atob(DEM.b64), a = new Int16Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8)) << 16 >> 16; return a; })();
const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
const atM = (i, j) => DEMA[(j < 0 ? 0 : j > DEM.nz - 1 ? DEM.nz - 1 : j) * DEM.nx + (i < 0 ? 0 : i > DEM.nx - 1 ? DEM.nx - 1 : i)], rowM = (i, j, t) => cr(atM(i - 1, j), atM(i, j), atM(i + 1, j), atM(i + 2, j), t);
export function demH(x, z) {
  const gx = (x - DEM.x0) / DEM.dx, gz = (z - DEM.z0) / DEM.dz;
  const cx = Math.min(Math.max(gx, 0), DEM.nx - 1.001), cz = Math.min(Math.max(gz, 0), DEM.nz - 1.001);
  const out = Math.hypot((gx - cx) * DEM.dx, (gz - cz) * DEM.dz);
  const i = Math.floor(cx), j = Math.floor(cz), tx = cx - i, tz = cz - j;
  return cr(rowM(i, j - 1, tx), rowM(i, j, tx), rowM(i, j + 1, tx), rowM(i, j + 2, tx), tz) * (1 - SS(out, 0, 2500));
}
const demSlope = (x, z) => Math.hypot(demH(x + 40, z) - demH(x - 40, z), demH(x, z + 40) - demH(x, z - 40)) / 80;
// where the mountain's slope leaves the plain (terrace frame): east of the terrace, swinging west north of it
const foot = (tz) => 288 + 30 * (fbm(nC, tz / 160, 2.3, 3) - 0.5) + (tz < -60 ? (tz + 60) * 0.95 : 0) + (tz > 360 ? (tz - 360) * 0.4 : 0);
// the land's height, terrace frame
export function landH(x, z, complete = false) {
  let h = ST.yPlain + (x + 8) * 0.0035 + (fbm(nA, x / 90, z / 90, 4) - 0.5) * 0.7 + (complete ? quarterUp(x, z) : 0);
  h += SS(-z, 72, 128) * (8.5 + 3 * fbm(nB, x / 60, z / 60, 3)) * SS(x, -70, 15) + SS(-z, 128, 300) * (6 + 5 * fbm(nB, x / 120, z / 120, 3)) * SS(x, -120, 40);    // the spur north of the terrace
  // the hillside climbing along the terrace's north wall to the mountain (the satellite's shadows of that wall, 4 to 9 m high; D), and the yard in the south-east, nearly up to the terrace's low part: cars drive in there (T)
  if (x > 40 && z < 60 && z > -230) { const e = SS(x, 60, 250) * 6.5 + SS(x, 235, 300) * 7 + Math.max(0, x - 285) * 0.24 * (1 - SS(x, 420, 640)), w = SS(z, -230, -120) * (1 - SS(z, 14, 60)) * SS(x, 40, 90) * (1 - SS(x, 420, 640)); h += w * Math.max(0, ST.yPlain + e - h); }
  if (x > (complete ? 205 : 95) && x < 420 && z > 320 && z < 520) { const w = SS(x, complete ? 250 : 100, complete ? 285 : 165) * (1 - SS(x, 300, 420)) * SS(z, 325, 350) * (1 - SS(z, 392, 505)); h += w * Math.max(0, ST.yPlain + 6.9 + 1.6 * (1 - SS(z, 358, 402)) + 0.035 * Math.max(0, x - 230) - h); }
  const d = x - foot(z);
  if (d > -40) {
    // Kuh-e Rahmat from the elevation data (dem.js): its real distance and height; the data's 30 m cells carry the
    // big forms, a little noise at the scale below them adds the ribs, gullies and ledges of bare limestone (more on
    // the steep slopes), and the scree fans spread at the foot
    const D = Math.max(0, d), t = Math.max(0, d + 40) / 40, fan = Math.min(t, 1) * 3;
    const g = demH(x, z), sl = demSlope(x, z), amp = Math.min(1, 0.15 + sl * 1.6);
    let m = Math.max(0, g) * SS(D, 0, 140);
    m += (ridged(nA, x / 140 + 5, z / 140, 3) - 0.45) * 18 * amp * SS(D, 20, 160);                 // ribs and spurs
    const gul = Math.pow(1 - Math.abs(2 * fbm(nC, z / 70 + fbm(nA, x / 200, z / 90, 2) * 2, x / 400, 3) - 1), 4);
    m -= gul * 12 * amp * SS(D, 10, 80);                                                             // gullies down the fall line
    m += (fbm(nC, x / 26, z / 26, 2) - 0.5) * 3 * SS(D, 8, 40);                                      // outcrops
    const bed = (m + x * 0.02 + 6 * fbm(nB, z / 300, 1.7, 2)) / 14, f = bed - Math.floor(bed);
    m += (Math.pow(f, 4) - 0.2) * 3.2 * amp * SS(D, 30, 120);                                      // stepped ledges along the beds
    h += m + fan * (1 - SS(D, 0, 50));
  }
  { const R2 = Math.hypot(x + 2500, z * 0.8), rim = SS(R2, 9000, 14000);                   // the ranges round the plain, far off
    if (rim > 0) h += rim * (500 + 700 * ridged(nA, x / 2600, z / 2600, 3)) * (0.6 + 0.4 * fbm(nB, x / 5000, z / 5000, 2)); }
  if (complete) {
    const apron = (1 - SS(Math.abs(z), 12, 35)) * SS(x, -80, -15) * (1 - SS(x, 40, 90));   // level before the stair; it ends under the terrace (it used to run on eastward and cut a gorge through the mountain)
    if (z > 390 && z < 490 && x > -20 && x < 165) h -= 1.3 * Math.max(0, 1 - (((x - 72) / 62) ** 2 + ((z - 440) / 30) ** 2) * (0.55 + 1.1 * fbm(nB, x / 19, z / 19, 2)));   // the wet hollow south of the terrace (plain-plan.js, HOLLOW)
    return h + (ST.yPlain - h) * apron;
  }
  { const w = SS(x, -270, -182) * (1 - SS(x, -170, -150)) * (1 - SS(Math.abs(z - 3), 11, 24)); if (w > 0) h += w * (ST.yPlain - 0.08 - h); }   // the walk's paving runs out level into the road
  { const w = 1 - SS(gravelD(x, z), -2, 4); if (w > 0) h += (ST.yPlain - 0.05 + (h - ST.yPlain) * 0.03 - h) * w; }   // the gravel lies flat, its edge eased into the loam
  if (inPave(x, z, 3)) h = Math.min(h, ST.yPlain - 0.06);
  return h;
}

// ------------------------------------------------------------------ the ground material: loam, scrub, rock, slabs
export function groundMaterial(mode, complete = false) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, vertexColors: mode !== 'pave' });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, lampU, { nTex: { value: noiseTex() } }, mode === 'pave' ? {} : grainU());
    if (complete) { sh.uniforms.lampK = { value: 0 }; Object.assign(sh.uniforms, torchU); }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform sampler2D nTex;
      ${LAMP_GLSL}
      ${mode === 'pave' ? '' : GRAIN_GLSL}
      float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }   // a hash that stays good far from the origin
      // value noise and fbm from that hash: no texture, so nothing repeats
      float vnh(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
      float fbmh(vec2 p) { return 0.5 * vnh(p) + 0.25 * vnh(p * 2.03 + 5.1) + 0.125 * vnh(p * 4.1 + 9.7) + 0.125 * vnh(p * 8.3 + 1.3); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      const float CT = ${Math.cos(21 * Math.PI / 180).toFixed(6)}, ST = ${Math.sin(21 * Math.PI / 180).toFixed(6)};
      vec2 tp = vec2(vWp.x * CT - vWp.z * ST, vWp.x * ST + vWp.z * CT);
      float fw = max(length(fwidth(vWp)), 1e-4), dist = length(vWp - cameraPosition);
      vec4 a = texture2D(nTex, tp * 0.009), b = texture2D(nTex, tp * 0.071 + 0.3), c = texture2D(nTex, tp * 0.43 + 0.6), d = texture2D(nTex, tp * 2.3 + 0.1);
      ${mode === 'pave' ? `
      // the plaza, as measured in the photos from it (cm-entrance02, cm-dblstair, lv-4; a litter bin 0.45 m wide for
      // scale): pale grey-white exposed-aggregate concrete slabs in rows 1.1 m deep running along the wall, each slab
      // 1.8-3.0 m long, the rows in running bond with no fixed offset; joints 1-2 cm, uneven, dark with dust and
      // chipped at the arrises; each slab its own tone; fine grit of white, grey and buff stones in the surface;
      // hairline cracks and a few broken corners; loose grit and dust in drifts; a worn, darker lane on the axis;
      // small round drain and socket caps here and there
      float RW = 1.1, rr = floor(tp.x / RW), fy = tp.x - rr * RW;
      float SL = 1.8 + 1.2 * h2(vec2(rr, 3.7)), zo = tp.y / SL + h2(vec2(rr, 9.1)) * 7.0, sj = floor(zo);
      float sl2 = 1.8 + 1.2 * h2(vec2(rr, sj + 0.5)), fz = fract(zo);
      vec2 sid = vec2(rr, sj);
      // the joints, each a little wavy and of its own width
      float wav = (texture2D(nTex, tp * 0.9 + 0.2).r - 0.5) * 0.02 + (d.g - 0.5) * 0.006;
      float jRow = min(fy, RW - fy) + wav, jSl = min(fz, 1.0 - fz) * SL + wav;
      float jw = 0.008 + 0.01 * h2(sid + 0.7) + 0.006 * smoothstep(0.6, 0.9, c.b);
      float jd = min(jRow, jSl);
      // (pass 5) each joint antialiased across its own direction, so the lines stay crisp at a grazing angle and only
      // fade as they get thinner than a pixel (coverage kept: a dark hairline, not a pale smear)
      float fwx = max(fwidth(tp.x), 1e-4), fwz = max(fwidth(tp.y), 1e-4);
      float jwR = jw * 1.8, jlR = (1.0 - smoothstep(jwR * 0.5 - fwx * 0.5, jwR * 0.5 + fwx * 0.5, jRow)) * min(1.0, jwR / fwx * 3.0);
      float jlS = (1.0 - smoothstep(jw * 0.5 - fwz * 0.5, jw * 0.5 + fwz * 0.5, jSl)) * min(1.0, jw / fwz * 1.6);
      float t = 0.95 + 0.07 * h2(sid) + (b.r - 0.5) * 0.08 + (c.g - 0.5) * 0.06;
      vec3 col = mix(vec3(0.77, 0.765, 0.74), vec3(0.79, 0.77, 0.71), h2(sid + 2.3)) * t;
      col *= 1.0 - 0.1 * smoothstep(0.5, 0.8, a.b);
      float lane = smoothstep(8.0, 2.0, abs(tp.y)) * smoothstep(-80.0, -20.0, tp.x);
      col *= 1.0 - 0.08 * lane * (0.6 + 0.4 * b.b);
      // loose grit and dust drifted over the slabs, more toward the edges and the wall foot
      float edgeP = smoothstep(-36.0, -46.0, tp.x) + smoothstep(30.0, 40.0, abs(tp.y)) + smoothstep(-12.0, -8.0, tp.x) * 0.6;
      float grit = smoothstep(0.55, 0.8, a.g * 0.6 + b.a * 0.4 + edgeP * 0.25);
      col = mix(col, vec3(0.58, 0.57, 0.55) * (0.85 + 0.3 * d.b), grit * 0.55);
      // the aggregate: small stones in the surface, two sizes, each its own tone (only where they can be seen)
      // the grain of the exposed aggregate at mid range (where single stones are below a pixel): a fine mottle
      { float g1 = texture2D(nTex, tp * 7.3 + 0.13).g, g2 = texture2D(nTex, tp * 19.0 + 0.71).b;
        col *= 1.0 + ((g1 - 0.5) * 0.12 + (g2 - 0.5) * 0.16) * (1.0 - smoothstep(0.02, 0.06, fw)); }
      // the aggregate itself close up: stones 5-25 mm, white, grey and buff, densely packed in the surface
      float fminP = max(min(length(dFdx(vWp)), length(dFdy(vWp))), 1e-5);
      float near = 1.0 - smoothstep(0.004, 0.012, fminP);
      if (near > 0.0) {
        for (int k = 0; k < 2; k++) {
          float sc = k == 0 ? 34.0 : 80.0; vec2 pq = tp * sc + float(k) * 17.3, pc = floor(pq); float pr = h2(pc);
          vec2 po = vec2(h2(pc + 3.1), h2(pc + 7.7)) * 0.5 + 0.25; float pd = length((fract(pq) - po) * vec2(1.0, 0.8 + 0.4 * h2(pc + 6.6))), rad = 0.2 + 0.22 * h2(pc + 1.9);
          float st = step(0.18, pr) * smoothstep(rad, rad * 0.55, pd) * near * (k == 0 ? 1.0 : 1.0 - smoothstep(0.0015, 0.006, fw));
          float hh = h2(pc + 4.4); vec3 sc3 = hh < 0.45 ? vec3(0.9, 0.89, 0.86) : hh < 0.78 ? vec3(0.46, 0.46, 0.45) : vec3(0.72, 0.62, 0.48);
          col = mix(col, sc3 * (0.9 + 0.2 * h2(pc + 2.2)), st * 0.7);
        }
      }
      // a crack across some slabs, a broken corner here and there
      float hp = h2(sid + 0.37), ang = hp * 6.28; vec2 cdir = vec2(cos(ang), sin(ang));
      vec2 lp = vec2(fy - RW * 0.5, (fz - 0.5) * SL);
      float cr = abs(dot(lp - (vec2(h2(sid + 1.1), h2(sid + 2.2)) - 0.5) * 0.6, vec2(-cdir.y, cdir.x)) + (d.r - 0.5) * 0.025);
      float crack = step(0.78, hp) * (1.0 - smoothstep(0.002, 0.002 + fw, cr)) * (1.0 - smoothstep(0.01, 0.03, fw));
      float corner = step(0.85, h2(sid + 5.5)) * (1.0 - smoothstep(0.12, 0.2, length(vec2(min(fy, RW - fy), min(fz, 1.0 - fz) * SL)) + (c.r - 0.5) * 0.08));
      col = mix(col, vec3(0.5, 0.48, 0.45) * (0.8 + 0.3 * d.a), corner * 0.7);
      float jl = max(jlR, jlS);
      float arr = (1.0 - smoothstep(jw, jw + 0.025 + fw, jd)) * smoothstep(0.4, 0.7, d.r);   // chipped arrises, dark grit in them
      col = mix(col, vec3(0.25, 0.235, 0.21), max(max(jl * 0.85, arr * 0.25 * (1.0 - smoothstep(0.03, 0.1, fw))), crack * 0.5));
      col *= 1.0 - 0.12 * smoothstep(0.82, 0.92, d.a) * (1.0 - smoothstep(0.005, 0.02, fw));
      // a small round cap in about one slab in forty
      { float ch = h2(sid + 8.8); float cd = length(lp - vec2(0.0, (h2(sid + 9.9) - 0.5) * SL * 0.6));
        col = mix(col, vec3(0.2, 0.2, 0.19), step(0.975, ch) * (1.0 - smoothstep(0.1, 0.1 + fw, cd)) * 0.85); }
      diffuseColor.rgb = col;` : `
      // red-brown soil with its small stones and dry grass (ground-grain.js); on steep ground the bare rock in its beds
      vec3 Ng = normalize(vWn); float slope = 1.0 - Ng.y, gn = 1.0; vec2 gBump = vec2(0.0); ggSet(tp); vec4 lw = texture2D(nTex, GGA * tp * 0.0047 + 0.2);
      float k = (0.92 + 0.16 * lw.r);
      // (under full gravel the earth is not worked out at all)
      float gvE = ${complete ? '0.0' : '1.0 - smoothstep(-0.5, 2.5, min(max(max(-140.0 - tp.x, tp.x + 46.0), max(-220.0 - tp.y, tp.y - 260.0)), max(max(-47.0 - tp.x, tp.x + 2.0), max(-70.0 - tp.y, tp.y - 62.0))) + (b.g - 0.5) * 5.0 + (c.r - 0.5) * 1.5)'};
      vec3 col = gvE > 0.995 ? vec3(0.4) : ggEarth(tp, fw, 0.25 + 0.4 * lw.g, ${complete ? '0.35 + 0.6 * lw.b' : '0.3 + 0.45 * lw.b'}, ${complete ? '0.5' : '0.3'}, gBump, gn) * k;
      float rock = max(smoothstep(0.1, 0.32, slope + (a.g - 0.5) * 0.3), smoothstep(${(ST.yPlain + 12).toFixed(1)}, ${(ST.yPlain + 50).toFixed(1)}, vWp.y + (a.g - 0.5) * 20.0));
      vec3 rockNw = Ng; float rockK = 0.0;
      if (rock > 0.01) {
        // Kuh-e Rahmat's bare limestone (lv-1, lv-4, cm-entrance02, the plaza photos), pass 5: hard rock in beds dipping
        // gently west, in two orders: thick beds ~17 m whose tops break off in dark, varnished cliff bands with a pale
        // ledge over them and a skirt of pale scree and boulders below, and thin beds ~4 m within them; each band
        // runs for 40-150 m and breaks off; big patches of darker weathered rock and paler fresh rock; dark boulders
        // and shrubs sprinkled over it, sharp, from hashed cells (no texture repeats); the cliffs and ledges tilt the
        // normal so they take light and shadow from the sun; the gullies come dark from the mesh (vertex colour).
        float lg = 0.65 * vnh(tp / 210.0) + 0.35 * vnh(tp / 80.0 + 2.9), md = 0.6 * vnh(tp / 55.0 + 3.7) + 0.4 * vnh(tp / 21.0 + 1.1), sm = vnh(tp / 11.0 + 7.3);
        float warp = (lg - 0.5) * 14.0 + (md - 0.5) * 4.0 + (sm - 0.5) * 1.2;
        // (from near: the beds break off raggedly, block by block)
        float nr9 = 1.0 - smoothstep(0.08, 0.5, fw); if (nr9 > 0.0) { vec2 bc = floor(tp / 1.7 + vnh(tp / 2.3) * 1.5); warp += nr9 * ((vnh(tp / 3.1 + 5.0) - 0.5) * 3.2 + (h2(bc) - 0.5) * 0.5 + (vnh(tp / 0.6) - 0.5) * 0.7); }
        float yb = vWp.y + tp.x * 0.03 + warp;
        // the thick beds
        float s1 = yb / 17.0, f1 = fract(s1), i1 = floor(s1), fw1 = fwidth(s1), aw1 = clamp(fw1 * 1.2, 0.004, 0.5), vis1 = 1.0 - smoothstep(0.15, 0.45, fw1);
        float L1 = 40.0 + 110.0 * h2(vec2(i1, 3.3)), seg1 = floor((tp.y + h2(vec2(i1, 1.7)) * 300.0) / L1);
        float on1 = step(0.38, h2(vec2(i1, seg1))) * (0.6 + 0.4 * h2(vec2(i1, seg1 + 0.5)));
        float ch1 = 0.22 + 0.2 * h2(vec2(i1, seg1 + 0.25));
        float cliff = (smoothstep(0.0, aw1, f1) - smoothstep(ch1, ch1 + aw1, f1)) * on1 * vis1;
        float ledge = (smoothstep(ch1, ch1 + aw1, f1) - smoothstep(ch1 + 0.08, ch1 + 0.08 + aw1, f1)) * on1 * vis1;
        float scree = smoothstep(0.55, 0.98, f1) * on1 * vis1;
        // the thin beds
        float s2 = yb / 4.3 + md * 2.0, f2 = fract(s2), i2 = floor(s2), fw2 = fwidth(s2), aw2 = clamp(fw2 * 1.2, 0.01, 0.5), vis2 = 1.0 - smoothstep(0.12, 0.4, fw2);
        float on2 = step(0.45, h2(vec2(i2, floor((tp.y + h2(vec2(i2, 2.1)) * 200.0) / (25.0 + 50.0 * h2(vec2(i2, 4.4)))))));
        float cl2 = (smoothstep(0.0, aw2, f2) - smoothstep(0.3, 0.3 + aw2, f2)) * on2 * vis2 * (1.0 - cliff);
        vec3 hz = vec3(Ng.x, 0.0, Ng.z); float hl = length(hz); hz = hl > 1e-3 ? hz / hl : vec3(0.0);
        rockNw = normalize(Ng + hz * (cliff * 2.6 + cl2 * 1.2) - hz * ledge * 0.5 + vec3(0.0, ledge * 0.6 + scree * 0.15, 0.0));
        // knobs and hollows of the rock face, from hashed value noise (gradient by differences), 6 m and 2 m
        { float e = 0.7; vec2 q = tp / 5.0; float n0 = vnh(q), nx = vnh(q + vec2(e / 5.0, 0.0)), nz = vnh(q + vec2(0.0, e / 5.0));
          vec2 gr = vec2(nx - n0, nz - n0) * 2.6 * (1.0 - smoothstep(1.0, 4.0, fw));
          rockNw = normalize(rockNw - vec3(gr.x * CT + gr.y * ST, 0.0, -gr.x * ST + gr.y * CT)); }
        rockK = rock;
        // colour: fresh pale buff limestone, weathered grey-brown, varnished dark brown on the cliffs
        vec3 fresh = vec3(0.52, 0.46, 0.38), weath = vec3(0.33, 0.29, 0.24), varn = vec3(0.2, 0.165, 0.14);
        vec3 rc = mix(fresh, weath, smoothstep(0.3, 0.6, lg + (md - 0.5) * 0.8));
        rc *= 0.86 + 0.28 * sm;
        rc = mix(rc, varn * (0.8 + 0.4 * md), cliff * 0.9);
        rc = mix(rc, rc * 0.82, cl2 * 0.45);
        rc = mix(rc, fresh * 1.08, ledge * 0.6);
        rc = mix(rc, vec3(0.53, 0.48, 0.4) * (0.9 + 0.2 * sm), scree * 0.35);
        // boulders and shrubs: dark dots in two sizes, each sharp while bigger than a pixel, their average beyond
        float dark = 0.0;
        if (lampK < 0.5) for (int k = 0; k < 2; k++) {   // (by night the mountain is too dark to show its grain: skipped)
          float cs = k == 0 ? 5.0 : 2.2; vec2 pq = tp / cs + float(k) * 31.7, pc = floor(pq);
          float pr = h2(pc), dens = (k == 0 ? 0.5 : 0.6) * (0.6 + 0.8 * scree + 0.5 * (1.0 - lg));
          vec2 po = vec2(h2(pc + 1.3), h2(pc + 2.7)) * 0.6 + 0.2; float d = length(fract(pq) - po) * cs, rad = cs * (0.1 + 0.1 * h2(pc + 4.1)); d *= 1.0 + nr9 * ((vnh(tp / (rad * 0.7) + pr * 9.0) - 0.5) * 1.5 + (vnh(tp / (rad * 0.25)) - 0.5) * 0.6);
          float sharp = 1.0 - smoothstep(rad - fw * 0.5, rad + fw * 0.5, d), avg = 3.14 * rad * rad / (cs * cs);
          dark = max(dark, step(pr, dens) * mix(sharp, avg * 4.0, smoothstep(rad * 0.6, rad * 2.5, fw)));
        }
        rc *= 1.0 - mix(0.6, 0.2, nr9) * clamp(dark, 0.0, 1.0); rc = mix(rc, mix(fresh, weath, 0.45) * (0.75 + 0.5 * vnh(tp / 1.3 + 2.0)), nr9 * (cliff * 0.8 + cl2 * 0.3));
        // the grain of broken rock at the scale of a pixel or two (0.7-6 m here), crisp, each octave only while it
        // is bigger than a pixel, so it never sparkles
        if (lampK < 0.5) { float gsum = 0.0, sc = 0.7; if (nr9 > 0.0) gsum += nr9 * ((vnh(tp * vec2(5.3, 7.1)) - 0.5) * 0.5 * (1.0 - smoothstep(0.05, 0.2, fw)) + (vnh(tp * vec2(21.0, 17.0)) - 0.5) * 0.4 * (1.0 - smoothstep(0.015, 0.06, fw)));
          for (int k = 0; k < 3; k++) { gsum += (vnh(tp / sc + float(k) * 7.7) - 0.5) * smoothstep(fw * 0.6, fw * 1.6, sc); sc *= 2.6; }
          rc *= 1.0 + gsum * 0.55; }
        // the hollows and ribs from the mesh (the vertex colour carries them: gullies dark, ribs light)
        rc *= 0.84 * clamp(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)) / 0.2, 0.55, 1.2);
        col = mix(col, rc, rock);
      }
      // the farmed plain west of the site: strips of fields in blocks, each block its own lie; green winter wheat,
      // ploughed brown, pale stubble and fallow; dark field edges, tree lines; the main road and the lanes
      float farm = ${complete ? 'mix(smoothstep(-300.0, -420.0, tp.x + (lw.r - 0.5) * 300.0), smoothstep(-604.0, -616.0, tp.x), step(abs(tp.y), 560.0))' : 'smoothstep(-180.0, -300.0, tp.x)'} * (1.0 - rock) * (1.0 - smoothstep(${(ST.yPlain + 6).toFixed(1)}, ${(ST.yPlain + 30).toFixed(1)}, vWp.y));
      if (farm > 0.0) {
        vec2 bk = floor(tp / 420.0); float ba = (h2(bk) - 0.5) * 0.5; mat2 rot = mat2(cos(ba), -sin(ba), sin(ba), cos(ba));
        vec2 lp = rot * tp; float sw = 28.0 + 50.0 * h2(bk + 3.3);
        float sx = floor(lp.x / sw), fx = fract(lp.x / sw); float sl = 120.0 + 200.0 * h2(vec2(sx, bk.y) + 1.7); float sy = floor(lp.y / sl), fy = fract(lp.y / sl);
        float pid = h2(vec2(sx, sy) + bk * 7.1);
        vec3 fc = pid < 0.3 ? vec3(0.2, 0.27, 0.12) : pid < 0.5 ? vec3(0.34, 0.27, 0.2) : pid < 0.75 ? vec3(0.55, 0.5, 0.38) : vec3(0.48, 0.44, 0.36);
        fc *= 0.9 + 0.2 * b.g;
        float ed = min(min(fx, 1.0 - fx) * sw, min(fy, 1.0 - fy) * sl);
        fc = mix(fc, vec3(0.3, 0.28, 0.22), (1.0 - smoothstep(0.6, 0.6 + fw * 1.5, ed)) * 0.6);
        ${complete ? `// as built (a guess, NOTES.md "The plain as built"): small plots of grain land in early winter, turned earth, stubble, the first thin green; low earth banks between them, half of them lying open
        fc = pid < 0.28 ? vec3(0.265, 0.285, 0.15) : pid < 0.6 ? vec3(0.33, 0.24, 0.17) : pid < 0.85 ? vec3(0.54, 0.45, 0.29) : col; fc *= 0.86 + 0.28 * b.g; fc = mix(fc, col * 0.8, (1.0 - smoothstep(0.4, 1.6 + fw * 1.5, ed)) * 0.7); farm *= 0.95 * smoothstep(0.34, 0.44, lw.a * 0.7 + a.b * 0.3);` : ''}
        col = mix(col, fc, farm * 0.9);
      }
      #ifdef ANCIENT_PLAIN
      float gravK = 0.0;
      float way = abs(tp.y + 1.25 * sin(tp.x * 0.027)) + (b.g - 0.5) * 3.0;
      float pathK = (1.0 - smoothstep(4.0, 7.0, way)) * smoothstep(-360.0, -185.0, tp.x) * (1.0 - step(-7.5, tp.x));
      col = mix(col, vec3(0.50, 0.395, 0.26) * k, pathK * 0.68);
      #else
      float road = (1.0 - smoothstep(4.0, 4.0 + fw, abs(tp.x + 470.0))) * (1.0 - rock);
      road = max(road, (1.0 - smoothstep(3.5, 3.5 + fw, abs(tp.y - 0.0))) * step(tp.x, -420.0) * smoothstep(-6000.0, -5000.0, tp.x));
      col = mix(col, vec3(0.17, 0.17, 0.17) * (0.9 + 0.2 * c.r), road);
      float gravK = 0.0;   // declared outside the block: the night wash reads it below
      // the gravel (satellite and lv-1, cm-entrance02): pale grey gravel over the whole forecourt round the paving and
      // the long band along the front north and south, right up to the wall foot; its edges ragged into the loam
      { float dB = max(max(-140.0 - tp.x, tp.x + 46.0), max(-220.0 - tp.y, tp.y - 260.0));
        float dF = max(max(-47.0 - tp.x, tp.x + 2.0), max(-70.0 - tp.y, tp.y - 62.0));
        float gv = (1.0 - smoothstep(-0.5, 2.5, min(dB, dF) + (b.g - 0.5) * 5.0 + (c.r - 0.5) * 1.5)) * (1.0 - rock);
        gravK = gv;
        if (gv > 0.0) {
          vec2 gb; float gg; vec3 gc = ggGravel(tp, fw, gb, gg);
          // trodden ways across it: compacted, a little darker and smoother
          float pA = abs(tp.y + 9.0 + 2.0 * sin(tp.x * 0.07)), pB = abs(dot(tp - vec2(-46.0, -14.0), normalize(vec2(-0.25, 0.97))));
          float onP = max(1.0 - smoothstep(0.5, 1.4, pA), (1.0 - smoothstep(0.4, 1.1, pB)) * step(-110.0, tp.x)) * step(tp.x, -46.0);
          gc *= 1.0 - 0.08 * onP; gb *= 1.0 - 0.4 * onP;
          // pale concrete edging strips laid in the gravel (the faint lines across the foreground of lv-1)
          float strip = max(1.0 - smoothstep(0.07, 0.07 + fw, abs(tp.x + 58.0)), 1.0 - smoothstep(0.07, 0.07 + fw, abs(tp.x + 84.0))) * step(-60.0, tp.y) * step(tp.y, 70.0);
          gc = mix(gc, vec3(0.6, 0.59, 0.56) * (0.9 + 0.2 * c.g), strip * 0.8 * (1.0 - step(-7.5, tp.y) * step(tp.y, 13.5)));
          col = mix(col, gc, gv); gBump = mix(gBump, gb, gv);
        } }
      #endif
      diffuseColor.rgb = col;`}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${mode === 'pave' ? '' : `{ vec3 gW = ggNormal(normalize(vWn), gBump * (1.0 - rockK), vec3(CT, 0.0, -ST), vec3(ST, 0.0, CT)); if (rockK > 0.0) gW = normalize(mix(gW, rockNw, rockK)); normal = normalize((viewMatrix * vec4(gW, 0.0)).xyz); }`}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += material.diffuseColor * shadeFill(normalize((vec4(normal, 0.0) * viewMatrix).xyz)) * 0.7;
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * washAt(vWp, normal) * lampK${mode === 'pave' ? '' : ' * (1.0 + 0.7 * gravK)'};`);
    // the complete state: its torches, the cool moon (complete-light.js)
    if (complete) sh.fragmentShader = completeLight(sh.fragmentShader, { moon: 0.04 });
  };
  if (complete) m.defines.ANCIENT_PLAIN = 1;
  m.customProgramCacheKey = () => 'pss-ground-' + mode + (complete ? '-plain' : '');
  return m;
}

// vertex colour of the land (linear): pale dry loam, warmer patches, grey scree, darker where rock
function landColor(x, z, h) {
  const n = fbm(nA, x / 40 + 3, z / 40, 3), m = fbm(nB, x / 9, z / 9, 2), up = h - ST.yPlain;
  let r = 0.6 + 0.08 * (n - 0.5), g = 0.55 + 0.07 * (n - 0.5), b = 0.47 + 0.06 * (n - 0.5);
  const warm = SS(0.55, 0.7, n); r += warm * 0.04; b -= warm * 0.03;
  const scree = SS(4, 20, up) * (1 - SS(60, 140, up)); r += scree * 0.03; g += scree * 0.03; b += scree * 0.04;
  const rk = SS(6, 40, up); r = r * (1 - rk) + (0.43 + 0.06 * (n - 0.5)) * rk; g = g * (1 - rk) + (0.4 + 0.05 * (n - 0.5)) * rk; b = b * (1 - rk) + (0.355 + 0.05 * (n - 0.5)) * rk;
  const k = 0.92 + 0.12 * m;
  return [Math.pow(r * k, 2.2) * 1.45, Math.pow(g * k, 2.2) * 1.45, Math.pow(b * k, 2.2) * 1.45];
}

export const ground = whole(function* ground(complete = false) {
  const out = new Group(); out.name = 'ground';
  const soil = complete ? plainSoil(groundMaterial('soil', true)) : groundMaterial('soil');
  // near land, terrace frame, 5 m grid (finer, 2.5 m, within 120 m of the west front)
  const near = terraceGroup('near-land');
  {
    const X0 = -420, X1 = 460, Z0 = -460, Z1 = 560;
    const xs = [], zs = [];
    for (let x = X0; x <= X1; x += (x > -130 && x < 60) ? 2.5 : 5) xs.push(x);
    for (let z = Z0; z <= Z1; z += (z > -200 && z < 120) ? 2.5 : 5) zs.push(z);
    const H = (x, z) => complete ? landH(x, z, true) : inside(x, z) && edgeDist(x, z) > 0.5 ? (edgeDist(x, z) < 7 && (z < 46 ? x > 40 || Math.abs(z) > 46 : x < 40) ? Math.min(landH(x, z), topH(x, z) - 1.2, z > 240 ? ST.yPlain + 0.2 : 99) : -16) : landH(x, z);
    const g = new GB([['color', 3]]);
    const hs = []; for (const z of zs) { hs.push(xs.map((x) => H(x, z))); if (hs.length % 24 === 0) yield; }
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { if (!i && j % 24 === 23) yield;
      const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1];
      if (inside((x0 + x1) / 2, (z0 + z1) / 2) && edgeDist((x0 + x1) / 2, (z0 + z1) / 2) > 6) continue; // under the terrace
      if (!complete && inPave((x0 + x1) / 2, (z0 + z1) / 2, -1)) continue;                                          // under the paving
      const p = (ii, jj) => [xs[ii], hs[jj][ii], zs[jj]], c = (ii, jj) => ({ color: landColor(xs[ii], zs[jj], hs[jj][ii]) });
      g.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), null, c(i, j + 1), c(i + 1, j + 1), c(i + 1, j), c(i, j));
    }
    yield; const geo = g.build(); yield; smoothNormals(geo); yield;
    // two meshes: what the opening view stands on keeps the plain soil, the rest carries the roads and the tent city's earth (around-soil.js)
    const far = (x, z) => !complete && (x < -108 || z > 248);
    for (const side of complete ? [false] : [false, true]) {
      const q = new BufferGeometry(), P = geo.attributes.position, keep = []; for (let i = 0; i < P.count; i += 3) if (far((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3) === side) keep.push(i, i + 1, i + 2);
      for (const [k, at] of Object.entries(geo.attributes)) { const n = at.itemSize, A = new Float32Array(keep.length * n); keep.forEach((v, j) => { for (let c = 0; c < n; c++) A[j * n + c] = at.array[v * n + c]; }); q.setAttribute(k, new Float32BufferAttribute(A, n)); }
      q.computeBoundingSphere(); const m = new Mesh(q, side ? aroundSoil(groundMaterial('soil')) : soil); m.receiveShadow = true; near.add(m);
    }
    // the plaza and the avenue
    if (!complete) {
      const gp = new GB();
      const pave = (A) => gp.quad([A.x0, ST.yPlain, A.z1], [A.x1, ST.yPlain, A.z1], [A.x1, ST.yPlain, A.z0], [A.x0, ST.yPlain, A.z0]);
      pave(PLAZA); pave(AVENUE);
      // kerbs round the paving
      for (const A of [PLAZA, AVENUE]) {
        gp.quad([A.x0, ST.yPlain - 0.25, A.z0], [A.x1, ST.yPlain - 0.25, A.z0], [A.x1, ST.yPlain, A.z0], [A.x0, ST.yPlain, A.z0], [0, 0, -1]);
        gp.quad([A.x1, ST.yPlain - 0.25, A.z1], [A.x0, ST.yPlain - 0.25, A.z1], [A.x0, ST.yPlain, A.z1], [A.x1, ST.yPlain, A.z1], [0, 0, 1]);
      }
      const pm = new Mesh(gp.build(), groundMaterial('pave')); pm.receiveShadow = true; near.add(pm);
    }
    // (thorn scrub on the plain and the slopes: scrub.js)
  }
  yield;
  out.add(near);
  // the mountain's face (pass 5): the 30 m far grid made it soft; here a 10 m grid (15 m beyond 1.3 km) in the
  // terrace frame over the part of Kuh-e Rahmat that faces the plain, so its ribs, gullies and ledges stand as real
  // relief; each vertex darkened by how hollow the ground is round it (gullies in shadow) and lightened on the ribs
  {
    const xs = [], zs = [];
    for (let x = MT.x0; x <= MT.x1; x += x < 1300 ? 10 : 15) xs.push(x);
    for (let z = MT.z0; z <= MT.z1; z += 10) zs.push(z);
    const nx = xs.length, nz = zs.length, hs = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) { if (j % 24 === 23) yield; for (let i = 0; i < nx; i++) hs[j * nx + i] = landH(xs[i], zs[j]); }
    const H = (i, j) => hs[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const cs = new Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (!i && j % 24 === 23) yield;
      const h = H(i, j), lap = (H(i - 2, j) + H(i + 2, j) + H(i, j - 2) + H(i, j + 2)) / 4 - h, lap1 = (H(i - 1, j) + H(i + 1, j) + H(i, j - 1) + H(i, j + 1)) / 4 - h;
      const k = MathUtils.clamp(1 - lap * 0.035 - lap1 * 0.06, 0.62, 1.14), c = landColor(xs[i], zs[j], h);
      cs[j * nx + i] = { color: [c[0] * k, c[1] * k, c[2] * k] };
    }
    const g = new GB([['color', 3]]);
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (!i && j % 24 === 23) yield;
      const p = (ii, jj) => [xs[ii], H(ii, jj), zs[jj]], c = (ii, jj) => cs[jj * nx + ii];
      g.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), null, c(i, j + 1), c(i + 1, j + 1), c(i + 1, j), c(i, j));
    }
    yield; const geo = g.build(); yield; smoothNormals(geo); yield;
    const mt = terraceGroup('mountain-face'), m = new Mesh(geo, soil); m.receiveShadow = true; mt.add(m); out.add(mt);
  }
  // far land and the mountain, site frame, 30 m grid out to 3 km; sunk a little under the near land
  {
    const S = 30, E = 3000, g = new GB([['color', 3]]), t = new (near.position.constructor)();
    const n = Math.round(2 * E / S) + 1, hs = new Float32Array(n * n), cs = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (!i && j % 24 === 23) yield;
      const x = -E + i * S, z = -E + j * S; toTerrace(x, 0, z, t);
      let h = landH(t.x, t.z, complete);
      const inNear = Math.min(t.x + 420, 460 - t.x, t.z + 460, 560 - t.z);
      if (inNear > 0) h -= 4 * SS(inNear, 0, 40);
      const inMt = Math.min(t.x - MT.x0, MT.x1 - t.x, t.z - MT.z0, MT.z1 - t.z);
      if (inMt > 0) h -= 6 * SS(inMt, 0, 60);
      hs[j * n + i] = h; cs.push(landColor(t.x, t.z, h));
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { if (!i && j % 24 === 23) yield;
      const p = (ii, jj) => [-E + ii * S, hs[jj * n + ii], -E + jj * S], c = (ii, jj) => ({ color: cs[jj * n + ii] });
      g.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), null, c(i, j + 1), c(i + 1, j + 1), c(i + 1, j), c(i, j));
    }
    yield; const geo = g.build(); yield; smoothNormals(geo); yield;
    const m = new Mesh(geo, complete ? soil : aroundSoil(groundMaterial('soil'))); m.receiveShadow = true; out.add(m);   // (the woods and roads west of x -420 lie on this one)
  }
  // the plain beyond, out to the ranges 15 km off: 500 m grid, round the 3 km square
  {
    const S = 500, E = 15000, E0 = 3000, g = new GB([['color', 3]]), t = new (near.position.constructor)();
    const H = (x, z) => { toTerrace(x, 0, z, t); return landH(t.x, t.z) - 2; }, F = (x, z) => { toTerrace(x, 0, z, t); return landH(t.x, t.z, complete); }, Cc = (x, z, h) => { toTerrace(x, 0, z, t); return landColor(t.x, t.z, h); };
    for (let x = -E; x < E; x += S) for (let z = -E; z < E; z += S) {
      if (x >= -E0 && x + S <= E0 && z >= -E0 && z + S <= E0) continue;
      if ((x >= -E0 && x + S <= E0) !== (z >= -E0 && z + S <= E0) && x + S >= -E0 && x <= E0 && z + S >= -E0 && z <= E0) continue;   // (the ring along the square's sides: sewn on, below)
      const h = (xx, zz) => (Math.abs(xx) === E0 && Math.abs(zz) === E0 ? F(xx, zz) : H(xx, zz)), p = (xx, zz) => [xx, h(xx, zz), zz], c = (xx, zz) => ({ color: Cc(xx, zz, h(xx, zz)) });
      g.quad(p(x, z + S), p(x + S, z + S), p(x + S, z), p(x, z), null, c(x, z + S), c(x + S, z + S), c(x + S, z), c(x, z));
    }
    // the first ring round the square, sewn to the 30 m grid's own edge in strips 30 m wide: with corners of their own (30 m and 500 m) the two grids left slits, and from high up the sky showed through them in the mountain's back and at the plain's edge (27 Dec 2026)
    const D = 30, outer = (f, q) => { const a = Math.min(E0 - S, Math.floor(q / S) * S), k = (q - a) / S; return f(a) * (1 - k) + f(a + S) * k; };
    for (const alongX of [false, true]) for (const e of [-E0, E0]) { yield; const o = e + Math.sign(e) * S, at = (q, w) => (alongX ? [q, w] : [w, q]), v = (q, w) => { const [x, z] = at(q, w), y = w === e ? F(x, z) : outer((a) => H(...at(a, w)), q); return [[x, y, z], { color: Cc(x, z, y) }]; };
      for (let q = -E0; q < E0; q += D) { const lo = Math.min(e, o), hi = Math.max(e, o), [A, B, C, G] = alongX ? [v(q, hi), v(q + D, hi), v(q + D, lo), v(q, lo)] : [v(q + D, lo), v(q + D, hi), v(q, hi), v(q, lo)]; g.quad(A[0], B[0], C[0], G[0], null, A[1], B[1], C[1], G[1]); } }
    yield; const geo = g.build(); yield; smoothNormals(geo); yield;
    out.add(new Mesh(geo, soil));
  }
  return out;
});

// average the flat normals of a non-indexed grid by position, so the land is smooth
function smoothNormals(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, map = new Map();
  const key = (i) => `${Math.round(p.getX(i) * 10)},${Math.round(p.getZ(i) * 10)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); const a = map.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); map.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = map.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
}
