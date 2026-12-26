// The shrubs and small trees of the field W and SW of the town, today, more than 300 m from the river's bank: each where the satellite picture has a dark spot (../bank/shrub-places.js). They belong
// to the W, not to the bank's plants (../bank/plants.js): those come only when one has been within 330 m of the river, so whoever went straight to the bath saw a field without them, and whoever came by
// way of the temple saw the trees round the bath twice, once from each of the two lists (26 Dec 2026). Fetched with the first building of the W or with the bank, whichever comes first (gate.js).
import { BANK } from '../bank/course.js';
import { SHRUBS } from '../bank/shrub-places.js';
import { TREES, westTaken } from './plan.js';

const LINE = BANK.filter((p) => p[0] > -820 && p[0] < 440);
const far = (x, z) => LINE.every(([a, b]) => (x - a) ** 2 + (z - b) ** 2 > 90000), known = (x, z) => TREES.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 25);
// is the spot drawn by the W? (known: one of the trees read off one by one, plan.js)
export const ofTheWest = (x, z) => far(x, z) || known(x, z);
// -> [x, z, half width, height] as plain/shrubs.js wants them: a tree where the crown is wider than 4 m, else a bush
export function fieldShrubs() {
  const L = []; for (let i = 0; i < SHRUBS.length; i += 3) {
    const x = SHRUBS[i] / 2, z = SHRUBS[i + 1] / 2; if (!far(x, z) || known(x, z) || westTaken(x, z, false, 0.5)) continue; const w = Math.max(0.8, SHRUBS[i + 2] / 2 * 0.95), j = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1;
    L.push(w > 2 ? [x, z, w, w * 1.45 + 1.3 + j * 0.7] : [x, z, w / 0.85, w]);
  }
  return L;
}
