// The rock's material: vertex colours with the limestone detail laid on from three sides, the night floods baked per
// vertex; and the same rock seen from inside a chamber.
import { rockDetail } from './tex.js';
import { MeshStandardMaterial, Vector3, Matrix3, Float32BufferAttribute, DoubleSide } from 'three';

export const meta = {
  id: 'naqsh-e-rostam/rock-material', name: { fa: 'سنگ آهک کوه حسین', en: 'Limestone of Husain Kuh' }, kind: 'material', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 4, d: 4, h: 0 }, sources: ['NOTES.md#cliff'], budget: { tris: 1 },
};
// the rock's fine detail in world space from three sides (triplanar) on top of its vertex colours
export function rockMaterial(rock, U, scale = ['0.26', '0.047']) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = (modelMatrix * vec4(position, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(vTN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 tp = vTP * ${scale[0]}, tq = vTP * ${scale[1]};
        vec3 dA = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        vec3 dB = texture2D(map, tq.zy + 0.37).rgb * bw.x + texture2D(map, tq.xz + 0.37).rgb * bw.y + texture2D(map, tq.xy + 0.37).rgb * bw.z;
        diffuseColor.rgb *= dA * 2.25 * (0.62 + 0.6 * dB);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.04);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nA = (texture2D(normalMap, tp.zy).xyz * bw.x + texture2D(normalMap, tp.xz).xyz * bw.y + texture2D(normalMap, tp.xy).xyz * bw.z) * 2.0 - 1.0;
        vec3 nB = (texture2D(normalMap, tq.zy + 0.37).xyz * bw.x + texture2D(normalMap, tq.xz + 0.37).xyz * bw.y + texture2D(normalMap, tq.xy + 0.37).xyz * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        vec3 pert = normalize(nWd + (tgt * (nA.x * 0.7 + nB.x * 1.2) + btg * (nA.y * 0.7 + nB.y * 1.2)) * 0.6);
        normal = normalize((viewMatrix * vec4(pert, 0.0)).xyz);`);
  };
  // the night floods baked per vertex (lights and rock never move): the per-pixel loop over the whole face was the
  // night frame's main cost
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); sh.uniforms.uNight = U.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 nightL; varying vec3 vNL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNL = nightL;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vNL;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * vNL * uNight;`);
  };
  m.customProgramCacheKey = () => 'nr-rock-baked' + scale;
  return m;
}
// the same rock from inside a room cut in it: no sun or sky, only the light baked per vertex into `inL` (carve.js), the
// fine relief shaded as if lit from the way `uKey` (world space, toward the door)
export function insideMaterial(rock, key, dim) {
  const m = rockMaterial(rock, { uNight: { value: 0 } }, ['0.42', '0.13']), prev = m.onBeforeCompile, u = { uKey: { value: key }, uDim: dim };
  m.side = DoubleSide; m.fog = false;
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('attribute vec3 nightL;', 'attribute vec3 nightL; attribute vec3 inL; varying vec3 vIn;').replace('vNL = nightL;', 'vNL = nightL; vIn = inL;');
    sh.fragmentShader = sh.fragmentShader.replace('uniform float uNight;', 'uniform float uNight; uniform vec3 uKey; uniform vec3 uDim; varying vec3 vIn;')
      .replace(/reflectedLight\.directDiffuse \+= diffuseColor\.rgb \* vNL \* uNight;/, `vec3 nI = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        reflectedLight.directDiffuse = diffuseColor.rgb * vIn * uDim * clamp(1.0 + dot(nI - normalize(vTN), uKey) * 1.1, 0.35, 1.7); reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);`);
  };
  m.customProgramCacheKey = () => 'nr-rock-inside';
  return m;
}
// the same light as light.js's shader nightLight(), per vertex, with the foot darkened as before
export function bakeNight(g, L, mw = null, foot = true) {
  const P = g.attributes.position, N = g.attributes.normal, out = new Float32Array(P.count * 3), v = new Vector3(), w = new Vector3(), nm = mw ? new Matrix3().getNormalMatrix(mw) : null;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); w.fromBufferAttribute(N, i); if (mw) { v.applyMatrix4(mw); w.applyMatrix3(nm).normalize(); }
    const px = v.x, py = v.y, pz = v.z, nx = w.x, ny = w.y, nz = w.z;
    let r = 0, gg = 0, b = 0;
    for (const l of L) {
      if (px < l.bmin.x || py < l.bmin.y || pz < l.bmin.z || px > l.bmax.x || py > l.bmax.y || pz > l.bmax.z) continue;
      const dx = l.p.x - px, dy = l.p.y - py, dz = l.p.z - pz, dist = Math.hypot(dx, dy, dz), lx = dx / dist, ly = dy / dist, lz = dz / dist;
      const att = 1 / (1 + dist * dist / (l.range * l.range) * 6) * sm(l.range, l.range * 0.6, dist);
      const cone = sm(l.cout, l.cin, -(lx * l.d.x + ly * l.d.y + lz * l.d.z));
      const e = Math.min(px - l.bmin.x, py - l.bmin.y, pz - l.bmin.z, l.bmax.x - px, l.bmax.y - py, l.bmax.z - pz), soft = sm(0, 1, Math.min(1, Math.max(0, e / l.soft)));
      const k = (Math.max(0, nx * lx + ny * ly + nz * lz) * 0.86 + 0.14) * att * cone * soft;   // the last share: light thrown back by the rock round it
      r += l.c.r * k; gg += l.c.g * k; b += l.c.b * k;
    }
    const f = foot ? 0.16 + 0.84 * sm(1.5, 10, py) : 1;
    out[i * 3] = r / (1 + 0.25 * r) * f; out[i * 3 + 1] = gg / (1 + 0.25 * gg) * f; out[i * 3 + 2] = b / (1 + 0.25 * b) * f;
  }
  g.setAttribute('nightL', new Float32BufferAttribute(out, 3));
}
export const build = () => rockMaterial(rockDetail(512), { uNight: { value: 0 } });
