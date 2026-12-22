// What explore mode walks on and is stopped by: plain boxes on a layer no camera draws (the front's own triangles
// would block its arches), the ground floor with the stairs, and the upper floor of the ceremonial building.
import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial } from 'three';
import { DOME, FLOOR, FRONT as F, HALL, PLATFORM, STAIR as S, VESTIBULE as V } from './plan.js';

const hidden = new MeshBasicMaterial();
export function box(parent, x0, x1, y0, y1, z0, z1, matrix = null) {
  const mesh = new Mesh(new BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), hidden);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (matrix) mesh.applyMatrix4(matrix);
  mesh.layers.set(5);
  parent.add(mesh);
}

export function mansionColliders() {
  const walk = new Group(), walls = new Group(), walkUp = new Group(), wallsUp = new Group();
  walk.name = 'Explore floors'; walls.name = 'Explore colliders'; walkUp.name = 'Explore upper floor'; wallsUp.name = 'Explore upper colliders';
  for (let n = 0; n < 5; n++) box(walk, -1.62, 1.62, 0, 0.15 * (n + 1), F + 0.62 - n * 0.31 - 0.19, F + 0.62 - n * 0.31 + 0.19);
  box(walk, -1.97, 1.97, 0, S.landing, F - 0.6, S.back);
  // the ground floor: the front's piers, the angled returns, the wings and their end bays
  for (const [x0, x1] of [[-8.5, -7.22], [-5.06, -1.95], [1.95, 5.06], [7.22, 8.5]]) box(walls, x0, x1, 0, 3, F - 0.6, F);
  for (const s of [-1, 1]) {
    for (const x of [6.14 - 1.12, 6.14 + 1.12]) box(walls, s * x - 0.05, s * x + 0.05, 0, 2.9, F - 0.5, F);
    box(walls, s * 5.02, s * 7.26, 0, 2.9, F - 0.75, F - 0.6);
    box(walls, -1.6, 1.6, 0, 4, -0.5, 0, new Matrix4().makeRotationY(s * -0.67).setPosition(s * 9.43, 0, F + 0.9));
    const wing = new Matrix4().makeRotationY(s * -0.079).setPosition(s * 16.16, 0, F + 2.27);
    box(walls, -5.65, 5.65, 0, 4, -0.5, 0, wing);
    box(walls, s * 5.5, s * 9.1, 0, 4, -2.7, 0.7, wing);
    // the stairs: the flights and half landings are walked on (from either floor), their walls stop you
    for (const g of [walk, walkUp]) {
      if (g === walk) for (let i = 0; i < S.count; i++) box(g, s * (S.x0 + S.run * i), s * (S.x0 + S.run * (i + 1) + 0.02), 0, S.landing + S.rise * (i + 1), S.z0, S.z1);
      if (g === walk) box(g, s * S.halfX0, s * S.halfX1, 0, S.half, S.z0, S.halfZ);
      for (let i = 0; i < S.count2; i++) box(g, s * S.x2a, s * S.x2b, 0, S.half + S.rise2 * (i + 1), S.halfZ - S.run2 * i, S.halfZ - S.run2 * (i + 1) - 0.02);
    }
    box(walls, s * 1.95, s * 2.25, 0, 3, F - 0.6, S.z0 + 0.02);
    box(walls, s * 1.95, s * 2.25, 0, 3, S.z1 - 0.0, S.back - 0.3);
    box(walls, s * 1.95, s * S.halfX0, 0, 5.4, S.z1, S.z1 - 0.3);
    box(walls, s * 1.95, s * 7.4, 3, 7, F - 0.6, F - 0.5); box(walls, s * 2.4, s * 7.4, 1.2, 5.4, F - 0.6, S.z0);
    box(walls, s * S.halfX1, s * 7.5, 3, 7, S.z0, S.halfZ - 0.2);
    for (const w of [walls, wallsUp]) { box(w, s * (S.halfX0 - 0.2), s * S.x2a, 3, 7.4, S.halfZ, V.z0); box(w, s * S.x2b, s * 7.6, 3, 7.4, S.halfZ, V.z0); }
    // the upper floor: raised ends of the gallery, the vestibule
    box(walkUp, s * PLATFORM.x0, s * PLATFORM.x1, FLOOR, FLOOR + PLATFORM.step, F - 0.55, F - 2.65);
    box(walkUp, s * (PLATFORM.x0 + 0.35), s * PLATFORM.x1, FLOOR, PLATFORM.top, F - 0.55, F - 2.65);
    box(walkUp, s * (HALL.x - 0.1), s * V.x1, FLOOR - 0.1, FLOOR, V.z0, V.z1);
    box(wallsUp, s * V.x1, s * (V.x1 + 0.2), FLOOR, FLOOR + 3, V.z0 + 0.1, V.z1); box(wallsUp, s * V.x0, s * (V.x1 + 0.2), FLOOR, FLOOR + 3, V.z1, V.z1 - 0.2);
    const d = (HALL.z0 + HALL.z1) / 2;
    box(wallsUp, s * HALL.x, s * V.x0, FLOOR, FLOOR + 3, HALL.z0 + 0.2, d + 0.49); box(wallsUp, s * HALL.x, s * V.x0, FLOOR, FLOOR + 3, d - 0.49, HALL.z1 - 0.1);
    box(wallsUp, s * V.x0, s * S.x2a, FLOOR, FLOOR + 3, V.z0, V.z0 + 0.2);
    // the hall's garden wall, the wall to the domed room and that room's own
    box(wallsUp, s * 0.51, s * 7.7, FLOOR, FLOOR + 3, F - 2.65, HALL.z0);
    box(wallsUp, s * 0.75, s * HALL.x, FLOOR, FLOOR + 3, HALL.z1 - 0.8, DOME.z0); box(wallsUp, s * 1.23, s * HALL.x, FLOOR, FLOOR + 3, HALL.z1, DOME.z0);
    box(wallsUp, s * DOME.x, s * (DOME.x + 0.2), FLOOR, FLOOR + 3, DOME.z0, DOME.z1);
    box(wallsUp, s * 7.2, s * 7.8, FLOOR, FLOOR + 4, F, F - 2.7);
  }
  box(walls, -5.5, 5.5, 0, 5, S.back, S.back - 0.3);
  // the back and the sides of the mansion, met from the rear court
  box(walls, -20, 20, 0, 4, F - 15, F - 12.6); for (const s of [-1, 1]) box(walls, s * 19.6, s * 20, 0, 4, F - 13, F - 4);
  for (const [x, z] of [[-28.8, F + 3.3]]) box(walls, x - 4.3, x + 4.3, 0, 4, z - 0.6, z);
  box(walkUp, -7.65, 7.65, FLOOR - 0.1, FLOOR, F - 0.05, F - 2.65);
  box(walkUp, -HALL.x, HALL.x, FLOOR - 0.1, FLOOR, F - 2.6, DOME.z0);
  box(walkUp, -DOME.x, DOME.x, FLOOR - 0.1, FLOOR, DOME.z0 + 0.05, DOME.z1);
  box(wallsUp, -7.65, 7.65, FLOOR, FLOOR + 1.4, F, F - 0.16);
  box(wallsUp, -DOME.x, DOME.x, FLOOR, FLOOR + 3, DOME.z1, DOME.z1 - 0.2);
  const zc = (DOME.z0 + DOME.z1) / 2;
  box(wallsUp, -1.03, 1.03, FLOOR, FLOOR + 1.1, zc - 0.48, zc + 0.48); box(wallsUp, -0.48, 0.48, FLOOR, FLOOR + 1.1, zc - 0.9, zc + 0.9);
  const t = (HALL.z0 + HALL.z1) / 2 - 0.9;
  box(wallsUp, -3.2, -1.8, FLOOR, FLOOR + 0.9, t - 0.4, t + 1.0);
  const posts = [[-2.22, F - 0.28, 0.25], [2.22, F - 0.28, 0.25]];
  return { walk, walls, walkUp, wallsUp, postsUp: posts,
    boundsUp: [[-7.7, F], [7.7, F], [7.7, DOME.z1 - 0.3], [-7.7, DOME.z1 - 0.3]] };
}
