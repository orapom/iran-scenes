// The masonry of the ruins. aKind: 0 rubble (rounded field stones in thick lime mortar), 1 the west iwan's rubble with
// patches of Ilkhanid brick facing low down, 2 earth: mud caps and heaps gone to soil, 3 fired brick, 4 dressed blocks of
// travertine (the gates), 5 square brick paving, 6 the council hall's modern roof. Coordinates come with the vertices
// (wall.js); relief from the masonry's own height map, rain streaks from the broken tops, damp at the foot.
import { MeshStandardMaterial } from 'three';
import { addUniforms, hazeFrag, HEAD } from './shade.js';
import { MASONRY_M, BRICK_M } from './textures.js';
import { shared } from './context.js';

export const meta = { id: 'takht-e-soleyman/stone', name: { fa: 'مصالح دیوارها', en: 'Masonry of the ruins' }, kind: 'material', place: 'takht-e-soleyman', made: 'code',
  sources: ['places/takht-e-soleyman/NOTES.md#masonry'] };

export function stoneMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  const X = { uMas: { value: tex.masonry.map }, uMasN: { value: tex.masonry.normal }, uBri: { value: tex.brick.map }, uBriN: { value: tex.brick.normal }, uDetail: { value: tex.detail } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, X);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aKind; attribute float aCav; attribute vec2 aUV; attribute vec3 aTan; varying float vKind; varying float vCav; varying vec3 vP; varying vec3 vN; varying vec2 vUV; varying vec3 vT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = aKind; vCav = aCav; vP = position; vN = normal; vUV = aUV; vT = aTan;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uMas, uMasN, uBri, uBriN, uDetail; varying float vKind; varying float vCav; varying vec3 vP; varying vec3 vN; varying vec2 vUV; varying vec3 vT;
        vec3 gNs; float gRough;
        // squared stones or paving bricks of a size, in broken joints: x the joint, y a tone per piece
        vec2 pieces(vec2 q, vec2 size, float joint, float bond, float wob) {
          q += wob; float r = floor(q.y / size.y); float len = size.x * (0.8 + 0.4 * fract(sin(r * 12.9) * 43.7) * step(0.3, bond)); q.x += bond * fract(r * 0.5 + 0.13 * r) * len;
          vec2 f = fract(q / vec2(len, size.y)), e = min(f, 1.0 - f) * vec2(len, size.y); float w = fwidth(vUV.x) + fwidth(vUV.y);
          return vec2((1.0 - smoothstep(joint, joint + 0.012 + w * 0.7, min(e.x, e.y))) / (1.0 + w * 12.0), fract(sin(dot(vec2(floor(q.x / len), r), vec2(127.1, 311.7))) * 43758.5));
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 N = normalize(vN), P = vP; float k = floor(vKind + 0.5), top = step(0.5, vT.z);
          float isIw = float(k == 1.0), earthK = float(k == 2.0), isBr = float(k == 3.0), isAsh = float(k == 4.0), isPave = float(k == 5.0), isRoof = float(k == 6.0);
          float dist = length(vViewPosition), far = smoothstep(35.0, 170.0, dist);
          vec4 A = texture2D(uDetail, vUV * 0.06 + P.xz * 0.004), D = texture2D(uDetail, vUV * 0.55 + 0.4);
          vec2 uvM = vUV / ${MASONRY_M.toFixed(1)}, uvB = vUV / ${BRICK_M.toFixed(1)};
          vec4 M = texture2D(uMas, uvM), Bm = texture2D(uBri, uvB);
          if (isAsh + isPave > 0.5) { vec2 pc = pieces(vUV, isAsh > 0.5 ? vec2(0.85, 0.46) : vec2(0.40, 0.40), 0.006, isAsh > 0.5 ? 0.9 : 0.0, (D.r - 0.5) * 0.05); Bm = vec4(0.35 + 0.4 * D.r, pc.x, pc.y, 0.5); }
          // brick on the iwan: low on the walls, in big torn patches
          float bp = clamp(isBr + isAsh + isPave + isIw * smoothstep(0.47, 0.53, A.a + 0.05 * D.r - 0.025) * (1.0 - smoothstep(3.5, 6.0, P.y - 1.3 + A.g * 2.0)) * (1.0 - smoothstep(0.1, 0.3, vCav)) * (1.0 - top), 0.0, 1.0);
          // field stones: buff, rose-brown, grey and a few pale ones
          vec3 st = mix(vec3(0.70, 0.63, 0.55), vec3(0.65, 0.565, 0.495), smoothstep(0.25, 0.6, M.b));
          st = mix(st, vec3(0.62, 0.595, 0.56), smoothstep(0.66, 0.74, M.b));
          st = mix(st, vec3(0.78, 0.72, 0.64), smoothstep(0.88, 0.94, M.b));
          st *= 0.82 + 0.28 * M.r;
          vec3 mortar = vec3(0.665, 0.60, 0.525) * (0.84 + 0.26 * D.r);
          vec3 c = mix(st, mortar, M.g * mix(0.9, 0.55, far));
          c *= 1.0 - 0.2 * M.g * (1.0 - 0.7 * far) * (1.0 - top);         // the joints lie back in shade
          // fired brick: tan to rose, thin pale joints, edges worn; dressed blocks: cream and grey travertine, pitted
          vec3 br = mix(vec3(0.645, 0.525, 0.435), vec3(0.71, 0.605, 0.505), Bm.b) * (0.82 + 0.3 * Bm.r);
          br = mix(br, vec3(0.66, 0.59, 0.51), Bm.g * 0.75);
          vec3 as = mix(vec3(0.71, 0.64, 0.53), vec3(0.62, 0.575, 0.50), Bm.b) * (0.8 + 0.3 * D.r) * (1.0 - 0.25 * smoothstep(0.5, 0.9, D.b));
          as = mix(as, vec3(0.42, 0.37, 0.31), Bm.g * 0.75);
          br = mix(br, as, isAsh);
          br = mix(br, mix(vec3(0.62, 0.53, 0.45), vec3(0.68, 0.60, 0.51), Bm.b) * (0.82 + 0.28 * D.r) * (1.0 - 0.22 * Bm.g), isPave);
          br = mix(br, vec3(0.60, 0.525, 0.44), isPave * smoothstep(0.45, 0.7, A.a) * 0.6);
          c = mix(c, br, bp);
          // mud caps and heaps: brown earth, straw-flecked, stones poking out
          vec3 ea = mix(vec3(0.605, 0.525, 0.44), vec3(0.68, 0.60, 0.51), A.a) * (0.82 + 0.3 * D.r);
          ea = mix(ea, st, smoothstep(0.72, 0.9, M.a) * smoothstep(0.5, 0.75, A.r) * 0.5);
          c = mix(c, ea, earthK);
          c = mix(c, vec3(0.36, 0.33, 0.31), isRoof);
          float hard = 1.0 - isRoof;
          // the torn core browner; rain streaks; patches of tone; dust on tops, damp and salt at the foot
          c = mix(c, c * vec3(0.86, 0.82, 0.77), clamp(vCav, 0.0, 1.0) * 0.6 * hard);
          float streak = smoothstep(0.55, 0.85, texture2D(uDetail, vec2(vUV.x * 0.25, P.y * 0.012)).g) * (1.0 - top) * (1.0 - earthK);
          c *= 1.0 - 0.15 * streak * hard;
          c *= 0.86 + 0.28 * A.a;
          c = mix(c, c * vec3(1.05, 1.0, 0.93) + 0.02, top * (1.0 - isPave) * hard * 0.5);
          float foot = (1.0 - smoothstep(0.0, 1.1 + A.r, P.y - 1.5)) * (1.0 - top);
          c = mix(c, c * vec3(0.82, 0.77, 0.71), foot * 0.6 * hard);
          if (vCav > 1.5) c = vec3(0.10, 0.08, 0.065);
          diffuseColor.rgb = lin(c);
          gRough = 0.95 - 0.4 * isRoof;
          vec3 nm = mix(texture2D(uMasN, uvM).xyz, texture2D(uBriN, uvB).xyz, bp) * 2.0 - 1.0;
          nm.xy *= mix(1.0, 0.45, far) * (1.0 - earthK * 0.8) * (1.0 - isRoof) * (1.0 - isPave) * (1.0 - isAsh);
          vec3 T = normalize(vec3(vT.x, 0.0, vT.y)), Bt = mix(vec3(0.0, 1.0, 0.0), vec3(-T.z, 0.0, T.x), top);
          vec3 dn = (vec3(D.r, texture2D(uDetail, vUV * 0.55 + vec2(0.41, 0.4)).r, 0.0) - vec3(texture2D(uDetail, vUV * 0.55 + vec2(0.39, 0.4)).r, texture2D(uDetail, vUV * 0.55 + vec2(0.4, 0.39)).r, 0.0)) * (1.0 - far) * 0.9;
          gNs = normalize(N * nm.z + T * (nm.x * 1.25 - dn.x) + Bt * (nm.y * 1.25 - dn.y));
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mat3(viewMatrix) * (uRotM * gNs));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * lampLight(vP, normalize(gNs));'));
  };
  m.customProgramCacheKey = () => 'takht-stone2';
  return m;
}
export function build(ctx) { return shared(ctx).stone; }
