// Bishapur (بیشاپور), Kazerun, Fars, with Tang-e Chogan and, up the same valley, Shapur Cave: one world with two addresses. This one opens on the classic view
// of the two votive columns. The city's side is ./bishapur/side.js, the cave's ./shapur-cave/side.js (fetched when one goes there), what joins them ./bishapur/world/.
import * as city from './bishapur/side.js';
import { buildWorld } from './bishapur/world/world.js';
const load = { cave: () => import('./shapur-cave/side.js'), valley: () => import('./bishapur/world/valley.js') };
// this place's own page: the state it opens with is made before the scene is mounted, in slices and by workers, so that nothing stands still meanwhile
if (document.body?.dataset.place === 'bishapur') await city.opening(new URLSearchParams(location.search).get('era') === 'complete' ? 'complete' : 'today').catch((e) => console.warn('opening:', e));
export default { id: 'bishapur', eras: ['today', 'complete'], label: { province: 'فارس', city: 'کازرون', place: 'بیشاپور' }, build: (ctx) => buildWorld(ctx, { home: 'city', side: city, load }),
  shared: city.SHARED, sitemap: (era) => import('./bishapur/world/sitemap.js').then((m) => ({ sitemap: m.make(era) })) };
