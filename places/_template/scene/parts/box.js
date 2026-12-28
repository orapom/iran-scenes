// Boxes set up many times in one draw: [x, y, z, w, h, d, colour, turn]; y is the foot. The sets of one unit are merged so, never across the site.
import { BoxGeometry, Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
const BOX = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), UP = new Vector3(0, 1, 0);
export function boxes(list, material, name) {
  const m = new InstancedMesh(BOX.clone(), material, list.length), M = new Matrix4(), q = new Quaternion(), c = new Color();
  list.forEach(([x, y, z, w, h, d, col = 0xd9c7a3, turn = 0], i) => { m.setMatrixAt(i, M.compose(new Vector3(x, y, z), q.setFromAxisAngle(UP, turn), new Vector3(w, h, d))); m.setColorAt(i, c.set(col)); });
  m.name = name; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
