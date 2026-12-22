// The pickers: five people from the shared people library, sitting down among the rows or bent over them, each with a bucket;
// a sack and a jacket lie on the picked ground near the first.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { soilHeight } from './soil.js';
import { lay } from './contact.js';
import { build as bucket } from './bucket.js';
import { build as sack } from './sack.js';
import { build as jacket } from './jacket.js';

export const meta = {
  id: 'saffron-fields/pickers', name: { fa: 'گل‌چین‌ها', en: 'Pickers' }, kind: 'person', place: 'saffron-fields',
  made: 'code', size: { w: 14, d: 16, h: 1.75 }, sources: ['NOTES.md'], budget: { tris: 120000 },
};
const P = [
  { x: 2.75, z: -7.3, rot: 0.5, pose: 'sitCross', outfit: 'manteau', body: 'woman', colors: { top: '#7d3f4e', acc: '#d9c9a0' } },
  { x: 5.4, z: -9.9, rot: -0.7, pose: 'ruku', outfit: 'shirt', body: 'man', colors: { top: '#6d7f92' } },
  { x: -5.5, z: -15.4, rot: 0.7, pose: 'sitCross', outfit: 'manteau', body: 'woman', colors: { top: '#39566b', acc: '#b8564a' } },
  { x: 0.3, z: -17.9, rot: -0.4, pose: 'sitCross', outfit: 'manteau', body: 'woman', colors: { top: '#4f6b4a', acc: '#e2ddd0' } },
  { x: -9.0, z: -26, rot: 0.9, pose: 'ruku', outfit: 'jacket', body: 'man' },
];
export function build({ land = () => 0, camera, still } = {}) {
  const group = new Group(), things = [], y = (x, z) => land(x, z) + soilHeight(x, z) + 0.02;
  const crowd = makePeople({ points: P.map((p) => ({ ...p, y: y(p.x, p.z) })), palette: 'village', seed: 12, ground: y, camera, still, move: false });
  group.add(crowd.group);
  P.forEach((p, i) => { const b = bucket({ seed: i + 1, color: ['#d8452f', '#e6e4dc', '#c9527e', '#2f74b8', '#e6e4dc'][i] }), x = p.x + Math.sin(p.rot) * 0.55 + 0.32, z = p.z + Math.cos(p.rot) * 0.55; b.position.set(x, y(x, z), z); group.add(b); things.push(b); lay(x, z, 0.14, 0.28, 1); lay(p.x, p.z, p.pose === 'ruku' ? 0.2 : 0.36, p.pose === 'ruku' ? 1.1 : 0.8, 0.95); });
  lay(1.25, -10.4, 0.34, 0.35, 0.95); lay(2.0, -10.2, 0.32, 0.1, 0.9);
  for (const [o, x, z, rot] of [[sack(), 1.25, -10.4, -0.35], [jacket(), 2.0, -10.2, 0.3]]) { o.position.set(x, y(x, z) - 0.015, z); o.rotation.y = rot; group.add(o); if (o.userData.update) things.push(o); }
  group.userData.crowd = crowd; group.userData.update = (t, dt, cam) => { crowd.update(t, dt, cam); for (const o of things) o.userData.update(t, dt, cam); }; return group;
}
