// The Masuleh river in its stony bed round the foot of the town, and the bridges of the lower road and of the footpath.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, IcosahedronGeometry, InstancedMesh, Object3D } from 'three';

export function riverMesh(G, earth, wrap, r) {
  const night = { value: 0 }, pts = [], uvs = [], idx = [], q = G.rs; let n = 0;
  q.forEach(([x, nn, dx, dn], i) => { const s = i / (q.length - 1) * G.river.len, y = G.waterAt(s) - 0.15; for (const e of [-1, 1]) { const w = e * (2.9 + Math.sin(i * 0.9) * 0.5); pts.push(x - dn * w, y, -(nn + dx * w)); uvs.push(s / 20, e > 0 ? 1 : 0); } if (n++) { const a = (n - 2) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  // fast, shallow and broken over stones: streaks of white water run down it, more along the banks
  const m = new MeshStandardMaterial({ color: 0x8a9a9c, roughness: 0.18, metalness: 0.2, normalMap: earth.normalMap, side: 2 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvSUv = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNightW; varying vec2 vSUv; uniform sampler2D uMist; uniform float uMistTime;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fa = texture2D(uMist, vec2(vSUv.x * 0.9 - uMistTime * 0.35, vSUv.y * 0.45 + 0.3)).r, fb = texture2D(uMist, vec2(vSUv.x * 2.1 - uMistTime * 0.6, vSUv.y * 0.9 + 0.7)).g;
        float foam = smoothstep(0.62, 0.9, fa * 0.6 + fb * 0.45 + pow(abs(vSUv.y - 0.5) * 2.0, 3.0) * 0.35);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.88, 0.86) * (0.35 + 0.65 * (1.0 - uNightW)), foam * 0.85);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.8, foam);');
    sh.uniforms.uNightW = night;
  };
  m.normalScale.set(0.4, 0.4); wrap(m, 'water');
  const water = new Mesh(g, m), R = (a, b) => a + r() * (b - a);
  const bg = new IcosahedronGeometry(1, 1), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), k = 0.8 + 0.35 * Math.sin(x * 5 + y * 3) * Math.sin(z * 4 + 1); bp.setXYZ(i, x * k, y * k * 0.65, z * k); } bg.computeVertexNormals();
  const N = 420, stones = new InstancedMesh(bg, wrap(new MeshStandardMaterial({ color: 0x8c877d, roughness: 0.9, map: earth.map }), 'rock'), N), o = new Object3D();
  for (let i = 0; i < N; i++) { const k = Math.floor(R(0.3, 0.95) * (q.length - 1)), [x, nn, dx, dn] = q[k], e = R(-6.5, 6.5), X = x - dn * e + R(-4, 4) * dx, Z = -(nn + dx * e) + R(-4, 4) * dn; o.position.set(X, G.waterAt(k / (q.length - 1) * G.river.len) - 0.2 + Math.max(0, Math.abs(e) - 3) * 0.4, Z); o.scale.setScalar(R(0.25, 1) ** 2 * 1.7 + 0.2); o.rotation.set(R(0, 0.4), R(0, 6), 0); o.updateMatrix(); stones.setMatrixAt(i, o.matrix); }
  stones.computeBoundingSphere();
  return { water, stones, mat: m, night };
}
