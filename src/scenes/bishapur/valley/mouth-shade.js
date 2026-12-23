// The cave's mouth from the valley: a dark hollow under the cliff (mountain-from-below). Close to, the cave itself is there, lit as an eye inside would see it; from farther
// than some 260 m that would be a pale patch, so this shade stands in the opening instead.
import { Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three';
import { MOUTH, lipZ } from '../../shapur-cave/plan.js';
export const meta = {
  id: 'bishapur/cave-mouth-shade', name: { fa: 'تاریکی دهانهٔ غار از دور', en: 'The cave mouth\'s shade from afar' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 38, d: 0.1, h: 15 }, sources: ['mountain-from-below', 'places/shapur-cave/NOTES.md#outside'], budget: { tris: 60 },
};
export function build() {
  const [a, b] = MOUTH, s = new Shape(), n = 24; s.moveTo(a, -4); for (let i = 0; i <= n; i++) { const t = i / n; s.lineTo(a + (b - a) * t, 0 + 14.5 * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * t)), 0.62)); } s.lineTo(b, -4);
  const m = new Mesh(new ShapeGeometry(s), new MeshBasicMaterial({ color: 0x1c1713, side: 2, fog: true })); m.position.z = lipZ(9) + 1.5; m.name = 'mouth-shade'; m.userData.noCollide = true; return m;
}
