// The visitors and the pigeons, from the shared libraries (src/lib/people.js, src/lib/birds.js). Visitors are kept
// small and far from the camera (nobody within ~35 m, so no face is ever seen): men mostly in white or cream thobes with
// white caps, some with a dark cloak; women in black abayas; a few in shirts, and children, walking along the barriers,
// standing before the portico and crossing the plaza (day02, day09, night04). Prayer poses face the qibla (south,
// bearing ~176 deg from Medina). Rock pigeons walk on the marble and line the cornices, as in every photo.
import { strollers } from '../medina/strollers.js';
import { makeBirdPreset } from '../../lib/birds.js';
import { OTT, ARC, UPPER } from './plan.js';
import { standing } from '../medina/cast.js';
import { whole } from '../medina/slices.js';

export const meta = {
  id: 'prophets-mosque/life', name: { fa: 'زائران و کبوترها', en: 'Visitors and pigeons' }, kind: 'person', place: 'prophets-mosque', made: 'code',
  size: { w: 95, d: 60, h: 2 }, sources: ['src/lib/people/README.md', 'src/lib/birds/README.md'], budget: { tris: 120000 },
};

const BLACKS = ['#141416', '#17171a', '#121315', '#1a191c', '#111113'];
const SHOES = ['#1a1817', '#24201d', '#2f2925', '#3d342c', '#18191c', '#4a3f35'];
export const MEDINA = {
  skin: ['#e9c3a6', '#e0b595', '#d6a786', '#cc9a78', '#c08b69', '#b07a5a', '#9c6a4c', '#86583e', '#6e4630'],
  hair: ['#15110e', '#1c1511', '#241a13', '#2e2118', '#3a2a1e'], grey: ['#8d8882', '#a9a49d', '#c4c0ba'],
  mix: { robe: 0.42, chador: 0.38, shirt: 0.08, manteau: 0.04, boy: 0.04, girlScarf: 0.04 },
  poses: { walk: 0.55, stand: 0.33, phone: 0.06, prayStand: 0.03, sitCross: 0.03 },
  groups: { family: 0.1, pair: 0.2 },
  colors: {
    robe: { top: ['#f4f2ec', '#eeeae2', '#e8e4da', '#f7f5f0', '#e3ded2'], acc: ['#f2f0ea', '#eae6dd', '#1b1a19', '#3b3128', '#efece6'], acc2: ['#f6f4ef', '#efede8'], shoe: SHOES },
    chador: { top: BLACKS, shoe: SHOES },
    shirt: { top: ['#ecebe7', '#e2e4e6', '#d3d9df', '#dcd5c8', '#9da9b6'], bottom: ['#25272b', '#3a3c42', '#45423c'], shoe: SHOES },
    manteau: { top: ['#1d1e22', '#2a2a2e', '#3a3530'], bottom: ['#141416'], acc: BLACKS, shoe: SHOES },
    boy: { top: ['#f0ede6', '#dfe3e6', '#5d7a99'], bottom: ['#2c3445', '#f0ede6'], shoe: ['#e8e6e2', '#30343a'] },
    girlScarf: { top: ['#2a2d33', '#3d4d5e'], bottom: ['#1c1d20'], acc: ['#1c1c1f', '#f2efe9'], shoe: SHOES },
  },
};

// a second mix, so that no two groups are alike: more families, shirts, long coats, browns, greys and dark blues among the white and black
export const MEDINA2 = { ...MEDINA,
  mix: { robe: 0.30, thobe: 0.10, chador: 0.24, shirt: 0.11, manteau: 0.09, coat: 0.04, boy: 0.06, girlScarf: 0.06 },
  poses: { walk: 0.46, stand: 0.34, phone: 0.09, prayStand: 0.05, sitCross: 0.06 }, groups: { family: 0.2, pair: 0.28 },
  colors: { ...MEDINA.colors, robe: { ...MEDINA.colors.robe, top: ['#f4f2ec', '#e8e4da', '#cfc6b6', '#b9ad9a', '#8f8576', '#dfe2e4'], acc: ['#6b5138', '#3b3128', '#8a7355', '#1b1a19', '#5a5f66'] },
    thobe: { top: ['#f3f1ea', '#dcd8cd', '#c7cdd2', '#a99f8e'], acc: ['#f2f0ea', '#e2ddd2'], acc2: ['#f4f2ec'], shoe: SHOES }, coat: { top: ['#4b4640', '#5b6067', '#6d5f4d'], bottom: ['#2c2d30', '#45423c'], shoe: SHOES },
    chador: { top: [...BLACKS, '#23242b', '#2b2622'], shoe: SHOES }, manteau: { top: ['#3a3530', '#4d4a55', '#5e5347', '#2f3d4a'], bottom: ['#141416', '#2a2a2e'], acc: ['#17171a', '#cfc7b8', '#6d6a72', '#7a5f4b'], shoe: SHOES } } };

// `part`: 'near' without the far courts' groups, 'away' these alone (made after the first picture), else all
export function life(scene, cam, still, part) { return whole(steps(scene, cam, still, part)); }
export function* steps(scene, cam, still, part = 'all') {
  const zF = OTT.zS + 8.5;
  const crowds = [];
  const lod = { near: 12, far: 45 }, P = (count, palette, seed, x, z, more = {}) => ({ count, palette, seed, area: { x, z }, camera: cam, qibla: 0, still, lod, ...more });
  for (const o of [
    // between the portico and the barriers, then before them, small and far
    P(55, MEDINA, 11, [OTT.x0 + 1, OTT.x1 - 1], [OTT.zS + 1.4, zF - 2.7], { walk: 0.45, pairs: 0.12 }), P(45, MEDINA2, 12, [OTT.x0 - 30, OTT.x1 + 40], [zF + 1.4, zF + 30]),
    P(32, MEDINA2, 21, [-32, 46], [zF + 30, 45]),   // crossing the plaza, never nearer than 35 m
    P(30, MEDINA, 13, [-140, -60], [-50, 40]), P(30, MEDINA2, 14, [66, 160], [-50, 40]),
    // a few in the northern, western and eastern courts: never seen from the opening view (`away`)
    P(14, MEDINA2, 31, [-60, 95], [-374, -325]), P(12, MEDINA, 32, [-300, -218], [-205, -115]), P(12, MEDINA2, 33, [218, 316], [-256, -165]),
  ].filter((_, i) => part === 'all' || (i > 4) === (part === 'away'))) { const c = strollers(o); c.group.userData.noReflect = true; scene.add(c.group); crowds.push(c); yield; }
  yield;
  if (part === 'away') { const s = standing(crowds); s.userData.crowds = crowds; scene.add(s); return { groups: [...crowds.map((c) => c.group), s], away: [], crowds, update(t, dt, camera) { for (const c of crowds) c.update(t, dt, camera); }, applyColors(col, night) { for (const c of crowds) { c.applyColors(col, night); c.setFill(0.34 * night, 0.315 * night, 0.28 * night); } } }; }
  const birds = makeBirdPreset('shrine', {
    sky: { x: [-80, 100], y: [16, 45], z: [-90, 10] },
    ground: { area: { x: [-30, 40], z: [zF + 4, 50] }, y: () => 0 },
    perches: [{ a: [OTT.x0 + 1, ARC.top + 0.05, OTT.zS - 0.3], b: [OTT.x1 - 1, ARC.top + 0.05, OTT.zS - 0.3] },
      { a: [OTT.x0 + 1, UPPER.h + 0.6, UPPER.z - 0.2], b: [OTT.x1 - 1, UPPER.h + 0.6, UPPER.z - 0.2] }],
    around: [[35, 30, -40], [45, 50, -25]], density: 1, seed: 5, camera: cam, still,
  });
  birds.group.userData.crowds = crowds; birds.group.userData.noReflect = true; scene.add(birds.group);
  scene.add(standing(crowds));
  const all = [...crowds, birds];
  return {
    groups: all.map((a) => a.group), away: crowds.slice(5).map((a) => a.group),
    update(t, dt, camera) { for (const a of all) a.update(t, dt, camera); },
    applyColors(col, night) { for (const a of all) { a.applyColors(col, night); if (a.setFill) a.setFill(0.34 * night, 0.315 * night, 0.28 * night); } },   // the lit marble's bounce,
  };
}

// alone: the visitors and pigeons before a bare front
import { Group } from 'three';
export function build(ctx) {
  const g = new Group(), L = life(g, { x: 6, y: 1.6, z: 82 }, false);
  g.userData.update = (t, dt, cam) => L.update(t, dt, cam);
  g.userData.applyColors = (col, night) => L.applyColors(col, night);
  return g;
}
