// What lies and grows on the scree under the S mountain's wall in Tang-e Chogan (f138, f156): blocks broken off the wall, larger and closer the
// nearer it, and grey-green bushes (wild almond, Christ's thorn) in loose drifts, thicker at the E end. Seen from the path, 100-900 m off.
import { Group, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY, fbm } from '../site.js';
import { crownGeo, sprayGeo, rockGeo } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { SCARP, scree, rockS, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-scree-cover', name: { fa: 'سنگ‌ریزه‌ها و بوته‌های دامنهٔ کوه جنوبی', en: 'Blocks and bushes on the S scree' },
  kind: 'plant', place: 'bishapur', made: 'code', size: { w: 890, d: 300, h: 3 },
  sources: ['f138', 'f156', 'b101'], budget: { tris: 150000 },
};
export function build(ctx = {}) {
  const G = new Group(), r = mulberry(6207), o = new Object3D(), c = new Color(), blocks = [], bushes = []; G.name = 'gorge-scree-cover';
  const spot = (pow) => { const k = Math.floor(r() * (SCARP.length - 2)), t = r(), a = SCARP[k], b = SCARP[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), D = 5 + Math.pow(r(), pow) * 230; return [mix(a[0], b[0], t) + (b[1] - a[1]) / l * D, mix(a[1], b[1], t) - (b[0] - a[0]) / l * D, D]; };
  for (let i = 0; i < 9000 && blocks.length < 2400; i++) { const [x, z, D] = spot(1.7); if (scree(x, z) < 0.35 || (x < 1420 && rockS(x, z).d < 6) || fbm(x * 0.05, z * 0.05 + 9, 2) + r() * 0.3 < 0.52) continue; blocks.push([x, z, (0.35 + Math.pow(r(), 7) * 2.6) * mix(1.25, 0.7, D / 230)]); }
  for (let i = 0; i < 9000 && bushes.length < 1150; i++) { const [x, z] = spot(0.8); if (scree(x, z) < 0.3 || (x < 1420 && rockS(x, z).d < 6) || fbm(x * 0.022 + 5, z * 0.022, 3) + (r() - 0.5) * 0.25 + (x - 1500) * 0.00012 < 0.5) continue; bushes.push([x, z, 0.5 + r() * r() * 1.5]); }
  const put = (L, geos, mat, set) => geos.forEach((g, s) => { const own = L.filter((_, i) => i % geos.length === s), m = new InstancedMesh(g, mat, own.length); own.forEach((q, i) => { set(q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); }); m.userData.noCollide = true; m.receiveShadow = true; m.name = G.name; G.add(m); });
  put(blocks, [rockGeo(r, 0), rockGeo(r, 0), rockGeo(r, 1)], new MeshStandardMaterial({ roughness: 0.95, flatShading: true }), ([x, z, s]) => { o.position.set(x, groundY(x, z) + s * 0.1, z); o.rotation.set(r() * 0.8, r() * 6.3, r() * 0.8); o.scale.setScalar(s); c.setRGB(0.6, 0.52, 0.43).multiplyScalar(0.7 + r() * 0.5); });
  const lump = () => mergeGeometries([crownGeo(r, 3, 0.7, 0.35, 0.8, 0), sprayGeo(crownGeo(r, 2, 0.8, 0.4, 0.8, 0), r, 40, 0.5)]);
  put(bushes, [lump(), lump()], new MeshLambertMaterial({ vertexColors: true }), ([x, z, s]) => { o.position.set(x, groundY(x, z) + s * 0.35, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s, s * (0.75 + r() * 0.5), s); c.setRGB(0.23, 0.25, 0.13).multiplyScalar(0.6 + r() * 0.8); });
  return G;
}
