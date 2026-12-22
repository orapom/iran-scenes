// The west prayer hall's shell (Nasir al-Mulk): its walls (seven window recesses through the 1.6 m courtyard piers, blind
// arches on the west and south, the mihrab's niche) and its vaulting (four-centred arches on the two rows of columns, a
// sail dome over each of the 7 x 3 bays), modelled in sculta (./sculta/gen-hall.mjs -> hall.sculta -> hall-mesh.js).
import { Group, Mesh } from 'three';
import { scultaGeometry } from './sculta/load.js';
import * as vaultMat from './mat/vault.js';
import * as wallMat from './mat/hall-wall.js';
import * as muqarnas from './muqarnas.js';
import { frameMatrix } from './arch.js';
import { HALL } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/hall', name: { fa: 'شبستان غربی: دیوارها و طاق‌ها', en: 'West prayer hall: walls and vaults' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-hall.mjs',
  size: { w: 30, d: 13.75, h: 5.62 },
  sources: ['NOTES.md#hall', 'SOURCES.md r01 r05 r08 r11 r13 r14 r16'], budget: { tris: 27000 },
};

export function build(ctx = {}) {
  const g = new Group(); g.name = 'hall';
  const vault = new Mesh(scultaGeometry('vault', 'box', { m: 1, aoMin: 0.35 }), vaultMat.build(ctx));
  const walls = new Mesh(scultaGeometry('walls', 'box', { m: 1, aoMin: 0.4 }), wallMat.build(ctx));
  vault.name = 'vault'; walls.name = 'walls';
  vault.castShadow = vault.receiveShadow = walls.castShadow = walls.receiveShadow = true;
  g.add(vault, walls, muqarnas.placed(ctx, { hood: 'mihrab', palette: 'blue' }, frameMatrix(HALL.END_X + 0.01, 0, [1, 0])));   // the mihrab's muqarnas (r13)
  return g;
}
