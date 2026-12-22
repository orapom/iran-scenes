// The people of the scene, from the shared library (src/lib/people.js): today visitors on the path, the walkway and the
// top; about 1200 men of the castle in long robes, open cloaks and caps, in undyed and earth-dyed wool (the dress of the
// time in general: nothing is known of this garrison's own).
import { makePeople, PALETTES } from '../../lib/people.js';

const WOOL = ['#8c7a62', '#a3927a', '#6f5e4b', '#b9aa90', '#5d5648', '#7d5a44', '#8f8674', '#c7bba4'], DARK = ['#3b3128', '#4a3b2d', '#55483a', '#2f2b27', '#5b3d2c'], SHOE = ['#3a2f27', '#2a2420', '#5a4636'];
const CASTLE = { ...PALETTES.haram, skin: PALETTES.city.skin, mix: { thobe: 0.65, robe: 0.35 }, poses: { stand: 1 },
  colors: { thobe: { top: WOOL, acc2: ['#e4dccb', '#cfc4ae', '#8c7a62'], shoe: SHOE }, robe: { top: WOOL, acc: DARK, acc2: ['#e4dccb', '#d8ccb4'], shoe: SHOE } } };

// points: [{ x, y, z, rot, pose? }]
export function makeFolk(P, points, complete) {
  const crowd = makePeople({ points, palette: complete ? CASTLE : 'city', seed: complete ? 31 : 32, move: false, lod: { near: 9, far: 45 }, camera: P.camera && P.camera.position, shadow: true });
  P.scene.add(crowd.group); return crowd;
}
