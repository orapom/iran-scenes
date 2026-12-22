// The castle's masonry, shared by both states: textures drawn at start-up, a material, and a small writer of walls,
// round towers, blocks, parapets and openings that stand on the rock.
//  - rubble: the walls' body, fieldstones and river stones of tan, grey-brown and pinkish sandstone laid in rough
//    courses in pale gypsum mortar, as in the surviving wall on the crest (c33, stan_016) and at Lambsar;
//  - brick: tan fired brick (about 22 x 5 cm) in thin gypsum joints, for the upper courses, the arches, the vaults and
//    the parapets.
// One tile of each is 3 m of wall. The material mixes the two by a vertex attribute (aB), weathers the walls in world
// space (rain streaks down from the parapets, damp and dirt at the foot, paler sun-bleached tops), and by night adds
// the warm light of the torches and lamps (up to 24 points, flickering).
import {
  CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, BufferGeometry, Float32BufferAttribute,
  Uint32BufferAttribute, MeshStandardMaterial, Vector3, DoubleSide,
} from 'three';
import { rng, noise2, fbm } from '../../tex.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function toTex(px, W, H, srgb) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
}
function normalTex(h, S, k) {
  const out = new Uint8ClampedArray(S * S * 4), at = (x, y) => h[((y + S) % S) * S + (x + S) % S];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return toTex(out, S, S, false);
}
function albTex(a, S) {
  const px = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { px[i * 4] = clamp01(a[i * 3]) * 255; px[i * 4 + 1] = clamp01(a[i * 3 + 1]) * 255; px[i * 4 + 2] = clamp01(a[i * 3 + 2]) * 255; px[i * 4 + 3] = 255; }
  return toTex(px, S, S, true);
}

// Rows of blocks that wrap both ways: rows[] = { y0, y1, cuts[] } in pixels
function courses(r, S, hMin, hMax, wMin, wMax) {
  const rows = []; let y = 0;
  while (y < S) { let h = hMin + r() * (hMax - hMin); if (S - (y + h) < hMin) h = S - y; rows.push({ y0: y, y1: y + h }); y += h; }
  for (const row of rows) {
    const cuts = [0]; let x = r() * wMin;
    cuts[0] = x; while (x < S + cuts[0] - wMin) { x += wMin + r() * (wMax - wMin); cuts.push(Math.min(x, S + cuts[0])); }
    cuts[cuts.length - 1] = S + cuts[0]; row.cuts = cuts; row.tone = cuts.map(() => r()); row.tone2 = cuts.map(() => r());
  }
  return rows;
}
function findRow(rows, y) { let lo = 0, hi = rows.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (rows[m].y0 <= y) lo = m; else hi = m - 1; } return rows[lo]; }
function findCut(c, x) { let lo = 0, hi = c.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= x) lo = m; else hi = m - 1; } return lo; }

export function masonryTextures(S = 512) {
  const n1 = noise2(1301, 32), n2 = noise2(1302, 64), n3 = noise2(1303, 16);
  // ---- brick: 3 m tile; courses 6.8 cm (5.5 brick + 1.3 joint), bricks 22-25 cm, half-bond, worn arrises
  const hB = new Float32Array(S * S), aB = new Float32Array(S * S * 3), r = rng(1305);
  const NR = 44, rh = S / NR, NB = 13, bw = S / NB;
  const tones = Array.from({ length: NR * NB }, () => [r(), r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x, ri = Math.floor(y / rh), fy = y - ri * rh;
    const xo = ((x + (ri % 2) * bw * 0.5 + (fbm(n2, ri * 0.7, 3, 1) - 0.5) * bw * 0.4) % S + S) % S, bi = Math.floor(xo / bw), fx = xo - bi * bw;
    const wear = fbm(n3, u * 60, v * 60, 2);
    const jt = 1.6 + wear * 1.8, e = Math.min(fx, bw - fx, fy, rh - fy) - jt;
    const inside = sm(0, 1.5 + wear * 2.5, e), grain = fbm(n1, u * 128, v * 128, 2), [t1, t2] = tones[ri * NB + bi];
    const lv = 0.86 + t2 * 0.22 + (grain - 0.5) * 0.16;
    // fired brick: buff-tan, some pinker, a few dark over-burnt headers
    let c = t1 < 0.12 ? [0.5, 0.4, 0.31] : t1 < 0.45 ? [0.76, 0.6, 0.44] : t1 < 0.8 ? [0.72, 0.58, 0.45] : [0.8, 0.66, 0.5];
    hB[i] = inside * (0.7 + (grain - 0.5) * 0.4) + (1 - inside) * 0.1;
    const mc = 0.76 + (grain - 0.5) * 0.15;
    aB[i * 3] = c[0] * lv * inside + (1 - inside) * 0.74 * mc; aB[i * 3 + 1] = c[1] * lv * inside + (1 - inside) * 0.7 * mc; aB[i * 3 + 2] = c[2] * lv * inside + (1 - inside) * 0.62 * mc;
  }
  // ---- grime: soft tileable noise for the world-space weathering (r: blotches, g: streaks)
  const G = 128, gp = new Uint8ClampedArray(G * G * 4), gn = noise2(1306, 16), gn2 = noise2(1307, 64);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const i = (y * G + x) * 4;
    gp[i] = fbm(gn, x / G * 4, y / G * 4, 4) * 255; gp[i + 1] = fbm(gn2, x / G * 32, y / G * 2, 3) * 255; gp[i + 2] = fbm(gn2, x / G * 16 + 7, y / G * 16, 3) * 255; gp[i + 3] = 255;
  }
  const grime = toTex(gp, G, G, false);
  return { brick: albTex(aB, S), brickN: normalTex(hB, S, 4), grime };
}

export const MAXLIGHTS = 24;
// the same warm torchlight for the ground and the rock (needs vWP, uLights, uNight, uTime declared)
export const warmLightGLSL = `
  reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.333))) * vec3(0.8, 0.95, 1.3), 0.9 * uNight);   // the night's fill is the sky's, not brown
  if (uNight > 0.01) {
    vec3 warm = vec3(0.0);
    for (int i = 0; i < ${MAXLIGHTS}; i++) {
      vec4 L = uLights[i]; if (L.w <= 0.0) continue;
      vec3 d = L.xyz - vWP; float dd = dot(d, d); if (dd > 420.0) continue;
      float fl = 0.82 + 0.1 * sin(uTime * 13.0 + L.x * 3.1) + 0.08 * sin(uTime * 23.7 + L.z * 1.7);
      float ndl = max(dot(normal, normalize((viewMatrix * vec4(d, 0.0)).xyz)), 0.0) * 0.85 + 0.15;
      warm += vec3(1.0, 0.55, 0.22) * L.w * 1.5 * fl * ndl / (1.0 + dd * 0.2) * pow(max(0.0, 1.0 - dd / 420.0), 2.0);
    }
    reflectedLight.directDiffuse += warm * diffuseColor.rgb * uNight;
  }`;
// The masonry material. tex from masonryTextures; night: { value } shared uniform; lights: Float32Array of
// MAXLIGHTS x (x, y, z, strength), set by the scene; time: { value }.
export function masonryMaterial(tex, U) {
  const m = new MeshStandardMaterial({ map: tex.brick, normalMap: tex.brickN, vertexColors: true, roughness: 0.93, metalness: 0, side: DoubleSide });
  m.normalScale.set(1.1, 1.1);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uGrime: { value: tex.grime }, uNight: U.night, uLights: U.lights, uTime: U.time });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aB; attribute vec2 aW; varying float vB; varying vec2 vW; varying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB; vW = aW; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uGrime; uniform float uNight, uTime; uniform vec4 uLights[${MAXLIGHTS}];
        varying float vB; varying vec2 vW; varying vec3 vWP;
        vec2 rh22(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
        // rubble laid in rough courses: a Voronoi of points jittered little in height (so the stones line up in rows) and
        // much along the row; returns (gap to the next stone, stone id hash, distance to the stone's centre)
        vec3 rubble(vec2 p) {
          vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; vec2 id = vec2(0.0);
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec2 g = vec2(float(x), float(y)), o = rh22(i + g); o.y = 0.5 + (o.y - 0.5) * 0.4;
            vec2 r = g + o - f; float d = dot(r, r);
            if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d;
          }
          d1 = sqrt(d1); d2 = sqrt(d2);
          return vec3(d2 - d1, fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), d1);
        }`)
      .replace('#include <map_fragment>', `
        // ---- where on the wall: metres along it and up (uv is metres / 3)
        vec2 pm = vMapUv * 3.0;
        vec4 g1 = texture2D(uGrime, vWP.xz * 0.011 + vWP.y * vec2(0.004, 0.009));
        vec4 g2 = texture2D(uGrime, vec2(vWP.x * 0.05 + vWP.z * 0.05, vWP.y * 0.006));
        vec4 g3 = texture2D(uGrime, vec2(vWP.x + vWP.z, vWP.y * 1.6) * 0.021 + 0.37);
        // pale repairs: patches of newer work with sharp ragged edges; eroded bands where the mortar has washed out
        float repair = smoothstep(0.64, 0.66, g3.b + (g1.g - 0.5) * 0.12) * (1.0 - vB);
        float eroded = smoothstep(0.55, 0.75, sin(vWP.y * 0.55 + g1.r * 5.0) * 0.5 + 0.5) * smoothstep(0.35, 0.6, g3.r);
        // ---- the stones: bigger low down and in patches, smaller in the repairs
        // (built in lifts a few metres high, each of its own stone; the size must be constant over a lift or the
        // pattern swirls)
        float lift = floor(vWP.y / 3.1 + 0.3 * sin(pm.x * 0.07)), lh = fract(sin(lift * 78.233 + 1.7) * 43758.5);
        float sz = (lh < 0.3 ? 0.8 : lh < 0.75 ? 1.0 : 1.3) * (repair > 0.5 ? 0.72 : 1.0) * (vW.y < 2.5 ? 1.25 : 1.0);
        vec2 sc = vec2(0.6, 0.33) * sz;
        vec3 rb = rubble(pm / sc + vec2(lift * 3.7, lift * 1.3));
        vec2 fwv = fwidth(pm); float fw = sqrt(fwv.x * fwv.y) / 0.3;   // how many stones a pixel covers (geometric mean: walls seen aslant keep their stones)
        float det = 1.0 - smoothstep(0.3, 0.95, fw);
        float jw = 0.11 + 0.1 * eroded + 0.07 * g2.b;
        float inS = smoothstep(jw, jw + 0.06 + fw * 0.5, rb.x);
        float sh0 = rb.y;
        // the stones: warm red-brown conglomerate and sandstone from the rock itself, grey limestone, a few pale ones
        vec3 sc0 = sh0 < 0.2 ? vec3(0.58, 0.42, 0.33) : sh0 < 0.36 ? vec3(0.5, 0.41, 0.36) : sh0 < 0.5 ? vec3(0.63, 0.5, 0.39)
          : sh0 < 0.64 ? vec3(0.48, 0.45, 0.42) : sh0 < 0.76 ? vec3(0.55, 0.38, 0.3) : sh0 < 0.88 ? vec3(0.68, 0.6, 0.5) : vec3(0.38, 0.33, 0.3);
        sc0 *= 0.82 + 0.32 * fract(sh0 * 17.3);
        sc0 *= 1.0 - 0.25 * smoothstep(0.2, 0.75, rb.z) * (0.5 + 0.5 * fract(sh0 * 7.1));   // dirt on the stone's rim
        vec3 mort = vec3(0.66, 0.56, 0.45) * (0.82 + 0.2 * g2.b) * mix(1.0, 0.6, eroded);
        vec3 rubC = mix(mort * mix(0.8, 1.0, smoothstep(0.0, jw, rb.x)) * mix(1.0, 0.75, eroded), sc0, inS);   // joints: shadowed, deep where eroded
        vec3 rubAvg = mix(vec3(0.55, 0.42, 0.33), mort * 0.75, 0.25) * (0.84 + 0.3 * fract(sin(lift * 12.7) * 4375.5));
        // what still reads from afar: each lift its own tone, a darker levelling course where one lift sits on the next,
        // and a coarse mottle of larger stones (the average of the stones, never faded)
        float lf = fract(vWP.y / 3.1 + 0.3 * sin(pm.x * 0.07) / 3.1 * 3.1);
        float bed = smoothstep(0.06, 0.0, lf) + smoothstep(0.96, 1.0, lf) * 0.5;
        float mot = texture2D(uGrime, pm * vec2(0.09, 0.16)).b;
        // from afar the mixed stones still read: a coarser layer of stone-sized patches (the bigger stones and clusters of
        // like stones), rust, grey and buff as in c44, with dark joints between them that fade last
        vec3 rb2 = rubble(pm / (sc * 2.3) + vec2(lift * 1.9, 0.7));
        float h2 = rb2.y;
        vec3 far = h2 < 0.3 ? vec3(0.62, 0.43, 0.32) : h2 < 0.55 ? vec3(0.5, 0.47, 0.44) : h2 < 0.8 ? vec3(0.66, 0.56, 0.44) : vec3(0.44, 0.36, 0.31);
        far = mix(far, mort * 0.62, (1.0 - smoothstep(0.04, 0.16 + fw * 0.2, rb2.x)) * 0.7);
        rubAvg = mix(rubAvg, far, 0.75);
        rubC = mix(rubAvg * (0.85 + 0.3 * mot) * (1.0 - 0.18 * bed), rubC, det * (0.55 + 0.45 * det));
        rubC = mix(rubC, rubC * vec3(1.08, 1.07, 1.06), repair);
        float mH = (inS * (0.6 + 0.4 * (1.0 - rb.z)) - (1.0 - inS) * eroded * 0.4) * 0.07 * det * det * sz;
        // from a few steps away: the wall's real small rubble (stones of 15-35 cm in thin gypsum joints), with pits and grains
        float nearK = (1.0 - smoothstep(16.0, 42.0, vViewPosition.z)) * (1.0 - vB);
        if (nearK > 0.001) {
          vec2 sn = vec2(0.34, 0.2) * (lh < 0.3 ? 0.85 : 1.1); vec2 pw = pm + 0.035 * (texture2D(uGrime, pm * 0.7).rb - 0.5);
          vec3 rn = rubble(pw / sn + vec2(lift * 5.1, lift * 2.3)); float fn = fw * 0.3 / 0.26, jn = 0.05 + 0.07 * g2.b + 0.05 * eroded, inN = smoothstep(jn, jn + 0.07 + fn * 0.5, rn.x), hn = rn.y;
          vec3 cn = hn < 0.22 ? vec3(0.56, 0.43, 0.35) : hn < 0.42 ? vec3(0.5, 0.43, 0.38) : hn < 0.6 ? vec3(0.62, 0.52, 0.42) : hn < 0.78 ? vec3(0.5, 0.47, 0.44) : hn < 0.92 ? vec3(0.66, 0.58, 0.49) : vec3(0.42, 0.36, 0.32);
          float pit = texture2D(uGrime, pm * 1.9 + hn * 7.0).b, grn = texture2D(uGrime, pm * 6.3 + hn).r;
          cn *= (0.84 + 0.3 * fract(hn * 17.3)) * (0.78 + 0.44 * pit) * (0.88 + 0.24 * grn);
          vec3 mn = vec3(0.62, 0.54, 0.45) * (0.7 + 0.35 * pit + 0.2 * grn) * mix(1.0, 0.7, eroded);
          rubC = mix(rubC, mix(mn, cn, inN) * (0.88 + 0.24 * mot), nearK);
          mH = mix(mH, (inN * (0.65 + 0.35 * (1.0 - rn.z)) * 0.017 + (pit - 0.5) * 0.012 + (grn - 0.5) * 0.004) * (1.0 - smoothstep(0.1, 0.6, fn)), nearK);
        }
        vec4 tB = texture2D(map, vMapUv);
        vec3 alb = mix(rubC, tB.rgb * vec3(0.95, 0.88, 0.82), vB);
        // big patches of tone and the weathering of a wall in the mountains: rain streaks from the top (aW.x = metres
        // below the wall top), stains below the openings' sills, damp and dirt at the foot (aW.y = metres above it)
        alb *= 0.8 + 0.4 * g1.r;
        alb = mix(alb, alb * vec3(0.84, 0.88, 0.96), smoothstep(0.55, 0.8, g1.b) * 0.5);
        float streak = smoothstep(0.5, 0.8, g2.g) * (0.15 + exp(-vW.x * 0.12)) * (0.5 + 0.5 * g1.b);
        alb *= 1.0 - 0.3 * streak;
        alb *= mix(mix(0.55, 0.82, nearK), 1.0, smoothstep(0.0, 5.0, vW.y + (g1.b - 0.5) * 4.0));
        alb = mix(alb, alb * vec3(0.8, 0.85, 0.62), smoothstep(1.5, 0.0, vW.y) * 0.5 * (1.0 - 0.7 * nearK));   // green-grey damp at the very foot
        alb = mix(alb, vec3(dot(alb, vec3(0.33))) * vec3(1.1, 1.03, 0.94), 0.22 * exp(-vW.x * 0.8));   // bleached tops
        diffuseColor.rgb *= alb;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.8 * uNight);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 mapN = mix(vec3(0.0, 0.0, 1.0), texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0, vB);
        mapN.xy *= normalScale;
        normal = normalize(tbn * mapN);
        { // the stones' relief, from the height's screen-space slope
          vec3 sp = -vViewPosition, sx = dFdx(sp), sy = dFdy(sp);
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float fDet = dot(sx, R1) * faceDirection;
          float hh = mH * (1.0 - vB) * 1.5;
          vec3 grad = sign(fDet) * (dFdx(hh) * R1 + dFdy(hh) * R2);
          // (never steeper than ~40 degrees: the joints are soft worn edges full of pale gypsum, not black cuts: c33, c44)
          float gl = length(grad) / max(1e-9, abs(fDet)); grad *= min(1.0, 0.85 / max(gl, 1e-5));
          normal = normalize(abs(fDet) * normal - grad);
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.333))) * vec3(0.8, 0.95, 1.3), 0.9 * uNight);   // the night's fill is the sky's, not brown
        // torches and lamps: warm light falling off with distance, flickering
        if (uNight > 0.01) {
          vec3 warm = vec3(0.0);
          for (int i = 0; i < ${MAXLIGHTS}; i++) {
            vec4 L = uLights[i]; if (L.w <= 0.0) continue;
            vec3 d = L.xyz - vWP; float dd = dot(d, d);
            float fl = 0.82 + 0.1 * sin(uTime * 13.0 + L.x * 3.1) + 0.08 * sin(uTime * 23.7 + L.z * 1.7);
            float ndl = max(dot(normal, normalize((viewMatrix * vec4(d, 0.0)).xyz)), 0.0) * 0.85 + 0.15;
            warm += vec3(1.0, 0.55, 0.22) * L.w * 1.5 * fl * ndl / (1.0 + dd * 0.2) * pow(max(0.0, 1.0 - dd / 420.0), 2.0);
          }
          reflectedLight.directDiffuse += warm * diffuseColor.rgb * uNight;
        }`);
  };
  return m;
}
// The normal map needs a tangent frame; MeshStandardMaterial builds it from derivatives when the geometry has no
// tangents (USE_NORMALMAP_TANGENTSPACE), which gives 'tbn' in normal_fragment_maps.

// ------------------------------------------------------------------------------------------------ the writer
// All in world coordinates. Each vertex: position, normal, uv (metres / 3), colour, aB (brick 0..1), aW (metres below
// the wall top, metres above the foot).
export class Mason {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.b = []; this.w = []; this.idx = []; this.vc = 0; }
  vert(p, n, uv, c, b, w) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(uv[0] / 3, uv[1] / 3); this.c.push(c[0], c[1], c[2]); this.b.push(b); this.w.push(w[0], w[1]); return this.vc++; }
  // a quad of four vertices given as [p, n, uv, c, b, w] each, wound counter-clockwise seen from the front
  quad(a, b, c, d) { const i = this.vert(...a), j = this.vert(...b), k = this.vert(...c), l = this.vert(...d); this.idx.push(i, j, k, i, k, l); }
  // a flat quad, normal from its corners; uv from the plane (along: unit vector in the plane)
  flat(P, col, br, wf, uvf) {
    const e1 = sub(P[1], P[0]), e2 = sub(P[3], P[0]), n = norm(cross(e1, e2));
    const vs = P.map((p) => [p, n, uvf ? uvf(p) : [p[0] + p[2], p[1]], Array.isArray(col[0]) ? null : col, br, wf ? wf(p) : [5, 5]]);
    if (Array.isArray(col[0])) vs.forEach((v, i) => { v[3] = col[i]; });
    this.quad(...vs);
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    g.setAttribute('aB', new Float32BufferAttribute(this.b, 1)); g.setAttribute('aW', new Float32BufferAttribute(this.w, 2));
    g.setIndex(new Uint32BufferAttribute(this.idx, 1)); g.computeBoundingSphere(); return g;
  }
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const V3 = Vector3;
