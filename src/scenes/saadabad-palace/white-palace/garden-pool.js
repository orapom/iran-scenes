// The round garden pool before the White Palace's loggia: a blue-painted basin ~6.5 m across with a white rim standing
// 0.45 m over the lawn (white-palace-001, 166, 255; its place from the satellite and the loggia's axis).
import { Mesh, CircleGeometry, MeshStandardMaterial } from 'three';
import { Soup } from './geo.js';
import { materials, U } from './stone.js';
import { placed, LOG_AXIS, G_GARDEN } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-pool', name: { fa: 'حوض گرد باغ کاخ سفید', en: 'White Palace: round garden pool' },
  kind: 'water', place: 'saadabad-palace', made: 'code', size: { w: 9, d: 9, h: 1 },
  sources: ['places/saadabad-palace/refs/white-palace (001, 166, 255)', 'places/saadabad-palace/NOTES.md#white-palace'], budget: { tris: 1500 },
};
export const POOL = { x: LOG_AXIS - 0.4, z: 40.5, r: 3.25 };
export function build() {
  const M = materials(), g = placed('white-palace-pool'), s = new Soup(), b = new Soup(), y = G_GARDEN, { x, z, r } = POOL;
  s.lathe(x, z, [[r, y - 0.3], [r, y + 0.36], [r + 0.06, y + 0.38], [r + 0.06, y + 0.46], [r - 0.32, y + 0.47]], 64); b.ao = 0.85; b.lathe(x, z, [[r - 0.32, y + 0.47], [r - 0.32, y - 0.3]], 64);
  const rim = s.mesh(M.trim, 'wp-pool-rim'), blue = new MeshStandardMaterial({ color: 0x3f9ccc, roughness: 0.6 }), in_ = b.mesh(blue, 'wp-pool-wall');
  const w = new Mesh(new CircleGeometry(r - 0.32, 64), new MeshStandardMaterial({ color: 0x3d92b8, roughness: 0.08, metalness: 0.0 })); w.rotation.x = -Math.PI / 2; w.position.set(x, y + 0.2, z); w.receiveShadow = true; w.name = 'wp-pool-water';
  g.add(rim, in_, w); g.userData.solids = [rim]; g.userData.applyColors = () => { w.material.emissive.copy(U.uSkyC.value).multiplyScalar(0.12); }; return g;
}
