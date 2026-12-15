// Makes src/map/provinces.json: SVG paths of Iran's 31 provinces and of the two seas (the Persian Gulf with the Gulf
// of Oman, and the Caspian), from Natural Earth's public-domain 1:10m data:
//   B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
//   curl -sSLo /tmp/adm1.geojson $B/ne_10m_admin_1_states_provinces.geojson
//   curl -sSLo /tmp/ocean.geojson $B/ne_10m_ocean.geojson
//   curl -sSLo /tmp/minor.geojson $B/ne_10m_minor_islands.geojson
//   node tools/make-map.mjs /tmp/adm1.geojson /tmp/ocean.geojson /tmp/minor.geojson
// The projection lives in src/map/project.js, so pins use the same one. Counties: tools/make-counties.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { project, VIEW } from '../src/map/project.js';

const [admPath, oceanPath, minorPath] = process.argv.slice(2);
const src = JSON.parse(readFileSync(admPath, 'utf8'));
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const TOL = 0.6; // simplification tolerance in SVG units

export function simplify(pts, tol = TOL) { // Douglas–Peucker
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const path = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z';
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

const out = {};
for (const f of src.features) {
  const p = f.properties; if (p.adm0_a3 !== 'IRN') continue;
  let d = '';
  for (const poly of polysOf(f.geometry)) for (const ring of poly) {
    const pts = simplify(ring.slice(0, -1).map(([lon, lat]) => project(lon, lat)));
    if (pts.length < 3) continue;
    d += path(pts);
  }
  out[slug(p.name)] = { d, fa: (p.name_fa || '').replace(/^استان /, ''), en: p.name };
}

// The seas: the ocean (the Persian Gulf, the Gulf of Oman, and the Caspian, its own polygon in the data). Points far
// outside the map are clamped to a wide box around it: the shapes stay right wherever the map can show them.
const water = {};
if (oceanPath) {
  const ocean = JSON.parse(readFileSync(oceanPath, 'utf8')).features[0].geometry;
  const [x0, y0, x1, y1] = [37, 17, 71, 46];
  let d = '';
  for (const poly of polysOf(ocean)) for (const ring of poly) {
    let inBox = false; for (const [x, y] of ring) if (x > x0 && x < x1 && y > y0 && y < y1) { inBox = true; break; }
    if (!inBox) continue;
    const c = [];
    for (const [x, y] of ring.slice(0, -1)) {
      const p = [Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y))];
      const q = c[c.length - 1]; if (!q || q[0] !== p[0] || q[1] !== p[1]) c.push(p);
    }
    const pts = simplify(c.map(([lon, lat]) => project(lon, lat)), 0.7);
    if (pts.length >= 3) d += path(pts);
  }
  water.sea = d;
}
// Small islands that the province shapes leave out (the Tunbs and others), from Natural Earth's minor islands.
const islets = [];
if (minorPath) {
  for (const f of JSON.parse(readFileSync(minorPath, 'utf8')).features) for (const poly of polysOf(f.geometry)) {
    const r = poly[0], lon = r.reduce((s, p) => s + p[0], 0) / r.length, lat = r.reduce((s, p) => s + p[1], 0) / r.length;
    // Iranian waters of the Gulf only: north of the median line, roughly (the islands near the UAE coast are left out)
    if (!(lon > 48 && lon < 57.5 && lat > 25.7 && lat < 30.6 && lat > 25.7 + (lon - 52) * 0.05)) continue;
    const pts = simplify(r.slice(0, -1).map(([x, y]) => project(x, y)), 0.15);
    if (pts.length >= 3) islets.push(path(pts));
  }
}
writeFileSync(new URL('../src/map/provinces.json', import.meta.url), JSON.stringify({ view: VIEW, provinces: out, water, islets: islets.join('') }));
console.log(Object.keys(out).length, 'provinces;', Object.keys(water).join(' '), 'water;', islets.length, 'islets');
