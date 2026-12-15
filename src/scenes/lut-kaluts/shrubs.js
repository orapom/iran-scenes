// The odd tamarisk on the floor: a few low, dusty grey-green clumps, far apart, each a cluster of lumpy blobs with
// dead grey twigs showing. Almost nothing grows among the Kaluts, so there are only a handful.
import { IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Float32BufferAttribute } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2 } from './noise.js';

function clump(seed) {
  const R = rng(seed), n = simplex2(seed + 3), parts = [];
  const blobs = 5 + Math.floor(R() * 4);
  for (let i = 0; i < blobs; i++) {
    const g = new IcosahedronGeometry(0.35 + R() * 0.3, 2);
    const p = g.attributes.position, a = R() * 6.28, rr = R() * 0.55;
    const cx = Math.cos(a) * rr, cz = Math.sin(a) * rr, cy = 0.25 + R() * 0.35, sy = 0.6 + R() * 0.4;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), j = 1 + 0.35 * n(x * 4 + i * 7, z * 4 + y * 3);
      p.setXYZ(k, cx + x * j, cy + y * j * sy, cz + z * j);
    }
    g.deleteAttribute('uv'); g.deleteAttribute('normal');
    const c = new Float32Array(p.count * 3), col = new Color().setHSL(0.12 + R() * 0.05, 0.1 + R() * 0.06, 0.3 + R() * 0.06);
    for (let k = 0; k < p.count; k++) { const s = 0.75 + 0.35 * Math.max(0, p.getY(k) - cy + 0.3); c[k * 3] = col.r * s; c[k * 3 + 1] = col.g * s; c[k * 3 + 2] = col.b * s; }
    g.setAttribute('color', new Float32BufferAttribute(c, 3));
    parts.push(g);
  }
  const g = mergeVertices(mergeGeometries(parts), 1e-4); g.computeVertexNormals();
  return g;
}

export function shrubs(L) {
  const R = rng(9021), spots = [], o = {};
  for (let tries = 0; tries < 400 && spots.length < 5; tries++) {
    const az = (R() - 0.5) * 1.5, r = 70 + Math.pow(R(), 1.3) * 260;
    const x = Math.sin(az) * r, z = -Math.cos(az) * r;
    const y = L.land(x, z, o);
    if (o.kh > 0.05 || o.clay > 0.3) continue;
    spots.push([x, y, z, 0.45 + R() * 0.5, R() * 6.28]);
  }
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const mesh = new InstancedMesh(clump(5), mat, spots.length), d = new Object3D();
  spots.forEach(([x, y, z, s, a], i) => { d.position.set(x, y - 0.12 * s, z); d.scale.set(s * 1.3, s, s * 1.3); d.rotation.y = a; d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
