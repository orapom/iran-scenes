// Makes src/map/region.json: the countries around Iran (Egypt and Turkey to Afghanistan and Uzbekistan, and a margin
// beyond), for the map's zoomed-out view, from Natural Earth's public-domain 1:10m data. The page loads it only when
// someone zooms out. Country names (Persian and English) and borders are the data's own: a land border that the data
// marks as disputed, a line of control or indefinite is drawn dashed.
//   B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
//   curl -sSLo /tmp/countries.geojson $B/ne_10m_admin_0_countries.geojson
//   curl -sSLo /tmp/borders.geojson $B/ne_10m_admin_0_boundary_lines_land.geojson
//   node tools/make-region.mjs /tmp/countries.geojson /tmp/borders.geojson
import { readFileSync, writeFileSync } from 'node:fs';
import { project } from '../src/map/project.js';
import { simplify } from './simplify.mjs';

const OWN = { ISR: ['سرزمین‌های اشغالی', 'Occupied Territories'] };   // names this map gives itself (the owner, 24 Dec 2026)
const [cPath, bPath] = process.argv.slice(2);
const J = (p) => JSON.parse(readFileSync(p, 'utf8'));
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
// what is drawn (lon/lat), what the zoomed-out view shows, and the inner part drawn in finer detail
const BOX = [12, 0, 88, 54], VIEW = [24.5, 12, 75.5, 45.8], NEAR = [22, 8, 78, 48];
const inB = ([x, y], b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
const clamp = ([x, y]) => [Math.min(BOX[2], Math.max(BOX[0], x)), Math.min(BOX[3], Math.max(BOX[1], y))];
// a path in relative steps of whole units (an SVG unit is about 2 km): about half the size of absolute numbers
function pathOf(pts, closed) {
  let s = '', px = 0, py = 0;
  pts.forEach(([x, y], i) => {
    const X = Math.round(x), Y = Math.round(y);
    if (i === 0) s += `M${X} ${Y}`; else { const dx = X - px, dy = Y - py; if (!dx && !dy) return; s += `l${dx} ${dy}`; }
    px = X; py = Y;
  });
  return (s + (closed ? 'z' : '')).replace(/ -/g, '-');
}
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };

const countries = [];
for (const f of J(cPath).features) {
  const p = f.properties;
  const rings = [];
  for (const poly of polysOf(f.geometry)) {
    const outer = poly[0];
    if (!outer.some((q) => inB(q, BOX))) continue;
    const near = outer.some((q) => inB(q, NEAR));
    const pr = simplify(outer.slice(0, -1).map(clamp).map(([x, y]) => project(x, y)), near ? 1.1 : 3);
    if (pr.length < 3) continue;
    rings.push({ pr, a: area(pr) });
  }
  if (!rings.length) continue;
  rings.sort((a, b) => b.a - a.a);
  // islets too small to see at the zoomed-out view are left out (the largest piece of a country always stays)
  const keep = rings.filter((r, i) => i === 0 || r.a > 8);
  const iso = p.ISO_A2_EH !== '-99' ? p.ISO_A2_EH : p.ISO_A2 !== '-99' ? p.ISO_A2 : '';
  const [lx, ly] = project(p.LABEL_X, p.LABEL_Y);
  countries.push({ id: p.ADM0_A3, iso, fa: OWN[p.ADM0_A3]?.[0] || p.NAME_FA, en: OWN[p.ADM0_A3]?.[1] || p.NAME, d: keep.map((r) => pathOf(r.pr, true)).join(''), l: [Math.round(lx), Math.round(ly)], a: Math.round(keep[0].a) });
}
// land borders: clipped to the box; dashed where the data says the line is not a settled international boundary
const SOLID = 'International boundary (verify)', DASHED = /Disputed|Line of control|Indefinite|Indeterminant|Unrecognized/;
let solid = '', dashed = '';
for (const f of J(bPath).features) {
  const cl = f.properties.FEATURECLA; if (cl !== SOLID && !DASHED.test(cl)) continue;   // UN zones, leases: not borders
  const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const line of lines) {
    let run = [];
    const flush = () => { if (run.length > 1) { const pts = simplify(run.map(([x, y]) => project(x, y)), run.some((q) => inB(q, NEAR)) ? 1.1 : 3); const d = pathOf(pts, false); if (cl === SOLID) solid += d; else dashed += d; } run = []; };
    for (const q of line) { if (inB(q, BOX)) run.push(q); else flush(); }
    flush();
  }
}
const [x0, y1] = project(BOX[0], BOX[1]), [x1, y0] = project(BOX[2], BOX[3]);
const [vx0, vy1] = project(VIEW[0], VIEW[1]), [vx1, vy0] = project(VIEW[2], VIEW[3]);
const r = (v) => Math.round(v);
const out = { box: [r(x0), r(y0), r(x1 - x0), r(y1 - y0)], view: [r(vx0), r(vy0), r(vx1 - vx0), r(vy1 - vy0)], countries, borders: { solid, dashed } };
const json = JSON.stringify(out);
writeFileSync(new URL('../src/map/region.json', import.meta.url), json);
console.log(countries.length, 'countries,', (json.length / 1024).toFixed(0), 'KB');
