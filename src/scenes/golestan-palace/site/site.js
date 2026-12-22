// The whole palace round the front garden, put together on the first step into explore mode (../../golestan-palace.js):
// nothing here is made or drawn in the opening view.
import { Group } from 'three';
import { MAIN } from './plan.js';
import { planting, grounds } from './grounds.js';
import { khalvat } from './khalvat.js';
import { mainPalace } from './main-palace.js';
import { arcade } from './arcade.js';
import { shams } from './shams.js';
import { khalvatCourt } from './khalvat-court.js';
import { city } from './city.js';
import { mainStair } from './main-stair.js';
import { salamHall } from './salam-hall.js';
import { mirrorHall } from './mirror-hall.js';
import { floors } from './kit.js';
import { masses } from './masses.js';

export function site(U, stone, like, plant) {
  const G = new Group(), PL = planting(), GR = grounds(U, stone, like, PL), parts = [khalvat, mainPalace, arcade, shams, masses].map((f) => f(U, stone));
  const KC = khalvatCourt(U, stone, GR.water.material), CT = city(U);
  const ST = mainStair(U), SH = salamHall(U), MH = mirrorHall(U);
  G.add(ST.group, SH, MH, GR.group, KC.group, CT.group, ...parts); plant(G, PL.plants);
  // the rooms are drawn only from within the building (their vaults rise into its roof), the stair hall also from its door
  const see = (x, z) => { const c = Math.cos(MAIN.rot), k = Math.sin(MAIN.rot), a = (x - MAIN.x) * c - (z - MAIN.z) * k, d = (x - MAIN.x) * k + (z - MAIN.z) * c; SH.visible = a > 1 && a < 61 && d < 0 && d > -23; MH.visible = a > 44 && a < 61 && d < 5 && d > -23; ST.group.visible = a > 0 && a < 110 && d < 60; };
  return { group: G, see, all() { SH.visible = MH.visible = ST.group.visible = true; }, ground: [...GR.ground, KC.rim, KC.beds, ...parts.flatMap(floors), ...floors(ST.low), ...floors(ST.side)], solids: [...GR.solids, ...parts, ST.group], posts: GR.posts, upper: { ground: [ST.side, ST.up, SH, MH].flatMap(floors), solids: [ST.group, SH, MH] }, setNight(l) { GR.setNight(l); CT.setNight(l); }, update: GR.update };
}
