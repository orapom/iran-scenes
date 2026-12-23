// What stands on the site today beside the ruins: lids, fences, the walkway, boards, the far buildings and the power line.
import { Group } from 'three';
import { PLANS } from '../plan/index.js';
import { graveLids } from './grave-lids.js';
import { fence } from './fence.js';
import { walkway, deckAt, LINE } from './walkway.js';
import { build as sign } from './sign.js';
import { museum, MUSEUM, hallFloor, hallWall, inHall } from './museum.js';
import { museumRoom, solid } from './museum-room.js';
import { visitorBuilding } from './visitor-building.js';
import { visitorCourt } from './visitor-court.js';
import { sherdHeaps } from '../land/sherd-heaps.js';
import { mast } from './mast.js';
import { rampWalk, onWalk } from './ramp-walk.js';
import { walledHouse } from './walled-house.js';
import { shelter } from './shelter.js';
import { waySign } from './way-sign.js';
import { lampRow } from './lamp-row.js';
import { lowRoof, ROOM } from './low-roof.js';
import { stubs, rods } from './stubs.js';
import { powerLine } from './power-line.js';
const px = (l) => l.map(([x, z]) => [(x - 2181.55) * 0.514, (z - 1806.2) * 0.514]);   // pixels of the satellite mosaic; its origin as gen/trace.py works it out
export function* modern(G, mat) {
  const A = new Group(), H = G.height; A.name = 'today';
  A.add(graveLids(PLANS.cem, G, mat)); yield;
  A.add(fence(px([[2095, 1722], [2228, 1720], [2228, 1762]]), H), fence(px([[2226, 1800], [2224, 1856], [2094, 1854], [2095, 1722]]), H), fence(px([[2313, 1764], [2405, 1763], [2405, 1833], [2313, 1832], [2313, 1764]]), H));
  const rope = { gap: 4.5, h: 0.85, wires: [0.78], post: 'round', color: '#5b4632', sag: 0.09 };
  A.add(fence([[688, -147], [686, -165], [688, -184], [684, -205]], H, rope));
  const W = walkway(H); A.add(W); yield;
  for (const [x, z, a] of [[287, -458, -1.2], [682, -172, 1.4], [604.5, 89, -0.6], [464, -262, -1.5], [22, -36, 1.2]]) { const s = sign(); s.position.set(x, H(x, z) - 0.15, z); s.rotation.y = a; A.add(s); }
  A.add(stubs(H), rods([[285, -455], [286, -470], [284.6, -487], [279.5, -505], [262, -512], [243, -512]], H), rods([[283, -452], [276, -441], [252, -439], [238, -447], [231, -466]], H)); yield;
  const SH = shelter(mat); SH.position.set(707.4, Math.max(H(702.5, -193), H(713, -193), H(707.4, -189.6)) - 0.5, -193.2); SH.rotation.y = 0.12; A.add(SH);
  for (const [l, q, x, z, a] of [['graves', 'monument', 295, -329, Math.PI / 2], ['east', null, 549, -184.6, Math.PI], [null, 'monument', 57, 26, Math.PI / 2]]) { const s = waySign(l, q); s.position.set(x, H(x, z), z); s.rotation.y = a; A.add(s); }
  { const [x, z, a] = ROOM, o = lowRoof(mat); let y = 0; for (const [u, v] of [[-1.9, 0], [1.9, 0], [0, -1.5], [0, 1.5], [-1.7, -1.3], [1.7, 1.3], [-1.7, 1.3], [1.7, -1.3]]) y = Math.max(y, H(x + u, z + v)); o.position.set(x, y - 0.02, z); o.rotation.y = a; A.add(o); }
  const SP = sherdHeaps(G); A.add(SP); yield;
  const LR = lampRow(H); A.add(LR);
  const V = visitorBuilding(H), RW = rampWalk(H), M = [V, RW, LR]; A.add(V, RW); yield; A.add(visitorCourt(H), mast(671.4, 115.7, H)); yield; M.push(walledHouse(H)); A.add(M.at(-1)); yield; M.push(museum(H)); A.add(M.at(-1)); yield; A.add(powerLine(H));
  // walking: the walkway's deck is over the ground
  const floor = hallFloor(H), Y = deckAt(H), height = (x, z) => {
    const y = H(x, z); if (x > 591 && x < 652 && z > 78 && z < 121) { const s = onWalk(x, z); if (s !== null) return Math.max(y, RW.userData.at(s) + 0.02); } if (x > 692 && x < 708 && z > 125 && z < 153) return V.userData.height(x, z, y); if (x > 800 && z > 770 && x < 832 && z < 804 && inHall(x, z)) return floor; if (x < 566 || x > 604 || z < 43 || z > 91) return y;
    for (let i = 1; i < LINE.length; i++) { const a = LINE[i - 1], b = LINE[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 0.86) return Math.max(y, Math.max(Y[i - 1] + (Y[i] - Y[i - 1]) * t, H(a[0] + dx * t, a[1] + dz * t) + 0.12) + 0.02); }
    return y; };
  // the room of the finds is made when someone comes within 60 m of the hall, a case at a time; until then it costs nothing
  const [hx, hz] = MUSEUM.hall; let room = null, job = null, tone = [null, 0];
  return { group: A, height, blocked: (x, z) => V.userData.blocked(x, z) || (x > 798 && z > 770 && x < 834 && z < 806 ? hallWall(x, z) || solid(x, z) : false),
    update(t, dt, cam) { if (SP.userData.follow(cam.position)) return true; if (room || Math.hypot(cam.position.x - hx, cam.position.z - hz) > 60) return false; job ||= museumRoom(floor); const s = job.next(); if (!s.done) return false; room = s.value; room.userData.applyColors(...tone); A.add(room); return true; },
    applyColors: (c, n) => { tone = [c, n]; for (const m of M) m.userData.applyColors(c, n); room?.userData.applyColors(c, n); } };
}
