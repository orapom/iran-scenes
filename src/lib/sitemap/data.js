// A site map's data made ready to draw: every area and path in east/north metres (north up), the floors in order,
// each area's centre and where a click takes you. The format is in ./README.md; check(map) lists what is wrong.
import { ptsToScene, sceneToEN } from './geo.js';
import { guesses } from './shape.js';

export const KINDS = ['building', 'room', 'hall', 'iwan', 'court', 'garden', 'terrace', 'stair', 'street', 'path', 'water', 'fountain',
  'roof', 'tower', 'wall', 'gate', 'hill', 'park', 'area'];

const centroid = (P) => {   // the area centroid of a polygon (its mean for a degenerate one)
  let a = 0, x = 0, y = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const f = P[j][0] * P[i][1] - P[i][0] * P[j][1]; a += f; x += (P[j][0] + P[i][0]) * f; y += (P[j][1] + P[i][1]) * f; }
  if (Math.abs(a) < 1e-6) return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  return [x / (3 * a), y / (3 * a)];
};

// a map in one of its states: its areas, paths and labels marked with another `era` left out, and floors nothing of it stands on
export function forEra(m, e) {
  const K = ['areas', 'paths', 'labels'].filter((k) => m[k]?.some?.((a) => a.era)); if (!K.length) return m;
  const n = { ...m }; for (const k of K) n[k] = m[k].filter((a) => !a.era || a.era === e);
  if (m.floors?.length > 1 && n.areas) { const f = n.areas.flatMap((a) => a.floor ?? []); if (!f.includes('*')) { n.floors = m.floors.filter((x, i) => f.includes(x.id) || (!i && n.areas.some((a) => a.floor == null))); if (!n.floors.length) n.floors = m.floors; } }
  return n;
}

// map → { floors, areas, paths, labels, box: [e0, n0, e1, n1], toEN(x, z), floorOf(y) }
export function prepare(map) {
  const N = map.north || 0, k = 1 / (map.scale || 1);
  const toEN = (x, z) => { const [e, n] = sceneToEN(N, x, z); return [e * k, n * k]; };
  const en = (item, pts) => ptsToScene(map, item, pts).map(([x, z]) => toEN(x, z));
  const floors = (map.floors?.length ? map.floors : [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }]).slice().sort((a, b) => a.z - b.z);
  const fid = floors.map((f) => f.id);
  const onFloor = (it) => (it.floor === '*' ? fid.slice() : Array.isArray(it.floor) ? it.floor : [it.floor ?? floors[0].id]);
  const areas = (map.areas || []).map((a) => {
    const P = en(a, a.poly);
    const c = a.label ? toEN(...a.label) : centroid(P);
    const fl = onFloor(a), f0 = floors.find((f) => f.id === fl[0]) || floors[0];
    // where a click takes you: `goto`, else the centre at the floor's height, looking north
    const [gx, gz] = enToSceneXZ(map, c);
    const go = a.built ? (a.goto || { pos: [gx, f0.z + 1.6, gz], yaw: 0, pitch: 0, guess: true }) : null;
    return { ...a, P, c, floors: fl, go };
  });
  const paths = (map.paths || []).map((p) => ({ ...p, L: en(p, p.line), floors: onFloor(p) }));
  const labels = (map.labels || []).map((l) => ({ ...l, c: (l.coords || map.coords) === 'latlon' ? en(l, [l.at])[0] : toEN(...l.at), floors: onFloor(l) }));
  let e0 = Infinity, n0 = Infinity, e1 = -Infinity, n1 = -Infinity;
  // the frame: the areas (paths such as long streets may run off it), else the paths
  for (const P of areas.length ? areas.map((a) => a.P) : paths.map((p) => p.L)) for (const [e, n] of P) { e0 = Math.min(e0, e); e1 = Math.max(e1, e); n0 = Math.min(n0, n); n1 = Math.max(n1, n); }
  if (!(e1 > e0)) { e0 = n0 = -50; e1 = n1 = 50; }
  // the floor for an eye at height y (scene metres): the highest floor at or below the feet (a metre's grace)
  const floorOf = (y) => { let f = floors[0]; for (const g of floors) if (g.z <= y - 1.6 + 1) f = g; return f; };
  return { map, floors, areas, paths, labels, box: [e0, n0, e1, n1], toEN, floorOf, at: (item, p) => en(item, [p])[0], toScene: (c) => enToSceneXZ(map, c) };
}
// back from the centre (east/north, real metres) to scene [x, z], for the default goto
function enToSceneXZ(map, [e, n]) {
  const s = map.scale || 1, D = Math.PI / 180, c = Math.cos((map.north || 0) * D), sn = Math.sin((map.north || 0) * D);
  return [s * (e * c - n * sn), s * -(e * sn + n * c)];
}

const ROOFS = ['flat', 'dome', 'gable', 'vault', 'hip', 'cone', 'none'], SOLIDS = ['dome', 'minaret', 'tower', 'iwan', 'column', 'tree'];

// what is wrong with a map, as a list of strings (empty when it is fine); its `warnings` property lists what the 3D map
// had to guess (heights and roofs not given), which is no error
export function check(map) {
  const P = [], ids = new Set(), fl = new Set((map.floors || []).map((f) => f.id));
  if (!map.meta?.id || map.meta.kind !== 'sitemap') P.push('meta needs { id: "<place>/sitemap", kind: "sitemap", ... }');
  if (!map.origin || typeof map.origin.lat !== 'number' || typeof map.origin.lon !== 'number') P.push('origin needs { lat, lon, alt }');
  if (typeof map.north !== 'number') P.push('north (the bearing of the scene\'s -z axis) missing');
  if (!fl.size) P.push('floors missing');
  if (!map.sources?.length) P.push('sources missing');
  for (const a of map.areas || []) {
    if (!a.id || ids.has(a.id)) P.push(`area id "${a.id}" missing or repeated`); ids.add(a.id);
    if (!a.name?.fa || !a.name?.en) P.push(`${a.id}: name needs { fa, en }`);
    else if (/^[A-Za-z0-9]/.test(a.name.fa.trim())) P.push(`${a.id}: name.fa must begin with a Persian word`);
    if (!KINDS.includes(a.kind)) P.push(`${a.id}: kind "${a.kind}" is not one of ${KINDS.join(', ')}`);
    for (const f of [].concat(a.floor ?? [])) if (f !== '*' && !fl.has(f)) P.push(`${a.id}: floor "${f}" is not in floors`);
    if (!(a.poly?.length >= 3)) P.push(`${a.id}: poly needs 3 points or more`);
    if (typeof a.built !== 'boolean' && a.built !== 'shell') P.push(`${a.id}: built must be true, 'shell' or false`);
    if (a.built && !a.goto) P.push(`${a.id}: a built area wants goto { pos, yaw, pitch }`);
    for (const k of ['h', 'base']) if (a[k] != null && !Number.isFinite(a[k])) P.push(`${a.id}: ${k} must be a number of metres`);
    if (a.h != null && !(a.h > 0)) P.push(`${a.id}: h must be more than 0`);
    if (a.roof && !ROOFS.includes(a.roof)) P.push(`${a.id}: roof "${a.roof}" is not one of ${ROOFS.join(', ')}`);
    for (const s of a.solids || []) if (!SOLIDS.includes(s.kind) || !(s.at?.length === 2) || !(s.r > 0) || !(s.h > 0)) P.push(`${a.id}: a solid needs { kind: ${SOLIDS.join(' | ')}, at: [x, z], r, h }`);
  }
  if (map.relief && !(map.relief.box?.length === 4 && (typeof map.relief.fn === 'function' || (map.relief.grid && map.relief.nx > 1 && map.relief.nz > 1)))) P.push('relief needs { box: [x0, z0, x1, z1] } and fn(x, z) or { nx, nz, grid }');
  Object.defineProperty(P, 'warnings', { value: guesses(map), enumerable: false });
  return P;
}
