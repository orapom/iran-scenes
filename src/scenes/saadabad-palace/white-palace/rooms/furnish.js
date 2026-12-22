// What stands and hangs in the built rooms, set where the photographs of 2019-2025 show it (white-palace-014, 058, 085, 092, 094, 144, 148,
// 253). The rope barriers, information boards and staff desks of the museum are left out.
import { whole } from '../../slices.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { chandelier, smallChandelier } from './props/chandelier.js';
import { sconce } from './props/sconce.js';
import { mirror } from './props/mirror.js';
import { louis, knole, wing } from './props/seats.js';
import { coffeeTable, sideTable, girandole, tulip, roundTable } from './props/tables.js';
import { piano } from './props/piano.js';
import { cabinet, palmCase } from './props/cases.js';
import { stand, figure, marbleHead, vase } from './props/bronzes.js';
import { CARPET, carpetTexture } from './props/carpet.js';
import { H, HX, V, ALC, LAND_X, LAND_Y, ST } from './plan.js';
import { ZC } from '../plan.js';
import { HALL_SCONCES, V_SCONCES, SCONCE_Y, CHANDELIER, ALCOVE_LAMPS, STAIR_LAMP, V_LAMP } from './index-light.js';
import { softGlow } from '../lanterns.js';
import { Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, AdditiveBlending } from 'three';

import { PIECES } from './pieces.js';
const Pi = Math.PI, W = Pi / 2, E = -Pi / 2;
const TAP = { cloth: 0x4b4230, wood: 0xb7ab8a };
const DRAW = {
  sofa: (B) => louis(B, 1.7), chair: (B) => louis(B, 0.68), tapsofa: (B) => louis(B, 1.8, TAP), tapchair: (B) => louis(B, 0.72, TAP), table: coffeeTable, side: (B) => { sideTable(B); put(B, 0, 0.5, 0, 0.4, girandole); }, tulip: (B) => tulip(B), vase, palm: palmCase,
  knole3: (B) => knole(B, 3), pale3: (B) => knole(B, 3, 0x9c9580), wing: (B) => wing(B), piano, round1: (B) => roundTable(B, 0.46, 0.55, true), round2: (B) => roundTable(B, 0.42, 0.6, false), cab1: (B) => cabinet(B, 1), cab2: (B) => cabinet(B, 2),
  stand1: (B) => { stand(B); put(B, 0, 1.1, 0, 0, (Q) => figure(Q, 1), 1.15); }, stand2: (B) => { stand(B, true); put(B, 0, 1.1, 0, 0, (Q) => figure(Q, 0), 1.0); }, stand3: (B) => { stand(B, true); put(B, 0, 1.1, 0, 0, (Q) => figure(Q, 0, 0x3a2416), 0.95); },
};
// the soft light round lit candles, one sprite a lamp
export function halos(L) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(L.flatMap((l) => l.slice(0, 3)), 3)); g.setAttribute('sz', new Float32BufferAttribute(L.map((l) => l[3]), 1)); const m = new PointsMaterial({ map: softGlow(), color: 0xffd9a8, size: 1, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.75, fog: false }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sz;').replace('gl_PointSize = size;', 'gl_PointSize = size * sz;'); }; const p = new Points(g, m); p.name = 'rooms-halos'; p.userData.noCollide = true; return p; }
export function* furnishSteps(Mh, Mv, Ms) {
  const B = bench(), Bv = bench(), Bs = bench();
  for (const [k, x, z, t] of PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; put(B, ...CHANDELIER, 0.2, (Q) => chandelier(Q, (H.ceil - CHANDELIER[1]) / 1.16), 1.16); for (const [x, y, z] of ALCOVE_LAMPS) { yield; put(B, x, y, z, 0, (Q) => smallChandelier(Q, H.ceil + 0.06 - y)); }
  for (const [x, z, nx, nz] of HALL_SCONCES) { yield; put(B, x, SCONCE_Y, z, Math.atan2(nx, nz), (Q) => sconce(Q)); }
  // a mirror each side of every corner
  const m = 6.62; for (const [x, z, t] of [[H.x0, ZC + m, W], [H.x0, ZC - m, W], [H.x1, ZC + m, E], [H.x1, ZC - m, E], [HX + m, H.z0, 0], [HX - m, H.z0, 0], [HX + m, H.z1, Pi], [HX - m, H.z1, Pi]]) { yield; put(B, x, 2.0, z, t, mirror); }
  const c = B.carpet, x0 = H.x0 + 0.65, x1 = x0 + CARPET.l, w = CARPET.w / 2; c.paint(0xffffff); yield; c.quad([x0, 0.014, ZC + w], [x1, 0.014, ZC + w], [x1, 0.014, ZC - w], [x0, 0.014, ZC - w], [[1, 0], [1, 1], [0, 1], [0, 0]]);
  // small rugs under the corner seats
  for (const [x, z] of [[H.x0 + 2.1, H.z1 - 2.1], [H.x1 - 2.1, H.z0 + 2.0], [H.x1 - 2.1, H.z1 - 2.1]]) { yield; c.quad([x - 1.1, 0.01, z + 0.75], [x + 1.1, 0.01, z + 0.75], [x + 1.1, 0.01, z - 0.75], [x - 1.1, 0.01, z - 0.75], [[0.0, 0.62], [0, 1], [1, 1], [1, 0.62]]); }
  // the vestibule
  yield; put(Bv, ...V_LAMP, 0, (Q) => smallChandelier(Q, V.top + 0.2 - V_LAMP[1], 8, 0.3)); for (const [x, z, nx, nz] of V_SCONCES) { yield; put(Bv, x, SCONCE_Y - 0.1, z, Math.atan2(nx, nz), (Q) => sconce(Q, true)); }
  // the stair: the lamp over the gallery's edge, the head on its post, the tapestry between the doors
  yield; put(Bs, ...STAIR_LAMP, 0, (Q) => chandelier(Q, (ST.ceil - STAIR_LAMP[1]) / 1.5), 1.5); yield; put(Bs, LAND_X - 1.05, LAND_Y, ZC, W, marbleHead);
  const t = Bs.tapestry; t.paint(0xffffff); const y0 = 9.0, y1 = 12.2; yield; t.quad([H.x0 - 0.03, y0, ZC - 1.2], [H.x0 - 0.03, y0, ZC + 1.2], [H.x0 - 0.03, y1, ZC + 1.2], [H.x0 - 0.03, y1, ZC - 1.2], [[0.02, 0.02], [0.98, 0.02], [0.98, 0.64], [0.02, 0.64]]);
  // the lamps' halos
  const halo = halos([[HX, CHANDELIER[1] + 0.16, ZC, 2.6], ...ALCOVE_LAMPS.map(([x, y, z]) => [x, y + 0.1, z, 1.3]), ...HALL_SCONCES.map(([x, z, nx, nz]) => [x + nx * 0.2, SCONCE_Y + 0.16, z + nz * 0.2, 1.75]), [...V_LAMP.slice(0, 1), V_LAMP[1] + 0.1, V_LAMP[2], 1.2], ...V_SCONCES.map(([x, z, nx, nz]) => [x + nx * 0.2, SCONCE_Y + 0.08, z + nz * 0.2, 1.1]), [STAIR_LAMP[0], STAIR_LAMP[1] + 0.2, STAIR_LAMP[2], 3.2]]);
  const out = []; yield; out.push(halo); out.push(...(yield* meshSteps(B, Mh, 'hall'))); out.push(...(yield* meshSteps(Bv, Mv, 'vestibule'))); out.push(...(yield* meshSteps(Bs, Ms, 'stair'))); return out;
}
export const furnish = (Mh, Mv, Ms) => whole(furnishSteps(Mh, Mv, Ms));
