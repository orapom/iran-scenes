// One site map for the whole world: the areas of the mosque's map and of Al-Baqi's, each once.
import { sitemap as Q } from '../prophets-mosque/sitemap.js';
import { sitemap as B } from '../baqi/sitemap.js';
const land = (a) => ({ ...a, goto: a.goto && { ...a.goto, level: 'baqi' } });
export const sitemap = {
  ...Q, meta: { ...Q.meta, id: 'medina/sitemap', name: { fa: 'نقشهٔ مسجدالنبی و جنت‌البقیع', en: "Map of the Prophet's Mosque and Al-Baqi" } },
  areas: [...Q.areas.filter((a) => a.id !== 'baqi'), ...B.areas.map(land)], paths: [...Q.paths, ...B.paths], sources: [...new Set([...Q.sources, ...B.sources])],
};
