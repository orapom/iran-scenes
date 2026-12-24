// «كلمة الله هي العليا» over the amber bay of the great hall: green, cut out of one sheet a finger thick, hung on two thin wires in the bay's mouth (os0035; film stills O2lC8i2GUPM 309.37, 318.20). Its letters: letters/kalima.draw.
import { BoxGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial } from 'three';
import { letters } from '../../lib/script/relief.js';
import { nameLines } from './medallions.js';
import PACK from './letters/kalima.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/neon-words', name: { fa: 'نوشتهٔ سبز «کلمة الله هی العلیا»', en: 'The green words over the amber bay' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.8, d: 0.02, h: 1.5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'os0035, film O2lC8i2GUPM (SOURCES.md)'], budget: { tris: 3000 },
};
const K = 1.5;   // metres high, 1.2 times as broad: two fifths of the bay's breadth on the straight still
export function neon() {
  const G = new Group(), g = letters(nameLines(PACK), 'kalima', { depth: 0.012 }).translate(-0.6, 0, 0).scale(K, K, 1), m = new Mesh(g, new MeshStandardMaterial({ color: '#55e868', emissive: '#35d850', emissiveIntensity: 0.6, roughness: 0.28, side: DoubleSide }));
  const wire = new MeshStandardMaterial({ color: '#d8dcd8', roughness: 0.5 }); for (const [x, y] of [[-0.86, 1.47], [0.72, 1.3]]) { const w = new Mesh(new BoxGeometry(0.004, 9.2 - 4.35 - y, 0.004), wire); w.position.set(x * 0.95, (9.2 - 4.35 + y) / 2, 0.006); G.add(w); }
  G.name = 'neon-words'; G.add(m); return G;
}
export function build() { return neon(); }
