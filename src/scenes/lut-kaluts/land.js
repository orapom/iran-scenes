// The land mesh (a polar grid around the camera, so detail is spread evenly over the screen) and its material:
// layered, fluted, streaked kalut walls; crusted tops; sand aprons; a floor of rippled sand and cracked clay.
// Colour and relief are worked out per pixel from the world position (no UVs), so near-vertical walls do not stretch.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Color, MathUtils } from 'three';
import { smooth } from './noise.js';
import { R_END } from './kaluts.js';

const DEG = Math.PI / 180;
const lin = (hex) => new Color(hex);
const C = {
  sand: lin('#cfa985'), sandPale: lin('#dbb790'), sandGrey: lin('#b89a82'), sandPink: lin('#d2a588'),
  firm: lin('#ad8062'), firmDark: lin('#946850'), firmGrey: lin('#a08474'),
  clay: lin('#c9ae94'), clayDark: lin('#9d8673'),
  rock: lin('#c99064'), rockPink: lin('#cf9a7c'), rockOchre: lin('#cf9d5c'), rockDark: lin('#8f6448'), crust: lin('#c9aa88'),
  mtn: lin('#857f8a'), mtnDark: lin('#5f5d6d'),
};

export const U = {
  uTime: { value: 0 }, uNight: { value: 0 },
  uHaze: { value: new Color() }, uHazeK: { value: 0.0011 },
};

export function landMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1.0, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uCrack: { value: tex.crack } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aMat; varying vec4 vMat; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMat = aMat; vW = position; vN = normal; vDist = length(position.xz - cameraPosition.xz);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform sampler2D uCrack;
        uniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform float uTime;
        varying vec4 vMat; varying vec3 vW; varying vec3 vN; varying float vDist;
        float gRock; float gClay; vec3 gBump; float gNear; float gTrack; float gSand; vec2 gFirm;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // vMat: x exposed rock, y flat top, z cracked clay, w loose sand
        vec3 wn = normalize(vN);
        vec2 wp = vW.xz;
        gNear = 1.0 - smoothstep(8.0, 60.0, vDist);
        float mid = 1.0 - smoothstep(60.0, 420.0, vDist);
        vec3 c = diffuseColor.rgb;
        gBump = vec3(0.0);
        vec4 dA = texture2D(uDetail, wp * 0.13);
        vec4 dB = texture2D(uDetail, wp * 0.017 + 0.37);
        float rk = vMat.x;
        float wall = smoothstep(0.82, 0.45, wn.y);
        gRock = rk;
        // --- the floor: sand mottled at metre and decametre scales, grit specks, tyre-smoothed patches
        {
          vec4 dC = texture2D(uDetail, wp * 0.9 + 0.11);
          c *= 0.86 + 0.26 * dB.a + 0.12 * (dA.r - 0.5) * mid;
          c *= mix(1.0, 0.93 + 0.14 * dC.r, gNear);
          c = mix(c, c * 0.85, smoothstep(0.8, 0.98, dC.b) * gNear * (1.0 - rk) * 0.4);   // darker grit and pebbles
          // tyre tracks: visitors drive across the floor; pairs of ruts, packed darker and smoother
          {
            float trk = 0.0;
            for (int i = 0; i < 3; i++) {
              float fi = float(i);
              float xc = (i == 0 ? 6.0 : (i == 1 ? -18.0 : 30.0)) + vW.z * (i == 0 ? 0.08 : (i == 1 ? -0.22 : 0.35)) + vW.z * vW.z * (i == 0 ? 0.0009 : (i == 1 ? -0.0004 : 0.0011));
              float dx = abs(abs(vW.x - xc + sin(vW.z * 0.05 + fi) * 1.2) - 0.8);
              trk = max(trk, (1.0 - smoothstep(0.08, 0.2 + vDist * 0.002, dx)) * (0.5 + 0.5 * texture2D(uDetail, vec2(vW.z * 0.02, fi * 0.3)).a));
            }
            trk *= (1.0 - smoothstep(60.0, 260.0, vDist)) * (1.0 - rk) * step(vW.z, -3.0);
            gTrack = trk;
            c *= 1.0 - 0.13 * trk;
          }
          // firm silt: wind-scoured streaks along the wind, small eroded ledges and darker crust (c10 foreground)
          gSand = vMat.w;
          {
            float firm = (1.0 - vMat.w) * (1.0 - rk);
            vec4 fs = texture2D(uDetail, vec2(vW.x * 0.035, vW.z * 0.008) + 0.21);
            c *= mix(1.0, 0.86 + 0.24 * fs.g, firm);
            // thin ledges where the scoured silt beds crop out: wavy lines across the corridor, each a dark lee with a
            // lit lip, as in c10's foreground
            float ph = vW.z * 0.55 + vW.x * 0.04 + dB.a * 3.5 + dA.a * 0.9;
            float fq = fract(ph), lnK = (1.0 - smoothstep(25.0, 110.0, vDist)) * smoothstep(0.35, 0.6, texture2D(uDetail, wp * 0.03 + 0.4).a);
            float lee = smoothstep(0.78, 0.9, fq) * (1.0 - smoothstep(0.93, 0.99, fq));
            float lip = smoothstep(0.92, 0.95, fq) * (1.0 - smoothstep(0.96, 1.0, fq));
            c *= mix(1.0, 0.88, lee * lnK * firm);
            c *= mix(1.0, 1.08, lip * lnK * firm);
            gFirm = vec2(0.0, (lip - lee) * 0.35 * lnK) * firm;
          }
          // cracked clay plates: pale, with dark thin cracks and lifted rims
          float cl = vMat.z * (1.0 - rk);
          gClay = cl;
          if (cl > 0.01) {
            vec4 ck = texture2D(uCrack, wp * 0.22);
            vec4 ck2 = texture2D(uCrack, wp * 0.06 + 0.5);
            vec3 cc = mix(${'vec3(0.6, 0.47, 0.36)'}, ${'vec3(0.52, 0.41, 0.31)'}, ck.g * 0.6 + (dA.r - 0.5) * 0.4);
            float lines = max(ck.r * (1.0 - smoothstep(20.0, 70.0, vDist)), ck2.r * 0.8 * (1.0 - smoothstep(60.0, 160.0, vDist)));
            cc *= 1.0 - 0.4 * lines;
            cc *= 1.0 + 0.08 * ck.b * gNear;
            c = mix(c, cc, smoothstep(0.0, 0.9, cl) * 0.85);
          }
        }
        // --- the kaluts: horizontal beds of tan, ochre and pinkish clay-silt, darker iron-stained and harder caprock
        //     bands, vertical streaks of wash and sand-blast, darker deep alcoves
        if (rk > 0.004) {
          float lay = vW.y * 0.115 + (dB.a - 0.5) * 0.35 + vW.x * 0.0012;
          float b1 = texture2D(uDetail, vec2(lay, 0.17)).a, b2 = texture2D(uDetail, vec2(lay * 2.7, 0.61)).r, b3 = texture2D(uDetail, vec2(lay * 6.3, 0.83)).g;
          vec3 bed = mix(${'vec3(1.0)'}, vec3(1.06, 0.98, 0.9), smoothstep(0.45, 0.75, b1));          // yellower beds
          bed = mix(bed, vec3(1.04, 0.95, 0.97), smoothstep(0.5, 0.8, b2) * 0.8);                       // pinkish beds
          bed *= 0.86 + 0.24 * b1 + 0.1 * (b3 - 0.5);
          float hard = smoothstep(0.72, 0.86, b3);                                                       // thin hard ledges
          float ax = abs(wn.x) / (abs(wn.x) + abs(wn.z) + 1e-4);
          float hc = mix(vW.x, vW.z, ax);
          vec4 sA = texture2D(uDetail, vec2(hc * 0.11, vW.y * 0.018));
          vec4 sB = texture2D(uDetail, vec2(hc * 0.45, vW.y * 0.06) + 0.3);
          float streak = sA.g * 0.55 + sB.g * 0.45;
          vec3 rc = c * bed;
          rc *= mix(1.0, 0.82 + 0.34 * streak, wall);
          rc *= mix(1.0, 0.85 + 0.3 * texture2D(uDetail, vec2(hc * 0.9, vW.y * 0.5) + 0.7).r, wall * mid);   // rough, pitted silt
          rc *= mix(1.0, 0.88, hard * wall);
          // flat tops: a pale crust, broken, with grit
          rc = mix(rc, rc * vec3(1.05, 1.03, 1.0) * (0.85 + 0.3 * dA.a), vMat.y * (1.0 - wall));
          c = mix(c, rc, rk);
          // relief for the lighting: vertical flutes (stretched noise, straight up the wall), bed ledges, grain
          vec3 sn = texture2D(uDetailN, vec2(hc * 0.32, vW.y * 0.035)).xyz * 2.0 - 1.0;
          vec3 sn2 = texture2D(uDetailN, vec2(hc * 1.3, vW.y * 0.2) + 0.5).xyz * 2.0 - 1.0;
          float ledge = (texture2D(uDetail, vec2(lay * 6.3 + 0.004, 0.83)).g - b3) * 60.0;
          gBump = vec3(sn.x * 0.38 + sn2.x * 0.18 * mid, ledge * 0.15 + sn2.y * 0.18 * mid, 0.0) * rk * wall;
        }
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.82, 0.9, 1.12), 0.42 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.82, gClay * 0.6);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 Nw = normalize(vN);
          // walls: tangent along the wall (horizontal) and up
          vec3 Tw = normalize(cross(vec3(0.0, 1.0, 0.0), Nw) + vec3(1e-4, 0.0, 0.0));
          vec3 Bw = vec3(0.0, 1.0, 0.0);
          vec3 Tv = normalize((viewMatrix * vec4(Tw, 0.0)).xyz), Bv = normalize((viewMatrix * vec4(Bw, 0.0)).xyz);
          normal = normalize(normal + (gBump.x * Tv + gBump.y * Bv) * 1.0);
          // the floor and tops: grain, and wind ripples (crests across the wind, a few cm apart near us, wider swells
          // farther), which fade out where they would shimmer
          vec3 Xv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz), Zv = normalize((viewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          vec2 wp2 = vW.xz;
          vec3 dn = texture2D(uDetailN, wp2 * 0.13).xyz * 2.0 - 1.0;
          vec3 dn2 = texture2D(uDetailN, wp2 * 0.9 + 0.11).xyz * 2.0 - 1.0;
          float flat_ = smoothstep(0.6, 0.9, Nw.y);
          vec2 g = dn.xy * 0.12 + dn2.xy * 0.12 * gNear;
          g += gFirm;
          float sandK = (1.0 - gRock * 0.7) * (1.0 - gClay) * flat_ * (1.0 - 0.8 * gTrack) * smoothstep(0.15, 0.6, gSand);
          if (sandK > 0.01) {
            vec2 rd = normalize(vec2(0.12, 1.0));
            float warp = texture2D(uDetail, wp2 * 0.05).a * 9.0 + texture2D(uDetail, wp2 * 0.21 + 0.2).r * 2.0;
            float ph = dot(wp2, rd) * 42.0 + warp * 1.4;
            float aa = clamp(1.0 - fwidth(ph) * 0.3, 0.0, 1.0);
            float sl = cos(ph); sl = sl > 0.0 ? sl * 0.6 : sl * 1.3;     // ripples are asymmetric: gentle stoss, steep lee
            g += rd * sl * 0.22 * aa * sandK;
            float ph2 = dot(wp2, rd) * 6.0 + warp * 1.5;
            float aa2 = clamp(1.0 - fwidth(ph2) * 0.4, 0.0, 1.0);
            g += rd * sin(ph2) * 0.06 * aa2 * sandK;
          }
          normal = normalize(normal + (g.x * Xv + g.y * Zv) * (1.0 - smoothstep(250.0, 700.0, vDist)) * (1.0 - smoothstep(0.3, 0.9, gRock * (1.0 - flat_))));
        }`)
      .replace('#include <fog_fragment>', `
        #ifdef USE_FOG
          float hz = 1.0 - exp(-uHazeK * vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.8));
        #endif`);
  };
  m.customProgramCacheKey = () => 'lut-land';
  return m;
}

// fix winding so faces point up
function upright(g) {
  g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 97) s += n.getY(i);
  if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
}

// the set view's wedge (|azimuth| < A) at full detail; `coarse` makes the rest of the circle (az0..az1) for walking and
// flying, sunk a few cm so that where the two overlap the detailed one wins
export function landMesh(L, mat, { A = 50 * DEG, az0 = -A, az1 = A, nA = 780, R0 = 1.2, coarse = false, sink = 0 } = {}) {
  // rings: geometric out to 60 m (even detail on screen), then every ~1 m out to 450 m (where the near kaluts stand, so
  // their walls and benches facing us are resolved), then geometric again to the far edge
  const radii = [];
  const q = coarse ? 2.8 : 1;
  for (let r = R0; r < 60; r *= 1 + 0.0128 * q) radii.push(r);
  for (let r = 60; r < 450; r += (1.0 + (r - 60) * 0.0012) * q) radii.push(r);
  for (let r = 450; r < R_END; r *= 1 + 0.0085 * q) radii.push(r);
  radii.push(R_END);
  const nR = radii.length - 1, ring = (j) => radii[j];
  const V = (nA + 1) * (nR + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), mt = new Float32Array(V * 4);
  const info = { rock: new Float32Array(V), top: new Float32Array(V), apron: new Float32Array(V), clay: new Float32Array(V), dune: new Float32Array(V), sand: new Float32Array(V), kh: new Float32Array(V), r: new Float32Array(V), Ht: new Float32Array(V), cav: new Float32Array(V) };
  const o = {};
  let k = 0;
  for (let j = 0; j <= nR; j++) {
    const r = ring(j);
    for (let i = 0; i <= nA; i++, k++) {
      const az = az0 + (az1 - az0) * i / nA, x = Math.sin(az) * r, z = -Math.cos(az) * r;
      const y = L.land(x, z, o) - sink;
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      for (const key in info) info[key][k] = o[key];
    }
  }
  const idx = new Uint32Array(nA * nR * 6); let n = 0;
  for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) {
    const a = j * (nA + 1) + i, b = a + 1, c = a + nA + 1, d = c + 1;
    idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  upright(g);
  const nor = g.attributes.normal.array, c = new Color(), t = new Color();
  for (k = 0; k < V; k++) {
    const ny = nor[k * 3 + 1], y = pos[k * 3 + 1], r = info.r[k], steep = smooth(0.92, 0.6, ny);
    const x = pos[k * 3], z = pos[k * 3 + 2];
    const v1 = Math.sin(x * 0.013 + z * 0.007) * 0.5 + 0.5, v2 = Math.sin(x * 0.0041 - z * 0.0093 + 1.3) * 0.5 + 0.5;
    // the floor: greyish-beige sand, paler on the drifts and dunes, pinker in places
    // the floor: firm reddish-brown silt (c10, w5), and over it patches of paler loose sand, palest on the drifts
    c.copy(C.firm).lerp(C.firmDark, 0.45 * v2).lerp(C.firmGrey, 0.3 * v1);
    t.copy(C.sand).lerp(C.sandGrey, 0.35 * v2).lerp(C.sandPink, 0.3 * v1).lerp(C.sandPale, MathUtils.clamp(info.dune[k] * 1.5, 0, 0.7));
    c.lerp(t, info.sand[k]);
    c.lerp(C.clay, info.clay[k] * 0.8);
    // aprons: fallen silt, between sand and rock
    const ap = info.apron[k] * smooth(0.3, 3, info.kh[k]);
    c.lerp(t.copy(C.sandPink).lerp(C.rock, 0.35), ap * 0.6);
    // rock: tan to pink to ochre from kalut to kalut, darker low on the walls
    const rock = info.rock[k];
    if (rock > 0) {
      t.copy(C.rock).lerp(C.rockPink, v1 * 0.7).lerp(C.rockOchre, v2 * 0.35);
      const rel = info.Ht[k] > 0 ? MathUtils.clamp(y / info.Ht[k], 0, 1) : 1;
      t.lerp(C.rockDark, (1 - rel) * steep * 0.25);
      t.lerp(C.crust, info.top[k] * (1 - steep) * 0.7);
      t.multiplyScalar(1 + info.cav[k] * 0.35 * steep);                                 // recesses darker, ribs lighter
      c.lerp(t, rock);
    }
    // the far mountains: grey-violet rock, softened by haze in the shader
    if (r > 1000) { const mk = smooth(1015, 1060, r) * smooth(1, 6, y); c.lerp(t.copy(C.mtn).lerp(C.mtnDark, steep * 0.5), mk); }
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    mt[k * 4] = rock * (r > 1000 ? 0 : 1); mt[k * 4 + 1] = info.top[k]; mt[k * 4 + 2] = info.clay[k]; mt[k * 4 + 3] = info.sand[k];
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aMat', new Float32BufferAttribute(mt, 4));
  const mesh = new Mesh(g, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
