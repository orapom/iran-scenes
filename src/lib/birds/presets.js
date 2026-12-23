// Birds by kind of scene: a few makeBirds() sets that belong together, scaled by `density`.
//   makeBirdPreset('shrine', { sky, ground, perches, water, around, seed, density, camera, still })
// sky:     the box flying birds use ({ x, y, z } or { center, r, y }); ground: { area, y: (x, z) => height } where birds walk;
// perches: ledges, cornices, nests ([x, y, z] or { a, b } segments); water: { y, area } (sea, lake);
// (sky.base: the ground or water level under the sky box, for the low fliers; the water's level by default)
// around:  points [x, y, z] swifts and swallows sweep past (towers, cliffs, domes).
import { Group } from 'three';
import { makeBirds } from './flock.js';

const n = (x, d) => Math.max(0, Math.round(x * d));

export const PRESETS = {
  city: (o, d) => [
    o.ground && { species: 'rockPigeon', mode: 'ground', count: n(14, d), area: o.ground.area, ground: o.ground.y },
    { species: 'rockPigeon', mode: 'flock', count: n(16, d), area: o.sky },
    o.ground && { species: 'houseSparrow', mode: 'ground', count: n(8, d), area: o.ground.area, ground: o.ground.y },
    o.perches && { species: 'houseSparrow', mode: 'perch', count: n(6, d), perches: o.perches, ground: o.ground?.y },
    o.ground && { species: 'commonMyna', mode: 'ground', count: n(4, d), area: o.ground.area, ground: o.ground.y },
    { species: 'hoodedCrow', mode: 'single', count: n(2, d), area: o.sky },
    { species: 'commonSwift', mode: 'single', count: n(10, d), area: o.sky, around: o.around },
    { species: 'bat', mode: 'single', count: n(5, d), area: low(o.sky, 3, 12) },
  ],
  shrine: (o, d) => [
    o.ground && { species: 'rockPigeon', mode: 'ground', count: n(30, d), area: o.ground.area, ground: o.ground.y, restless: 1 / 20 },
    o.perches && { species: 'rockPigeon', mode: 'perch', count: n(30, d), perches: o.perches },
    { species: 'rockPigeon', mode: 'flock', count: n(30, d), area: o.sky, circle: true },
    o.ground && { species: 'houseSparrow', mode: 'ground', count: n(6, d), area: o.ground.area, ground: o.ground.y },
    { species: 'commonSwift', mode: 'single', count: n(8, d), area: o.sky, around: o.around },
    { species: 'bat', mode: 'single', count: n(4, d), area: low(o.sky, 3, 14) },
  ],
  sea: (o, d) => [
    { species: 'gull', mode: 'single', count: n(8, d), area: o.sky },
    o.water && { species: 'gull', mode: 'swim', count: n(6, d), area: o.water.area, water: o.water.y },
    { species: 'tern', mode: 'single', count: n(4, d), area: low(o.sky, 4, 14), water: o.water?.y },
    { species: 'cormorant', mode: 'flock', formation: 'line', count: n(9, d), groupSize: [4, 9], area: low(o.sky, 1.5, 5), interval: [25, 70] },
    o.water && { species: 'cormorant', mode: 'swim', count: n(3, d), area: o.water.area, water: o.water.y },
  ],
  mountain: (o, d) => [
    { species: 'goldenEagle', mode: 'soar', count: Math.max(1, n(1, d)), area: o.sky, perThermal: 1 },
    { species: 'griffonVulture', mode: 'soar', count: n(5, d), area: o.sky, perThermal: 5 },
    { species: 'redBilledChough', mode: 'flock', count: n(12, d), area: o.sky },
    { species: 'commonSwift', mode: 'single', count: n(6, d), area: o.sky, around: o.around },
  ],
  wetland: (o, d) => [
    o.water && { species: 'flamingo', mode: 'ground', count: n(30, d), area: o.water.area, ground: () => o.water.y - 0.18 },
    { species: 'flamingo', mode: 'flock', formation: true, count: n(14, d), groupSize: [6, 14], area: low(o.sky, 3, 12), interval: [30, 80] },
    o.water && { species: { greyHeron: 2, littleEgret: 5, greatEgret: 2 }, mode: 'ground', count: n(9, d), area: o.shore?.area || o.water.area, ground: o.shore?.y || (() => o.water.y - 0.12) },
    o.water && { species: 'mallard', mode: 'swim', count: n(12, d), area: o.water.area, water: o.water.y },
    { species: 'greylagGoose', mode: 'flock', formation: 'v', count: n(11, d), groupSize: [7, 15], area: o.sky, interval: [40, 100] },
    { species: 'whiteStork', mode: 'soar', count: n(3, d), area: o.sky, perThermal: 3 },
  ],
  garden: (o, d) => [
    o.ground && { species: { laughingDove: 3, houseSparrow: 3, commonMyna: 1 }, mode: 'ground', count: n(12, d), area: o.ground.area, ground: o.ground.y },
    o.perches && { species: { whiteEaredBulbul: 3, laughingDove: 2, houseSparrow: 2 }, mode: 'perch', count: n(8, d), perches: o.perches, ground: o.ground?.y },
    { species: 'commonSwift', mode: 'single', count: n(5, d), area: o.sky, around: o.around },
  ],
  cliff: (o, d) => [   // bare rock and ruins in the Zagros
    o.ground && { species: { rockNuthatch: 2, redTailedWheatear: 2 }, mode: 'ground', count: n(5, d), area: o.ground.area, ground: o.ground.y },
    o.perches && { species: { redTailedWheatear: 1, rockNuthatch: 1, rockPigeon: 3 }, mode: 'perch', count: n(8, d), perches: o.perches, ground: o.ground?.y },
    { species: 'rockPigeon', mode: 'flock', count: n(10, d), area: o.sky },
    { species: 'commonSwift', mode: 'single', count: n(6, d), area: o.sky, around: o.around },
  ],
  desert: (o, d) => [
    { species: 'brownNeckedRaven', mode: 'single', count: n(2, d), area: o.sky },
    o.ground && { species: 'crestedLark', mode: 'ground', count: n(5, d), area: o.ground.area, ground: o.ground.y },
    { species: 'griffonVulture', mode: 'soar', count: n(2, d), area: high(o.sky), perThermal: 2 },
    { species: 'barnOwl', mode: 'single', count: Math.min(1, n(1, d)), area: low(o.sky, 1.5, 6) },
  ],
};
function low(a, y0, y1) { a = a || DEF_SKY; const b = a.base ?? 0; return { ...a, y: [b + y0, b + y1] }; }
function high(a) { a = a || DEF_SKY; const y = a.y || [15, 40]; return { ...a, y: [y[1] * 1.5, y[1] * 2.5] }; }
const DEF_SKY = { x: [-60, 60], y: [12, 40], z: [-120, -30] };

export function makeBirdPreset(kind, o = {}) {
  const make = PRESETS[kind]; if (!make) throw new Error(`birds: no preset "${kind}"`);
  const opts = { ...o, sky: { base: o.water?.y ?? 0, ...(o.sky || DEF_SKY) } };
  const sets = make(opts, o.density ?? 1).filter((s) => s && (s.count ?? 1) > 0);
  const group = new Group(); group.name = `birds:${kind}`;
  const parts = sets.map((s, i) => makeBirds({ seed: (o.seed ?? 1) * 31 + i * 7, camera: o.camera, still: o.still, lod: o.lod, ...s }));
  for (const p of parts) group.add(p.group);
  return {
    group, parts,
    update(t, dt, camera) { for (const p of parts) p.update(t, dt, camera); },
    applyColors(col, night) { for (const p of parts) p.applyColors(col, night); },
    stats() { return parts.reduce((s, p) => { const x = p.stats(); s.birds += x.birds; s.draws += x.draws; s.tris += x.tris; return s; }, { birds: 0, draws: 0, tris: 0 }); },
    dispose() { for (const p of parts) p.dispose(); group.removeFromParent(); },
  };
}
