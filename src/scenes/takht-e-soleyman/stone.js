// The masonry of the ruins: Sasanian rubble (split stones of every size in rough courses, thick lime mortar weathered
// back from the joints), patches of Ilkhanid fired brick on the iwan, heaps of fallen rubble gone to earth, the
// modern shelter's brick walls and dark roof. Projected in site space along each face (courses stay level on every
// wall), relief from the masonry's own height map, rain streaks from the broken tops, damp at the foot, dust on the
// ledges. aKind: 0 rubble, 1 rubble with brick facing, 2 fallen heap, 3 shelter wall, 4 shelter roof.
import { MeshStandardMaterial, Color } from 'three';
import { addUniforms, HEAD } from './shade.js';
import { MASONRY_M, BRICK_M } from './textures.js';

export function stoneMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const X = { uMas: { value: tex.masonry.map }, uMasN: { value: tex.masonry.normal }, uBri: { value: tex.brick.map }, uBriN: { value: tex.brick.normal }, uDetail: { value: tex.detail } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, X);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aKind; attribute float aCav; varying float vKind; varying float vCav; varying vec3 vP; varying vec3 vN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = aKind; vCav = aCav; vP = position; vN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uMas, uMasN, uBri, uBriN, uDetail; varying float vKind; varying float vCav; varying vec3 vP; varying vec3 vN;
        vec3 gNs; float gRough;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 N = normalize(vN), P = vP;
          vec3 FN = normalize(cross(dFdx(vP), dFdy(vP)));            // the face's own normal: projection stays square to it
          if (dot(FN, N) < 0.0) FN = -FN;
          float side = 1.0 - smoothstep(0.55, 0.8, abs(FN.y));
          vec2 hz = length(FN.xz) > 1e-3 ? normalize(FN.xz) : vec2(1.0, 0.0);
          hz = floor(hz * 4.0 + 0.5) / 4.0; hz = length(hz) > 1e-3 ? normalize(hz) : vec2(1.0, 0.0);
          vec3 T = vec3(-hz.y, 0.0, hz.x);
          vec2 uvS = vec2(dot(P, T), P.y), uvT = P.xz;
          vec2 uv = mix(uvT, uvS, step(0.5, side));
          float kind = vKind;
          float bk = step(0.5, kind) * step(kind, 1.5);
          // which of the iwan's faces still has its brick: big patches
          float bpatch = bk * smoothstep(0.5, 0.62, texture2D(uDetail, P.xy * 0.05 + P.zy * 0.03 + 0.3).a) * (1.0 - smoothstep(0.08, 0.25, vCav));
          vec4 M = texture2D(uMas, uv / ${MASONRY_M.toFixed(1)});
          vec4 Bm = texture2D(uBri, uv / ${BRICK_M.toFixed(1)});
          vec4 A = texture2D(uDetail, uv * 0.07), D = texture2D(uDetail, uv * 0.6 + 0.4);
          // stone tones: buff, ochre, grey and a few brown, each stone its own
          vec3 st = mix(vec3(0.75, 0.67, 0.53), vec3(0.72, 0.6, 0.44), smoothstep(0.3, 0.7, M.b));
          st = mix(st, vec3(0.6, 0.56, 0.5), smoothstep(0.75, 0.95, M.b));
          st = mix(st, vec3(0.5, 0.4, 0.3), smoothstep(0.0, 0.12, 0.12 - M.b) );
          float far = smoothstep(40.0, 160.0, length(vViewPosition));
          st *= 0.82 + 0.3 * M.r;
          vec3 mortar = vec3(0.73, 0.67, 0.57) * (0.86 + 0.2 * D.r);
          vec3 c = mix(st, mortar, M.g * mix(0.85, 0.3, far));
          // brick: pale fired brick, salmon to buff, wide pale joints, worn
          vec3 br = mix(vec3(0.68, 0.5, 0.37), vec3(0.72, 0.6, 0.46), Bm.b) * (0.85 + 0.25 * Bm.r);
          br = mix(br, vec3(0.74, 0.68, 0.58), Bm.g * 0.8);
          c = mix(c, br, bpatch * side);
          // heaps of fallen rubble: earth with stones poking out
          float heap = step(1.5, kind) * step(kind, 2.5);
          vec3 earth = mix(vec3(0.62, 0.52, 0.38), vec3(0.7, 0.6, 0.46), A.a) * (0.85 + 0.25 * D.r);
          earth = mix(earth, st * 0.95, smoothstep(0.55, 0.75, M.a) * 0.6);
          c = mix(c, earth, heap);
          // the modern shelter: buff brick walls, dark roof
          float shel = step(2.5, kind) * step(kind, 3.5), roof = step(3.5, kind);
          c = mix(c, vec3(0.7, 0.6, 0.47) * (0.9 + 0.15 * Bm.r) * mix(1.0, 0.85, Bm.g), shel);
          c = mix(c, vec3(0.32, 0.31, 0.29), roof);
          // the torn core: darker, browner, in its own shade (holes, peeled facing)
          float cv = smoothstep(0.05, 0.9, vCav) * (1.0 - heap) * side;
          c = mix(c, c * vec3(0.78, 0.72, 0.64), cv * 0.7);
          // rain streaks down from the broken tops, damp and salt at the foot, dust lying on ledges and tops
          float streak = smoothstep(0.55, 0.85, texture2D(uDetail, vec2(uv.x * 0.25, P.y * 0.01)).g) * side * (1.0 - heap);
          c *= 1.0 - 0.18 * streak;
          c *= 0.9 + 0.2 * A.a;
          float foot = 1.0 - smoothstep(0.0, 1.4 + A.r, P.y - 0.4);
          c = mix(c, c * vec3(0.8, 0.76, 0.7), foot * 0.5 * (1.0 - roof));
          c = mix(c, vec3(0.74, 0.66, 0.52), (1.0 - side) * 0.35 * (1.0 - roof - shel));
          diffuseColor.rgb = lin(c);
          gRough = mix(0.9, 1.0, M.g);
          // relief: the masonry height map along the face
          vec3 nm = mix(texture2D(uMasN, uv / ${MASONRY_M.toFixed(1)}).xyz, texture2D(uBriN, uv / ${BRICK_M.toFixed(1)}).xyz, bpatch * side) * 2.0 - 1.0;
          nm.xy *= mix(1.0, 0.35, far) * (1.0 - heap * 0.6) * (1.0 - roof) * mix(1.0, 0.4, shel);
          vec3 Tt = mix(vec3(1.0, 0.0, 0.0), T, step(0.5, side)), Bt = mix(vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), step(0.5, side));
          gNs = normalize(N * nm.z + Tt * nm.x * 1.4 + Bt * nm.y * 1.4);
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(mat3(viewMatrix) * (uRotM * gNs));
        #ifdef DOUBLE_SIDED
          normal *= faceDirection;
        #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * lampLight(vP, normalize(gNs));`);
  };
  m.customProgramCacheKey = () => 'takht-stone';
  return m;
}
