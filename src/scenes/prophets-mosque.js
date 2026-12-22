// The Prophet's Mosque, Medina: the classic view from the southern courtyard, ~95 m from the qibla wall, looking north at the
// Ottoman south front with the White Dome, the Green Dome and the two old minarets. One world with Al-Baqi
// (./medina/world.js), at true scale from the OSM plan, so it can be walked. Visitors are small and far; no person is shown
// up close. One thing per file in ./prophets-mosque/.
import { world } from './medina/world.js';

export default { id: 'prophets-mosque', label: { city: 'مدینه', place: 'مسجدالنبی (ص)' }, build: (ctx) => world(ctx, 'mosque'), sitemap: () => import('./medina/sitemap.js') };
