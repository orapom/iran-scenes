// Everything within the walls, made the first time explore mode asks for it (the opening view never sees it): the courts,
// the rooms, the ways through and the roofs, put together with their materials, and the floors for walking.
import { Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, DoubleSide, MathUtils, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending } from 'three';
import { S, G0, H } from './plan.js';
import { make as buildRooms } from './rooms.js';
import { make as buildCourts, COURT1 } from './courts.js';
import { make as buildPassages } from './passages.js';
import { make as buildRoofs } from './roofs.js';
import { make as buildCases } from './cases.js';
import { paverTextures, courseTextures, latticeTexture, glowSprite } from './textures.js';
import { make as makeShell } from './shell.js';
import { vegetation } from './veg.js';

import { show, random } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/inside', name: { fa: 'درون قلعه', en: 'Inside the castle' }, kind: 'building', place: 'falak-ol-aflak', made: 'code',
  size: { w: 98, d: 66, h: 12 }, sources: ['NOTES.md#the-plan'], budget: { tris: 230000 },
};
export function make({ vegMat, woodMat: barkMat, castle, bakeLamps, nightPatch, rnd, KEY, nightU }) {
  const t0 = performance.now(), group = new Group();
  const rooms = buildRooms(), courts = buildCourts(), ways = buildPassages({ gate: castle.gate }), roofs = buildRoofs({ rnd }), cases = buildCases();
  // ---- lamps of the courts by night: warm uplights at the foot of the fronts, white floods on the eaves
  const AMBER = [1.0, 0.56, 0.22], WHITE = [0.95, 0.95, 1.0], L = [], put = (x, y, h, o) => { const [a, b] = S(x, y); L.push({ x: a, y: G0 + h, z: b, ...o }); };
  for (let y = 163; y < 386; y += 26) put(306.5, y, 0.25, { I: 2.6, L: 2.4, beam: 1.6, c: AMBER });
  for (const y of [180, 235, 290, 345]) put(300, y, 5.6, { I: 1.6, L: 5, c: WHITE });
  for (const [x, y] of [[170, 154], [205, 154], [232, 154], [262, 154], [260, 382], [294, 158], [294, 379]]) put(x, y, 1.9, { I: 1.8, L: 2.2, c: AMBER });
  for (const x of [400, 440, 480, 520, 560]) for (const y of [241, 381]) put(x, y, H.court2 + 0.3, { I: 2.2, L: 2.2, beam: 1.6, c: AMBER });
  for (const y of [258, 311, 364]) for (const x of [386, 581]) put(x, y, H.court2 + 0.3, { I: 2.2, L: 2.2, beam: 1.6, c: AMBER });
  for (const [x, y] of [[395, 252], [572, 252], [395, 370], [572, 370]]) put(x, y, H.court2 + 4.2, { I: 1.6, L: 4, c: WHITE });
  put(452, 340, H.court2 + 0.3, { I: 2.4, L: 3.5, c: AMBER }); put(462, 362, H.court2 + 0.3, { I: 2.4, L: 3.5, c: AMBER });
  put(300, 405, 3.2, { I: 2, L: 3, c: AMBER }); put(300, 435, 3.2, { I: 2, L: 3, c: AMBER }); put(138, 340, -1, { I: 2, L: 3, c: AMBER }); put(150, 374, -0.6, { I: 2, L: 3, c: AMBER }); put(200, 374, 0.4, { I: 2, L: 3, c: AMBER });
  // ---- materials
  const bk = courseTextures(); for (const k of ['map', 'normalMap']) bk[k].repeat.set(2, 2);   // (the walls' uvs are in 4 m tiles)
  const pv = paverTextures(), std = (o, k) => nightPatch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, ...o }), k);
  const facadeMat = nightPatch(new MeshStandardMaterial({ map: bk.map, normalMap: bk.normalMap, vertexColors: true, roughness: 0.95, metalness: 0 }), 3.0); facadeMat.normalScale.set(0.6, 0.6);
  const paveMat = std({ map: pv.map, normalMap: pv.normalMap }, 2.2); paveMat.normalScale.set(0.7, 0.7);
  const cutMat = std({ map: pv.map }, 2.0), woodMat = std({ roughness: 0.7 }, 1.6);
  const waterMat = std({ color: 0x4d6a63, roughness: 0.12, metalness: 0.1 }, 0.4);
  const inBrick = new MeshBasicMaterial({ map: bk.map, vertexColors: true }), inFloor = new MeshBasicMaterial({ map: pv.map, vertexColors: true });
  const lat = latticeTexture(), paneIn = new MeshBasicMaterial({ map: lat }), paneOut = new MeshBasicMaterial({ map: lat });
  const caseMat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), glassMat = new MeshBasicMaterial({ color: 0xbfd6dd, transparent: true, opacity: 0.1, depthWrite: false, side: DoubleSide });
  const add = (G, m, lampK = null) => { const g = G.build(); if (lampK != null) bakeLamps(g, L, lampK); const o = new Mesh(g, m); group.add(o); return o; };
  const M = {
    wall: add(rooms.wall, inBrick), floor: add(rooms.floor, inFloor), pane: add(rooms.pane, paneIn), paneOut: add(rooms.paneOut, paneOut),
    front: add(courts.brick, facadeMat, 0.6), pave: add(courts.pave, paveMat, 0.8), kerb: add(courts.stone, cutMat, 0.7), steps: add(courts.steps, cutMat, 0.7), trim: add(courts.wood, woodMat, 0.6), water: add(courts.water, waterMat, 0.8),
    wayIn: add(ways.wall, inBrick), wayOut: add(ways.brick, facadeMat, 0.6), wayFloor: add(ways.floor, inFloor), wayStone: add(ways.stone, cutMat, 0.7), wayWood: add(ways.wood, woodMat, 0.6), stair: add(ways.stair, inFloor),
    roof: add(roofs.roof, paveMat, 0.8), roofBrick: add(roofs.brick, facadeMat, 0.6), roofWood: add(roofs.wood, woodMat, 0.6), hut: add(roofs.hut, facadeMat, 0.6), roofSteps: add(roofs.steps, facadeMat, 0.6),
    cases: add(cases.solid, caseMat), glass: add(cases.glass, glassMat),
  };
  M.glass.userData.noCollide = true; M.glass.renderOrder = 2;
  // ---- the old pine of the second court, on two trunks (pb-111040044, itto-shapurkhast)
  {
    const veg = vegetation({ seed: 77 }), [x, z] = S(455, 352), y = G0 + H.court2;
    veg.pine(x - 0.5, y, z, 8.6, [1.0, 1.02, 0.9], KEY); veg.pine(x + 0.7, y, z + 0.5, 9.3, [1.0, 1.02, 0.9], KEY); veg.pine(x + 0.2, y, z - 0.9, 8.0, [0.92, 0.96, 0.85], KEY);
    const g = veg.build(); bakeLamps(g.cards, L, 0.5); bakeLamps(g.wood, L, 0.6); const c = new Mesh(g.cards, vegMat); c.userData.noCollide = true; group.add(c); M.trunk = new Mesh(g.wood, barkMat); group.add(M.trunk);
  }
  // ---- the lamps' own glow
  const pg = new BufferGeometry(), pp = [], pc = []; for (const l of L) { pp.push(l.x, l.y, l.z); pc.push(...l.c); }
  pg.setAttribute('position', new Float32BufferAttribute(pp, 3)); pg.setAttribute('color', new Float32BufferAttribute(pc, 3));
  const pm = new PointsMaterial({ map: glowSprite(), size: 0.7, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }); const pts = new Points(pg, pm); group.add(pts);
  const colors = (night) => {
    const l = (a, b) => MathUtils.lerp(a, b, night);
    facadeMat.color.setRGB(2.85, 2.7, 2.6).multiplyScalar(l(1, 0.11)); paveMat.color.setRGB(1.05, 1.02, 0.98).multiplyScalar(l(1, 0.13)); cutMat.color.setRGB(1.35, 1.24, 1.1).multiplyScalar(l(1, 0.3)); woodMat.color.setScalar(l(1, 0.16)); waterMat.color.setRGB(0.3, 0.42, 0.39).multiplyScalar(l(1, 0.12));
    inBrick.color.setRGB(1.3, 1.26, 1.2).multiplyScalar(l(1, 0.86)); inFloor.color.setRGB(1.25, 1.12, 0.95).multiplyScalar(l(1, 0.86)); caseMat.color.setScalar(l(0.62, 0.55));
    paneIn.color.setRGB(l(1.5, 0.05), l(1.55, 0.06), l(1.6, 0.1)); paneOut.color.setRGB(l(0.2, 0.75), l(0.17, 0.5), l(0.13, 0.22)); pm.opacity = night; pts.visible = night > 0.02;
  };
  colors(nightU.uNight.value);
  // hidden by its materials, not its meshes: explore mode reads the solids of visible meshes only
  const mats = [facadeMat, paveMat, cutMat, woodMat, waterMat, inBrick, inFloor, paneIn, paneOut, caseMat, glassMat, pm]; let on = true;
  const show = (b) => { if (b !== on) { on = b; for (const m of mats) m.visible = b; } };
  return { group, M, colors, show, ms: Math.round(performance.now() - t0), COURT1 };
}
// alone, for the part viewer
export function build() { const rnd = random(); return show(buildRooms(), buildCourts(), buildPassages({ gate: makeShell({ noise: () => 0.5, rnd }).gate }), buildCases()); }
