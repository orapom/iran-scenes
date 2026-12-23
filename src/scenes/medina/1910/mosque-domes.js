// The Green Dome, the White Dome and the two southern minarets, which stand today as they stood then (old-roof-1908): today's
// shapes, limewashed and leaded, the green dull. No light rings, no gilding on the minarets.
import { greenDome } from '../../prophets-mosque/green-dome.js';
import { whiteDome } from '../../prophets-mosque/white-dome.js';
import { raisiyya } from '../../prophets-mosque/minaret-raisiyya.js';
import { salam } from '../../prophets-mosque/minaret-salam.js';
import { GREEN, WHITE } from '../../prophets-mosque/plan.js';
import { MOSQUE } from './plan.js';
import { recast } from './recast.js';
import { finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-mosque-domes', name: { fa: 'گنبد سبز و گنبد سفید و دو منارهٔ جنوبی، حدود ۱۹۱۰', en: 'Green and White Domes, southern minarets, about 1910' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 92, d: 25, h: 54.6 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'places/prophets-mosque/SOURCES.md'], budget: { tris: 130000 },
};
export function build(ctx) { const M = MOSQUE.minarets; return finish(ctx, [recast(greenDome(null).geometry, GREEN.x, 0, GREEN.z), recast(whiteDome(null).geometry, WHITE.x, 0, WHITE.z), recast(raisiyya(), M.raisiyya[0], 0, M.raisiyya[1]), recast(salam(), M.salam[0], 0, M.salam[1])], { amp: 0.02 }); }
