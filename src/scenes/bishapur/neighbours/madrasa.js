// The madrasa N of the palace path, today: a rubble enclosure 28 by 26 m, a little askew, with a low round buttress at each corner, rooms round
// a court, the stone bases that once carried its columns. Islamic period (the guides: Buyid, 10th c.), so it stands in today's state only.
import { Group, Mesh } from 'three';
import { MAD, FLOOR, BASES } from './plan.js';
import { Stonework } from './stonework.js';
import { madrasa as walls } from './masses.js';
import { columnBase } from './column-base.js';
import { madrasaFloor, madrasaGrass } from './madrasa-floor.js';
import { build as board } from './info-board.js';

export const meta = {
  id: 'bishapur/madrasa', name: { fa: 'مسجد و مدرسهٔ دورهٔ اسلامی', en: 'Islamic-period mosque and school' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 28, d: 25.8, h: 1.7 },
  sources: ['f099', 'f033', 'f113', 'b061', 'satellite picture z18', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 700000 },
};
export function madrasa({ core, stone, earth, lime, cut = stone }) {
  const G = new Group(), S = new Stonework(71); G.name = 'madrasa'; walls(S); const W = S.finish('madrasa-walls', core, stone); G.add(W, madrasaFloor({ earth, lime, stone: lime }), madrasaGrass()); G.userData.near = W.userData.near;
  const turn = Math.atan2(-MAD.s, MAD.c); for (const [u, v, w, t, wear, seed] of BASES) { const m = new Mesh(columnBase({ w, wear, seed }), cut), [x, z] = MAD.at(u, v); m.position.set(x, FLOOR, z); m.rotation.y = turn + t; m.rotation.z = wear * 0.03; m.castShadow = m.receiveShadow = true; m.name = 'madrasa-base'; G.add(m); }
  const b = board(), [x, z] = MAD.at(24.2, -1.1); b.position.set(x, FLOOR - 0.75, z); b.rotation.y = Math.atan2(MAD.s, -MAD.c); G.add(b); return G;
}
export function build(ctx = {}) { const m = ctx.mat, R = new Group(), G = madrasa({ core: m, stone: m, earth: m, lime: m }), [x, z] = MAD.at(13.5, 13); G.position.set(-x, -FLOOR, -z); G.userData.near({ position: { x, y: FLOOR, z } }); R.add(G); return R; }
