// The king's statue between the votive columns, complete state only. That a statue of the king stood there is what the
// inscription says; ITS LOOK, SIZE AND THE WAY IT FACED ARE CONJECTURE: nothing of it was found. It is modelled after the one
// surviving round statue of Shapur I, in his cave 6 km off (the same years): battlemented crown with the great globe, diadem with
// two ribbons to the waist, billowing curls, pearls, thin tunic, loose sword belt, trousers to the ground, laced shoes, the
// right hand at the waist, the left on the sword. Made by sculta/gen-statue.mjs (a distance field, no sculta language).
import { Group, Mesh, MeshStandardMaterial, BufferGeometry } from 'three';
import { loadStatue, hasStatue, scultaGeometry } from './sculta/load.js';

export const meta = {
  id: 'bishapur/king-statue', name: { fa: 'تندیس شاپور یکم میان ستون‌ها (بازسازی حدسی)', en: 'Statue of Shapur I between the columns (conjectural)' },
  kind: 'statue', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/sculta/gen-statue.mjs',
  size: { w: 1.2, d: 0.85, h: 3.0 },
  sources: ['places/bishapur/NOTES.md#the-kings-statue', 'b063', 'b065', 'b092', 'b099', 'b131'],
  budget: { tris: 40000 },
};
// faces +z, its plinth's foot at y = 0; hidden until its file is there
export function kingStatue(mat, onready) {
  const G = new Group(), m = new Mesh(new BufferGeometry(), mat); G.name = 'king-statue'; m.visible = false; m.castShadow = m.receiveShadow = true; G.add(m);
  const fit = () => { m.geometry = scultaGeometry('statue', { aoMin: 0.3, aoPow: 1.25, tint: [0.99, 0.97, 0.93] }); m.visible = true; onready?.(); };
  if (hasStatue()) fit(); else G.userData.ready = loadStatue().then(fit);
  return G;
}
export function build(ctx = {}) { return kingStatue(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xf3e6d0, roughness: 0.9 })); }
