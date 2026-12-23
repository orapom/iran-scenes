// What stands on the reliefs, by kind: the people (relief-people.js), the beasts, trees, chariots and the lion on the bull
// (relief-beasts.js), the seated sphinx (tripylon-beasts.js), each as the sculptor's instructions in its own frame (metres, x the way it
// faces, y up from the ground). The other palaces' figures are built on personSolids too.
// o: { hat, dress, hold, kandys, back, lead, shield, quiver, gorytos, v }   v: 0..5, the pose and build
import { person, HEAD_BOX } from './relief-people.js';
import { beast, chariot, tree, wingedRing } from './relief-beasts.js';
import { lionBull } from './relief-lionbull.js';
export { HEAD_BOX };
export const HEAD_S = 0.00097;   // the size of a head on its own (tripylon-beasts.js: the sphinxes)
export const personSolids = person, beastSolids = beast;
const OTHER = { lionBull, chariot, wingedRing, tree: () => tree(), parapetTree: () => tree(0.72, 0.4), rowTree: () => tree(1.0, 0.24) };
// kinds of placement: 'p' a person, 'b' a beast, 'o' another thing by name
export const solidsOf = (p) => (p.kind === 'p' ? person(p.o) : p.kind === 'b' ? beast(p.k) : p.sol ? p.sol() : OTHER[p.k]());
export const figKey = (p) => (p.kind === 'p' ? `p:${p.s}:${JSON.stringify(p.o)}` : `${p.kind}:${p.k}:${p.s}`);
