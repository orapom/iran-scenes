import { inBerlian } from './layout.js';
// The 1920s only (era `complete`): the caravanserai by the market square, its coffee-shop roof on stone columns; the bath
// with rows of little domes on its flat roof; a mosque with its minarets (a traveller's account of the 1920s, NOTES.md). It gives neither plan
// nor place: the types are simple ones after his words, their places inferred (NOTES.md#the-old-bazaar).
import { inMosque } from './mosque.js';
import { inMarket } from './market.js';
import { inShrine } from './mir-abdollah.js';
import { inSeminary } from './seminary.js';
import { inBazaarMosque } from './bazaar-mosque.js';
import { inAbolfath } from './abolfath.js';
import { inNorth } from './north-street.js';
import { inBalustrade } from './balustrade-house.js';
import { inMall } from './mall.js';
import { inHosseiniyeh } from './hosseiniyeh.js';
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { arcade, flat } from './arcade.js';
import { bath, BATH } from './bath.js';
import { serai, SERAI } from './serai.js';
import { mosque } from './town-mosque.js';
import { telegraph, TELEGRAPH } from './telegraph.js';
import { inHamzeh, hamzehAt } from './hamzeh/shrine.js';

export const meta = {
  id: 'kazerun-bazaar/old-town', name: { fa: 'کاروانسرا، تلگراف‌خانه، گرمابه و مسجد (حدسی)', en: 'Caravanserai, telegraph station, bath and mosque (inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 36, d: 36, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 60000 },
};
// x, z: middle; yaw: its front (+z of its own frame) looks along (sin yaw, cos yaw)
export const SITES = { serai: SERAI, telegraph: TELEGRAPH, bath: BATH, mosque: { x: 44, z: -76, yaw: 2.15, w: 22, d: 20, fore: 7.6 } };   // the mosque is turned to the qibla (237 degrees); fore: open ground kept before its door
const local = (s, x, z) => { const c = Math.cos(s.yaw), i = Math.sin(s.yaw), dx = x - s.x, dz = z - s.z; return [dx * c - dz * i, dx * i + dz * c]; };
import { inMosalla } from './mosalla/frame.js';
export const reserved = (x, z, old) => (old ? inHamzeh(x, z, 0.6) || Object.values(SITES).some((s) => { const p = local(s, x, z); return Math.abs(p[0]) < s.w / 2 + 0.4 && Math.abs(p[1]) < s.d / 2 + 0.4 || (s.fore && Math.abs(p[0]) < 3.6 && p[1] > 0 && p[1] < s.d / 2 + s.fore); }) : inMosque(x, z, 0.6) || inMosalla(x, z, 0.5) || inMarket(x, z, 0.5) || inShrine(x, z, 0.5) || inSeminary(x, z, 0.5) || inBazaarMosque(x, z, 0.5) || inAbolfath(x, z, 0.4) || inHosseiniyeh(x, z, 0.5) || inNorth(x, z, 0.6) || inBerlian(x, z, 0.2) || inBalustrade(x, z, 0.4) || inMall(x, z, 0.4));

export function oldTown(M) {
  const G = new Group(); G.name = 'old town';
  for (const [k, f] of [['serai', serai], ['telegraph', telegraph], ['bath', bath], ['mosque', mosque]]) { const B = new Bufs(), g = new Group(), s = SITES[k], U = new Bufs(), S = new Bufs(); f(B, U, S); B.meshes(M, g); if (k === 'telegraph') { const up = new Group(), st = new Group(); up.name = 'telegraph-up'; U.meshes(M, up); S.meshes(M, st); g.add(up, st); G.userData.up = { floor: up, stair: st, walls: g }; } g.position.set(s.x, 0, s.z); g.rotation.y = s.yaw; g.name = k; G.add(g); }
  G.add(hamzehAt(M)); return G;
}
export function build(ctx) { const g = new Group(), B = new Bufs(); mosque(B); return B.meshes(mats(ctx), g); }
