// Mecca round the mosque, as its roofs and plazas see it: the clock-tower complex to the south, the hotels round the plazas, the
// towers on the west hill, the dense houses along the mapped streets and up the slopes, and the bare rocky hills from
// surveyed heights (parts in ./city/, sources in places/masjid-al-haram/notes/city.md). Assembled here; no names, no signs.
// userData.face is the clock hands' material (lit by the scene); userData.setTime(minutes) turns the hands.
import { Group } from 'three';
import { build as land } from './city/land.js';
import { build as houses } from './city/houses.js';
import { build as clockTower } from './city/clock-tower.js';
import { build as nearHotels } from './city/near-hotels.js';
import { through } from '../../through.js';

export const meta = {
  id: 'masjid-al-haram/city', name: { fa: 'شهر مکه و کوه‌ها', en: 'Mecca and its mountains' }, kind: 'terrain', place: 'masjid-al-haram', made: 'code',
  size: { w: 26000, d: 26000, h: 601 }, sources: ['places/masjid-al-haram/notes/city.md'], budget: { tris: 450000 },
};

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(M) {
  const G = new Group(); yield; G.name = 'city'; yield; const L = land(M); yield; const H = houses(M); yield; const C = clockTower(M); yield; const N = nearHotels(M); yield; G.add(L, H, C, N); yield;
  G.userData.face = C.userData.face; yield; G.userData.setTime = C.userData.setTime; yield;
  if (C.userData.applyColors) G.userData.applyColors = C.userData.applyColors;
  G.updateMatrixWorld(true); yield; G.traverse((m) => { m.matrixAutoUpdate = false; }); yield;
  return G;
}
