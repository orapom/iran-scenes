// The mataf: the open floor round the Kaaba, polished white marble (the cool-to-the-touch stone the photos show as
// near white by day and glowing at night under the floodlights), slabs in running courses with fine joints; it runs
// on under the arcades and out to the halls. Polished: it mirrors the sky and, at night, the lit arcades (env map),
// with a broad soft sheen; it is a little greyer and duller where the crowd walks most (a band round the Kaaba).
// Also the brass lamp posts that stand by the Kaaba and the ends of the Hijr wall (f07-362522, f01-213078).
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, CylinderGeometry, SphereGeometry, Color } from 'three';
import { MARBLE_M } from './tex.js';
import { KAABA } from './plan.js';
import { hijrLine } from './hijr.js';

export const meta = {
  id: 'masjid-al-haram/mataf', name: { fa: 'مطاف', en: 'The mataf floor' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 700, d: 700, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md#mataf'], budget: { tris: 2000 },
};

export function build(M) {
  const G = new Group(); G.name = 'mataf';
  const mat = new MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.16, map: M.marbleTex.map, normalMap: M.marbleTex.normalMap, envMap: M.env.day, envMapIntensity: 0.55 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWM = { value: 1 / MARBLE_M }; sh.uniforms.uLamp = M.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWM, uLamp; varying vec3 vWq; float mR;')
      .replace('#include <map_fragment>', `vec4 sT = texture2D(map, vWq.xz * uWM); diffuseColor.rgb *= sT.rgb; mR = sT.a;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (0.6 + 2.2 * mR);')
      .replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D(normalMap, vWq.xz * uWM).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // the floodlit floor at night: bright and white, warmer under the arcades
        totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.52, 0.51, 0.49);`);
  };
  mat.customProgramCacheKey = () => 'mah-mataf';
  const floor = new Mesh(new PlaneGeometry(700, 700, 1, 1).rotateX(-Math.PI / 2), mat);
  floor.receiveShadow = true; floor.name = 'floor'; G.add(floor);
  M.envMats.push(mat);
  // the lamp posts: a slender brass column, a six-sided glazed lantern and a little dome
  const post = (x, z) => {
    const g = new Group(); g.position.set(x, 0, z);
    const c = new Mesh(new CylinderGeometry(0.06, 0.1, 2.0, 8), M.brass); c.position.y = 1.0; g.add(c);
    const base = new Mesh(new CylinderGeometry(0.2, 0.24, 0.25, 8), M.brass); base.position.y = 0.12; g.add(base);
    const lan = new Mesh(new CylinderGeometry(0.2, 0.15, 0.55, 6), M.glass); lan.position.y = 2.3; g.add(lan);
    const cap = new Mesh(new SphereGeometry(0.21, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), M.brass); cap.position.y = 2.56; g.add(cap);
    g.traverse((o) => { o.castShadow = true; }); G.add(g);
  };
  const L = hijrLine(), e0 = L[0], e1 = L[L.length - 1];
  post(e0[0] + 0.9, e0[1] + 0.2); post(e1[0] - 0.9, e1[1] + 0.2);                     // at the two ends of the Hijr wall
  post(KAABA.dx / 2 + 1.6, KAABA.dz / 2 + 1.2); post(-KAABA.dx / 2 - 1.6, KAABA.dz / 2 + 1.2);   // by the east and south corners
  return { group: G, floor, mat };
}
