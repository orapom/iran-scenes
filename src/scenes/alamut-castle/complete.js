// Alamut complete, about 1200 (Nizari Ismaili period): a reconstruction on the real crest.
// Known: the castle filled the narrow flat crest of the slab (here 28-35 m wide, its south edge at z ≈ -655), the upper
// castle on the highest part (here x -140..-60, rock at 190-197 m), the lower castle along the ridge either side; stone
// in gypsum mortar with brick; cisterns and storerooms cut in the rock; one approach, up the ridge from the east, to a
// gate. Likely (sister castles and the period): a battered curtain of rubble with brick upper courses and parapets,
// round and half-round towers, flat roofs of beams and earth, small brick domes and vaults, arrow slits.
// Invented: the exact towers and their heights, the hall blocks, the gate's form, the walled stepped approach, the
// detached tower on the lower ridge.
import { makeKit } from './kit.js';
import { makeChambers } from './chamber.js';
import { buildCourts } from './courts.js';
import { buildGatehouse } from './gatehouse.js';
import { buildStorerooms } from './storerooms.js';
import { buildQuarters } from './quarters.js';
import { buildHall } from './hall.js';
import { buildCistern } from './cistern.js';
import { GATEHOUSE, HALL, POOL, F } from './plan.js';
import { makeFolk } from './folk.js';

export function buildComplete(P) {
  const { top } = P;
  const K = makeKit(P, 5101), { R, r } = K;
  // the rooms one can walk into, with their own random numbers so the walls keep theirs
  const H = makeChambers(P, K), rr = P.rng(5207), parts = { P, K, H, r: rr, R: (a, b) => a + rr() * (b - a) };
  // tones: the warm red-brown and grey of the crag's own stone (the walls are built of it), the upper castle's
  // buildings a little paler, the lower walls greyer
  const STONE = [1.1, 0.96, 0.84], PALE = [1.16, 1.02, 0.9], GREY = [1.04, 0.95, 0.86];
  const W = { th: 2.6, batter: 0.07, brick: 0, par: null, slits: 7, putlog: true, wear: 0.9, jag: 0.8, step: 1.6 };
  const wl = (pts, o) => K.wall(pts, Object.assign({}, W, o));

  // the walls step down the crest in short lengths, each on its own shelf of rock, with bare rock left between them where
  // the crest is a knob or a notch (c01, c08: narrow stepped foundations along the crest, rock showing between)
  const stepTop = (x0, y0, dx, dy) => (x) => y0 - Math.floor(Math.abs(x - x0) / dx) * dy;

  // ---------------------------------------------------------------- the upper castle on the high crest (rock 190-198 m):
  // its curtain on the crest's south edge, lower than the buildings inside, which rise over it in tiers as in the guide
  // photograph: a great squat drum in the middle of the front, a tall hall to its west with an arched recess, lower
  // blocks east and behind, a corner tower at the west end
  const upS = wl([[-148, -658], [-132, -655.5], [-118, -654.8], [-100, -654.2], [-84, -654.6], [-70, -655.4], [-62, -657]],
    { top: (x) => 205 + 1.2 * Math.sin(x * 0.09) - (x > -80 ? 2.2 : 0), tone: STONE, slits: 6.5, slitRows: [2.4], win: 0 });
  // (broken at the two gateways: into the upper castle from the east, out to its west end)
  wl([[-62, -657], [-60.8, -666.6]], { top: 200, tone: GREY, slits: 9, maxLeg: 5 });
  wl([[-60.1, -671.4], [-64, -686], [-100, -689], [-138, -688], [-147.6, -672.6]], { top: 200, tone: GREY, slits: 9, maxLeg: 5 });
  wl([[-148, -668.2], [-148, -658]], { top: 200, tone: GREY, slits: 0, maxLeg: 5 });
  K.tower(-100, -660.5, 9.2, 222, { tone: PALE, brick: 0, batter: 0.09, slits: 5, slitRows: [6, 12], wins: [[1.75, 7.5, true], [1.3, 14, false], [2.1, 14, true]], worn: 0.9 });
  buildHall(parts);   // the hall block: the great room, its anteroom and the library inside
  K.opening([-131, 203.5, HALL.z1], [1, 0, 0], [0, 0, 1], 2.6, 7, { arch: true, col: [0.22, 0.18, 0.15], frame: 0.5 });   // the tall arched recess
  K.opening([-131, 212, HALL.z1], [1, 0, 0], [0, 0, 1], 0.9, 1.5, { arch: true, glow: 0.6 });
  K.block(-79, -667, 17, 14, -0.02, 209, { tone: STONE, brick: 0, win: 4.2, winY: 3.4, lit: 0.25, slits: 0, wear: 0.9, jag: 0.6 });
  K.dome(-79, -668, 209, 4.2, 3.0, { tone: [0.92, 0.78, 0.66] });
  K.block(-104, -679, 16, 11, 0, 210, { tone: STONE, brick: 0, win: 5, winY: 3.2, lit: 0.25, slits: 0 });
  K.tower(-147, -659, 6.4, 207, { tone: STONE, brick: 0, slits: 4, slitRows: [4, 9], worn: 1.1 });
  // a timber hoarding along the curtain between the corner tower and the hall (invented: unverified for c. 1200)
  K.hoarding(upS, 5, 12, 2.0);

  // ---------------------------------------------------------------- the lower castle, west: down the crest (rock 170-180)
  // to the blunt west end, a bare knob of rock between it and the upper castle, one squat tower on the tip
  const wS = wl([[-198, -674], [-194, -661], [-182, -656], [-170, -655.5], [-160, -656.5]], { top: stepTop(-160, 192, 13, 1.6), tone: GREY, slits: 6 });
  wl([[-160, -688], [-176, -689], [-190, -686], [-198, -676]], { top: 187, tone: GREY, slits: 9, maxLeg: 5 });
  K.tower(-193, -668, 7.6, 195, { tone: STONE, brick: 0, slits: 5, slitRows: [4, 9], wins: [[2.2, 5, true]], worn: 1.2 });
  K.block(-175, -675, 18, 11, 0, 189, { tone: GREY, brick: 0, win: 6, winY: 2.8, lit: 0.25, slits: 0 });

  // ---------------------------------------------------------------- the lower castle, east: past the notch (bare rock
  // from -62 to -46), in two stepped lengths with a rock knob between, to the gatehouse at the east end
  const eS = wl([[-46, -656], [-36, -655.2], [-24, -654.8]], { top: stepTop(-46, 191, 8, 1.4), tone: STONE, slits: 5.5, slitRows: [2.4] });
  const eS2 = wl([[-12, -655.5], [-2, -655.4], [8, -657]], { top: stepTop(-12, 188, 7, 1.2), tone: STONE, slits: 5.5, slitRows: [2.4] });
  wl([[12, -681], [-20, -683], [-46, -685]], { top: (x) => 186 - (x + 46) * 0.02, tone: GREY, slits: 9, maxLeg: 5 });
  wl([[8, -657], [13, -664]], { top: 189, tone: STONE, slits: 0, th: 3.2 });
  wl([[13, -674], [12, -681]], { top: 189, tone: GREY, slits: 0, th: 3.2 });
  K.tower(-21, -656, 6.2, 192, { tone: STONE, brick: 0, slits: 5, slitRows: [4, 8], worn: 1.0 });
  K.tower(10, -660, 5.6, 193, { tone: STONE, brick: 0, slits: 4, slitRows: [4], wins: [[0.6, 4.5, true]], worn: 0.8 });
  // the gatehouse (the survey's main entrance through the eastern wall): a squat block projecting east from the wall, the
  // gate a pointed arch in a brick frame on its east face, the doors half open, a torch either side
  const gy = GATEHOUSE.y;
  buildGatehouse(parts);
  K.torch(25.6, gy + 4.3, -665.6, 0.7); K.torch(25.6, gy + 4.3, -672.4, 0.7);
  // inside: storerooms along the north wall, small houses, a vaulted cistern house with its low dome
  buildCourts(parts); buildStorerooms(parts); buildQuarters(parts); const water = buildCistern(parts);
  K.block(-36, -666, 9, 7, 0, 188, { tone: STONE, brick: 0, win: 4.5, winY: 2.8, lit: 0.3, slits: 0 });
  K.dome(-36, -666, 188, 2.9, 2.3, { tone: [0.92, 0.8, 0.68] });

  // ---------------------------------------------------------------- the approach: a mountain path down the spur from the
  // gatehouse, short flights of rough steps cut into earth and rock with landings between, past the detached tower
  const spurPt = (t, d) => [20 + 0.69 * t - 0.72 * d, -668 + 0.72 * t + 0.69 * d];
  const path = [[29, -668.8], [31, -667.3], spurPt(16, 1)];
  for (let t = 30; t <= 330; t += 14) path.push(spurPt(t, 4 + 5 * Math.sin(t * 0.035) + 1.5 * Math.sin(t * 0.13)));
  const line = K.trail(path, { w: 2.0, tone: [0.8, 0.72, 0.62], walls: true, down: 1 });
  // the detached round tower lower on the ridge, squat and wide, on a ledge of rock beside the path
  { const [x, z] = spurPt(30, -19); K.tower(x, z, 6.4, top.y(x, z) + 11, { tone: STONE, brick: 0, slits: 5, slitRows: [3.5, 8], wins: [[2.6, 5, true]], foot: 2, worn: 1.0 }); }
  wl([spurPt(4, -9), spurPt(14, -13), spurPt(24, -16)], { top: (x, z) => top.y(x, z) + 6, th: 2, tone: GREY, slits: 5, maxLeg: 4 });

  // ---------------------------------------------------------------- people of the time, small: a guard at the gate,
  // travellers and a mule-driver on the steps, a few on the walls and the hoardings
  for (const k of [18, 90, 102, 225, 360, 480, 630, 900]) {
    const a = line[Math.min(k, line.length - 1)]; if (!a) continue;
    K.figure(a.x + R(-0.5, 0.5), a.z + R(-0.4, 0.4), Math.atan2(a.T[1], a.T[0]) + Math.PI * (r() < 0.6 ? 1 : 0), { y: a.y + 0.05, pose: 'walk' });
  }
  K.figure(27.6, -666.2, 0.2);
  for (const [S, sp] of [[upS, 30], [upS, 70], [eS, 14], [eS2, 8], [wS, 12]]) { const p = K.at(S, sp); if (p) K.figure(p.x - p.N[0] * 0.3, p.z - p.N[1] * 0.3, Math.atan2(p.N[1], p.N[0]), { y: p.yt - 0.05 }); }
  // in the courts: at the storerooms, on the way up, by the cistern, before the hall's door
  for (const [x, z, y, a, pose] of [[8.2, -674, F.c1, 1.2], [7.2, -674.6, F.c1, 0.4], [-20.6, -669.4, F.c3, 2.4], [-21.5, -668.5, F.c3, -0.7], [-31, -670.5, F.c3, -1.6, 'walk'], [-40.5, -673.5, F.c4, 3.1, 'walk'], [-67.6, -663, F.u1, 1.0], [-116, -676.5, F.u3, 1.7], [-115, -677.4, F.u3, 2.6], [-141, -665.4, F.u4, -1.6, 'sitCross'], [-139.4, -665.6, F.u4, -2.0, 'sitCross']]) K.figure(x, z, a, { y, pose });

  // ---------------------------------------------------------------- night: torches along the walls and at the towers, oil
  // lamps in a few windows (from the kit); the strongest light the stone near them
  for (const [S, sp, dy] of [[upS, 46, 1.2], [eS, 12, 1.2], [eS2, 10, 1.2], [wS, 30, 1.2]]) {
    const p = K.at(S, sp); if (p) K.torch(p.x + p.N[0] * 1.8, p.yt - dy, p.z + p.N[1] * 1.8, 1.6);
  }
  for (const k of [150, 420, 700, 1000]) { const a = line[k]; if (a) K.torch(a.x - a.T[1] * 1.6, a.y + 1.6, a.z + a.T[0] * 1.6, 1.1); }
  const fin = K.finish(), rooms = H.finish();
  const courts = P.scene.getObjectByName('courts');
  return { folk: makeFolk(P, K.folk, true), rooms, courts, water, posts: water.userData.posts, pool: POOL, plainMat: fin.plainMat, casters: [...fin.meshes, courts], solids: [...fin.meshes, rooms.inside], torches: K.torches, lamps: K.lamps, lampsFlicker: true, stoneLights: K.stoneLights, blobs: K.blobs, skirt: K.SK, line };
}
