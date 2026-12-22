// check-pins.mjs (run through tools/check-places.mjs when given border files, or directly).
// Checks every place in src/places.js against the borders: a place in Iran lies in its province (Natural Earth), and, when
// a county border file is given, in its county; a place on an island or at sea, on that island's outline or in the water;
// a place abroad, in its country (Natural Earth admin-0). Also checks the map projection with known cities. Prints a table.
//   node tools/check-places.mjs <ne_10m_admin_1.geojson> <ne_10m_ocean.geojson> [ne_10m_admin_0_countries.geojson] [counties.geojson] [old-places.json]
// (sources: see tools/make-map.mjs and tools/make-region.mjs; pass - to skip a file. The county file is only read here,
// never shipped: any county border geojson with adm2_name / adm2_name1 properties. old-places.json: [{id, lat, lon}] to show
// what moved)
import { readFileSync } from 'node:fs';
import { PLACES } from '../src/places.js';
import { project } from '../src/map/project.js';

const [neP, oceanP, adm0P, ochaP, oldP] = process.argv.slice(2).map((a) => (a === '-' ? '' : a));
const J = (p) => JSON.parse(readFileSync(p, 'utf8'));
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const inGeom = (g, x, y) => polysOf(g).some((poly) => inRing(poly[0], x, y) && !poly.slice(1).some((h) => inRing(h, x, y)));
const km = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
// distance from a point to a geometry's edge, km (rough: in degrees scaled at that latitude)
function edgeKm(g, x, y) {
  let m = Infinity; const k = Math.cos(y * Math.PI / 180);
  for (const poly of polysOf(g)) for (const r of poly) for (let i = 1; i < r.length; i++) {
    const ax = (r[i - 1][0] - x) * k, ay = r[i - 1][1] - y, bx = (r[i][0] - x) * k, by = r[i][1] - y, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)); m = Math.min(m, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return m * 111.2;
}
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const prov = Object.fromEntries(J(neP).features.filter((f) => f.properties.adm0_a3 === 'IRN').map((f) => [slug(f.properties.name), f.geometry]));
const counties = ochaP ? J(ochaP).features : [];
const countries = adm0P ? J(adm0P).features : [];
const ocean = J(oceanP).features[0].geometry;
const old = oldP ? Object.fromEntries(J(oldP).map((o) => [o.id, o])) : {};
const ISL = J(new URL('../src/map/islands.json', import.meta.url)).islands;
const norm = (s) => (s || '').toLowerCase().replace(/[^a-z]/g, '');

const rows = []; let bad = 0;
for (const p of PLACES) {
  const o = old[p.id], moved = o ? km(o.lat, o.lon, p.lat, p.lon) : 0;
  if (!p.province) { // abroad, or in open sea: its country, or the water
    const sea = inGeom(ocean, p.lon, p.lat), c = countries.find((f) => inGeom(f.geometry, p.lon, p.lat))?.properties;
    const got = c ? (c.ISO_A2_EH !== '-99' ? c.ISO_A2_EH : c.ISO_A2) : '';
    const ok = p.sea ? (sea ? 'sea (ok)' : 'NO (not at sea)') : !countries.length ? 'not checked' : got === (p.country || 'IR') ? `yes (${got})` : `NO (${got || 'none'})`;
    if (ok.startsWith('NO')) bad++;
    rows.push([p.id, o ? `${o.lat.toFixed(4)},${o.lon.toFixed(4)}` : '', `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`, moved.toFixed(1) + ' km', ok, 'n/a']);
    continue;
  }
  const inProv = inGeom(prov[p.province], p.lon, p.lat);
  const cHere = counties.find((f) => inGeom(f.geometry, p.lon, p.lat));
  const sea = inGeom(ocean, p.lon, p.lat);
  const want = p.county ? [p.county.en, p.county.y2019?.en].filter(Boolean) : [];
  const wantFa = p.county ? [p.county.fa, p.county.y2019?.fa].filter(Boolean).map((s) => s.replace(/[\s\u200c]/g, '')) : [];
  let provOk = inProv ? 'yes' : sea ? 'sea' : 'NO';
  let countyOk = !counties.length ? 'not checked' : !p.county ? (p.imaginary ? 'n/a' : 'missing') : cHere ? (want.some((w) => norm(w) === norm(cHere.properties.adm2_name)) || wantFa.includes((cHere.properties.adm2_name1 || '').replace(/^شهرستان\s*/, '').replace(/[\s\u200c]/g, '')) ? 'yes' : `NO (${cHere.properties.adm2_name})`) : sea ? 'sea' : 'NO (none)';
  // a point at sea that should be on an island: say how far the nearest land of its county is
  if (!cHere && p.county && !p.atSea) {
    const f = counties.find((c) => want.some((w) => norm(w) === norm(c.properties.adm2_name)));
    if (f) countyOk += ` ${edgeKm(f.geometry, p.lon, p.lat).toFixed(2)} km off its county`;
  }
  if (p.atSea && sea) provOk = countyOk = 'sea (ok)';
  // a place on a small island that the borders leave out: how far from that island's listed centre
  const isl = ISL.find((s) => s.place === p.id);
  if (isl && (sea || provOk === 'NO')) {
    const d = km(isl.lat, isl.lon, p.lat, p.lon), same = want.some((w) => norm(w) === norm(isl.county.en));
    provOk = `island, ${d.toFixed(2)} km from its listed centre`;
    if (d < 1.5 && !countyOk.startsWith('yes')) countyOk = same ? `yes (island list: ${isl.county.en})` : `NO (island list: ${isl.county.en})`;
  }
  // in its county's polygon but outside the coarser province shape (a small island): the county says the province
  if (provOk === 'NO' && countyOk === 'yes') provOk = 'yes (by county)';
  if (provOk === 'NO' || /^(NO|sea [\d.]+ km off)/.test(countyOk) || countyOk.includes('off its county') || countyOk === 'missing') bad++;
  rows.push([p.id, o ? `${o.lat.toFixed(4)},${o.lon.toFixed(4)}` : '', `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`, moved.toFixed(1) + ' km', provOk, countyOk]);
}
const w = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length), ['id', 'old', 'new', 'moved', 'province ok', 'county ok'][i].length));
const line = (r) => r.map((c, i) => String(c).padEnd(w[i])).join('  ');
console.log(line(['id', 'old', 'new', 'moved', 'province ok', 'county ok']));
for (const r of rows) console.log(line(r));
console.log(`${rows.length} places, ${bad} with a problem`);

// the projection: distances on the map against true great-circle distances, from Tehran
const CITIES = [['Tehran', 35.6892, 51.389], ['Tabriz', 38.0800, 46.2919], ['Mashhad', 36.2605, 59.6168], ['Isfahan', 32.6539, 51.6660], ['Shiraz', 29.5918, 52.5837], ['Ahvaz', 31.3183, 48.6706], ['Kerman', 30.2839, 57.0834], ['Zahedan', 29.4963, 60.8629], ['Bandar Abbas', 27.1832, 56.2666], ['Rasht', 37.2808, 49.5832], ['Kermanshah', 34.3142, 47.0650], ['Yazd', 31.8974, 54.3569], ['Bushehr', 28.9234, 50.8203], ['Chabahar', 25.2919, 60.6430]];
const [tx, ty] = project(CITIES[0][2], CITIES[0][1]);
const S = project(0, 0)[1] - project(0, 1)[1];       // SVG units per degree of latitude
const unitKm = 111.2 / S;                            // km per SVG unit north–south
console.log('\nprojection check (from Tehran): true km, map km, error');
let worst = 0;
for (const [n, la, lo] of CITIES.slice(1)) {
  const [x, y] = project(lo, la), mapKm = Math.hypot(x - tx, y - ty) * Math.abs(unitKm), t = km(CITIES[0][1], CITIES[0][2], la, lo), e = mapKm - t;
  worst = Math.max(worst, Math.abs(e));
  const pin = Object.entries(prov).find(([, g]) => inGeom(g, lo, la))?.[0] || 'none';
  console.log(`${n.padEnd(13)} ${t.toFixed(0).padStart(5)} ${mapKm.toFixed(0).padStart(5)} ${(e >= 0 ? '+' : '') + e.toFixed(0)} km (${(100 * e / t).toFixed(1)}%)  in ${pin}`);
}
console.log(`worst ${worst.toFixed(0)} km`);
