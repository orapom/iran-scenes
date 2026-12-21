// The west prayer hall's shell (Nasir al-Mulk): its walls (seven deep window recesses on the courtyard side, niches on
// the west and the ends) and its vaulting (pointed arches on the two rows of columns, a sail dome over each of the
// 7 x 3 bays), modelled in sculta (./sculta/gen-hall.mjs -> hall.sculta -> hall-mesh.js).
import { Group, Mesh } from 'three';
import { scultaGeometry } from './sculta/load.js';
import * as vaultMat from './mat/vault.js';
import * as wallMat from './mat/hall-wall.js';
import { HALL } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/hall', name: { fa: 'شبستان غربی: دیوارها و طاق‌ها', en: 'West prayer hall: walls and vaults' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-hall.mjs',
  size: { w: 27.7, d: 13.7, h: 8.4 },
  sources: ['NOTES.md#hall', 'SOURCES.md r01 r05 r08 r11 r13 r14 r16'], budget: { tris: 27000 },
};

export function build(ctx = {}) {
  const g = new Group(); g.name = 'hall';
  const vault = new Mesh(scultaGeometry('vault', 'box', { m: 1, aoMin: 0.35 }), vaultMat.build(ctx));
  const walls = new Mesh(scultaGeometry('walls', 'box', { m: 1, aoMin: 0.4 }), wallMat.build(ctx));
  vault.name = 'vault'; walls.name = 'walls';
  vault.castShadow = vault.receiveShadow = walls.castShadow = walls.receiveShadow = true;
  g.add(vault, walls);
  return g;
}
