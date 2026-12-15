// Alamut complete, about 1200 (Nizari Ismaili period): a reconstruction on the real crest.
// Known: the castle filled the narrow flat crest of the slab (here 28-35 m wide, its south edge at z ≈ -655), the upper
// castle on the highest part (here x -140..-60, rock at 190-197 m), the lower castle along the ridge either side; stone
// in gypsum mortar with brick; cisterns and storerooms cut in the rock; one approach, up the ridge from the east, to a
// gate. Likely (sister castles and the period): a battered curtain of rubble with brick upper courses and parapets,
// round and half-round towers, flat roofs of beams and earth, small brick domes and vaults, arrow slits.
// Invented: the exact towers and their heights, the hall blocks, the gate's form, the walled stepped approach, the
// detached tower on the lower ridge.
import { makeKit } from './kit.js';

export function buildComplete(P) {
  const { top } = P;
  const K = makeKit(P, 5101), { R, r } = K;
  // tones: the warm red-brown and grey of the crag's own stone (the walls are built of it), the upper castle's
  // buildings a little paler, the lower walls greyer
  const STONE = [1.1, 0.96, 0.84], PALE = [1.16, 1.02, 0.9], GREY = [1.04, 0.95, 0.86];
  const W = { th: 2.6, batter: 0.07, brick: 0, par: null, slits: 7, putlog: true, wear: 0.9, jag: 0.8, step: 1.6 };
  const wl = (pts, o) => K.wall(pts, Object.assign({}, W, o));

  // ---------------------------------------------------------------- the upper castle on the high crest (rock 190-198 m):
  // its curtain on the crest's south edge, lower than the buildings inside, which rise over it in tiers as in the guide
  // photograph: a great squat drum in the middle of the front, a tall hall to its west with an arched recess, a
  // lower block to its east, a corner tower at the west end
  const upS = wl([[-146, -658], [-132, -655.5], [-118, -654.8], [-100, -654.2], [-84, -654.6], [-70, -655.4], [-58, -657.5]],
    { top: (x) => 205 + 1.2 * Math.sin(x * 0.09), tone: STONE, slits: 6.5, slitRows: [2.4], win: 0 });
  wl([[-58, -657.5], [-56, -672], [-60, -686], [-100, -689], [-138, -688], [-146, -672], [-146, -658]], { top: 201, tone: GREY, slits: 9, maxLeg: 5 });
  K.tower(-100, -660.5, 9.2, 222, { tone: PALE, brick: 0, batter: 0.09, slits: 5, slitRows: [6, 12], wins: [[1.75, 7.5, true], [1.3, 14, false], [2.1, 14, true]], worn: 0.9 });
  K.block(-123, -665, 22, 15, 0.02, 217, { tone: PALE, brick: 0, win: 4.6, winY: 4.5, lit: 0.45, slits: 0, wear: 1.0, jag: 0.6 });
  K.opening([-121, 203.5, -657.2], [1, 0, 0], [0, 0, 1], 3.2, 9, { arch: true, col: [0.22, 0.18, 0.15], frame: 0.5 });   // the tall arched recess
  K.opening([-131, 210.5, -657.4], [1, 0, 0], [0, 0, 1], 0.9, 1.5, { arch: true, glow: 0.8 });
  K.block(-78, -666, 19, 15, -0.02, 213, { tone: STONE, brick: 0, win: 4.2, winY: 3.8, lit: 0.4, slits: 0, wear: 0.9, jag: 0.6 });
  K.dome(-78, -667, 213, 4.6, 3.6, { tone: [0.92, 0.78, 0.66] });
  K.block(-104, -678, 16, 12, 0, 214, { tone: STONE, brick: 0, win: 5, winY: 3.6, lit: 0.4, slits: 0 });
  K.dome(-128, -679, 211, 3.4, 2.8, { tone: [0.9, 0.78, 0.66] });
  K.tower(-145, -659, 6.6, 208, { tone: STONE, brick: 0, slits: 4, slitRows: [4, 9], worn: 1.1 });
  // a timber hoarding along the curtain between the corner tower and the hall, beams and planks, its lean roof of earth
  K.hoarding(upS, 4, 13, 2.0);

  // ---------------------------------------------------------------- the lower castle, west: down the crest (rock 170-180)
  // to the blunt west end, the wall round its tip, one squat tower on the tip
  const wS = wl([[-198, -674], [-194, -661], [-182, -656], [-164, -655], [-150, -657]], { top: (x) => 191 + (x + 198) * 0.06, tone: GREY, slits: 6 });
  wl([[-150, -688], [-172, -689], [-190, -686], [-198, -676]], { top: 188, tone: GREY, slits: 9, maxLeg: 5 });
  K.tower(-193, -668, 7.6, 195, { tone: STONE, brick: 0, slits: 5, slitRows: [4, 9], wins: [[2.2, 5, true]], worn: 1.2 });
  K.block(-171, -674, 20, 11, 0, 190, { tone: GREY, brick: 0, win: 6, winY: 2.8, lit: 0.3, slits: 0 });
  K.block(-158, -667, 9, 8, 0.05, 193, { tone: STONE, brick: 0, win: 4.5, winY: 2.8, lit: 0.5, slits: 0 });
  K.hoarding(wS, 22, 30, 1.8);

  // ---------------------------------------------------------------- the lower castle, east: along the crest past the
  // notch (rock 165-184) to the gate at its east end
  const eS = wl([[-58, -657.5], [-42, -655.5], [-24, -654.5], [-6, -655], [8, -657]], { top: (x) => 192 - (x + 58) * 0.05, tone: STONE, slits: 5.5, slitRows: [2.4] });
  wl([[12, -681], [-20, -683], [-58, -686]], { top: (x) => 187 - (x + 58) * 0.02, tone: GREY, slits: 9, maxLeg: 5 });
  wl([[8, -657], [13, -664]], { top: 191, tone: STONE, slits: 0, th: 3.2 });
  wl([[13, -674], [12, -681]], { top: 191, tone: GREY, slits: 0, th: 3.2 });
  K.tower(-26, -656.5, 6.8, 193, { tone: STONE, brick: 0, slits: 5, slitRows: [4, 9], worn: 1.0 });
  K.tower(13, -660, 6.0, 195, { tone: STONE, brick: 0, slits: 4, slitRows: [4], wins: [[0.6, 4.5, true]], worn: 0.8 });
  K.hoarding(eS, 40, 52, 2.0);
  // the gate: a tall pointed arch in a brick frame in the short east wall, the doors half open, a torch either side
  const gy = top.y(16, -669) + 0.2;
  K.opening([14.9, gy, -669], [0, 0, -1], [1, 0, 0], 3.2, 5.4, { arch: true, col: [0.08, 0.065, 0.05], frame: 0.55 });
  K.box(K.Pl, 15.2, -670.9, gy, gy + 4.4, [0, -1], [1, 0], 0.75, 0.08, [0.36, 0.25, 0.16], 0);
  K.torch(16.4, gy + 4.4, -665.8, 2.4); K.torch(16.4, gy + 4.4, -672.2, 2.4);
  // inside: storerooms along the north wall, small houses, a vaulted cistern house with its low dome
  K.block(-28, -676, 30, 9, 0, 186, { tone: GREY, brick: 0, win: 7, winY: 3, lit: 0.3, slits: 0 });
  K.block(-45, -666, 10, 8, 0, 190, { tone: STONE, brick: 0, win: 4.5, winY: 2.8, lit: 0.5, slits: 0 });
  K.dome(-45, -666, 190, 3.2, 2.6, { tone: [0.92, 0.8, 0.68] });
  K.block(-6, -667, 9, 7, -0.05, 188, { tone: STONE, brick: 0, win: 4, winY: 2.6, lit: 0.4, slits: 0 });

  // ---------------------------------------------------------------- the approach: the stepped path climbs the spur from
  // the south-east between low walls, past the detached tower, to the gate
  const spurPt = (t, d) => [20 + 0.69 * t - 0.72 * d, -668 + 0.72 * t + 0.69 * d];
  const path = [[17, -669]];
  for (let t = 10; t <= 330; t += 16) path.push(spurPt(t, 5 + 5 * Math.sin(t * 0.035)));
  const line = K.steps(path, { w: 2.0, step: 0.75, walls: 0.9, tone: [0.82, 0.74, 0.65] });
  // the detached round tower lower on the ridge, squat and wide, on a ledge of rock beside the path
  { const [x, z] = spurPt(30, -19); K.tower(x, z, 6.4, top.y(x, z) + 11, { tone: STONE, brick: 0, slits: 5, slitRows: [3.5, 8], wins: [[2.6, 5, true]], foot: 2, worn: 1.0 }); }
  wl([spurPt(4, -9), spurPt(14, -13), spurPt(24, -16)], { top: (x, z) => top.y(x, z) + 6, th: 2, tone: GREY, slits: 5, maxLeg: 4 });

  // ---------------------------------------------------------------- people of the time, small: a guard at the gate,
  // travellers and a mule-driver on the steps, a few on the walls and the hoardings
  const cloth = [[0.42, 0.33, 0.24], [0.3, 0.27, 0.24], [0.5, 0.42, 0.32], [0.24, 0.26, 0.3], [0.45, 0.2, 0.15], [0.62, 0.58, 0.5]];
  const head = [[0.85, 0.83, 0.78], [0.5, 0.38, 0.3], [0.3, 0.28, 0.26]];
  for (const k of [6, 30, 34, 75, 120, 160, 210, 300]) {
    const a = line[Math.min(k, line.length - 1)]; if (!a) continue;
    K.figure(a.x + R(-0.5, 0.5), a.z + R(-0.4, 0.4), Math.atan2(a.T[1], a.T[0]) + Math.PI * (r() < 0.6 ? 1 : 0), cloth[Math.floor(r() * cloth.length)], { head: head[Math.floor(r() * head.length)], load: k === 75 ? [0.5, 0.42, 0.3] : null });
  }
  K.figure(17.5, -666.3, Math.PI, [0.3, 0.28, 0.27], { head: [0.85, 0.83, 0.78] });
  for (const [S, sp] of [[upS, 30], [upS, 70], [eS, 20], [wS, 12]]) { const p = K.at(S, sp); if (p) K.figure(p.x - p.N[0] * 0.3, p.z - p.N[1] * 0.3, R(0, 6), cloth[Math.floor(r() * cloth.length)], { head: head[0], y: p.yt }); }

  // ---------------------------------------------------------------- night: torches along the walls and at the towers, oil
  // lamps in a few windows (from the kit); the strongest light the stone near them
  for (const [S, sp, dy] of [[upS, 8, 1.2], [upS, 46, 1.2], [upS, 80, 1.2], [eS, 12, 1.2], [eS, 44, 1.2], [wS, 16, 1.2], [wS, 40, 1.2]]) {
    const p = K.at(S, sp); if (p) K.torch(p.x + p.N[0] * 1.8, p.yt - dy, p.z + p.N[1] * 1.8, 1.6);
  }
  for (const k of [40, 120, 200, 290, 380]) { const a = line[k]; if (a) K.torch(a.x - a.T[1] * 1.6, a.y + 1.6, a.z + a.T[0] * 1.6, 1.1); }
  const fin = K.finish();
  return { plainMat: fin.plainMat, casters: fin.meshes, torches: K.torches, lamps: K.lamps, lampsFlicker: true, stoneLights: K.stoneLights, blobs: K.blobs, line };
}
