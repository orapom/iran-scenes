// The big air-conditioning units along the roof edge of the Husayn front, as p02 shows them behind the cornice: grey steel boxes with a
// louvred intake, some on low white plinths. Places and sizes by eye from p02 (D).
import { BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { build as lampStrings } from './lamp-string.js';
import { build as roofTop } from './roof-top.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onNight } from './night.js';
import { HUSAYN_FRONT as F } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/roof-units', name: { fa: 'دستگاه‌های تهویهٔ بام', en: 'Roof cooling units' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 2.6, d: 1.8, h: 1.5 }, sources: ['refs p02', 'NOTES.md#outer-wall'], budget: { tris: 4000 },
};

const NIGHT = new Color('#4a4b49');
const box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z);
export function build() {
  const g = new Group(), o = new Object3D(), a = F.gates[1].n, b = F.gates[2].s; g.name = 'roof-units';
  const steel = new MeshStandardMaterial({ color: '#9a9c9a', roughness: 0.55, metalness: 0.2, emissive: '#26292c' }), dark = new MeshStandardMaterial({ color: '#4c4f50', roughness: 0.8, emissive: '#14161a' });
  onNight('roof-units', (k) => { steel.emissive.set('#16181a').lerp(NIGHT, k); });      // the glow of the lit front on them
  // along the front, share of the way from Bab al-Shuhada to Bab al-Karama; metres back; size
  const L = [[0.13, 5, 0.75], [0.27, 5.5, 1.15], [0.345, 6.5, 0.9], [0.43, 5, 0.95], [0.5, 6, 0.8], [0.575, 5, 1.1], [0.64, 6.5, 0.9], [0.76, 5, 0.8], [0.88, 5.5, 1]];
  const slats = []; for (let i = 0; i < 6; i++) slats.push(box(1.05, 0.05, 0.05, -0.55, 0.62 + i * 0.13, 0.93));
  const parts = [[mergeGeometries([box(2.6, 1.2, 1.8, 0, 0.85, 0), box(2.7, 0.07, 1.9, 0, 1.47, 0), box(2.4, 0.25, 1.6, 0, 0.12, 0), ...slats]), steel], [mergeGeometries([box(1.15, 0.85, 0.03, -0.55, 0.93, 0.905), box(0.95, 0.95, 0.03, 0.68, 0.87, 0.905)]), dark]];
  for (const [geo, mat] of parts) { const m = new InstancedMesh(geo, mat, L.length); L.forEach(([t, back, s], i) => { o.position.set(a[0] + (b[0] - a[0]) * t - back + 2.5 * Math.sin(Math.PI * t), F.h, a[1] + (b[1] - a[1]) * t); o.rotation.y = Math.PI / 2 + 0.05; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; g.add(m); }
  g.add(lampStrings(), roofTop()); return g;
}
