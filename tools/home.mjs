// The main page as it is shipped: site/index.html with site/home.css put inside, and a link for each place marked
// `home: true` in src/places.js, west to east as they stand on the map. Used by tools/build.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PLACES, where } from '../src/places.js';
import { project } from '../src/map/project.js';
import { ageTagged } from '../src/pages/age.js';

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function homePage(tpl) {
  // the pictures' and letters' addresses change with what is in them, so no browser keeps an old one
  const h = createHash('sha1'); for (const d of ['site/home', 'site/fonts']) for (const f of readdirSync(d).sort()) h.update(readFileSync(`${d}/${f}`));
  const rev = h.digest('hex').slice(0, 8), list = PLACES.filter((p) => (p.home || process.env.HOME_ALL) && p.built)   // (HOME_ALL=1: every place, to try the page full)
    .sort((a, b) => a.lon - b.lon);
  const links = list.map((p) => {
    const [x, y] = project(p.lon, p.lat), name = { ...(p.card?.name || { fa: p.fa.place, en: p.en.place }) }, what = p.card?.what || { fa: where(p, 'fa', { county: false }), en: where(p, 'en', { county: false }) };
    for (const l of ['fa', 'en']) name[l] = name[l].replace(/ (\([^)]*\))$/, '\u00a0$1');   // a short word in brackets stays with the name
    // what it is and how old, when pointed at
    const line = (l) => { const ago = ageTagged(p.age, l).find((a) => a.k === 'ago')?.t; return esc(what[l] + (ago ? (l === 'fa' ? '، ' : ', ') + ago : '')); };
    return `    <a href="./${p.id}/" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}"><span class="dot" aria-hidden="true"></span><span class="tag"><b lang="fa">${esc(name.fa)}</b><span lang="en">${esc(name.en)}</span><i lang="fa">${line('fa')}</i></span></a>`;
  });
  const css = readFileSync('site/home.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '');
  const v = { css, rev, places: links.join('\n') };
  return tpl.replace(/\{\{(css|places)\}\}/g, (_, k) => v[k]).replace(/\{\{rev\}\}/g, rev);
}
