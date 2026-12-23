// The long line over the front: «قال الله تبارك وتعالى», the Verse of Light (24:35) and «صدق الله العلي العظيم», drawn stroke by stroke after the original (c2018 at full size) in the
// script library, 13.874 x 0.68 m; here at the breadth of this wall's panel, both ways alike. The small signature at its left end is not drawn. Its frame and the ends of the ground: sheets.js.
import { SRGBColorSpace, TextureLoader } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { NUR } from '../../lib/script/drawn.js';
import { FRONT } from './plan.js';
import { shared } from './context.js';
import { NUR_FIRST } from './letters/band-first.js';

const K = 1.015, W = 13.874 * K, H = 0.68 * K;
export const meta = {
  id: 'alaeddin-hossein-shrine/verse-of-light', name: { fa: 'آیهٔ نور بر پیشانی', en: 'The Verse of Light over the front' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', generator: 'src/lib/script/bake/draw.py',
  size: { w: 14.08, d: 0, h: 0.69 },
  sources: ['src/lib/script/README.md', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 4 },
};
// by night the floodlights stand low before the front: the band shines in its own colours, as the tiles round it do (context.js, `pool`)
export function nightGlow(ctx, band, glow, col = [0.78, 0.82, 1.0]) {
  const lamp = shared(ctx).S.U.uLamp;
  const lit = () => band.traverse((o) => { const m = o.material; if (!o.isMesh || m.userData.glowing) return; m.userData.glowing = true; const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uGlowL = lamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlowL;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(${col.map((v) => v.toFixed(2))}) * ${glow.toFixed(2)} * uGlowL;`); }; m.customProgramCacheKey = () => `${key}-glow${glow}`; m.needsUpdate = true; }); lit(); band.userData.ready.then(lit); return band;
}
// until the sharp writing has come (2 to 8 s), the band shows a small far picture of the same drawing (letters/band-first.js), never a blank strip
export function firstPicture(band, uri) {
  const m = band.children[0]?.material; if (!m) return band; m.map = new TextureLoader().load(uri); m.map.colorSpace = SRGBColorSpace; m.map.anisotropy = 8; m.color.set('#ffffff'); return band;
}
export function build(ctx) {
  const pack = import('../../lib/script/drawn/nur-whole.js'), m = inscription(ctx, { ...NUR, from: () => pack, width: W, height: H, frame: [], near: 95, calm: 0.1, rough: 0.32, env: 0.4 });
  m.position.set(0, (FRONT.band[0] + FRONT.band[1]) / 2, FRONT.z + 0.036); m.name = 'verse-of-light'; firstPicture(m, NUR_FIRST); return nightGlow(ctx, m, 0.52);
}
