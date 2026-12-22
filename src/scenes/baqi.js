// Al-Baqi, Medina, as it is today: the view west from Uthman's grave over the earth graves to the arcaded wall and the
// mosque's minarets and Green Dome. One world with the Prophet's Mosque (./medina/world.js); the plan and its grades:
// ./baqi/PLAN.md; one thing per file in ./baqi/.
import { world } from './medina/world.js';

export default { id: 'baqi', label: { city: 'مدینه', place: 'جنت‌البقیع' }, build: (ctx) => world(ctx, 'baqi'), sitemap: () => import('./medina/sitemap.js') };
