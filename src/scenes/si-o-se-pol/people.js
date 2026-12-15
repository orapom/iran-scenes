// People, as in every photo of the bridge: strollers standing or sitting in the upper niches looking out over the
// river, a few on the stone footings at the water. Small, simple figures (coat, trousers or chador, head) that
// shift their weight now and then; lit by the same sun, and by the niche lamps at night.
import { CapsuleGeometry, SphereGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';

export function people(group, L, U) {
  const r = rng(4242), spots = [];
  const centres = [-3.5, ...L.piers.map((p) => p.c), L.end + 3.5];
  for (let i = 0; i < centres.length - 1; i++) {
    const a = centres[i], pitch = a - centres[i + 1];
    for (let k = 0; k < 2; k++) {
      if (r() > (i < 12 ? 0.5 : 0.3)) continue;
      const m = a - pitch * (k + 0.5) / 2, n = 1 + (r() < 0.4 ? 1 : 0);
      for (let j = 0; j < n; j++) spots.push({ x: m + (j - (n - 1) / 2) * 0.55 + (r() - 0.5) * 0.4, y: 7.75, z: -0.55 - r() * 0.9, sit: r() < 0.3 });
    }
  }
  for (let k = 0; k < 6; k++) { const p = L.piers[Math.floor(r() * 10)]; spots.push({ x: p.c + (r() - 0.5) * 2, y: 1.05, z: 0.5 + r() * 0.4, sit: r() < 0.5 }); }

  const body = new CapsuleGeometry(0.2, 1.0, 3, 8); body.translate(0, 0.72, 0);
  const head = new SphereGeometry(0.12, 8, 6); head.translate(0, 1.55, 0);
  const g = mergeGeometries([body, head]);
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * 0.5;');
  };
  const mesh = new InstancedMesh(g, mat, spots.length), o = new Object3D(), col = new Color();
  const cloth = [[0.05, 0.05, 0.06], [0.08, 0.08, 0.1], [0.25, 0.22, 0.2], [0.35, 0.12, 0.1], [0.15, 0.2, 0.3], [0.55, 0.5, 0.42], [0.06, 0.06, 0.06]];
  const place = (t) => spots.forEach((s, i) => {
    o.position.set(s.x + Math.sin(t * 0.3 + i) * 0.03, s.y, s.z); o.rotation.set(0, Math.sin(t * 0.13 + i * 2.1) * 0.5, 0);
    o.scale.set(1, s.sit ? 0.62 : 0.92 + (i % 5) * 0.03, 1); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  place(0);
  spots.forEach((s, i) => mesh.setColorAt(i, col.setRGB(...cloth[Math.floor(r() * cloth.length)])));
  mesh.castShadow = true; group.add(mesh);
  let last = 0;
  return { mesh, update(t) { if (t - last > 0.25) { last = t; place(t); mesh.instanceMatrix.needsUpdate = true; } } };
}
