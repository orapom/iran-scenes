// Part 1d: the planted trees of today's site. Eldar pines (Pinus brutia var. eldarica, the pine planted all over
// Fars; 9-16 m, bare kinked trunks with a few flat pads of needles high up) line both sides of the avenue coming in
// from the west, about 7-9 m apart and never evenly, and stand in loose groves north and south of the plaza and in
// the big plantations on the plain west of the terrace (the dark blocks of the photos from the terrace and the
// mountain); a few dark Arizona cypresses among them. Near trees are full 3D trees (trees3d.js: trunk, branches,
// needle clumps, wind); the far plantations and orchards out on the plain are cheap dark masses. Terrace frame.
import { InstancedMesh, Object3D, MeshStandardMaterial, IcosahedronGeometry, Color, Vector3 } from 'three';
import { terraceGroup, toTerrace } from './frame.js';
import { landH, PLAZA, AVENUE, inGravel } from './ground.js';
import { trees3d } from './trees3d.js';
import { rng } from '../../tex.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// a far crown mass: a squashed icosahedron with a ragged outline
function crownGeo(seed) {
  const g = mergeVertices(new IcosahedronGeometry(1, 1).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, r = rng(seed);
  const bumps = Array.from({ length: 9 }, () => [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, 0.15 + r() * 0.25]);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1;
    for (const b of bumps) { const d = (x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2; k += b[3] * Math.exp(-d * 3); }
    p.setXYZ(i, x * k, y * k * 0.7, z * k);
  }
  g.computeVertexNormals(); return g;
}

// sunDir: direction toward the sun in the SITE frame
export function trees(sunDir) {
  const g = terraceGroup('trees'), r = rng(77), R = (a, b) => a + r() * (b - a);
  const near = [], far = [];
  const clear = (x, z) => !(x > PLAZA.x0 - 3 && x < PLAZA.x1 && z > PLAZA.z0 - 3 && z < PLAZA.z1 + 3) && !(z > AVENUE.z0 - 2.2 && z < AVENUE.z1 + 2.2 && x < -40) && !inGravel(x, z);
  const add = (x, z, h, kind = 'eldar') => { if (!clear(x, z)) return; near.push({ kind, x, z, h }); };
  // the avenue west of the forecourt (the satellite shows no trees on the gravel forecourt itself): a row each side,
  // a second, looser row behind
  for (const s of [-1, 1]) {
    for (let x = -420 + r() * 4; x < -150; x += R(6.5, 9.5)) { if (r() < 0.08) continue; add(x + R(-0.8, 0.8), 3 + s * R(12.2, 13.8), R(10, 15.5)); }
    for (let x = -410; x < -155; x += R(8, 13)) if (r() < 0.75) add(x, 3 + s * R(18.5, 22), R(9, 14), r() < 0.15 ? 'cypress' : 'eldar');
  }
  // the groves north and south of the plaza, in loose clumps with gaps
  for (const s of [-1, 1]) for (let c = 0; c < 7; c++) {
    const cx = R(-240, -150), cz = s * R(40, 115), n = 4 + Math.floor(r() * 7);
    for (let i = 0; i < n; i++) add(cx + R(-12, 12), cz + R(-10, 10), R(9, 16), r() < 0.12 ? 'cypress' : 'eldar');
  }
  // the plantations on the plain further west (far): blocks of pines and orchards in rows
  for (let b = 0; b < 26; b++) {
    const cx = -260 - r() * 1400, cz = -900 + r() * 1800, nx = 4 + (r() * 10 | 0), nz = 3 + (r() * 8 | 0), sp = R(5, 8), orch = r() < 0.5;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (r() < 0.9) far.push([cx + i * sp + R(-1, 1), cz + j * sp + R(-1, 1), orch ? R(0.45, 0.6) : R(0.9, 1.3), orch]);
  }
  for (let i = 0; i < 160; i++) far.push([-200 - r() * 1300, -1000 + r() * 2000, R(0.8, 1.3), false]);

  // the near trees, full 3D
  const T3 = trees3d(), sun = toTerrace(sunDir.x, sunDir.y, sunDir.z, new Vector3()).normalize();
  const list = near.map((t) => ({ ...t, y: landH(t.x, t.z) - 0.05,
    tint: t.kind === 'cypress' ? [0.1, 0.14, 0.09] : [0.17 + r() * 0.04, 0.22 + r() * 0.04, 0.13], pad: R(0.85, 1.2), branches: 4 + Math.floor(r() * 4) }));
  const res = T3.plant(g, list, sun, 513);
  g.userData.uniforms = T3.uniforms;

  // the far masses
  const bark = new MeshStandardMaterial({ color: new Color(0.12, 0.1, 0.08), roughness: 1 });
  const leaf = new MeshStandardMaterial({ color: new Color(0.075, 0.1, 0.06), roughness: 0.95 });
  const geo = crownGeo(3), o = new Object3D(), q = rng(5);
  const cF = new InstancedMesh(geo, leaf, far.length * 3); let iF = 0;
  for (const [x, z, s, orch] of far) {
    const y = landH(x, z) - 0.1, H = (orch ? 4.5 : 11) * s, parts = orch ? 1 : 2 + (q() * 2 | 0);
    for (let k = 0; k < parts; k++) {
      const R0 = (orch ? 2.2 : 2.4) * s * (0.8 + q() * 0.4);
      o.position.set(x + (q() - 0.5) * 1.5 * s, y + H * (orch ? 0.55 : 0.72 + 0.2 * q()), z + (q() - 0.5) * 1.5 * s);
      o.rotation.set(0, q() * 6.28, 0); o.scale.set(R0, R0 * (orch ? 0.9 : 0.6), R0); o.updateMatrix(); cF.setMatrixAt(iF++, o.matrix);
      cF.setColorAt(iF - 1, new Color().setHSL(0.24 + q() * 0.06, 0.25 + q() * 0.15, 0.5 + q() * 0.3));
    }
  }
  cF.count = iF; cF.receiveShadow = true; g.add(cF);
  g.userData.count = near.length + far.length; g.userData.near = res;
  void bark;
  return g;
}
