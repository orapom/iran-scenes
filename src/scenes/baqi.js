// Al-Baqi, Medina. `today`: the view west from Uthman's grave over the earth graves to the arcaded wall and the mosque's minarets
// and Green Dome, one world with the Prophet's Mosque (./medina/world.js; plan and grades: ./baqi/PLAN.md; parts in ./baqi/).
// `complete`: the cemetery about 1910 with its tombs (./medina/1910/, plan and grades: ./medina/PLAN-1910.md), a module of its own,
// fetched only for that state: before the page's build when the address asks for it, otherwise when the visitor changes state.
import { world } from './medina/world.js';

const fetchOld = () => import('./medina/1910/world.js').then((m) => (old = m)), asks = typeof location !== 'undefined' && /[?&]era=complete/.test(location.search);
let old = null; if (asks) await fetchOld();
// built in slices between the frames of the state still shown, which also gives the module time to come
function* before(ctx) {
  if (!old) { let seen = performance.now(); fetchOld(); while (!old) { Promise.resolve().then(() => { seen = performance.now(); }); yield; if (performance.now() - seen > 400) throw new Error('baqi: the state of 1910 is built in slices (mountSoon) or asked for in the address (?era=complete)'); } }
  return yield* old.steps(ctx);
}
export default { id: 'baqi', eras: ['today', 'complete'], eraNames: { complete: { fa: 'حدود ۱۹۱۰', en: 'c. 1910' } }, shared: [], label: { city: 'مدینه', place: 'جنت‌البقیع' }, build: (ctx) => (ctx.era === 'complete' ? before(ctx) : world(ctx, 'baqi')), sitemap: (era) => (era === 'complete' ? import('./medina/1910/sitemap.js') : import('./medina/sitemap.js')) };
