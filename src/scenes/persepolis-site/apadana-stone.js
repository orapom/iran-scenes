// The Apadana's stone (part 3): one shader for the carved and dressed limestone of the columns, the stairways'
// reliefs, parapets and merlons, and its own floodlights at night.
//  - 'carved': dressed grey limestone (columns, bases, capitals, merlons, the stair's plain faces): each piece its
//    own tone, the grey-black crust in clouds and down the run-off lines, honey where it has flaked, pits and grain,
//    the broken faces (vertex attribute aK > 0) fresh and honey-coloured.
//  - 'relief': the carved facades. A height atlas (apadana-relief.js) drawn once at start-up gives the relief: the
//    mesh is displaced by it near (geometry), and the shader takes its normal from the atlas at every pixel, so the
//    figures' edges, folds, curls and rosettes read at any distance. As the photos show, the raised, polished faces
//    of the figures are darker and a little glossy, the matt ground paler grey, the carving worn and the polish lost
//    where the weather reached it (the north stairway, the parapets' tops, the lower courses splashed with soil).
// Night: lamps in the ground at the columns' feet and before the stairs (APA_LAMPS), up to 16, looped only at night;
// the stair under its shelter lit evenly from the roof.
import { MeshStandardMaterial, Color, Vector3, Vector4 } from 'three';
import { noiseTex, lampU } from './stone.js';
import { LAT_GLSL } from './gate-stone.js';
import { completeLight, torchU } from './complete-light.js';
import { APA_FLOOR } from './apadana-plan.js';
import { hallLight, HALL_LIGHT_GLSL } from './apadana-light.js';

export const NLAMP = 16;
// [x, y, z, power] world; [dx, dy, dz, cone] world (cone: cos of the half-angle where the beam fades out)
export const apaLampU = {
  aLampP: { value: Array.from({ length: NLAMP }, () => new Vector4(0, -999, 0, 0)) },
  aLampD: { value: Array.from({ length: NLAMP }, () => new Vector4(0, 1, 0, 0.5)) },
  aLampCol: { value: new Color(1.0, 0.62, 0.32) },
};

const COMMON = /* glsl */`
  uniform sampler2D nTex; uniform float aSeed; uniform float lampK;
  uniform vec4 aLampP[${NLAMP}]; uniform vec4 aLampD[${NLAMP}]; uniform vec3 aLampCol;
  varying vec3 vWp; varying vec3 vWn;
  float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float gFw;
  vec4 NZ(vec2 p, float s) { return textureLod(nTex, p, log2(max(gFw * s * 256.0, 1e-3))); }
  vec3 apaLamps(vec3 P, vec3 Nw) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < ${NLAMP}; i++) {
      vec4 L = aLampP[i]; if (L.w <= 0.0) continue;
      vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.5); vec3 l = d * inversesqrt(r2);
      // a fire (the complete state's braziers, cone < -1.5): all round, falling off as a torch's, out by 24 m
      if (aLampD[i].w < -1.5) { acc += L.w * max(dot(Nw, l), 0.0) / (r2 + 6.0) * (1.0 - smoothstep(144.0, 576.0, r2)); continue; }
      float cs = dot(-l, normalize(aLampD[i].xyz));
      float cone = smoothstep(aLampD[i].w, aLampD[i].w + 0.22, cs);
      // floodlights' narrow-beam throw: a softer fall-off than a bare bulb's (1/r), so a beam from 9 m out reaches the
      // shaft's head as in the night photographs
      acc += L.w * cone * max(dot(Nw, l), 0.0) * inversesqrt(r2);
    }
    return acc;
  }
`;

// mode: 'carved' | 'relief'. opts: { seed, atlas (relief: the height texture), worn (0..1 more weathered), tone }
export function apaMaterial(mode = 'carved', opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0 });
  const u = { nTex: { value: noiseTex() }, aSeed: { value: opts.seed ?? 1 }, aWorn: { value: opts.worn ?? 0 }, aTone: { value: new Color(opts.tone ?? 0xffffff) },
    aStreak: { value: opts.streak ?? 0 }, aAtlas: { value: opts.atlas || null }, aTexel: { value: opts.texel ?? [1 / 2048, 1 / 2048] },
    // the near window (relief): where the fine carved mesh stands in, this coarser mesh is cut away (world: centre,
    // the face's along and normal axes, the half length; 0 = none)
    hC: { value: new Vector3() }, hT: { value: new Vector3(1, 0, 0) }, hN: { value: new Vector3(0, 0, 1) }, hL: { value: 0 }, uFade: { value: 1 },
    aDet: { value: null }, aDetTx: { value: [1 / 3840, 1 / 4032] },
    // pass 5c: the heads' own detail map (0.65 mm: the curls' spirals, the lids), for the head part of a figure's mesh (aDu.z < 0)
    aDetH: { value: null }, aDetHTx: { value: [1 / 3400, 1 / 3048] } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, apaLampU, { lampK: lampU.lampK });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; attribute float aK; varying float vK;
      #ifdef LAT
        attribute vec4 aLat; varying vec4 vLat; attribute float aOcc; varying float vOcc;
      #endif
      #ifdef RELIEF
        attribute vec2 aUv; attribute vec3 aT; attribute float aSc; varying vec2 vUv; varying vec3 vT; varying float vSc;
      #endif
      #ifdef SCULPT
        attribute float aH; attribute float aBrk; varying float vH; varying float vBrk; varying vec3 vFn;
        attribute vec3 aDu; varying vec3 vDu; varying vec3 vFx; varying vec3 vFy;
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w4 = vec4(transformed, 1.0); mat3 R = mat3(modelMatrix);
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4; R = R * mat3(instanceMatrix);
      #endif
        vWp = (modelMatrix * w4).xyz; vWn = normalize(R * objectNormal); }
      vK = aK;
      #ifdef LAT
        vLat = aLat; vOcc = aOcc;
      #endif
      #ifdef RELIEF
        vUv = aUv; vT = normalize(mat3(modelMatrix) * aT); vSc = aSc;
      #endif
      #ifdef SCULPT
        vH = aH; vBrk = aBrk; vFn = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
        vDu = aDu; vFx = mat3(modelMatrix) * vec3(1.0, 0.0, 0.0); vFy = mat3(modelMatrix) * vec3(0.0, 1.0, 0.0);
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      ${COMMON}
      uniform float aWorn; uniform float aStreak; uniform vec3 aTone; uniform sampler2D aAtlas; uniform vec2 aTexel; varying float vK;
      #ifdef RELIEF
        varying vec2 vUv; varying vec3 vT; varying float vSc;
      #endif
      #ifdef LAT
        varying vec4 vLat; varying float vOcc;
        ${LAT_GLSL}
      #endif
      #ifdef HOLE
        uniform vec3 hC; uniform vec3 hT; uniform vec3 hN; uniform float hL;
      #endif
      #ifdef SCULPT
        varying float vH; varying float vBrk; varying vec3 vFn; uniform float uFade;
        varying vec3 vDu; varying vec3 vFx; varying vec3 vFy; uniform sampler2D aDet; uniform vec2 aDetTx; uniform sampler2D aDetH; uniform vec2 aDetHTx;
      #endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef HOLE
        if (hL > 0.0) { vec3 hd = vWp - hC; if (abs(dot(hd, hT)) < hL && abs(dot(hd, hN)) < 0.3) discard; }
      #endif
      #ifdef SCULPT
        if (uFade < 0.999 && h2(floor(gl_FragCoord.xy) + 0.37) > uFade) discard;   // fading in over the carving
      #endif
      float ssh = 1.0;
      vec3 Ng = normalize(vWn);
      float fw = max(length(fwidth(vWp)), 1e-4);
      // a plane for the noise: the face's own axes
      vec3 T0 = abs(Ng.y) > 0.75 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(-Ng.z, 0.0, Ng.x));
      vec3 B0 = abs(Ng.y) > 0.75 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      vec2 gp = vec2(dot(vWp, T0), dot(vWp, B0));
      #ifdef SCULPT
        // a sculpted figure: the stone's grain in the slab's plane, not bent round each fold (else it swirls like wood)
        { vec3 F = normalize(vFn); T0 = normalize(vec3(-F.z, 0.0, F.x)); B0 = vec3(0.0, 1.0, 0.0); gp = vec2(dot(vWp, T0), dot(vWp, B0)); }
      #endif
      #if defined(CYL) || defined(LAT)
        // turned work (the columns): a plane that does not follow each flute's facet, else the noise jumps from
        // flute to flute and the shaft reads as bark
        if (abs(Ng.y) <= 0.75) gp = vec2(dot(vWp.xz, vec2(0.7071, 0.7071)), vWp.y);
      #endif
      gFw = fw;
      float bid = h2(floor(vWp.xz * 0.37 + vWp.y * 0.11) + aSeed);
      #if defined(FRESH) && (defined(CYL) || defined(LAT))
        bid = 0.5;   // whole shafts and beasts: one stone (the grid of tones cut them in slanting patches)
      #endif
      vec2 bo = vec2(bid * 7.31, fract(bid * 13.7) * 5.17);
      const mat2 RA = mat2(0.866, 0.5, -0.5, 0.866), RB = mat2(0.6, -0.8, 0.8, 0.6);
      vec4 n1 = NZ(RA * gp * 0.021 + aSeed * 0.13, 0.021), n2 = NZ(RB * gp * 0.12 + 0.31 + bo * 0.05, 0.12), n3 = NZ(RA * gp * 0.55 + 0.77 + bo, 0.55);
      vec4 n4 = NZ(gp * vec2(0.16, 0.03) + 0.5, 0.16), n5 = NZ(RB * gp * 2.1 + bo * 0.3, 2.1);
      float tone = 0.92 + 0.12 * fract(bid * 37.1) + (n2.r - 0.5) * 0.16 + (n3.g - 0.5) * 0.12 + (n5.r - 0.5) * 0.1 * (1.0 - smoothstep(0.004, 0.02, fw));
      float hue = clamp(fract(bid * 71.3) * 0.7 + (n1.g - 0.5) * 0.9, 0.0, 1.0);
      vec3 c = mix(vec3(0.37, 0.36, 0.345), vec3(0.42, 0.37, 0.29), hue) * tone;
      float run = smoothstep(0.42, 0.9, n4.r) * (0.4 + 0.6 * n2.b);
      float crust = smoothstep(0.4, 0.78, n1.b * 0.55 + n2.a * 0.3 + run * 0.35 + aWorn * 0.15);
      #ifdef FRESH
        crust = 0.0;   // as built: no crust, runs, flaking, breaks or pits (fresh from the chisel and polished)
      #endif
      c = mix(c, vec3(0.21, 0.205, 0.2) * (0.85 + 0.3 * n3.b), crust * 0.5);
      // dark run-off streaks down the shafts (long, thin, in the flutes' direction), stronger toward the top
      float stk = smoothstep(0.45, 0.8, n4.g * 0.75 + n2.r * 0.35) * aStreak;
      #ifdef FRESH
        stk = 0.0;
      #endif
      c = mix(c, vec3(0.2, 0.18, 0.16) * (0.8 + 0.4 * n3.b), stk * 0.5);
      float flake = smoothstep(0.66, 0.8, n2.g * 0.7 + n3.r * 0.3) * (1.0 - crust * 0.5);
      #ifdef FRESH
        flake = 0.0;
      #endif
      c = mix(c, vec3(0.57, 0.48, 0.35) * (0.9 + 0.2 * n5.g), flake * 0.5);
      // a broken face (aK): fresh, honey-orange, rough
      #ifndef FRESH
      c = mix(c, vec3(0.6, 0.47, 0.32) * (0.85 + 0.3 * n3.r), clamp(vK, 0.0, 1.0) * 0.8);
      #endif
      float rough = 0.9 - 0.05 * flake;
      float relH = 0.0; vec2 relG = vec2(0.0); vec2 detG = vec2(0.0);
      #ifdef RELIEF
        // the relief: height and its slope from the atlas (four taps), the polish on the raised faces
        vec2 e = aTexel * 1.25;
        float hc = texture2D(aAtlas, vUv).r, hx = texture2D(aAtlas, vUv + vec2(e.x, 0.0)).r, hy = texture2D(aAtlas, vUv + vec2(0.0, e.y)).r;
        float hx0 = texture2D(aAtlas, vUv - vec2(e.x, 0.0)).r, hy0 = texture2D(aAtlas, vUv - vec2(0.0, e.y)).r;
        relH = hc; relG = vec2(hx - hx0, hy - hy0) / (2.0 * e);
        #ifdef SCULPT
          // a sculpted figure: its own height and normal; the atlas only for its place on the stone
          // the fine carving (strokes finer than the mesh) from the atlas' slope, on the faces that look out of the slab
          hc = vH; relH = vH; relG *= smoothstep(0.75, 0.95, dot(normalize(vWn), normalize(vFn)));
          // pass 5: the fine carving from the figure's own detail map (1.5 mm: the curls' spirals, the lids, flutes,
          // pleats and finger bands): its slope bends the normal, its grooves darken (the dust and shade in them)
          if (vDu.z != 0.0) {
            bool hd = vDu.z < 0.0; float dst = abs(vDu.z); vec2 dtx = hd ? aDetHTx : aDetTx;
            #define DT(q) (hd ? texture2D(aDetH, q).r : texture2D(aDet, q).r)
            float front = smoothstep(0.55, 0.9, dot(normalize(vWn), normalize(vFn))), dw = front * (1.0 - smoothstep(0.003, 0.0075, fw)) * (1.0 - clamp(vBrk, 0.0, 1.0));   // pass 5c: none on a break
            const float DK = 0.003 * 255.0 / 127.0;
            float d0 = (DT(vDu.xy) - 0.502) * DK;
            float dx = DT(vDu.xy + vec2(dtx.x, 0.0)) - DT(vDu.xy - vec2(dtx.x, 0.0));
            float dy = DT(vDu.xy + vec2(0.0, dtx.y)) - DT(vDu.xy - vec2(0.0, dtx.y));
            detG = vec2(dx, dy) * DK / (2.0 * dst) * dw;
            relG = vec2(0.0);
            c *= 1.0 - 0.45 * smoothstep(0.0, 0.0012, -d0) * dw;
            c *= 1.0 + 0.1 * smoothstep(0.0, 0.0012, d0) * dw;
          }
        #else
          // the ground beside a sculpted figure (aK < 0): the mesh is the carving there, so no drawn cut or polish
          { float hideA = clamp(-vK, 0.0, 1.0); relG *= 1.0 - hideA; hc *= 1.0 - hideA; }
        #endif
        float wear = clamp(aWorn + smoothstep(0.45, 0.85, n1.r * 0.7 + n2.b * 0.3) * 0.6, 0.0, 1.0);
        #ifdef FRESH
          wear = 0.15 * smoothstep(0.5, 0.9, n1.r);   // as built: the polish whole, only the hand's unevenness
        #endif
        // a fresh break (atlas G): pale, chalky, honey at its heart; no polish, no crust
        float loss = texture2D(aAtlas, vUv).g;
        #ifdef SCULPT
          loss = clamp(vBrk, 0.0, 1.0);
        #endif
        #ifdef FRESH
          loss = 0.0;
        #endif
        // the polish by slab: some panels kept their dark sheen (cm-relief: the faces and caps near black), others dulled
        float pSlab = 0.4 + 0.6 * h1(floor(dot(vWp, normalize(vT)) / 2.2 + 0.37 * h1(floor(vWp.y / 1.06) + aSeed)) * 3.1 + floor(vWp.y / 1.06) * 7.0 + aSeed);
        #ifdef FRESH
          pSlab = 0.9 + 0.1 * pSlab;
        #endif
        float polish = smoothstep(0.25, 0.6, hc) * (1.0 - wear) * (0.65 + 0.35 * n3.a) * (1.0 - loss) * pSlab;
        // the figures' polished faces dark grey to near black, the ground paler, the edges of the carving catching dust
        vec3 dark = vec3(0.13, 0.13, 0.135) * (0.85 + 0.3 * n2.r);
        c = mix(c * vec3(1.06, 1.05, 1.04), dark, polish * 0.72);
        float cav = smoothstep(0.02, 0.2, length(relG * aTexel) * 40.0) * (1.0 - smoothstep(0.3, 0.6, hc));
        c = mix(c, vec3(0.52, 0.49, 0.44), cav * 0.25);
        c = mix(c, mix(vec3(0.66, 0.62, 0.55), vec3(0.64, 0.53, 0.38), smoothstep(0.4, 0.75, n3.g)) * (0.92 + 0.16 * n5.r), loss * 0.85);
        // staining by panel (photos: each slab of the facade its own colour, honey-washed, grey or crusted dark, in
        // clouds across it), and the fine joints between the slabs
        { float along = dot(vWp, normalize(vT)), sl = along / 2.2 + 0.37 * h1(floor(vWp.y / 1.06) + aSeed);
          float pid = floor(sl) + floor(vWp.y / 1.06) * 17.0, hp = h1(pid * 1.7 + aSeed * 3.0);
          vec3 stain = hp < 0.3 ? vec3(1.24, 1.02, 0.76) : (hp < 0.55 ? vec3(0.86, 0.855, 0.85) : (hp < 0.7 ? vec3(1.05, 1.02, 0.97) : vec3(1.0)));
          #ifdef FRESH
            stain = mix(vec3(1.0), stain, 0.15);   // as built: one stone, the slabs matched; the weather's washes not yet there
          #endif
          c *= mix(vec3(1.0), stain, smoothstep(0.3, 0.75, n1.r * 0.5 + n2.g * 0.3 + n3.b * 0.2 + 0.1));
          float jd = min(fract(sl), 1.0 - fract(sl)) * 2.2; c *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.008 + fw, jd)); }
        rough = mix(rough, 0.34, polish);
      #endif
      // soil splash low down
      #ifndef FRESH
      c = mix(c, c * vec3(0.9, 0.8, 0.68), smoothstep(0.9, 0.0, vWp.y - ${(opts.footY ?? 0).toFixed(2)}) * 0.5);
      #endif
      // small pits
      vec2 pc = floor(gp * 9.0 + bo); float pd = length(fract(gp * 9.0 + bo) - 0.5);
      #if !defined(RELIEF) && !defined(FRESH)
        c *= 1.0 - 0.4 * step(0.86, h2(pc)) * smoothstep(0.16, 0.03, pd) * (1.0 - smoothstep(0.003, 0.01, fw));
      #endif
      vec3 latN = vec3(0.0);
      #ifdef LAT
        // the beasts' locks, collar and mane on the lattice the mesh carries (as the gate's colossi, gate-stone.js)
        if (vLat.z > 0.0 && vLat.w > 0.5) {
          float kind = floor(vLat.w + 0.5), d0, d1, vis = 1.0 - smoothstep(0.015, 0.042, fw), edge = smoothstep(0.0, 0.08, vLat.z);
          vec2 q = vLat.xy; float H = latH(q, kind, d0);
          vec3 sx = dFdx(vWp), sy = dFdy(vWp), r1 = cross(sy, Ng), r2 = cross(Ng, sx); float det = dot(sx, r1);
          vec3 gr = sign(det) * ((latH(q + dFdx(q), kind, d1) - H) * r1 + (latH(q + dFdy(q), kind, d1) - H) * r2) * 0.022 / max(abs(det), 1e-9);
          latN = gr * min(1.0, 2.2 / max(length(gr), 1e-4)) * vis * edge;
          c *= mix(1.0, mix(0.82, mix(0.42, 1.08, smoothstep(0.0, 0.75, H)), vis), edge);
        }
      #endif
      diffuseColor.rgb *= c * aTone * 1.85;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec2 g = vec2(0.0);
        float e2 = 0.12;
        float q0 = n3.r + n2.g * 0.6;
        float qu = NZ(RA * (gp + vec2(e2, 0.0)) * 0.55 + 0.77 + bo, 0.55).r + NZ(RB * (gp + vec2(e2, 0.0)) * 0.12 + 0.31 + bo * 0.05, 0.12).g * 0.6;
        float qv = NZ(RA * (gp + vec2(0.0, e2)) * 0.55 + 0.77 + bo, 0.55).r + NZ(RB * (gp + vec2(0.0, e2)) * 0.12 + 0.31 + bo * 0.05, 0.12).g * 0.6;
        g += vec2(qu - q0, qv - q0) / e2 * (0.06 + 0.1 * clamp(vK, 0.0, 1.0)) * (1.0 - smoothstep(0.03, 0.12, fw));
        vec3 Nw = normalize(Ng - T0 * g.x - B0 * g.y - latN);
        #ifdef RELIEF
          // the atlas slope is per unit of uv: one uv unit is ATLAS_M metres along and ATLAS_M up
          vec3 Fn = Ng;
          #ifdef SCULPT
            Fn = normalize(vFn);
          #endif
          vec3 Tw = normalize(vT - Fn * dot(vT, Fn)), Bw = normalize(vec3(0.0, 1.0, 0.0) - Fn * Fn.y);
          vec2 rg = relG * vSc * ${(opts.depth ?? 0.05).toFixed(3)} / vec2(${(opts.atlasMx ?? 8).toFixed(2)}, ${(opts.atlasM ?? 8).toFixed(2)});
          rg *= 1.0 - 0.6 * smoothstep(0.01, 0.06, fw);   // far off the carving's fine slope fades (its mips already soften it)
          Nw = normalize(Nw - Tw * rg.x - Bw * rg.y);
          #ifdef SCULPT
            if (vDu.z != 0.0) { float lx = length(vFx), ly = length(vFy); Nw = normalize(Nw - vFx / (lx * lx) * detG.x - vFy / (ly * ly) * detG.y); }
          #endif
          // the carving's own shadow from the sun (the key light, the first directional): march from this point toward
          // the light over the atlas; any higher part of the relief between casts the crisp shadow line of the cut
          #if NUM_DIR_LIGHTS > 0
          if (fw < 0.03) {
            vec3 Lw = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
            float lt = dot(Lw, Tw), lb = dot(Lw, Bw), ln = dot(Lw, Fn), lh = length(vec2(lt, lb));
            if (ln > 0.0 && lh > 1e-3) {
              const float DEP = ${(opts.depth ?? 0.05).toFixed(3)};
              float k = ln / lh, h0 = relH * DEP, tmax = min(0.3, max(0.0, DEP * 0.97 - h0) / k);
              vec2 d2 = vec2(lt, lb) / lh * vSc / vec2(${(opts.atlasMx ?? 8).toFixed(2)}, ${(opts.atlasM ?? 8).toFixed(2)});
              float lod = log2(max(fw * 256.0 * vSc, 1e-3)), occ = 0.0;
              for (int i = 1; i <= 12; i++) {
                float t = tmax * (float(i) - 0.5) / 12.0;
                float hs = textureLod(aAtlas, vUv + d2 * t, lod).r * DEP;
                #ifdef SCULPT
                  // a mesh: its own height differs from the atlas' by a few mm at the cuts; only a clear rise shadows it
                  if (i > 1) occ = max(occ, smoothstep(0.0018, 0.0042, hs - h0 - k * t));
                #else
                  occ = max(occ, smoothstep(0.0005, 0.002, hs - h0 - k * t));
                #endif
              }
              #ifdef SCULPT
                if (vDu.z < 0.0) occ *= 0.0;   // pass 5c: the head part is finer than the atlas (3.9 mm): its texels drew steps on the crown's reeds
              #endif
              ssh = 1.0 - occ * (1.0 - smoothstep(0.012, 0.03, fw));
            }
          }
          #endif
        #endif
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
      }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #ifdef LAT
          { float ko = 1.0 - clamp(vOcc, 0.0, 1.0); reflectedLight.indirectDiffuse *= ko; reflectedLight.indirectSpecular *= ko; reflectedLight.directDiffuse *= mix(0.6, 1.0, ko); }
        #endif
        reflectedLight.directDiffuse *= mix(1.0, ssh, 0.92); reflectedLight.directSpecular *= ssh;
        if (lampK > 0.001) {
          vec3 Nw2 = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
          reflectedLight.directDiffuse += material.diffuseColor * aLampCol * apaLamps(vWp, Nw2) * lampK;
        }`);
  };
  m.defines = mode === 'relief' ? { RELIEF: 1 } : {};
  if (opts.cyl) m.defines.CYL = 1;
  if (opts.lat) m.defines.LAT = 1;
  if (opts.hole) m.defines.HOLE = 1;
  if (opts.fresh) m.defines.FRESH = 1;
  if (opts.sculpt) { m.defines.SCULPT = 1; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }
  m.customProgramCacheKey = () => 'apa-' + mode + (opts.footY ?? 0) + (opts.depth ?? 0.05) + (opts.cyl ? 'c' : '') + (opts.hole ? 'h' : '') + (opts.sculpt ? 's' : '') + (opts.fresh ? 'f' : '') + (opts.lat ? 'l' : '');
  m.userData.u = u;
  // the complete state: the hall's roof shade, the braziers, the moon and the fill (apaComplete below)
  return opts.fresh ? apaComplete(m, { fill: 0.11 }) : m;
}

// ------------------------------------------------------------------ the complete state (as built): light under the roof
// The hall as built is roofed (apadana-hall.js): its inside and the porticoes see the sun only where a ray toward it
// leaves through a doorway or between the porticoes' columns before it meets the ceiling, and the sky only through
// those openings. The scene's shadow map does not reach the whole Apadana from the default view's light box, so this
// is worked out in the shader from the plan (Apadana frame: u east, v south, h over the floor; APA in apadana-plan.js):
// the hall inside 30.25 m from the centre, its walls to 35.57, the porticoes out to 55.0 under the roof, the ceiling
// (the joists' underside) at 19.15 m; doorways N (u ±8.65, 4.6 m), E and W (v 0, 5.3 m) to 10.6 m, the south ones
// into the storerooms. vec2(sun, sky) visibility.
export const APA_ROOF_GLSL = /* glsl */`
  const float HALL_GAIN = 2.6;
  const float AR_C = 0.9335804, AR_S = 0.3583679, AR_HI = 30.25, AR_HO = 35.57, AR_RE = 55.0, AR_CEIL = 19.15, AR_ROOF = 20.65, AR_DOOR = 10.6;
  vec3 arLoc(vec3 P) { return vec3(P.x * AR_C - P.z * AR_S - 47.4, P.y - ${'$'}{FLOOR}, P.x * AR_S + P.z * AR_C - 123.0); }
  vec3 arDir(vec3 d) { return vec3(d.x * AR_C - d.z * AR_S, d.y, d.x * AR_S + d.z * AR_C); }
  // the columns in the sun's way: from p along d (up to a horizontal reach t1) past a grid of nu x nv shafts, 1 clear
  float arCols(vec2 p, vec2 dn, float t1, vec2 c) {
    vec2 w = c - p; float t = dot(w, dn); if (t < 0.85 || t > t1) return 1.0;
    float q = abs(w.x * dn.y - w.y * dn.x); return smoothstep(0.74 - 0.006 * t, 0.78 + 0.006 * t, q);
  }
  float arHallCols(vec3 p, vec3 d, float t1) {
    float hl = length(d.xz), s = 1.0; vec2 dn = d.xz / max(hl, 1e-4);
    for (int i = 0; i < 6; i++) for (int j = 0; j < 6; j++) s *= arCols(p.xz, dn, t1 * hl, (vec2(float(i), float(j)) - 2.5) * 8.65);
    return s;
  }
  float arPortCols(vec3 p, vec3 d) {
    float hl = length(d.xz), s = 1.0; vec2 dn = d.xz / max(hl, 1e-4); bool ax = abs(p.z) > abs(p.x); float sg = sign(ax ? p.z : p.x);
    for (int i = 0; i < 6; i++) for (int k = 0; k < 2; k++) { float a = (float(i) - 2.5) * 8.65, o = sg * (k == 0 ? 44.1 : 52.75); s *= arCols(p.xz, dn, 40.0, ax ? vec2(a, o) : vec2(o, a)); }
    return s;
  }
  // is the wall open at (al along it, y up): the doorways and the windows (DOOR_SPEC, WIN_SPEC in apadana-plan.js)
  bool arOpen(bool sU, float s, float al, float y) {
    if (!sU && s > 0.0) return false;
    float k = floor(abs(al) / 8.65 + 0.5), o = abs(abs(al) - k * 8.65);
    if (k == (sU ? 0.0 : 1.0)) return y < AR_DOOR && o < (sU ? 2.65 : 2.3);
    return k < 3.5 && o < 1.05 && y > 1.1 && y < 5.0;
  }
  ${'$'}{HALL_LIGHT}
  // through the portico from a point q on its inner face (or in it) along d, s the outward sign on axis ax (0 u, 1 v)
  float arPortico(vec3 q, vec3 d, float tR) {
    // the outward axis: the larger of |u|, |v| beyond the hall's wall
    bool ax = abs(q.z) > abs(q.x);
    float o = ax ? q.z : q.x, dO = ax ? d.z : d.x, s = sign(o);
    if (dO * s <= 0.0) return 0.0;                                   // back toward the hall's wall
    float tO = (s * AR_RE - o) / dO;
    float al = (ax ? q.x + d.x * tO : q.z + d.z * tO);
    if (abs(al) > AR_HO) {                                           // meets a tower's face first
      float dA = ax ? d.x : d.z, tT = (sign(dA) * AR_HO - (ax ? q.x : q.z)) / dA;
      return tT < tO && tR > tT ? 0.0 : (tR > tO ? 1.0 : 0.0);
    }
    return tR > tO ? 1.0 : 0.0;
  }
  vec2 apaRoof(vec3 P, vec3 Lw) {
    vec3 p = arLoc(P), d = arDir(Lw);
    float au = abs(p.x), av = abs(p.z);
    if (p.y < 4.2 && p.y > -0.1 && ((au > 30.2 && av > 30.2 && max(au, av) < 54.6) || (p.z > 35.7 && p.z < 54.6 && au < 30.2))) return vec2(0.0, 0.62);   // the rooms in the towers and the stores
    if (p.y > AR_ROOF - 0.02 || max(au, av) > AR_RE || (au > AR_HO && av > AR_HO) || p.z > AR_HO) return vec2(1.0);
    bool hall = au < AR_HO && av < AR_HO;
    float tR = d.y > 0.01 ? max(AR_CEIL - p.y, 0.0) / d.y : 1e6, sun = 0.0;
    // the sky: dim in the hall (more near the doorways), the porticoes brighter toward their open side
    float sky;
    if (hall) {
      float dd = min(min(length(vec2(abs(p.x) - 8.65, p.z + AR_HI)), length(vec2(p.z, abs(p.x) - AR_HI))), 99.0);
      sky = au > AR_HI + 0.02 || av > AR_HI + 0.02 ? 0.85 : 0.42 + 0.3 * exp(-dd / 9.0);   // the bounce of all the room; the light of each opening is hallCube's
      float tu = abs(d.x) > 1e-4 ? (sign(d.x) * AR_HI - p.x) / d.x : 1e6, tv = abs(d.z) > 1e-4 ? (sign(d.z) * AR_HI - p.z) / d.z : 1e6;
      if (au > AR_HI + 0.02 || av > AR_HI + 0.02) { // in the wall's thickness (a doorway's reveal): straight out
        tu = abs(d.x) > 1e-4 ? (sign(d.x) * AR_HO - p.x) / d.x : 1e6; tv = abs(d.z) > 1e-4 ? (sign(d.z) * AR_HO - p.z) / d.z : 1e6; }
      float tS = max(min(tu, tv), 0.0);
      if (d.y > 0.0 && tR > tS) {
        vec3 q = p + d * tS; bool sU = tu < tv; float s = sU ? sign(d.x) : sign(d.z), al = sU ? q.z : q.x;
        bool door = arOpen(sU, s, al, q.y);
        if (door) { float tW = sU ? (s * AR_HO - q.x) / d.x : (s * AR_HO - q.z) / d.z; vec3 q2 = q + d * max(tW, 0.0);
          sun = arOpen(sU, s, sU ? q2.z : q2.x, q2.y) ? arPortico(q2, d, tR - tS - max(tW, 0.0)) : 0.0;
          if (sun > 0.0) sun *= arHallCols(p, d, tS) * arPortCols(q2, d); }
      }
    } else {
      float o = au > av ? au : av; sky = mix(0.62, 0.95, smoothstep(AR_HO, AR_RE, o));
      if (d.y > 0.0) { sun = arPortico(p, d, tR); if (sun > 0.0) sun *= arPortCols(p, d); }
    }
    return vec2(sun, sky);
  }`;

// wraps a complete-state material: the roof shade (APA_ROOF_GLSL) on the sun, sky and fill, the braziers (apaLampU,
// set by apadana-ground.js in the complete state) and, unless it has them, the complete state's moon and fill
// (complete-light.js). Works on any MeshStandardMaterial whose fragment shader has vWp and vWn (world).
export function apaComplete(m, { fill = 0.05, light = true, plaster = false } = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    if (light && !sh.fragmentShader.includes('vec3 torchLight(')) { Object.assign(sh.uniforms, torchU); sh.fragmentShader = completeLight(sh.fragmentShader, { fill }); }
    const lamps = !sh.fragmentShader.includes('vec3 apaLamps(');
    Object.assign(sh.uniforms, apaLampU, { aFireK: lampU.lampK }, hallLight());   // (its own name: a fresh stone keeps lampK 0, no floodlit wash)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      ${APA_ROOF_GLSL.replace('${FLOOR}', APA_FLOOR.toFixed(3)).replace('${HALL_LIGHT}', HALL_LIGHT_GLSL)}
      float gArSky = 1.0; uniform float aFireK;
      ${lamps ? `uniform vec4 aLampP[${NLAMP}]; uniform vec4 aLampD[${NLAMP}]; uniform vec3 aLampCol;
      vec3 apaLamps(vec3 P, vec3 Nw) { vec3 acc = vec3(0.0);
        for (int i = 0; i < ${NLAMP}; i++) { vec4 L = aLampP[i]; if (L.w <= 0.0) continue; vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.5); vec3 l = d * inversesqrt(r2);
          if (aLampD[i].w < -1.5) { acc += L.w * max(dot(Nw, l), 0.0) / (r2 + 6.0) * (1.0 - smoothstep(144.0, 576.0, r2)); continue; }
          float cone = smoothstep(aLampD[i].w, aLampD[i].w + 0.22, dot(-l, normalize(aLampD[i].xyz))); acc += L.w * cone * max(dot(Nw, l), 0.0) * inversesqrt(r2); }
        return acc; }` : ''}`)
      // the fill and the moon under the roof only through its openings (completeLight's terms)
      .replace('* cFill * (1.0 - nk)', '* cFill * gArSky * (1.0 - nk)').replace('* nk * (0.75 + 0.25', '* nk * gArSky * gArSky * gArSky * (0.75 + 0.25')   // the moon reaches in less than the day's sky
      // the stair's torches and the gate's lamps reach 24 m: not worked out where the Apadana lies beyond them
      .replace('if (nk > 0.01) reflectedLight.directDiffuse', 'if (nk > 0.01 && arLoc(vWp).x < -28.0) reflectedLight.directDiffuse')
      .replace('if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * gateLamps', 'if (lampK > 0.001 && arLoc(vWp).z < -76.0) reflectedLight.directDiffuse += material.diffuseColor * lampCol * gateLamps')
      // plaster: this building's own finish coat, a greenish grey (the report: walls and floors alike), a shade paler
      // where the sun and rain have been at it outside
      .replace(/float inner = [^;]*;/, plaster ? 'vec3 arP = arLoc(vWp); float inner = step(max(abs(arP.x), abs(arP.z)), AR_HI + 0.03) * step(arP.y, AR_ROOF);' : '$&')
      .replace('vec3(0.80, 0.765, 0.70)', plaster ? 'vec3(0.66, 0.635, 0.545)' : 'vec3(0.80, 0.765, 0.70)').replace('vec3(0.55, 0.25, 0.17)', plaster ? 'vec3(0.60, 0.575, 0.485)' : 'vec3(0.55, 0.25, 0.17)')
      .replace('vec3(0.74, 0.67, 0.56), thin * 0.28', plaster ? 'vec3(0.62, 0.56, 0.45), thin * 0.4' : 'vec3(0.74, 0.67, 0.56), thin * 0.28')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec2 ar = vec2(1.0);
          #if NUM_DIR_LIGHTS > 0
            ar = apaRoof(vWp + normalize(vWn) * 0.06, normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz));   // off the face a little: a point on a wall's face is on the side it looks to
          #endif
          gArSky = ar.y; reflectedLight.directDiffuse *= ar.x; reflectedLight.directSpecular *= ar.x;
          reflectedLight.indirectDiffuse *= ar.y; reflectedLight.indirectSpecular *= ar.y;
          // the daylight of the doorways and windows (hallCube), as an eye used to the room's dimness sees it
          vec3 pH = arLoc(vWp);
          // under the porticoes: the sunlit court's and floor's light thrown up and in, from the open side
          { float aM = max(abs(pH.x), abs(pH.z)), pk = step(AR_HI + 0.1, aM) * step(aM, AR_RE) * step(pH.y, AR_ROOF) * step(min(abs(pH.x), abs(pH.z)), AR_HO + 0.1) * step(pH.z, AR_HO);
            if (pk > 0.0) { vec3 nP = arDir(normalize((vec4(normal, 0.0) * viewMatrix).xyz)); float op = abs(pH.z) > abs(pH.x) ? nP.z * sign(pH.z) : nP.x * sign(pH.x);
              reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1.0, 0.92, 0.8) * (0.1 + 0.13 * max(op, 0.0) + 0.05 * max(-nP.y, 0.0)) * (1.0 - clamp(aFireK / 0.95, 0.0, 1.0)); } }
          if (max(abs(pH.x), abs(pH.z)) < AR_HI + 0.1 && pH.y < AR_ROOF) { vec3 nH = arDir(normalize((vec4(normal, 0.0) * viewMatrix).xyz));
            reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1.0, 0.95, 0.87) * hallCube(pH + nH * 0.5, nH) * HALL_GAIN * (1.0 - 0.94 * clamp(aFireK / 0.95, 0.0, 1.0)); } }`)
      // the fires come after the night's cooling of colour (completeLight), so their light stays warm
      .replace('#include <aomap_fragment>', `
        // the fires' light thrown back by floor, columns and ceiling: under the roof only, so nothing there is pure black at night
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1.0, 0.66, 0.42) * 0.13 * mix(1.0, 0.5, smoothstep(1.0, 17.0, arLoc(vWp).y)) * (1.0 - gArSky) * aFireK;
        ${lamps ? 'if (aFireK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * aLampCol * apaLamps(vWp, normalize(vWn)) * aFireK;' : ''}
        #include <aomap_fragment>`);
  };
  m.customProgramCacheKey = () => (key ? key.call(m) : '') + '-apaC' + (plaster ? 'p' : '');
  return m;
}
