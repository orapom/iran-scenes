// The pickers: six people from the shared people library in the scene's own picking poses (pick-poses.js), one hand in the flowers,
// each at the edge between what is picked and what is not, working towards the set view along the rows. The nearest group, a
// woman, a man, their buckets, a sack and a jacket, is inside the phone's frame too.
import { Group, InstancedMesh, CylinderGeometry, MeshStandardMaterial, Matrix4, Color } from 'three';
import { makePeople } from '../../lib/people.js';
import { ROW, soilHeight } from './soil.js';
import { SKEW, LAID, WORK, HANDS } from './plan.js';
import { lay } from './contact.js';
import { palm } from './pick-poses.js';
import { build as headscarf } from './headscarf.js';
import { build as tail } from './tunic-tail.js';
import { dress, CHECKS, STRIPES, FLOWERS, QUILT } from './clothes.js';
import { build as bucket } from './bucket.js';
import { build as heap } from './heap.js';
import { build as sack } from './sack.js';
import { build as jacket } from './jacket.js';

export const meta = {
  id: 'saffron-fields/pickers', name: { fa: 'گل‌چین‌ها', en: 'Pickers' }, kind: 'person', place: 'saffron-fields',
  made: 'code', size: { w: 14, d: 22, h: 1.05 }, sources: ['NOTES.md'], budget: { tris: 120000 },
};
const STEP = 0.17;   // as the clumps in rows.js
// x, z: about where each picks (moved onto the nearest clump of the row); rot: 0.15 looks along the row towards the set view
const P = [
  { x: 0.42, z: -4.55, rot: -0.42, pose: 'saffronSquatRim', outfit: 'saffronTunic', colors: { top: '#5c3a36', bottom: '#17171b' }, cloth: { top: CHECKS, bottom: FLOWERS, ink: ['#a8643a', '#d8d4cc', '#1b2036'] }, scarf: { color: '#e4dccb', ink: ['#8c2f4c', '#3f5a48', '#b86a3a'] }, bucket: '#d8452f' },
  { x: 1.75, z: -5.6, rot: -0.62, pose: 'saffronSquat', outfit: 'saffronTurban', body: 'man', colors: { top: '#3a2a20', bottom: '#75685a', acc2: '#d8d2c2' }, cloth: { top: STRIPES, dust: 1, ink: ['#8f3626', '#a89a84'] }, bucket: '#e6e4dc' },
  { x: 4.3, z: -9.6, rot: -1.15, pose: 'saffronSquatRim', outfit: 'shirt', body: 'man', colors: { top: '#34486e', bottom: '#33363d' }, cloth: { dust: 1 }, bucket: '#2f74b8' },
  { x: -5.5, z: -14.8, rot: 0.55, pose: 'saffronKneel', outfit: 'saffronCoat', colors: { top: '#a68fb0', bottom: '#4a3d5e' }, cloth: { top: QUILT }, scarf: { color: '#c9b9d4', ink: ['#5e4a7a', '#e9e2ee', '#7a5a6a'] }, bucket: '#c9527e' },
  { x: -2.2, z: -17.4, rot: -0.35, pose: 'saffronSquat', outfit: 'saffronTunic', colors: { top: '#3f4f43', bottom: '#2c2c30' }, cloth: { top: FLOWERS, ink: ['#b9a26a', '#c9c4b4', '#7a3a34'] }, scarf: { color: '#b8564a', ink: ['#f0e2cc', '#3a3340', '#d9a25a'] }, bucket: '#e6e4dc' },
  { x: -9.0, z: -25.4, rot: 0.4, pose: 'saffronBend', outfit: 'jacket', body: 'man', colors: { top: '#b9b4a8', acc: '#4a4238', bottom: '#3d3a36' }, cloth: { dust: 1 }, bucket: '#d8452f' },
];
// others far off, small in the view (photo 10): squatting or bent, two standing
const FAR = [[-15, -53, 'saffronSquat', 0], [-17.5, -55, 'saffronKneel', 1], [2, -66, 'saffronBend', 2], [4.5, -67, 'saffronSquat', 3], [-33, -72, 'saffronSquat', 4], [-6, -98, 'stand', 2], [-8, -100, 'saffronSquat', 5], [9, -112, 'saffronBend', 0], [-42, -105, 'saffronSquat', 1], [-13, -128, 'saffronSquat', 3], [-2, -131, 'stand', 4]]
  .map(([x, z, pose, c], i) => ({ x, z, pose, rot: (i * 2.4) % 1.6 - 0.6, scale: 0.96 + 0.02 * (i % 4), outfit: ['shirt', 'saffronTunic', 'saffronTurban'][i % 3], body: i % 3 === 1 ? 'woman' : 'man', scarf: i % 3 === 1, colors: { top: ['#3f6f8f', '#a8536a', '#d8d6c8', '#3d5a48', '#7a4a86', '#c07a3a'][c], bottom: '#2e2d33' } }));
const turn = (p, [x, z]) => [p.x + (Math.cos(p.rot) * x + Math.sin(p.rot) * z) * p.scale, p.z + (Math.cos(p.rot) * z - Math.sin(p.rot) * x) * p.scale];
P.forEach((p, i) => {   // stand each so that the picking hand is at a clump
  p.body ??= 'woman'; p.scale = [1, 1.02, 0.98, 0.97, 1.02, 1][i];
  const h = palm(p.body, p.pose, -1).at, l = palm(p.body, p.pose, 1).at, k = Math.round(p.z / STEP), hz = k * STEP, r = Math.round((p.x + SKEW.k * (SKEW.z0 - hz)) / ROW), hx = r * ROW - SKEW.k * (SKEW.z0 - hz);
  WORK.add(r * 65536 + k); HANDS.push([hx, hz]); p.x = 0; p.z = 0; const [ax, az] = turn(p, [h.x, h.z]); p.x = hx - ax; p.z = hz - az; p.hand = h; p.other = l;
  p.pail = turn(p, p.pose === 'saffronSquatRim' ? [l.x + 0.1, l.z + 0.1] : p.pose === 'saffronBend' ? [0.55, 0.45] : [0.5, 0.3]);
  LAID.push([p.x, p.z, p.pose === 'saffronBend' ? 0.24 : 0.3], [...p.pail, 0.17]);
});
const SACK = [-0.42, -6.75, -0.1], COAT = [2.75, -8.1, 0.3]; LAID.push([SACK[0], SACK[1], 0.36], [COAT[0], COAT[1], 0.45]);

export function build({ land = () => 0, camera, still } = {}) {
  const group = new Group(), things = [], y = (x, z) => land(x, z) + soilHeight(x, z) + 0.02;
  const pails = new InstancedMesh(new CylinderGeometry(0.145, 0.105, 0.28, 10).translate(0, 0.14, 0), new MeshStandardMaterial({ roughness: 0.6 }), FAR.length); pails.name = 'far-buckets'; pails.frustumCulled = false;
  const crowd = makePeople({ points: [...P, ...FAR].map((p) => ({ x: p.x, z: p.z, y: y(p.x, p.z), rot: p.rot, scale: p.scale, pose: p.pose, outfit: p.outfit, body: p.body, colors: p.colors })), palette: 'village', seed: 12, ground: y, camera, still, move: false });
  group.add(crowd.group);
  FAR.forEach((p, i) => {   // their scarves and buckets, no more than can be seen from here
    const at = new Group(); at.position.set(p.x, y(p.x, p.z), p.z); at.rotation.y = p.rot; at.scale.setScalar(p.scale); group.add(at);
    if (p.scarf) at.add(headscarf({ body: p.body, pose: p.pose, seed: i + 9, color: ['#d8d2c4', '#b8564a', '#8fa3b8'][i % 3] }));
    pails.setMatrixAt(i, new Matrix4().makeTranslation(p.x + 0.5, y(p.x + 0.5, p.z + 0.3), p.z + 0.3)); pails.setColorAt(i, new Color(['#e6e4dc', '#d8452f', '#2f74b8'][i % 3]));
  });
  group.add(pails);
  const backs = [];
  P.forEach((p, i) => {
    const at = new Group(); at.position.set(p.x, y(p.x, p.z), p.z); at.rotation.y = p.rot; at.scale.setScalar(p.scale); group.add(at);
    if (p.scarf) at.add(headscarf({ body: p.body, pose: p.pose, seed: i + 1, ...p.scarf }), backs[i] = tail({ body: p.body, pose: p.pose, color: p.colors.top, seed: i + 1 }));
    if (p.pose === 'saffronSquat' || p.pose === 'saffronKneel') { const h = heap({ seed: i + 40, count: 6, at: (a, b) => [(a - 0.5) * 0.05, 0.004 - 0.03 * b, (b - 0.5) * 0.05] }); h.position.copy(p.other); at.add(h); things.push(h); }   // a few flowers in the other hand
    const [x, z] = p.pail, b = bucket({ seed: i + 1, color: p.bucket }); b.position.set(x, y(x, z), z); b.rotation.y = i; group.add(b); things.push(b);
    lay(x, z, 0.14, 0.28, 1); lay(p.x, p.z, p.pose === 'saffronBend' ? 0.2 : 0.3, 0.8, 0.95);
  });
  lay(SACK[0], SACK[1], 0.27, 0.35, 0.95); lay(COAT[0], COAT[1], 0.32, 0.1, 0.9);
  for (const [o, [x, z, rot]] of [[sack(), SACK], [jacket(), COAT]]) { o.position.set(x, y(x, z) - 0.015, z); o.rotation.y = rot; group.add(o); if (o.userData.update) things.push(o); }
  // the library makes a near figure's mesh when it first comes near: then it is dressed, the back of the tunic with it
  const wear = () => {
    for (const m of crowd.group.children) if (m.isInstancedMesh && !m.userData.worn && m.name.includes('|')) { const i = crowd.people.findIndex((r) => r.M?.mesh === m), p = P[i]; if (!p) continue; m.userData.worn = true; m.castShadow = true; dress(m, { body: p.body, pose: p.pose, back: !!p.scarf, seed: i + 1, ...p.cloth }, crowd.material.userData.uniforms); }
    backs.forEach((b, i) => { b.visible = crowd.people[i].lod !== 'near'; });
  }; wear();
  group.userData.crowd = crowd; group.userData.update = (t, dt, cam) => { crowd.update(t, dt, cam); wear(); for (const o of things) o.userData.update(t, dt, cam); }; return group;
}
