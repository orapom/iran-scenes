// The sea life of one kind of place: a few makeFish groups that fit together (who schools, who sits on the reef, who
// breaks the surface). makeFishPreset(kind, { water, area, floor, density, seed, camera, still, sun, current, sparkle })
import { Group } from 'three';
import { makeFish } from './school.js';
import { makeSurface } from './surface.js';

const SPEC = {
  // a coral and rock reef in clear Gulf water (Kish, Hengam, Larak, Farur, the Nayband bay)
  'gulf-reef': { water: 'gulf', sparkle: true, parts: [
    { species: 'parrotfish', count: 7, mode: 'reef' },
    { species: 'butterflyfish', count: 10, mode: 'reef' },
    { species: 'bannerfish', count: 6, mode: 'reef' },
    { species: 'grouper', count: 3, mode: 'reef' },
    { species: 'snapper', count: 36, mode: 'school', depth: [1.5, 8] },
    { species: 'sardine', count: 140, mode: 'school', depth: [1, 6], threat: true },
    { species: 'greenTurtle', count: 1, mode: 'single', depth: [1, 8] },
  ] },
  // open Gulf water off a coast: bait schools, jumping mullet, dolphins, a turtle, drifting jellies
  'gulf-open': { water: 'gulf-open', sparkle: true, parts: [
    { species: 'sardine', count: 260, mode: 'school', depth: [1, 10], threat: true },
    { species: 'anchovy', count: 140, mode: 'school', depth: [0.5, 6], threat: true },
    { species: 'mullet', count: 24, mode: 'jump' },
    { species: { humpbackDolphin: 1 }, count: 5, mode: 'pod', predator: true, podSize: [3, 6] },
    { species: { bottlenoseDolphin: 1 }, count: 4, mode: 'pod', predator: true, podSize: [4, 4] },
    { species: 'greenTurtle', count: 1, mode: 'single', depth: [1, 10] },
    { species: { moonJelly: 3, crambionella: 1 }, count: 14, mode: 'drift', depth: [0.4, 5] },
  ] },
  // the Caspian off the southern shore: kilka shoals, kutum, mullet jumping, a sturgeon near the bottom
  caspian: { water: 'caspian', parts: [
    { species: 'kilka', count: 300, mode: 'school', depth: [1, 12] },
    { species: 'kutum', count: 24, mode: 'school', depth: [0.6, 6] },
    { species: 'mullet', count: 20, mode: 'jump', sizes: { mullet: 1.1 } },
    { species: 'sturgeon', count: 2, mode: 'bottom' },
  ] },
  // a river pool (Zayandeh at Isfahan, the Karun at Ahvaz): carp and barbel holding against the flow, a shoal of capoeta
  river: { water: 'river', parts: [
    { species: 'capoeta', count: 45, mode: 'school', depth: [0.2, 1.5] },
    { species: 'carp', count: 6, mode: 'single', depth: [0.3, 2] },
    { species: 'barbel', count: 4, mode: 'single', depth: [0.4, 2.5] },
  ] },
  // a reedy wetland (Anzali, Shadegan, Meyghan when wet): carp rising, a pike waiting, mullet near the outlet
  wetland: { water: 'wetland', parts: [
    { species: 'carp', count: 14, mode: 'single', depth: [0.2, 1.5] },
    { species: 'pike', count: 2, mode: 'single', depth: [0.3, 1.5] },
    { species: 'capoeta', count: 30, mode: 'school', depth: [0.2, 1] },
  ] },
};
export const PRESETS = Object.keys(SPEC);

export function makeFishPreset(kind, o = {}) {
  const P = SPEC[kind]; if (!P) throw new Error(`fish: no preset "${kind}"`);
  const d = o.density ?? 1, group = new Group(); group.name = `fish:${kind}`;
  const water = typeof o.water === 'object' ? { type: P.water, ...o.water } : { type: P.water, y: o.water ?? 0 };
  const parts = [], predators = [], prey = [];
  const shadows = o.shadows === false || o.floor == null ? 0 : P.parts.reduce((n, p) => n + Math.round(p.count * d) + 3, 0);
  const surface = makeSurface({ y: water.y ?? 0, shadows });   // one pool of rings, spray and shadows for the whole place
  for (const m of surface.group) group.add(m);
  P.parts.forEach((p, i) => {
    const count = Math.max(p.count <= 3 ? p.count : 1, Math.round(p.count * d));
    const f = makeFish({
      ...p, count, water, area: o.area, floor: o.floor, seed: (o.seed ?? 1) * 31 + i, camera: o.camera, still: o.still, sun: o.sun,
      current: p.mode === 'drift' || p.mode === 'school' || p.mode === 'single' ? o.current : null, sparkle: o.sparkle ?? P.sparkle, lod: o.lod, shadows: o.shadows, surface, rate: o.rate,
    });
    if (p.predator) predators.push(f); if (p.threat) prey.push(f);
    parts.push(f); group.add(f.group);
  });
  // schools give way to dolphins (the arrays are live: the threats move)
  if (predators.length) for (const f of prey) f.setThreats(predators);
  return {
    group, parts,
    update(t, dt, camera) { for (const p of parts) p.update(t, dt, camera); },
    applyColors(col, night) { for (const p of parts) p.applyColors(col, night); },
    stats() { return parts.reduce((s, p) => { const x = p.stats(); s.fish += x.fish; s.draws += x.draws; s.tris += x.tris; return s; }, { fish: 0, draws: 2 + (shadows ? 1 : 0), tris: 0 }); },
    dispose() { for (const p of parts) p.dispose(); surface.dispose(); group.removeFromParent(); },
  };
}
