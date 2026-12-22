// Makes plan-data.js (every outline of the scene, in metres) from the cached OpenStreetMap JSON (Overpass, `out body`).
//   node src/scenes/bayn-al-haramayn/make-plan.mjs <query.json>
// Frame: origin at the centroid of the plaza's own outline (way 1386102821), +x east, +y up, -z true north. Local
// equirectangular metres on the WGS84 radii at that latitude (error under 0.05 m across the site).
// Everything here is OpenStreetMap geometry (ODbL): grade C (traced from satellite pictures by its mappers).
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2]; if (!src) { console.error('usage: make-plan.mjs <query.json>'); process.exit(2); }
const E = JSON.parse(readFileSync(src, 'utf8')).elements, N = new Map(), W = new Map(), R = new Map();
for (const e of E) ({ node: N, way: W, relation: R })[e.type].set(e.id, e);
const PLAZA = 1386102821, HUSAYN = 14117800, ABBAS = 1386064528, REACH = 420;

const rad = Math.PI / 180, lat0 = 32.6169, a = 6378137, e2 = 0.00669437999, s2 = Math.sin(lat0 * rad) ** 2;
const kz = (a * (1 - e2) / (1 - e2 * s2) ** 1.5) * rad, kx = (a / Math.sqrt(1 - e2 * s2)) * Math.cos(lat0 * rad) * rad;
let org = [44.0342, lat0];
const pt = (id) => { const n = N.get(id); return n && [(n.lon - org[0]) * kx, -(n.lat - org[1]) * kz]; };
const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const centroid = (p) => { const A = area(p); let x = 0, z = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length], c = q[0] * r[1] - r[0] * q[1]; x += (q[0] + r[0]) * c; z += (q[1] + r[1]) * c; }); return [x / (6 * A), z / (6 * A)]; };
const closed = (ids) => ids.length > 3 && ids[0] === ids.at(-1);
const ring = (ids) => { const p = (closed(ids) ? ids.slice(0, -1) : ids).map(pt).filter(Boolean); return p; };
{ const c = centroid(ring(W.get(PLAZA).nodes)); org = [org[0] + c[0] / kx, org[1] - c[1] / kz]; }
const r2 = (p) => p.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]);
const num = (v) => (v == null || Number.isNaN(parseFloat(v)) ? null : parseFloat(v));
const disc = (w) => { const p = ring(w.nodes), c = [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length); return { c, r: p.reduce((s, q) => s + Math.hypot(q[0] - c[0], q[1] - c[1]), 0) / p.length }; };

// a relation's open outer ways, joined end to end
function join(rel, role) {
  const parts = rel.members.filter((m) => m.type === 'way' && m.role === role && W.has(m.ref)).map((m) => [...W.get(m.ref).nodes]), out = parts.shift();
  while (parts.length) {
    const i = parts.findIndex((p) => p[0] === out.at(-1) || p.at(-1) === out.at(-1)); if (i < 0) break;
    const p = parts.splice(i, 1)[0]; if (p[0] !== out.at(-1)) p.reverse(); out.push(...p.slice(1));
  }
  if (!closed(out)) console.warn('relation', rel.id, role, 'does not close');
  return ring(out);
}
const inside = (p, [x, z]) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };

const husayn = join(R.get(HUSAYN), 'outer'), abbas = ring(W.get(ABBAS).nodes);
const gates = (ids) => ids.filter((i) => W.has(i)).map((i) => { const w = W.get(i), t = w.tags; return { osm: i, ar: t.name || null, en: t['name:en'] || null, h: num(t.height), p: r2(ring(w.nodes)) }; });
const domesIn = (poly) => [...W.values()].filter((w) => w.tags?.['roof:shape'] === 'dome' && closed(w.nodes)).map((w) => ({ w, ...disc(w) }))
  .filter((d) => d.r > 1.5 && inside(poly, d.c)).map(({ w, c, r }) => ({ osm: w.id, c: r2([c])[0], r: +r.toFixed(2), y0: num(w.tags.min_height), top: num(w.tags.height), roofH: num(w.tags['roof:height']), colour: w.tags['roof:colour'] || null }));
// a minaret: its gallery disc, with the ring of posts OSM draws round the shaft
const minaret = (id) => { const w = W.get(id), g = disc(w), posts = [...W.values()].filter((v) => v.tags?.min_height === '12' && closed(v.nodes)).map(disc).filter((d) => d.r < 0.6 && Math.hypot(d.c[0] - g.c[0], d.c[1] - g.c[1]) < 4);
  const tops = [...W.values()].filter((v) => v.tags?.['roof:shape'] === 'dome' && v.tags.height && closed(v.nodes)).map((v) => ({ v, ...disc(v) })).filter((d) => d.r < 1.6 && Math.hypot(d.c[0] - g.c[0], d.c[1] - g.c[1]) < 1.5);
  return { osm: id, c: r2([g.c])[0], disc: +g.r.toFixed(2), discY: num(w.tags.min_height), ring: posts.length ? +(posts.reduce((s, d) => s + Math.hypot(d.c[0] - g.c[0], d.c[1] - g.c[1]), 0) / posts.length).toFixed(2) : null, top: Math.max(num(w.tags.height), ...tops.map((d) => num(d.v.tags.height))), upR: tops.length ? +tops[0].r.toFixed(2) : null }; };

const near = (p) => p.some(([x, z]) => Math.hypot(x, z) < REACH), buildings = [], streets = [], roofs = [];
for (const w of W.values()) {
  const t = w.tags || {}, p = ring(w.nodes); if (!p.length || !near(p)) continue;
  if (t.building && closed(w.nodes)) {
    const c = centroid(p); if (inside(husayn, c) || inside(abbas, c) || t['building:levels'] === '0' || num(t.layer) < 0) continue;
    if (t.building === 'roof') { roofs.push({ osm: w.id, h: num(t.height), p: r2(p) }); continue; }
    if ([...gates([988126928, 988126929, 988126930, 988126931, 988126932, 988126933, 988126934, 988126935, 988126936, 988126937])].some((g) => g.osm === w.id) || (w.id >= 1386064529 && w.id <= 1386064575) || w.id === 1386609971) continue;
    if (Math.abs(area(p)) < 6) continue;
    buildings.push({ osm: w.id, levels: num(t['building:levels']), h: num(t.height), name: t.name || null, p: r2(p) });
  } else if (t.highway && !closed(w.nodes) && !['footway', 'corridor', 'steps', 'construction', 'path'].includes(t.highway) && !(num(t.layer) < 0) && !t.tunnel) streets.push({ osm: w.id, kind: t.highway, w: num(t.width), lanes: num(t.lanes), name: t.name || null, p: r2(p) });
}
const data = {
  ORIGIN: { lon: +org[0].toFixed(7), lat: +org[1].toFixed(7) },
  PLAZA: { osm: PLAZA, p: r2(ring(W.get(PLAZA).nodes)) },
  CANOPIES: roofs,
  HUSAYN: { osm: HUSAYN, wallH: num(R.get(HUSAYN).tags.height), p: r2(husayn), court: { osm: 988121281, roofH: 12.5, p: r2(ring(W.get(988121281).nodes)) },
    gates: gates([988126928, 988126929, 988126930, 988126931, 988126932, 988126933, 988126934, 988126935, 988126936, 988126937]), domes: domesIn(husayn), minarets: [1064293328, 1064293498].map(minaret) },
  ABBAS: { osm: ABBAS, wallH: num(W.get(ABBAS).tags.height), p: r2(abbas), court: { osm: 1386064554, roofH: num(W.get(1386064554).tags.height), p: r2(ring(W.get(1386064554).nodes)) },
    gates: gates([1386064555, 1386064556, 1386064562, 1386064563, 1386064564, 1386064565, 1386064571, 1386609971]), domes: domesIn(abbas), minarets: [1064293694, 1386585796].map(minaret) },
  BUILDINGS: buildings, STREETS: streets,
};
const out = new URL('./plan-data.js', import.meta.url);
writeFileSync(out, `// GENERATED by make-plan.mjs from OpenStreetMap (ODbL, (c) its contributors); do not edit by hand. Metres; x east, z south.\n// Every outline and tagged height here is grade C (OSM); null means the map does not say.\n${Object.entries(data).map(([k, v]) => `export const ${k} = ${Array.isArray(v) ? `[\n${v.map((o) => '  ' + JSON.stringify(o)).join(',\n')}\n]` : JSON.stringify(v)};`).join('\n')}\n`);
console.log(data.ORIGIN, 'buildings', buildings.length, 'streets', streets.length, 'roofs', roofs.length);
for (const k of ['HUSAYN', 'ABBAS']) console.log(k, data[k].p.length, data[k].domes, data[k].minarets, data[k].gates.length);
