// The madrasa N of the palace path, today: a rubble enclosure 28.8 by 26.7 m, a little askew, a round tower at each corner, a great stone door in its high SE wall, the foot
// of a minaret by its E corner; low stumps of four iwans and some twenty rooms round a court of 11.7 m and a small paved one, eight stone bases that once carried posts.
// Islamic period (its excavator: 4th-5th century AH), so it stands in today's state only.
import { Group, Mesh } from 'three';
import { MAD, FLOOR, BASES, BOARD } from './madrasa-plan.js';
import { Stonework } from './stonework.js';
import { lay } from './madrasa-walls.js';
import { door } from './madrasa-door.js';
import { steps as columnBase } from './column-base.js';
import { madrasaFloor, madrasaGrass } from './madrasa-floor.js';
import { build as board } from './info-board.js';

export const meta = {
  id: 'bishapur/madrasa', name: { fa: 'مسجد و مدرسهٔ دورهٔ اسلامی', en: 'Islamic-period mosque and school' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 30.2, d: 28.2, h: 3.8 },
  sources: ['f099', 'f033', 'f113', 'srf-plan', 'u-map-62', 'u-map-62-air', 'u-nom-75-madrasa-air', 'u-nom-75-madrasa-se', 'u-nom-275-madrasa', 'places/bishapur/NOTES.md#the-madrasa'],
  budget: { tris: 1000000 },
};
// (in steps: gate.js rests between them)
export function* steps({ core, stone, earth, lime, cut = stone }) {
  const G = new Group(), S = new Stonework(71); G.name = 'madrasa'; yield* lay(S); yield; const W = S.finish('madrasa-walls', core, stone, [14, 62]); G.add(W); yield; G.add(door(cut, lime)); yield; G.add(yield* madrasaFloor({ earth, lime, stone: lime })); yield; G.add(madrasaGrass()); yield; G.userData.near = W.userData.near;
  const turn = Math.atan2(-MAD.s, MAD.c); for (const [u, v, w, t, wear, seed] of BASES) { const m = new Mesh(yield* columnBase({ w, wear, seed }), lime), [x, z] = MAD.at(u, v); m.position.set(x, FLOOR, z); m.rotation.y = turn + t; m.rotation.z = wear * 0.03; m.castShadow = m.receiveShadow = true; m.name = 'madrasa-base'; G.add(m); yield; }
  // (inside before the SE wall, looking W: u-map-62-air; f033 has it before the wall's outside, years earlier)
  const b = board(), [x, z] = MAD.at(...BOARD); b.position.set(x, FLOOR - 0.12, z); b.rotation.y = Math.atan2(MAD.s, -MAD.c) + 0.55; b.rotation.x = -0.1; b.scale.setScalar(0.78); G.add(b); return G;
}
export function build(ctx = {}) { const m = ctx.mat, R = new Group(), it = steps({ core: m, stone: m, earth: m, lime: m }), [x, z] = MAD.at(13.5, 13); let q; while (!(q = it.next()).done); const G = q.value; G.position.set(-x, -FLOOR, -z); G.userData.near({ position: { x, y: FLOOR, z } }); R.add(G); return R; }
