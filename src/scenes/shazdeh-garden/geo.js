// Small geometry helpers for the garden's walls, copings, ramps and paving: everything in metres in the scene frame, with
// planar UVs from the position (so textures run on from piece to piece).
import { BoxGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, za - zb); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
export const flat = (xa, xb, za, zb, y) => { const g = new PlaneGeometry(xb - xa, za - zb); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
export const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

// a wall, ramp or hedge running along z between xa and xb: P = [[z, bottom, top], ...] from the near end to the far one
export function prism(xa, xb, P, { bottom = false } = {}) {
  const p = [], q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i + 1 < P.length; i++) {
    const [z0, b0, t0] = P[i], [z1, b1, t1] = P[i + 1];
    q([xa, t0, z0], [xb, t0, z0], [xb, t1, z1], [xa, t1, z1]);
    q([xb, b0, z0], [xb, b1, z1], [xb, t1, z1], [xb, t0, z0]);
    q([xa, b1, z1], [xa, b0, z0], [xa, t0, z0], [xa, t1, z1]);
    if (bottom) q([xa, b1, z1], [xb, b1, z1], [xb, b0, z0], [xa, b0, z0]);
  }
  const [zf, bf, tf] = P[0], [zb, bb, tb] = P[P.length - 1];
  q([xa, bf, zf], [xb, bf, zf], [xb, tf, zf], [xa, tf, zf]);
  q([xb, bb, zb], [xa, bb, zb], [xa, tb, zb], [xb, tb, zb]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g;
}
// tops by x, z; faces along x by x, y; faces along z by z, y
export function worldUV(g, size) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i)); let u, v;
    if (ny > 0.7) { u = p.getX(i); v = p.getZ(i); } else if (nx > 0.7) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / size; uv[i * 2 + 1] = v / size;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export function merged(list, mat, size, { cast = true, receive = true, name } = {}) {
  const m = new Mesh(mergeGeometries(list.map((g) => worldUV(g, size))), mat);
  m.castShadow = cast; m.receiveShadow = receive; if (name) m.name = name; return m;
}
