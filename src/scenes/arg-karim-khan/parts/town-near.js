// What stands nearest to the citadel in one mesh and one draw call: the north row, the municipality, the justice building,
// and the roundabout with the paving over the tunnel.
import { Group, Mesh } from 'three';
import { build as townWall } from '../materials/town-wall.js';
import { kit } from './facade-kit.js';
import { fill as municipality } from './town-municipality.js';
import { fill as justice } from './town-justice.js';
import { fill as roundabout, ground } from './town-roundabout.js';
import { fill as northRow } from './town-north-row.js';

export function townNear() {
  const K = kit(); municipality(K); justice(K); northRow(K); roundabout(K); ground(K);
  const mat = townWall(), m = new Mesh(K.geometry(), mat), root = new Group(); root.name = 'Town near'; m.name = 'Town near buildings'; root.add(m);
  root.userData.applyColors = (col, n) => { mat.userData.night.value = n > .02 ? n : 0; }; return root;
}
