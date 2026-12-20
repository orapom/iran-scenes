// The ground and the modern fittings at the Gate of All Nations, all procedural: the gravel and packed earth of the
// floor and the forecourt, the restored mud-brick footings of the lost walls (straw-tempered mud plaster, tan, cracked,
// eroded at the edges), the timber boardwalk (planks across the way, grey-weathered), the glass screens round the
// colossi's plinths on steel posts. Each takes the gate's floodlights at night.
import { MeshStandardMaterial, Color } from 'three';
import { noiseTex, lampU } from './stone.js';
import { gateLampU, GATE_LAMP_GLSL } from './gate-stone.js';

const HEAD = `uniform sampler2D nTex; varying vec3 vWp; varying vec3 vOp; varying vec3 vWn;
  float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  vec4 NZ(vec2 p) { return texture2D(nTex, p); }`;

// mode: 'gravel' | 'mud' | 'deck' | 'steel'
export function gateGroundMaterial(mode, params = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ...params });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { nTex: { value: noiseTex() } }, lampU, gateLampU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vOp; varying vec3 vWn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w4 = vec4(transformed, 1.0); vec3 nn = objectNormal;
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4; nn = mat3(instanceMatrix) * nn;
      #endif
        vWp = (modelMatrix * w4).xyz; vOp = w4.xyz; vWn = normalize(mat3(modelMatrix) * nn); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + GATE_LAMP_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fw = max(length(fwidth(vWp)), 1e-4), nearK = 1.0 - smoothstep(0.003, 0.02, fw);
      vec2 p = vOp.xz; vec3 c = vec3(0.6); float rough = 1.0; vec2 bump = vec2(0.0);
      ${mode === 'gravel' ? `
        // pale grey-buff gravel over packed earth, trodden darker along the ways, stones of two sizes close up
        { vec4 a = NZ(p * 0.03), b = NZ(p * 0.13 + 0.3), d = NZ(p * 0.6 + 0.7);
          c = vec3(0.67, 0.655, 0.62) * (0.9 + 0.2 * a.r) ;   // pass 3: greyer, as in the photos from the S and E
          c = mix(c, vec3(0.58, 0.52, 0.44), smoothstep(0.45, 0.75, a.g * 0.6 + b.r * 0.4) * 0.6);     // earth showing
          c *= 0.92 + 0.16 * b.b;
          // mid-distance grain: speckle of the gravel, fading into its average tone far off
          { float midK = 1.0 - smoothstep(0.02, 0.12, fw); c *= 1.0 + (NZ(p * 2.3 + 0.17).r - 0.5) * 0.22 * midK + (d.g - 0.5) * 0.18 * midK; }
          vec2 q = p * 14.0, cell = floor(q), f = fract(q) - 0.5 - (vec2(h2(cell), h2(cell + 3.1)) - 0.5) * 0.5;
          float r = length(f), st = smoothstep(0.42, 0.25, r), sh = h2(cell + 7.7);
          vec3 sc = mix(vec3(0.8, 0.78, 0.74), mix(vec3(0.55, 0.53, 0.5), vec3(0.72, 0.62, 0.5), step(0.6, sh)), step(0.45, sh));
          c = mix(c, sc, st * nearK * 0.7); c *= 1.0 - 0.25 * (1.0 - st) * nearK * smoothstep(0.3, 0.5, r);
          bump = f * st * 1.5 * nearK;
          // patches of coarser stone and of bare packed earth, scuffed tracks, the gravel thinning in drifts
          { vec4 e = NZ(p * 0.07 + 0.55), k = NZ(p * 0.21 + 0.13);
            float coarse = smoothstep(0.55, 0.75, e.r * 0.7 + k.g * 0.3);
            vec2 q2 = p * 4.5, c2 = floor(q2), f2 = fract(q2) - 0.5 - (vec2(h2(c2 + 1.9), h2(c2 + 4.4)) - 0.5) * 0.6;
            float s2 = smoothstep(0.38, 0.22, length(f2)) * step(0.55, h2(c2 + 9.1)) * coarse;
            c = mix(c, vec3(0.74, 0.71, 0.66) * (0.85 + 0.3 * h2(c2)), s2 * 0.8); c *= 1.0 - 0.3 * coarse * (1.0 - smoothstep(0.2, 0.45, length(f2))) * step(0.55, h2(c2 + 9.1)) * (1.0 - s2);
            bump += f2 * s2 * 1.2;
            float bare = smoothstep(0.6, 0.8, e.b * 0.6 + k.r * 0.4);
            c = mix(c, vec3(0.62, 0.56, 0.48) * (0.92 + 0.12 * k.b), bare * 0.4);
            c *= 0.9 + 0.12 * smoothstep(0.3, 0.7, NZ(p * vec2(0.02, 0.09) + 0.8).g); } }` : ''}
      ${mode === 'mud' ? `
        // straw-tempered mud plaster: tan, a little pink, eroded softer at the top edge, hairline cracks, straw flecks
        { vec2 q = abs(vWn.y) > 0.6 ? vWp.xz : vec2(dot(vWp.xz, normalize(vec2(-vWn.z, vWn.x))), vWp.y);
          vec4 a = NZ(q * 0.05), b = NZ(q * 0.27 + 0.4), d = NZ(q * 1.3);
          c = vec3(0.71, 0.58, 0.44) * (0.9 + 0.18 * a.r) * (0.94 + 0.12 * b.g);
          c = mix(c, vec3(0.62, 0.5, 0.38), smoothstep(0.55, 0.8, a.b) * 0.5);
          float crk = 1.0 - smoothstep(0.0, 0.012 + fw, abs(NZ(q * vec2(0.3, 0.45) + 0.2).g - 0.5));
          c *= 1.0 - 0.35 * crk * smoothstep(0.5, 0.7, b.r) * nearK;
          float straw = step(0.93, h2(floor(q * vec2(60.0, 90.0)))) * nearK; c = mix(c, vec3(0.85, 0.74, 0.5), straw * 0.5);
          c *= 0.97 + 0.06 * d.r;
          bump = (vec2(d.g, d.b) - 0.5) * 0.25 * nearK; }` : ''}
      ${mode === 'deck' ? `
        // planks laid across the way (aligned in the deck's own frame: vOp.x along, vOp.z across), weathered grey-brown,
        // dark gaps, the grain along each plank, the trodden middle paler
        { float along = vOp.x, across = vOp.z; float pk = along / 0.145, pi = floor(pk), pf = fract(pk);
          float rnd = h2(vec2(pi, 3.0)); vec4 g = NZ(vec2(across * 0.5 + rnd * 9.0, pi * 0.37));
          c = mix(vec3(0.52, 0.46, 0.38), vec3(0.62, 0.58, 0.52), rnd * 0.6 + g.r * 0.4) * (0.9 + 0.15 * NZ(vec2(across * 3.0, pi * 0.71 + pf * 0.05)).g);
          float gap = 1.0 - smoothstep(0.0, 0.06 + fw * 2.0, min(pf, 1.0 - pf)), gapK = 1.0 - smoothstep(0.006, 0.03, fw);
          c *= mix(0.93, 1.0 - 0.5 * gap, gapK);   // far off the gaps blend into a slightly darker tone c *= 1.0 + 0.08 * (1.0 - smoothstep(0.5, 1.4, abs(across)));
          if (abs(vWn.y) < 0.5) c *= 0.7;
          rough = 0.85; }` : ''}
      ${mode === 'steel' ? `c = vec3(0.32, 0.33, 0.34); rough = 0.5;` : ''}
      diffuseColor.rgb *= c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 Nw = normalize(vWn); if (abs(Nw.y) > 0.6) Nw = normalize(Nw + vec3(bump.x, 0.0, bump.y) * 0.6);
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * gateLamps(vWp, normalize(vWn)) * lampK;`);
  };
  m.customProgramCacheKey = () => 'gate-ground-' + mode;
  return m;
}

// glass screens: thin, a little green at the edges, reflecting the sky
export function glassMaterial() {
  return new MeshStandardMaterial({ color: new Color(0.75, 0.82, 0.8), roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
}
