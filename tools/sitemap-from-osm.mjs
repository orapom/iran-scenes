#!/usr/bin/env node
// sitemap-from-osm.mjs: a first draft of a scene's site map (src/scenes/<id>/sitemap.js, see src/lib/sitemap/README.md)
// from OpenStreetMap: the building, area, water and path outlines in a box (or the OSM objects named), converted to
// the scene's own metres from its origin and north. The draft is for filling in by hand: names, floors, kinds, built
// flags, goto points and the parts OSM does not have (rooms, upper floors) come from plans and the scene itself.
//
//   node tools/sitemap-from-osm.mjs --id falak-ol-aflak --origin 33.4837,48.3535,1170 --north 180 \
//        --bbox 33.4825,48.3515,33.4850,48.3555 [--ways 123,456] [--relations 789] [--out .work/sitemap-draft.js]
//   node tools/sitemap-from-osm.mjs --id <id> --origin <lat,lon[,alt]> --north <deg> --around 120   (metres round the origin)
//   --metres [--scale 1.3]: points in the scene's metres instead of lat/lon; --source api: skip Overpass
//
// --north: the compass bearing of the scene's -z axis (where a camera at yaw 0 looks), the `north` field of the map.
// Data: OpenStreetMap contributors, ODbL 1.0: record "OpenStreetMap (ODbL), ways ..." in places/<id>/SOURCES.md.
// Usage policy: one Overpass request per run, a generic User-Agent, and every answer cached in .work/osm/ (delete the
// file there to fetch again). Nothing else is sent.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { toScene } from '../src/lib/sitemap/geo.js';

const A = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i]; if (k.startsWith('--')) A[k.slice(2)] = process.argv[i + 1]?.startsWith('--') || i + 1 >= process.argv.length ? '1' : process.argv[++i]; }
if (!A.id || !A.origin || A.north === undefined || !(A.bbox || A.ways || A.relations || A.around)) {
  console.error('usage: node tools/sitemap-from-osm.mjs --id <scene> --origin lat,lon[,alt] --north <deg> (--bbox s,w,n,e | --around <m> | --ways a,b | --relations a,b) [--out file]');
  process.exit(1);
}
const [lat0, lon0, alt0 = 0] = A.origin.split(',').map(Number), north = +A.north;
const origin = { lat: lat0, lon: lon0, alt: +alt0 };
const ENDPOINT = A.endpoint || 'https://overpass-api.de/api/interpreter';

// ---- the query
let bbox = A.bbox;
if (!bbox && A.around) { const r = +A.around, dLat = r / 111320, dLon = r / (111320 * Math.cos(lat0 * Math.PI / 180)); bbox = [lat0 - dLat, lon0 - dLon, lat0 + dLat, lon0 + dLon].map((v) => v.toFixed(6)).join(','); }
const sel = [];
if (bbox) for (const k of ['building', 'building:part', 'historic', 'leisure', 'landuse', 'amenity', 'tourism', 'natural', 'water', 'man_made', 'barrier', 'highway', 'area:highway', 'place', 'indoor'])
  sel.push(`way["${k}"](${bbox});`, `relation["${k}"](${bbox});`);
if (A.ways) sel.push(`way(id:${A.ways});`);
if (A.relations) sel.push(`relation(id:${A.relations});`);
const query = `[out:json][timeout:60];(${sel.join('')});out body geom;`;

// ---- fetch once, cached
mkdirSync('.work/osm', { recursive: true });
const file = `.work/osm/${createHash('sha1').update(ENDPOINT + query).digest('hex').slice(0, 16)}.json`;
const UA = { 'User-Agent': 'scene-sitemap-draft/1.0' };
let data;
if (existsSync(file)) data = JSON.parse(readFileSync(file, 'utf8'));
else if (A.source !== 'api') {
  const res = await fetch(ENDPOINT, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(query) }).catch((e) => ({ ok: false, status: e.message }));
  const ok = res.ok && /json/.test(res.headers.get('content-type') || '');
  if (ok) { data = await res.json(); writeFileSync(file, JSON.stringify(data)); }
  else if (!bbox) { console.error(`Overpass: ${res.status}; the OSM API fallback needs --bbox or --around`); process.exit(1); }
  else console.error(`Overpass: ${res.status}; using the OSM API's map call for the box instead`);
}
// the fallback (or --source api): the OSM editing API's map call for the box (small boxes only, < 0.25 km² is kind),
// its nodes joined into each way's geometry here, in the shape Overpass gives
if (!data) {
  const [s, w, n, e] = bbox.split(',').map(Number), apiFile = file.replace('.json', '-api.json');
  let raw;
  if (existsSync(apiFile)) raw = JSON.parse(readFileSync(apiFile, 'utf8'));
  else {
    const res = await fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${w},${s},${e},${n}`, { headers: UA });
    if (!res.ok) { console.error(`OSM API: ${res.status} ${res.statusText}`); process.exit(1); }
    raw = await res.json(); writeFileSync(apiFile, JSON.stringify(raw));
  }
  const nodes = new Map(), ways = new Map();
  for (const el of raw.elements) if (el.type === 'node') nodes.set(el.id, { lat: el.lat, lon: el.lon });
  for (const el of raw.elements) if (el.type === 'way') ways.set(el.id, { ...el, geometry: el.nodes.map((k) => nodes.get(k)).filter(Boolean) });
  const want = (t) => t && Object.keys(t).some((k) => /^(building|building:part|historic|leisure|landuse|amenity|tourism|natural|water|man_made|barrier|highway|area:highway|indoor)$/.test(k));
  const only = new Set((A.ways || '').split(',').filter(Boolean).map(Number));
  data = { elements: [] };
  for (const wy of ways.values()) if (want(wy.tags) || only.has(wy.id)) data.elements.push(wy);
  for (const el of raw.elements) if (el.type === 'relation' && want(el.tags)) data.elements.push({ ...el, members: el.members.map((m) => ({ ...m, geometry: m.type === 'way' ? ways.get(m.ref)?.geometry : null })) });
}

// ---- outlines → areas (closed ways and relation outer rings) and paths (open ways)
const KIND = (t) => t.indoor === 'room' ? 'room' : t.building || t['building:part'] ? 'building' : t.highway === 'steps' ? 'stair'
  : t.natural === 'water' || t.water || t.leisure === 'swimming_pool' || t.man_made === 'reservoir_covered' ? 'water'
  : t.leisure === 'garden' || t.leisure === 'park' || t.landuse === 'grass' || t.natural === 'wood' || t.landuse === 'orchard' ? 'garden'
  : t.highway || t['area:highway'] ? 'street' : t.barrier ? 'wall' : t.historic ? 'building' : 'area';
const r1 = (v) => Math.round(v * 10) / 10;
// lat/lon (the default, `coords: 'latlon'`), or with --metres the scene's own metres (times --scale)
const SC = +(A.scale || 1), r7 = (v) => Math.round(v * 1e7) / 1e7;
const ring = (g) => A.metres ? g.map((p) => toScene(origin, north, p.lat, p.lon)).map(([x, z]) => [r1(x * SC), r1(z * SC)]) : g.map((p) => [r7(p.lat), r7(p.lon)]);
const areas = [], paths = [];
for (const e of data.elements || []) {
  const t = e.tags || {}, name = { fa: t['name:fa'] || t.name || '', en: t['name:en'] || '' };
  const id = `${e.type}-${e.id}`;
  if (e.type === 'way' && e.geometry?.length > 1) {
    const g = e.geometry, closed = g.length > 3 && g[0].lat === g.at(-1).lat && g[0].lon === g.at(-1).lon;
    if (closed && !(t.highway && !t.area)) areas.push({ id, name, kind: KIND(t), poly: ring(g.slice(0, -1)), osm: id, tags: t });
    else paths.push({ id, name, kind: KIND(t), line: ring(g), osm: id, tags: t });
  } else if (e.type === 'relation') {
    for (const [k, m] of (e.members || []).entries()) if ((m.role === 'outer' || m.role === 'inner') && m.geometry?.length > 3) areas.push({ id: `${id}-${k}`, name: m.role === 'inner' ? { fa: '', en: '' } : name, kind: m.role === 'inner' ? 'court' : KIND(t), poly: ring(m.geometry.slice(0, -1)), osm: id, tags: m.role === 'inner' ? { inner: 'of ' + id } : t });
  }
}

// ---- the draft
const js = (o) => JSON.stringify(o);
const out = `// The site map of ${A.id}: a DRAFT from OpenStreetMap (tools/sitemap-from-osm.mjs, ${new Date().toISOString().slice(0, 10)}).
// Fill in: names (fa first), floors, kinds, built flags, goto points, and the rooms and floors OSM has not.
// Format: src/lib/sitemap/README.md. Map data: OpenStreetMap contributors, ODbL 1.0 (record in places/${A.id}/SOURCES.md).
export const sitemap = {
  meta: { id: '${A.id}/sitemap', name: { fa: 'نقشهٔ محوطه', en: 'Site map' }, kind: 'sitemap', place: '${A.id}', made: 'code', sources: ['OpenStreetMap (ODbL): ${[...new Set(areas.concat(paths).map((a) => a.osm))].slice(0, 30).join(', ')}'] },
  origin: ${js(origin)},
  north: ${north},${SC !== 1 ? `
  scale: ${SC},` : ''}${A.metres ? '' : `
  coords: 'latlon',   // poly and line are [lat, lon]; an item with coords: 'scene' gives scene metres [x, z]`}
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  areas: [
${areas.map((a) => `    { id: '${a.id}', name: ${js(a.name)}, kind: '${a.kind}', floor: 'g', built: false, poly: ${js(a.poly)} },   // ${Object.entries(a.tags).filter(([k]) => !k.startsWith('name')).slice(0, 4).map(([k, v]) => `${k}=${v}`).join(' ')}`).join('\n')}
  ],
  paths: [
${paths.map((p) => `    { id: '${p.id}', name: ${js(p.name)}, kind: '${p.kind}', floor: 'g', line: ${js(p.line)} },   // ${Object.entries(p.tags).filter(([k]) => !k.startsWith('name')).slice(0, 3).map(([k, v]) => `${k}=${v}`).join(' ')}`).join('\n')}
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0'],
};
`;
if (A.out) { writeFileSync(A.out, out); console.log(`${areas.length} areas, ${paths.length} paths -> ${A.out} (cache ${file})`); }
else process.stdout.write(out);
