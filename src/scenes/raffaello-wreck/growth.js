// What has grown on the steel: lumps of rock oysters, barnacles and sponge crowding every edge, rail and rim (where the
// current brings food), and sea whips and small soft corals standing out from them, swaying in the surge. Placed at
// the anchors the ship gives (deck edges, the hull's upper edge, funnel rings, hood rims), in ship coordinates.
import { InstancedMesh, IcosahedronGeometry, CylinderGeometry, MeshStandardMaterial, Matrix4, Quaternion, Vector3, Color, DoubleSide } from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { underwater } from './water.js';
import { rng, noise2 } from '../../tex.js';

// an encrusted lump (oysters, barnacles, sponge grown over each other): a smooth, knobbly, flattened mound whose
// underside is flat, so it sits on the steel or the sand instead of hanging beside it
export function lumpGeometry(seed = 55, flat = 0.55, knob = 0.12) {
  const g = mergeVertices(new IcosahedronGeometry(1, 3)), p = g.attributes.position, n = noise2(seed, 16);
  for (let i = 0; i < p.count; i++) {
    const v = new Vector3().fromBufferAttribute(p, i);
    const k = 0.72 + 0.45 * n(v.x * 1.7 + 8, v.y * 1.7 + v.z * 1.3 + 8) + knob * n(v.x * 5 + 3, v.z * 5 + v.y * 4 + 1) + knob * 0.6 * n(v.x * 11 + 7, v.z * 11 - v.y * 9);
    v.multiplyScalar(k); v.y = v.y > 0 ? v.y * flat : v.y * 0.12;   // flat base
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
function whipGeometry() {   // a whip coral: a thin stem, a couple of side branches, bending
  const parts = [];
  const stem = new CylinderGeometry(0.008, 0.03, 1, 5, 6, true); stem.translate(0, 0.5, 0); parts.push(stem);
  for (const [h, a] of [[0.35, 0.7], [0.55, -0.6]]) { const b = new CylinderGeometry(0.006, 0.016, 0.5, 4, 3, true); b.translate(0, 0.25, 0); b.rotateZ(a); b.translate(0, h, 0); parts.push(b); }
  const g = mergeGeometries(parts.map((x) => x.toNonIndexed()));
  const p = g.attributes.position, h = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) h[i] = Math.max(0, p.getY(i));
  g.setAttribute('aH', new (p.constructor)(h, 1));
  return g;
}

export function growth(ship, U, T, cam = new Vector3()) {
  const r = rng(808), A = ship.anchors;
  const M = ship.ship.matrixWorld, nm = new Matrix4().extractRotation(M);
  const lumps = [], whips = [];
  const q = new Quaternion(), up = new Vector3(0, 1, 0), p = new Vector3(), nrm = new Vector3(), sc = new Vector3();
  for (const a of A) {
    p.set(a[0], a[1], a[2]).applyMatrix4(M);
    const dc = p.distanceTo(cam);
    if (dc > 150 || r() < dc / 220) continue;                       // far away only the bigger clumps would show
    nrm.set(a[3], a[4], a[5]).applyMatrix4(nm).normalize();
    const n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const s = (0.08 + Math.pow(r(), 2.6) * 0.3) * (1 + dc / 160);
      // spread along the surface (not off it), and bedded a little into it
      const off = new Vector3((r() - 0.5) * 1.2, (r() - 0.5) * 1.2, (r() - 0.5) * 1.2);
      off.addScaledVector(nrm, -off.dot(nrm)).addScaledVector(nrm, -0.25 * s);
      q.setFromUnitVectors(up, nrm).multiply(new Quaternion().setFromAxisAngle(up, r() * 6.3));
      lumps.push([new Matrix4().compose(p.clone().add(off), q.clone(), sc.set(s * (1 + r()), s, s * (1 + r())).clone()), r()]);
    }
    if (r() < 0.22) {
      const len = 0.5 + r() * 1.2;
      const tilt = new Quaternion().setFromAxisAngle(new Vector3(r() - 0.5, 0, r() - 0.5).normalize(), (r() - 0.5) * 0.9);
      q.setFromUnitVectors(up, nrm.clone().lerp(up, 0.5).normalize()).multiply(tilt);
      whips.push([new Matrix4().compose(p.clone(), q.clone(), new Vector3(len, len, len)), r()]);
    }
  }
  const lumpMat = underwater(new MeshStandardMaterial({ normalMap: T.normalMap, roughness: 0.95, color: 0xffffff }), U);
  const L = new InstancedMesh(lumpGeometry(), lumpMat, lumps.length);
  const c = new Color();
  const tones = [[0.66, 0.62, 0.55], [0.58, 0.52, 0.52], [0.7, 0.55, 0.42], [0.55, 0.57, 0.48], [0.64, 0.48, 0.47]];   // oyster grey, sponge ochre, coralline rose
  lumps.forEach(([m, h], i) => { L.setMatrixAt(i, m); const t = tones[Math.floor(h * tones.length)]; L.setColorAt(i, c.setRGB(t[0], t[1], t[2])); });
  const whipMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: DoubleSide });
  whipMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; uniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = instanceMatrix[3][0] * 0.3 + instanceMatrix[3][2] * 0.21;
        transformed.x += sin(uT * 0.9 + ph) * 0.12 * aH * aH; transformed.z += cos(uT * 0.7 + ph) * 0.06 * aH * aH;`);
  };
  whipMat.customProgramCacheKey = () => 'whip';
  const W = new InstancedMesh(whipGeometry(), underwater(whipMat, U), whips.length);
  const wt = [[0.85, 0.55, 0.3], [0.75, 0.35, 0.45], [0.9, 0.82, 0.62], [0.55, 0.3, 0.25]];
  whips.forEach(([m, h], i) => { W.setMatrixAt(i, m); const t = wt[Math.floor(h * wt.length)]; W.setColorAt(i, c.setRGB(t[0], t[1], t[2])); });
  return [L, W];
}
