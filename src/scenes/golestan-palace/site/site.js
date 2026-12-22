// The whole palace round the front garden, put together on the first step into explore mode (../../golestan-palace.js):
// nothing here is made or drawn in the opening view.
import { Group } from 'three';
import { planting, grounds } from './grounds.js';
import { khalvat } from './khalvat.js';
import { mainPalace } from './main-palace.js';
import { arcade } from './arcade.js';
import { shams } from './shams.js';
import { khalvatCourt } from './khalvat-court.js';
import { city } from './city.js';
import { floors } from './kit.js';
import { masses } from './masses.js';

export function site(U, stone, like, plant) {
  const G = new Group(), PL = planting(), GR = grounds(U, stone, like, PL), parts = [khalvat, mainPalace, arcade, shams, masses].map((f) => f(U, stone));
  const KC = khalvatCourt(U, stone, GR.water.material), CT = city(U);
  G.add(GR.group, KC.group, CT.group, ...parts); plant(G, PL.plants);
  return { group: G, ground: [...GR.ground, KC.rim, KC.beds, ...parts.flatMap(floors)], solids: [...GR.solids, ...parts], posts: GR.posts, setNight(l) { GR.setNight(l); CT.setNight(l); }, update: GR.update };
}
