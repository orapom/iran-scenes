// The main page as it is shipped: site/index.html with site/home.css put inside, and a link for each place marked
// `home: true` in src/places.js, west to east as they stand on the map. Used by tools/build.mjs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PLACES, where } from '../src/places.js';
import { project } from '../src/map/project.js';
import { ageTagged } from '../src/pages/age.js';

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function homePage(tpl) {
  // the pictures' and letters' addresses change with what is in them, so no browser keeps an old one
  const h = createHash('sha1'); for (const d of ['site/home', 'site/fonts']) for (const f of readdirSync(d).sort()) h.update(readFileSync(`${d}/${f}`));
  const rev = h.digest('hex').slice(0, 8), list = PLACES.filter((p) => p.home && p.built).sort((a, b) => a.lon - b.lon);
  const way = '<span class="go" aria-hidden="true"><span lang="fa">ورود</span> <span lang="en">Enter</span></span>';
  const links = list.map((p) => {
    const [x, y] = project(p.lon, p.lat), name = { ...(p.card?.name || { fa: p.fa.place, en: p.en.place }) }, what = p.card?.what || { fa: where(p, 'fa', { county: false }), en: where(p, 'en', { county: false }) };
    for (const l of ['fa', 'en']) name[l] = name[l].replace(/ (\([^)]*\))$/, '\u00a0$1');   // a short word in brackets stays with the name
    // what it is and how old; the line breaks between the two if it has to
    const line = (l) => { const ago = ageTagged(p.age, l).find((a) => a.k === 'ago')?.t; return `<span>${esc(what[l].replace(/ I$/, '\u00a0I'))}${ago ? (l === 'fa' ? '،' : ',') : ''}</span>${ago ? ` <span>${esc(ago)}</span>` : ''}`; };
    for (const t of ['day', 'night']) if (!existsSync(`site/home/${p.id}-${t}.webp`)) console.warn(`main page: no picture ${p.id}-${t}.webp (tools/make-home-pictures.mjs makes it)`);
    const pic = (t) => `--${t}:url(./home/${p.id}-${t}.webp?v=${rev})`;
    return `    <a href="./${p.id}/" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}"><span class="eye"><span class="glass" style="${pic('day')};${pic('night')}"><i></i><i></i></span>${way}</span><span class="cap"><b lang="fa">${esc(name.fa)}</b><i class="en" lang="en">${esc(name.en)}</i><small lang="fa">${line('fa')}</small><small lang="en">${line('en')}</small></span></a>`;
  });
  const css = readFileSync('site/home.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '');
  const v = { css, rev, n: list.length, places: links.join('\n') };
  return tpl.replace(/\{\{(css|n|places)\}\}/g, (_, k) => v[k]).replace(/\{\{rev\}\}/g, rev);
}
