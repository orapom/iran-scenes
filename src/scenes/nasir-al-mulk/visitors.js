// The people of the Nasir al-Mulk Mosque: morning visitors and a few at prayer, from the shared people library. In the west hall a
// handful, in the varied dress of those photos, as in r01, r02, r07 and r10: a pair by the windows, someone looking at the glass, others sitting by the piers, one at
// prayer toward the qibla (+x). In the courtyard some walk and some stand before the iwans. They stand in the scene's own light
// (light.js), so the coloured sun falls on their clothes too. Small, modest figures; those who sit or stand cast shadows.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { glassPatch, lightUniforms } from './light.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/visitors', name: { fa: 'نمازگزاران و بازدیدکنندگان', en: 'Worshippers and visitors' }, kind: 'person', place: 'nasir-al-mulk',
  made: 'code', size: { w: 45, d: 40, h: 1.8 }, sources: ['src/lib/people/README.md', 'SOURCES.md r01 r02 r07 r10'], budget: { tris: 60000 },
};
export const QIBLA = Math.PI / 2;   // a rotation about y: they face +x
const SOCK = '#4a443e';             // no shoes on the carpets
const HALL_PEOPLE = [
  { x: 1.5, z: -3.35, rot: 0.9, pose: 'stand', outfit: 'manteau' }, { x: 2.25, z: -2.95, rot: -2.3, pose: 'stand', outfit: 'shirt' },
  { x: -4.55, z: -4.35, rot: 2.9, pose: 'stand', outfit: 'chadorWhite' }, { x: -2.0, z: -5.1, rot: 0.35, pose: 'sitCross', outfit: 'shirt' },
  { x: 6.7, z: -4.9, rot: -0.5, pose: 'sitCross', outfit: 'manteau' }, { x: 11.2, z: -0.5, rot: QIBLA, pose: 'prayStand', outfit: 'jacket' },
  { x: 10.9, z: 1.5, rot: QIBLA, pose: 'sitCross', outfit: 'robe' }, { x: 8.2, z: 4.9, rot: 2.9, pose: 'sitCross', outfit: 'chador' },
  { x: -12.4, z: 3.9, rot: 2.2, pose: 'phone', outfit: 'jacket' },
];
export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), C = SITE.CY, g = new Group(); g.name = meta.id;
  const lod = { near: 7, far: 26 }, common = { palette: 'shrine', still: ctx.STILL, qibla: QIBLA, lod };
  const hall = makePeople({ ...common, seed: 41, points: HALL_PEOPLE.map((p) => ({ y: 0.012, colors: { shoe: SOCK }, ...p })), move: false });
  const city = { ...common, palette: 'city' }, standing = makePeople({ ...city, seed: 42, move: false, points: [
    { x: 9.6, y: C.y, z: -18.2, rot: 1.7, pose: 'stand', outfit: 'manteau', colors: { acc: '#5f7a8a' } }, { x: 9.4, y: C.y, z: -19.4, rot: 1.45, pose: 'phone', outfit: 'shirt' },
    { x: -14.9, y: C.y, z: -20.3, rot: -1.5, pose: 'stand', outfit: 'chador' }, { x: -15.2, y: C.y, z: -18.6, rot: -1.8, pose: 'phone', outfit: 'jacket' },
    { x: -5.2, y: C.y, z: -24.9, rot: 0.3, pose: 'stand', outfit: 'jacket' }, { x: -4.4, y: C.y, z: -24.5, rot: -1.2, pose: 'stand', outfit: 'manteau' }] });
  const walking = makePeople({ ...city, seed: 43, count: 8, mix: { manteau: 0.36, shirt: 0.24, jacket: 0.16, chador: 0.12, chadorWhite: 0.06, tshirt: 0.06 }, ground: () => C.y, area: { x: [-14.5, 11], z: [-14.7, -9.4] }, poses: { walk: 0.75, stand: 0.25 } });
  const sets = [hall, standing, walking], out = new Group(); out.name = 'visitors-court'; out.add(standing.group, walking.group); g.add(hall.group, out);
  for (const s of sets) {
    glassPatch(s.material, U, { key: 'people', chain: true });
    s.group.traverse((m) => { if (m.isBatchedMesh) glassPatch(m.material, U, { key: 'people', chain: true }); if (m.isMesh && m.name !== 'people-shadows' && s !== walking) m.castShadow = true; m.userData.noCollide = true; });
  }
  g.userData = { court: out,
    update(t, dt, camera) { hall.update(t, dt, camera); if (out.visible) { standing.update(t, dt, camera); walking.update(t, dt, camera); } },
    // (a little light of their own, handed on by floor and walls: dark clothes keep their folds)
    applyColors(col, n) { for (const s of sets) { s.applyColors(col, n); const k = (s === hall ? 0.34 : 0.3) * (1 - 0.65 * n); s.setFill?.(k, k * 0.92, k * 0.84); } } };
  return g;
}
