// The words of the round medallions on the porticos' walls: sura 108 in white thuluth, its uprights like rays, round a yellow eye with the basmala, drawn after porch-roundel-N71oR (letters/porch-sun-notes.txt).
// The discs themselves are painted on the wall panels (portico-sheets.js, mural).
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import FAR from './letters/porch-sun.far.js';
import FAR_EYE from './letters/porch-eye.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/portico-suns', name: { fa: 'ترنج‌های گرد سورهٔ کوثر در رواق‌ها', en: "The porticos' round medallions with sura 108" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.82, d: 0, h: 0.82 },
  sources: ['src/scenes/alaeddin-hossein-shrine/letters/porch-sun-notes.txt', 'reference photos porch-roundel-N71oR, bl14, ls27'], budget: { tris: 40 },
};
export const SUN = 0.82;
export function sunWords(ctx) {
  const G = new Group(), o = { look: 'tile', tile: 0, ground: null, frame: [], width: SUN, height: SUN, near: 16, rough: 0.3, env: 0.3, lit: { from: 'above', color: '#fff0d8', strength: 0.7, out: 1.2, off: 0.9 } }; G.name = 'sun-words';
  G.add(inscription(ctx, { ...o, from: () => import('./letters/porch-sun.js'), far: FAR, id: 'porch-sun', ink: '#ebe7e2' }), inscription(ctx, { ...o, from: () => import('./letters/porch-eye.js'), far: FAR_EYE, id: 'porch-eye', ink: '#2c1c12' })); return G;
}
// at: [x, y, z, which way it looks along x (1 or -1)] each
export function porticoSuns(ctx, at) { const G = new Group(); G.name = 'portico-suns'; for (const [x, y, z, d] of at) { const m = sunWords(ctx); m.rotation.y = d * Math.PI / 2; m.position.set(x + d * 0.017, y, z); G.add(m); } return G; }
export const build = (ctx) => sunWords(ctx);
