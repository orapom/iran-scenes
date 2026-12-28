// The two texts of the prayer hall that could be read whole or to their end on photos: sura 106 over one face of the tomb, and the end of sura 108 on the qibla wall.
// Words from the Tanzil text, places after the photos, letters the shared thuluth (../letters/texts.mjs, NOTES.md "Texts of the prayer hall"). All other bands stay without words.
import { Group } from 'three';
import { inscription } from '../../../lib/script/inscription.js';
import FAR from '../letters/tomb-qibla.far.js';
import { MZ } from './frame.js';
import { X0, zIn, zN } from './hall.js';
import { FACE } from './tiles.js';
export const meta = { id: 'kazerun-bazaar/mosalla-texts', name: { fa: 'کتیبه‌های مصلا: سورهٔ قریش و پایان سورهٔ کوثر', en: 'Texts of the prayer hall: sura 106 and the end of sura 108' }, kind: 'inscription', place: 'kazerun-bazaar', made: 'code', size: { w: 2.9, d: 0.01, h: 0.54 }, sources: ['places/kazerun-bazaar/NOTES.md#texts-of-the-prayer-hall'], budget: { tris: 200 } };
const from = () => import('../letters/tomb-qibla.js'), INK = '#ffffff';
export function texts(ctx) {
  const g = new Group(), a = FACE.w / 2 / Math.tan(Math.PI / 8) + 0.006, t = 4 * Math.PI / 4 + Math.PI / 8, o = { from, far: FAR, look: 'tile', near: 30 };
  const q = inscription(ctx, { ...o, id: 'quraysh', width: 2.23, height: 0.29, ink: INK, ground: null, frame: [] });
  q.position.set(MZ.tomb[0] + Math.cos(t) * a, 3, MZ.tomb[1] + Math.sin(t) * a); q.rotation.y = Math.atan2(Math.cos(t), Math.sin(t)); g.add(q);
  const l = zIn(X0) - zN(X0), s = (l - 9.2) / 13, u = 11 * s + 9.2;   // the bay after the picture of the Kaaba (qibla.js)
  const k = inscription(ctx, { ...o, id: 'kawthar', width: 2.52, height: 0.47, ink: INK, ground: '#2f33a4', frame: [[0.02, '#cfd3e6']] });
  k.position.set(X0 + 0.02, 3.59, zIn(X0) - u - s / 2); k.rotation.y = Math.PI / 2; g.add(k); return g;
}
