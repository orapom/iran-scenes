// The pack animals before the mansion's door in 1891 (kitlv-81838): three at rest, all seen from the side. The left one looks away to the left under a
// wooden pack saddle and a pale cloth; the middle one, under a heap of blankets with a dark cloth hanging at its haunch, stretches its neck level to the
// right one, which stands a step farther back, turned to it, head low, under two bulging striped bags; on the ground a pale sack and a small ironbound chest. The animals and
// their loads are the library's (src/lib/animals), placed and coloured here. Whether they are mules or ponies the print does not tell; colours are guesses.
import { Group } from 'three';
import { makeAnimals, SPECIES } from '../../lib/animals.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { contact } from './contact.js';
import { LAWN, MANSION, PRINT } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/beasts', name: { fa: 'چارپایان باربر جلوی کوشک', en: 'Pack animals before the mansion' }, kind: 'animal', place: 'bagh-e-nazar', made: 'code',
  size: { w: 5.6, d: 1.2, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-beasts-of-burden-23-dec-2026-c-kitlv-81838'], budget: { tris: 30000 },
};
// where the middle one stands: on the print's line of sight, 39 m from the camera, 0.65 m right of its axis
export const PLACE = (() => { const dx = MANSION.x - PRINT[0], dz = MANSION.z - PRINT[1], l = Math.hypot(dx, dz), D = 39, e = 0.42; return { x: PRINT[0] + (dx * D - dz * e) / l, z: PRINT[1] + (dz * D + dx * e) / l, rot: Math.PI + Math.atan2(dx, dz) }; })();
// the two others, metres to the right of the middle one and towards the camera, by the places of their legs and rumps in the print (139 px of 3840 a metre)
const LEFT = [-1.6, -0.1], RIGHT = [2.55, -0.8];
// two coats of our own beside the library's (its table takes more): dark bay and brown-black, a third lighter than before, belly and muzzle paler, the legs dusty from the way
const COATS = { 'nazar-bay': { base: [0.108, 0.066, 0.043], pale: [0.40, 0.30, 0.205], dark: [0.034, 0.025, 0.019], muzzle: [0.33, 0.26, 0.19], mane: [0.024, 0.019, 0.016], legs: [0.135, 0.105, 0.075], stripe: 0.5, fullTail: true, hoof: [0.12, 0.10, 0.08] },
  'nazar-black': { base: [0.088, 0.067, 0.052], pale: [0.31, 0.245, 0.18], dark: [0.03, 0.025, 0.021], muzzle: [0.26, 0.21, 0.165], mane: [0.022, 0.019, 0.017], legs: [0.12, 0.098, 0.074], stripe: 0.5, fullTail: true, hoof: [0.12, 0.10, 0.08] } };
export function build(ctx) {
  Object.assign(SPECIES.mule.coats, COATS);
  const S = shared(ctx), G = new Group(), M = new Mould(), c0 = Math.cos(PLACE.rot), s0 = Math.sin(PLACE.rot), y0 = LAWN + 0.066, spot = (a, b) => ({ x: PLACE.x + a * c0 + b * s0, z: PLACE.z - a * s0 + b * c0, y: y0 });
  // the library's mules, each of its own colour (COATS): left dark bay under its saddle, looking away; the middle one brown-black under a heap of
  // blankets with the dark cloth at its haunch, neck level; the right one dark brown between striped bags, head low: in the print all three are dark (the hues are guesses)
  const herd = makeAnimals({ seed: 12, still: S.still, lod: { close: 9, near: 80, cull: 90 }, list: [
    { species: 'mule', ...spot(...LEFT), rot: PLACE.rot - Math.PI / 2 + 0.1, load: 'saddle', coat: 'nazar-bay', scale: 0.98, tone: 1, head: 0.25 }, { species: 'mule', ...spot(0, 0), rot: PLACE.rot + Math.PI / 2, load: 'blankets', loadOptions: { haunch: 'right' }, coat: 'nazar-black', scale: 1, tone: 1, head: 0.68 },
    { species: 'mule', ...spot(...RIGHT), rot: PLACE.rot - Math.PI / 2 - 0.08, load: 'sacks', coat: 'nazar-bay', scale: 0.95, tone: 0.86, head: 'low' }] }); herd.ready.then(() => { S.shadowDirty = true; });
  // the chest between the middle one's forefeet and the third: dark boards, iron bands, a pale clasp, things laid on its lid
  M.box(0.56, 1.06, 0, 0.3, -1.1, -0.76, '#3a2a1d').box(0.54, 1.08, 0.3, 0.36, -1.12, -0.74, '#4a3625', { bottom: true }); for (const x of [0.62, 0.8, 1.0]) M.box(x - 0.02, x + 0.02, 0, 0.37, -1.13, -0.73, '#1f1c1a'); M.box(0.86, 0.93, 0.17, 0.27, -0.76, -0.725, '#8d8672').box(0.6, 0.82, 0.36, 0.43, -1.05, -0.84, '#8b7c62').box(0.88, 1.02, 0.36, 0.41, -1.02, -0.86, '#5e4a36');
  // the pale sack on the ground, lying on its side, slumped, its neck tied
  M.lathe(-1.55, -0.72, [[0.001, 0], [0.30, 0.015], [0.345, 0.09], [0.32, 0.18], [0.21, 0.245], [0.001, 0.262]], '#a89c84', 20, { sx: 1.35, sz: 0.85 }).lathe(-1.07, -0.7, [[0.001, 0.02], [0.05, 0.05], [0.035, 0.12], [0.085, 0.17], [0.001, 0.15]], '#988b72', 10);
  const c = M.mesh(matt(S, 'chest', { grain: 0.35, size: 0.3 }), { name: 'chest' }); // the ground is level there (ground.js: LAWN + 0.072); the cobbles lie 1.5 cm over it, the hooves sink into both by about 1 cm
  // too far to be told apart they are left out: from the crossing the end of the avenue shows the house's door, as light and dark, not three brown spots
  G.userData.update = (t, dt, camera) => { G.visible = Math.hypot(camera.position.x - PLACE.x, camera.position.z - PLACE.z) < 72; if (G.visible) herd.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => herd.applyColors(col, night); const I = new Group();
  I.add(c, contact([[0.81, -0.93, 0.42, 0.33, 0, 0.8], [-1.55, -0.72, 0.52, 0.36, 0.3, 0.7]], 0.026)); I.position.set(PLACE.x, LAWN + 0.075, PLACE.z); I.rotation.y = PLACE.rot; G.add(I, herd.group); G.userData.solids = [c]; G.userData.posts = [[0, 0, 0.55], [...LEFT, 0.55], [...RIGHT, 0.6], [0.7, 0, 0.4], [1.9, -0.8, 0.4], [-2.2, -0.1, 0.4]].map(([a, b, r]) => { const k = Math.cos(PLACE.rot), s = Math.sin(PLACE.rot); return [PLACE.x + a * k + b * s, PLACE.z - a * s + b * k, r]; }); return G;
}
