// Makes src/map/provinces.json (SVG paths of Iran's 31 provinces) from Natural Earth's public-domain admin-1 data:
//   curl -sSLo /tmp/adm1.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
//   node tools/make-map.mjs /tmp/adm1.geojson
// The projection lives in src/map/project.js, so pins use the same one.
import { readFileSync, writeFileSync } from 'node:fs';
import { project, VIEW } from '../src/map/project.js';

const src = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const TOL = 0.6; // simplification tolerance in SVG units

function simplify(pts) { // Douglas–Peucker
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (d > md) { md = d; mi = i; } }
    if (md > TOL) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const out = {};
for (const f of src.features) {
  const p = f.properties; if (p.adm0_a3 !== 'IRN') continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    const pts = simplify(ring.slice(0, -1).map(([lon, lat]) => project(lon, lat)));
    if (pts.length < 3) continue;
    d += 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z';
  }
  out[slug(p.name)] = { d, fa: (p.name_fa || '').replace(/^استان /, ''), en: p.name };
}
writeFileSync(new URL('../src/map/provinces.json', import.meta.url), JSON.stringify({ view: VIEW, provinces: out }));
console.log(Object.keys(out).length, 'provinces', Object.keys(out).join(' '));
