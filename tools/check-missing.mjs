// What is in the real place and not on the scene's map?  node tools/check-missing.mjs <id> [--around 100] [--osm file.json] [--out file.txt] [--fetch] [--all]
// Compares what OpenStreetMap knows in and round the place (buildings, courts, car parks, gardens, water, gates, statues and other points; streets, walls,
// watercourses, power lines; villages near by) with the areas, paths and labels of src/scenes/<id>/sitemap.js, today's era, and lists what the map lacks:
// named things first, then by size, each with its size, where it lies from the scene's origin, its place on the earth and its OSM id.
//   --around: metres round everything the map says is built (default 100). --osm: an answer you have already (Overpass `out geom`, or the OSM API's map.json).
//   --fetch: ask again although an answer is cached (.work/osm/missing-<id>.json). --all: small nameless buildings and paths one by one too, not only counted.
// A hint, not a verdict: OSM has errors and holes of its own (it seldom knows rooms, courts, trees), so satellite pictures, plans and photos come first; and a thing
// can be on the map under another shape. One Overpass request per scene, with a generic User-Agent; data: OpenStreetMap contributors, ODbL 1.0.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { prepare } from '../src/lib/sitemap/data.js';

const M_LAT = 111320, A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, id = A.find((a) => !a.startsWith('--')), all = A.includes('--all');
if (!id) { console.error('usage: node tools/check-missing.mjs <id> [--around 100] [--osm file.json] [--out file.txt] [--fetch] [--all]'); process.exit(2); }
const file = `src/scenes/${id}/sitemap.js`; if (!existsSync(file)) { console.error(`${id}: no ${file}`); process.exit(2); }
const mod = await import(pathToFileURL(file)), map = mod.sitemap ?? mod.default, M = prepare(map), O = map.origin, kx = M_LAT * Math.cos(O.lat * Math.PI / 180), EN = (p) => [(p.lon - O.lon) * kx, (p.lat - O.lat) * M_LAT];
const areas = M.areas.filter((a) => a.era !== 'complete' && a.P.length > 2), paths = M.paths.filter((p) => p.era !== 'complete' && p.L.length > 1);

// ---------------------------------------------------------------- the box: what is built, and round it
const around = +opt('around', 100), built = areas.filter((a) => a.built && !/^(park|hill)$/.test(a.kind)), of = (built.length ? built : areas).flatMap((a) => a.P), lim = (v, m) => Math.max(-m, Math.min(m, v));
const box = [0, 1].flatMap((k) => [Math.min(...of.map((p) => p[k])) - around, Math.max(...of.map((p) => p[k])) + around]).map((v) => lim(v, 2500)), [e0, e1, n0, n1] = box, bb = [O.lat + n0 / M_LAT, O.lon + e0 / kx, O.lat + n1 / M_LAT, O.lon + e1 / kx].map((v) => v.toFixed(6)).join(',');

// ---------------------------------------------------------------- what OSM has there
const KEYS = 'building|building:part|historic|leisure|landuse|amenity|tourism|natural|water|waterway|man_made|barrier|highway|area:highway|power|railway|bridge|shop|office|entrance|heritage|memorial|archaeological_site';
async function osm() {
  if (opt('osm')) return norm(JSON.parse(readFileSync(opt('osm'), 'utf8')));
  const cache = `.work/osm/missing-${id}.json`; mkdirSync('.work/osm', { recursive: true }); if (existsSync(cache) && !A.includes('--fetch')) return norm(JSON.parse(readFileSync(cache, 'utf8')));
  const far = `node["place"](around:4000,${O.lat},${O.lon});`, q = `[out:json][timeout:90];(nwr[~"^(${KEYS})$"~"."](${bb});${far});out body geom qt;`;
  for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) {
    const res = await fetch(url, { method: 'POST', headers: { 'User-Agent': 'scene-sitemap-check/1.0', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) }).catch((e) => ({ ok: false, status: e.message }));
    if (res.ok && /json/.test(res.headers.get('content-type') || '')) { const d = await res.json(); if (!d.remark) { writeFileSync(cache, JSON.stringify(d)); return norm(d); } console.error(`${url}: ${d.remark}`); } else console.error(`${url}: ${res.status}`);
    await new Promise((f) => setTimeout(f, 5000));
  }
  console.error(`${id}: no answer from Overpass; try again later or give --osm`); process.exit(3);
}
function norm(d) {   // the OSM API's map.json holds bare nodes: join them to the ways, as Overpass' `out geom` does
  if (d.elements.some((e) => e.type === 'way' && !e.geometry && e.nodes)) { const N = new Map(d.elements.filter((e) => e.type === 'node').map((e) => [e.id, e])), W = new Map(); for (const e of d.elements) if (e.type === 'way') { e.geometry = e.nodes.map((k) => N.get(k)).filter(Boolean); W.set(e.id, e); } for (const e of d.elements) if (e.type === 'relation') for (const m of e.members) if (m.type === 'way') m.geometry = W.get(m.ref)?.geometry; }
  return d.elements.filter((e) => e.tags);
}
// the outer rings of a relation, its ways joined end to end
function rings(e) { const L = (e.members || []).filter((m) => m.role !== 'inner' && m.geometry?.length > 1).map((m) => m.geometry.filter(Boolean).slice()), out = [], same = (a, b) => Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lon - b.lon) < 1e-7; while (L.length) { let r = L.pop(); for (let go = true; go && !same(r[0], r.at(-1));) { go = false; for (let i = 0; i < L.length; i++) { const w = L[i]; if (same(r.at(-1), w[0])) r = r.concat(w.slice(1)); else if (same(r.at(-1), w.at(-1))) r = r.concat(w.slice(0, -1).reverse()); else continue; L.splice(i, 1); go = true; break; } } if (r.length > 3) out.push(r); } return out; }

const within = (P, e, n) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > n) !== (P[j][1] > n) && e < (P[j][0] - P[i][0]) * (n - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const size = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return Math.abs(a / 2); };
const mean = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], inBox = ([e, n]) => e > e0 && e < e1 && n > n0 && n < n1;
const segD = ([x, y], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
const lineD = (p, L, closed) => { let d = 1e9; for (let i = closed ? 0 : 1; i < L.length; i++) d = Math.min(d, segD(p, L.at(i - 1), L[i])); return d; };
const inner = (P) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y), out = [], n = 9; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = [a + (b - a) * (i + 0.5) / n, c + (d - c) * (j + 0.5) / n]; if (within(P, ...p)) out.push(p); } return out.length ? out : [mean(P)]; };
const plainName = (s) => String(s || '').toLowerCase().replace(/[\u064b-\u0652\u200c\s·,.'’()-]+/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک'), names = new Set([...areas, ...paths, ...M.labels].flatMap((a) => [a.name?.fa, a.name?.en, a.fa, a.en]).map(plainName).filter((s) => s.length > 3));
for (const a of areas) a.S = size(a.P);
const HOUSE = /^(building|room|hall|iwan|tower|wall|gate|roof|stair)$/;

// ---------------------------------------------------------------- each thing: what it is, and is it on the map
const KIND = (t) => (t.building || t['building:part'] ? ['building', t.amenity || t.tourism || t.historic || t.shop || t.office || (t.building === 'yes' ? '' : t.building)] : t.power ? ['power', t.power] : t.waterway || t.natural === 'water' || t.water || /^(swimming_pool)$/.test(t.leisure) || t.amenity === 'fountain' ? ['water', t.waterway || t.water || t.amenity || t.leisure || 'water']
  : t.highway || t['area:highway'] || t.railway ? ['street', t.highway || t.railway || t['area:highway']] : t.barrier || t.entrance ? [/gate|entrance|yes|main|lift/.test(t.entrance || t.barrier) ? 'gate' : 'wall', t.barrier || 'entrance'] : t.place ? ['settlement', t.place]
  : t.amenity === 'parking' ? ['car park', ''] : t.landuse || t.leisure || (t.natural && t.natural !== 'tree') ? ['ground', t.leisure || t.landuse || t.natural] : t.natural === 'tree' ? null : ['other', t.historic || t.amenity || t.tourism || t.man_made || t.shop || t.office || t.heritage || '']);
const compass = ([e, n]) => { const d = Math.hypot(e, n), b = (Math.atan2(e, n) * 180 / Math.PI + 360) % 360; return `${Math.round(d)} m ${['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(b / 45) % 8]}`; };
const found = { on: 0, unbuilt: 0 }, miss = [], els = await osm();
const seenNames = new Map();
for (const e of els) {
  const t = e.tags, k = KIND(t); if (!k) continue; const name = t['name:fa'] || t.name || '', en = t['name:en'] || '', known = [name, en].some((s) => names.has(plainName(s)));
  const put = (o) => { if (!known) miss.push({ kind: k[0], what: k[1], name, en, id: `${e.type}/${e.id}`, tags: t, ...o }); else found.on++; };
  if (e.type === 'node') { const p = EN(e); if (k[0] === 'settlement') { if (Math.hypot(...p) < 4000) put({ at: p }); continue; } if (!inBox(p) || (k[0] === 'street' && !/^(bus_stop)$/.test(t.highway)) || (k[0] === 'wall')) continue;
    if (areas.some((a) => (a.S < 400 && within(a.P, ...p)) || Math.hypot(a.c[0] - p[0], a.c[1] - p[1]) < (k[0] === 'gate' ? 6 : 4)) || M.labels.some((l) => Math.hypot(l.c[0] - p[0], l.c[1] - p[1]) < 6)) { found.on++; continue; } put({ at: p }); continue; }
  const R = e.type === 'relation' ? rings(e) : e.geometry?.length > 1 ? [e.geometry.filter(Boolean)] : []; if (!R.length) continue;
  const line = !(e.type === 'relation' || (R[0].length > 3 && R[0][0].lat === R[0].at(-1).lat && R[0][0].lon === R[0].at(-1).lon)) || /^(street|power)$/.test(k[0]) && t.area !== 'yes' && !t['area:highway'] || k[0] === 'wall' || (t.waterway && t.waterway !== 'riverbank' && t.waterway !== 'dock');
  if (line) {   // sampled every 5 m inside the box
    const pts = []; for (const g of R) { const L = g.map(EN); for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]), n = Math.max(1, Math.round(d / 5)); for (let j = 0; j < n; j++) pts.push([L[i - 1][0] + (L[i][0] - L[i - 1][0]) * j / n, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * j / n, d / n]); } }
    const P = pts.filter(inBox); if (!P.length) continue; const reach = k[0] === 'wall' ? 4 : k[0] === 'water' ? 8 : 7, kinds = k[0] === 'street' ? /^(street|path|stair|court|terrace|area)$/ : k[0] === 'water' ? /^water$/ : k[0] === 'wall' ? /./ : /^$/, pk = k[0] === 'street' ? /^(street|path|stair)$/ : k[0] === 'water' ? /^water$/ : k[0] === 'wall' ? /^wall$/ : /^$/;
    const lost = P.filter((p) => !paths.some((q) => pk.test(q.kind || 'path') && lineD(p, q.L) < reach + (q.width || 0) / 2) && !areas.some((a) => kinds.test(a.kind) && (k[0] === 'wall' ? lineD(p, a.P, true) < reach : within(a.P, p[0], p[1])))), m = lost.reduce((s, p) => s + p[2], 0), M2 = P.reduce((s, p) => s + p[2], 0);
    if (m < 0.5 * M2 || m < 8) { found.on++; continue; } put({ at: lost[lost.length >> 1], len: m }); continue;
  }
  for (const g of R) { const P = g.map(EN), S = size(P), c = mean(P); if (!inBox(c) && !P.some(inBox)) continue; const I = inner(P);
    const cover = (test) => I.filter((p) => areas.some((a) => test(a) && within(a.P, ...p))).length / I.length;
    const near = areas.filter((a) => a.S > S / 6 && a.S < S * 6 && (within(a.P, ...c) || within(P, ...a.c)));
    const ok = k[0] === 'building' ? cover((a) => HOUSE.test(a.kind) && a.S < Math.max(400, S * 12)) > 0.45 || near.some((a) => HOUSE.test(a.kind)) : k[0] === 'water' ? cover((a) => a.kind === 'water') > 0.4 : near.length > 0 || cover((a) => a.S < S * 4) > 0.5;
    if (ok) { found.on++; if (near.length && near.every((a) => !a.built)) found.unbuilt++; } else put({ at: c, S }); }
}

// ---------------------------------------------------------------- the list
const L = [], GROUP = { building: 'Buildings', 'car park': 'Car parks', water: 'Water and watercourses', gate: 'Gates and entrances', other: 'Monuments and other things', ground: 'Gardens, grounds, land', wall: 'Walls and fences', street: 'Streets and paths', power: 'Power lines and masts', settlement: 'Villages and quarters within 4 km' };
const heavy = (o) => (o.name || o.en ? 1e9 : 0) + (o.S || 0) + (o.len || 0) * 5, SMALL = { building: (o) => o.S < 150, street: (o) => (o.len || 0) < 40, power: (o) => o.what === 'tower' || o.what === 'pole', gate: (o) => !o.len && !o.name };
L.push(`${id}: in OpenStreetMap and not on the site map (${new Date().toISOString().slice(0, 10)}; ${around} m round what is built, ${Math.round(e1 - e0)} x ${Math.round(n1 - n0)} m; data OpenStreetMap contributors, ODbL 1.0)`,
  `On the map: ${found.on} of ${found.on + miss.length} things; ${found.unbuilt} of them marked not built. The map itself: ${areas.filter((a) => a.built === true).length} built, ${areas.filter((a) => a.built === 'shell').length} shell, ${areas.filter((a) => !a.built).length} not built.`, 'A hint only: check each against the satellite picture and photos.');
for (const [k, title] of Object.entries(GROUP)) { const G = miss.filter((o) => o.kind === k).sort((a, b) => heavy(b) - heavy(a)); if (!G.length) continue; const big = all ? G : G.filter((o) => o.name || o.en || !SMALL[k]?.(o)), rest = G.length - big.length; L.push('', `${title}: ${G.length}`);
  for (const o of big.slice(0, all ? 1e9 : 60)) { const [la, lo] = [O.lat + o.at[1] / M_LAT, O.lon + o.at[0] / kx]; L.push(`- ${[o.name, o.en].filter(Boolean).join(' · ') || '(no name)'}${o.what ? `, ${o.what}` : ''}${o.S ? `, ${Math.round(o.S)} m2` : ''}${o.len ? `, ${Math.round(o.len)} m long` : ''}, ${compass(o.at)}, ${la.toFixed(5)},${lo.toFixed(5)}, ${o.id}`); }
  if (big.length > 60 && !all) L.push(`- and ${big.length - 60} more`); if (rest) { const S = G.filter((o) => !big.includes(o)); L.push(`- ${rest} small nameless ones${k === 'building' ? `, ${Math.round(S.reduce((s, o) => s + o.S, 0))} m2 together` : k === 'street' ? `, ${Math.round(S.reduce((s, o) => s + (o.len || 0), 0))} m together` : ''} (--all lists them)`); } }
if (!miss.length) L.push('', 'Nothing.');
const text = L.join('\n') + '\n'; if (opt('out')) { writeFileSync(opt('out'), text); console.log(`${id}: ${miss.length} missing, ${found.on} on the map -> ${opt('out')}`); } else process.stdout.write(text);
