// The four ranges round the court, in browser coordinates (+x north, +z east, y up), as the Sculta frames in
// sculta/interiors.mjs place them. Each range: the middle of its court face at ground level (`o`), the direction
// along the face in which the Sculta `u` grows (`a`), the direction out into the court (`n`), and the half length.
// A part laid along a range uses local X along `a`, Y up and Z out into the court; `basis()` turns that into world.
import { Matrix4, Vector3 } from 'three';

export const RANGES = {
  west: { o: [0, 0, -46.8], a: [1, 0, 0], n: [0, 0, 1], L: 36.4, talar: true },
  south: { o: [-36.4, 0, 0], a: [0, 0, -1], n: [1, 0, 0], L: 46.8, talar: true },
  north: { o: [36.4, 0, 0], a: [0, 0, 1], n: [-1, 0, 0], L: 46.8, talar: true },
  east: { o: [0, 0, 46.8], a: [-1, 0, 0], n: [0, 0, -1], L: 36.4, talar: false },
};
// Half width of each talar front (the three columned iwans), and of the walls each side of it before the first bay.
export const TALAR_HALF = 7.6;

// Matrix from a range's local frame (X along, Y up, Z out), moved `u` along the face.
export function basis(r, u = 0, y = 0, z = 0) {
  const a = new Vector3(...r.a), n = new Vector3(...r.n), up = new Vector3(0, 1, 0);
  const m = new Matrix4().makeBasis(a, up, n);
  m.setPosition(new Vector3(...r.o).addScaledVector(a, u).addScaledVector(up, y).addScaledVector(n, z));
  return m;
}
