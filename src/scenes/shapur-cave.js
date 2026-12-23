// Shapur Cave (غار شاپور) with the colossal statue of Shapur I, high over Tang-e Chogan: the second address of Bishapur's world, opening before the statue.
// The cave's side is ./shapur-cave/side.js, the city's ./bishapur/side.js (fetched when one goes down the valley), what joins them ./bishapur/world/.
import * as cave from './shapur-cave/side.js';
import { buildWorld } from './bishapur/world/world.js';
const load = { city: () => import('./bishapur/side.js'), valley: () => import('./bishapur/world/valley.js') };
// what the city's side keeps module-wide joins this list when it is fetched (src/shared-state.js): one list for each view
const lists = []; const shared = () => { const l = [{ here: 0 }]; lists.push(l); return l; };
export default { id: 'shapur-cave', eras: ['today', 'complete'], shared, label: { province: 'فارس', city: 'کازرون', place: 'غار شاپور' }, build: (ctx) => buildWorld(ctx, { home: 'cave', side: cave, load, shared: lists.pop() }),
  sitemap: (era) => import('./bishapur/world/sitemap.js').then((m) => ({ sitemap: m.make(era, 'cave') })) };
