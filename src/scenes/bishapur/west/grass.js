// The grass of the mosque's court and hall as one sees it from farther off than the meadow at one's feet reaches (plain/meadow.js: 31 m): tufts in drifts, green
// where the ground lies low, straw elsewhere, thick at the walls' feet, none on the trodden way or the masonry (i02, i05, the satellite picture).
import { Color, Group, Object3D } from 'three';
import { groundY, fbm } from '../site.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { scatter } from '../palace/scatter.js';
import { MQ, westGrass } from './plan.js';

export const meta = {
  id: 'bishapur/mosque-grass', name: { fa: 'علف حیاط و شبستان مسجد جامع', en: 'Grass in the mosque\'s court and hall' }, kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 105, d: 72, h: 0.45 }, sources: ['i02-mosque-piers', 'i05-mosque-inside', 'sat-mosque'], budget: { tris: 260000 },
};
export function mosqueGrass() {
  const r = mulberry(5519), L = [], o = new Object3D(), c = new Color();
  for (let i = 0; i < 60000 && L.length < 15000; i++) { const u = -6 + r() * 107, v = -7 + r() * 73, [x, z] = MQ.at(u, v), n = fbm(x * 0.16 + 7, z * 0.16, 3), f = fbm(x * 0.5, z * 0.5, 2); if (n * 0.6 + f * 0.6 < 0.42 + r() * 0.2 || !westGrass(x, z, false)) continue; L.push([x, groundY(x, z) - 0.03, z, 0.7 + r() * 0.75, r() < 0.25 + (n - 0.42) * 2.4]); }
  return scatter(L, tuftGeometry(r, 20, 0.08, 0.34, 0.006, 0.22), swayMat(), ([x, y, z, s, green], i, m) => { o.position.set(x, y, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s * 1.15, s * (0.7 + r() * 0.5), s * 1.15); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...(green ? [0.36, 0.42, 0.17] : [0.78, 0.66, 0.38])).multiplyScalar(0.72 + r() * 0.5)); }, { cell: 14, range: 105, name: 'mosque-grass' });
}
export function build() { const R = new Group(), G = mosqueGrass(), [x, z] = MQ.at(20, 30); G.position.set(-x, -MQ.floor, -z); R.add(G); G.userData.near({ position: G.position.clone().set(0, 2, 6) }); return R; }
