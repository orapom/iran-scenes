// The palace's face stones: pale limestone, broken, weathered, pitted (f003, f110, b017). The shared stone material with the
// detail laid on by each stone's own turn (else it draws out into streaks on turned stones), and from near by a rough,
// lumpy surface: broad hollows and small pits that take the light.
import { MeshStandardMaterial } from 'three';
import { stoneMat } from '../mats.js';

export const meta = {
  id: 'bishapur/palace-face-stone', name: { fa: 'سنگ آهک نمای کاخ', en: 'Palace: the face stones\' limestone' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.7, d: 0, h: 0.7 },
  sources: ['f003', 'f110', 'b017', 'f029'],
  budget: { tris: 2 },
};

export function faceStoneMat(detail) {
  const m = stoneMat(detail, '#fbf1ea', { scale: 1.5, roughness: 0.95, amp: 0.85, bump: 0.7, vertexColors: true, bounce: true }), base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('vTN = normalize(mat3(modelMatrix) * normal);', `vec3 iN = normal;
        #ifdef USE_INSTANCING
          mat3 iM = mat3(instanceMatrix); iN = iM * (iN / vec3(dot(iM[0], iM[0]), dot(iM[1], iM[1]), dot(iM[2], iM[2])));
        #endif
        vTN = normalize(mat3(modelMatrix) * iN);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float gd = length(vViewPosition), nr = 1.0 - smoothstep(9.0, 26.0, gd);
        if (nr > 0.0) {
          vec3 q = vTP * 0.9, p = vTP * 3.1; float mh = (texture2D(map, q.zy).g * bw.x + texture2D(map, q.xz).g * bw.y + texture2D(map, q.xy).g * bw.z) * 0.085 + (texture2D(map, p.zy).g * bw.x + texture2D(map, p.xz).g * bw.y + texture2D(map, p.xy).g * bw.z) * 0.022;
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1);
          vec3 gr = sign(dt) * (dFdx(mh) * r1 + dFdy(mh) * r2); normal = normalize(mix(normal, normalize(abs(dt) * normal - gr), nr * 0.8)); } }`);
  };
  m.customProgramCacheKey = () => key + '-face'; return m;
}
export function build(ctx = {}) { return ctx.detail ? faceStoneMat(ctx.detail) : new MeshStandardMaterial({ color: 0xd8c8a8, roughness: 0.95 }); }
