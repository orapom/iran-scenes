// People, as in every photo of the bridge: strollers standing or sitting in the upper niches looking out over the
// river, a few on the stone footings at the water. Small, simple figures (coat, trousers or chador, head) that
// shift their weight now and then; lit by the same sun, and by the niche lamps at night.
import { CapsuleGeometry, SphereGeometry, CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';

export function people(group, L, U) {
  const r = rng(4242), spots = [];
  const centres = [-3.5, ...L.piers.map((p) => p.c), L.end + 3.5];
  for (let i = 0; i < centres.length - 1; i++) {
    const a = centres[i], pitch = a - centres[i + 1];
    for (let k = 0; k < 2; k++) {
      if (r() > (i < 4 ? 0.85 : i < 12 ? 0.55 : 0.35)) continue;
      if (i === 2 && k === 0) continue;                     // the blind bay
      const m = a - pitch * (k + 0.5) / 2, n = 1 + (r() < 0.45 ? 1 : 0) + (i < 4 && r() < 0.4 ? 1 : 0);
      for (let j = 0; j < n; j++) spots.push({ x: m + (j - (n - 1) / 2) * 0.55 + (r() - 0.5) * 0.4, y: 7.75, z: -0.6 - r() * 1.6, sit: r() < 0.25 });
    }
  }
  for (let k = 0; k < 7; k++) { const p = L.piers[3 + Math.floor(r() * 12)]; spots.push({ x: p.c + (r() - 0.5) * 1.4, y: 1.6, z: 0.35 + r() * 0.5, sit: r() < 0.5 }); }
  // on the big stone blocks of the wide north piers, as in the photos: people leaning out over the water
  for (const p of [L.piers[0], L.piers[1]]) { const n = 1 + Math.floor(r() * 3); for (let j = 0; j < n; j++) spots.push({ x: p.c + (j - (n - 1) / 2) * 0.6, y: 1.6, z: 0.35 + r() * 0.35, sit: r() < 0.3 }); }

  // a person ~1.68 m: two legs, a tapered coat or chador over the torso, arms at the sides, shoulders, a head
  const legs = [-0.08, 0.08].map((x) => { const l = new CylinderGeometry(0.065, 0.055, 0.82, 6); l.translate(x, 0.41, 0); return l; });
  const coat = new CylinderGeometry(0.15, 0.2, 0.68, 8); coat.scale(1, 1, 0.7); coat.translate(0, 1.12, 0);
  const shoulders = new CapsuleGeometry(0.085, 0.26, 2, 6); shoulders.rotateZ(Math.PI / 2); shoulders.translate(0, 1.42, 0);
  const arms = [-0.22, 0.22].map((x) => { const a = new CapsuleGeometry(0.05, 0.52, 2, 5); a.translate(x, 1.12, 0); return a; });
  const neck = new CylinderGeometry(0.045, 0.05, 0.1, 5); neck.translate(0, 1.5, 0);
  const head = new SphereGeometry(0.105, 10, 8); head.scale(0.9, 1.1, 1); head.translate(0, 1.6, 0);
  const g = mergeGeometries([...legs, coat, shoulders, ...arms, neck, head].map((q) => (q.index ? q.toNonIndexed() : q)));
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * 0.5;');
  };
  const mesh = new InstancedMesh(g, mat, spots.length), o = new Object3D(), col = new Color();
  const cloth = [[0.035, 0.035, 0.04], [0.05, 0.05, 0.06], [0.03, 0.03, 0.035], [0.14, 0.13, 0.13], [0.09, 0.11, 0.16], [0.22, 0.2, 0.18], [0.16, 0.06, 0.05], [0.3, 0.28, 0.25]];
  const place = (t) => spots.forEach((s, i) => {
    o.position.set(s.x + Math.sin(t * 0.3 + i) * 0.03, s.y, s.z); o.rotation.set(0, Math.sin(t * 0.13 + i * 2.1) * 0.5, 0);
    o.scale.set(1, s.sit ? 0.62 : 0.94 + (i % 5) * 0.025, 1); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  place(0);
  spots.forEach((s, i) => mesh.setColorAt(i, col.setRGB(...cloth[Math.floor(r() * cloth.length)])));
  mesh.castShadow = true; group.add(mesh);
  let last = 0;
  return { mesh, update(t) { if (t - last > 0.25) { last = t; place(t); mesh.instanceMatrix.needsUpdate = true; } } };
}
