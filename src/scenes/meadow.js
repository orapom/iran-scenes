// Starting point for a scene: a rolling meadow (three hill layers, wind-blown grass,
// cypresses). Scenes may copy from here. Not shown on its own.
import { Vector3, Vector2, Color, Object3D, Mesh, PlaneGeometry, LatheGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, DoubleSide, MathUtils } from 'three';
import { grassTextures } from '../tex.js';

export function buildMeadow({ scene, rng, noise2, fbm }) {
// ------------------------------------------------------------------ hills
const grass = grassTextures();
const hn = noise2(77, 256);
const layers = [
  { zc: -22, depth: 72, base: 2.6, amp: 2.2, freq: 0.05, seed: 0.0, color: 'hill2', mix: 0.0, rep: 3.5, near: true },
  { zc: -80, depth: 60, base: 2.4, amp: 2.8, freq: 0.024, seed: 13.0, color: 'hill1', mix: 0.12, rep: 6 },
  { zc: -200, depth: 120, base: 1.0, amp: 11, freq: 0.012, seed: 31.0, color: 'hill1', mix: 0.45, rep: 12 },
];
const ridge = (L, x) => L.base + L.amp * (0.6 * fbm(hn, x * L.freq + L.seed, L.seed * 3.1, 4) + 0.4 * (0.5 + 0.5 * Math.sin(x * L.freq * 2.1 + L.seed)));
const heightAt = (L, x, z) => {
  const t = (z - L.zc) / (L.depth / 2);                      // -1 back … +1 front
  const bell = Math.cos(MathUtils.clamp(t, -1, 1) * Math.PI / 2);
  // the nearest hill stays high toward us (we look down its slope); the others fall away like ridges
  const front = L.near ? (t > 0 ? 1 - 0.3 * Math.min(1, t * 1.6) : Math.pow(bell, 0.6)) : (t > 0 ? Math.pow(bell, 1.4) : Math.pow(bell, 0.6));
  return ridge(L, x) * front + (fbm(hn, x * 0.4, z * 0.4, 3) - 0.5) * 0.35 - 0.6;
};
const hillMats = [];
for (const L of layers) {
  const g = new PlaneGeometry(420, L.depth, 280, Math.round(L.depth * 1.4)); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) + L.zc; p.setXYZ(i, x, heightAt(L, x, z), z);
    uv.setXY(i, x / L.rep, z / L.rep);
  }
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ map: grass.map, normalMap: grass.normalMap, roughness: 0.96, metalness: 0 });
  m.normalScale.set(0.9, 0.9);
  hillMats.push({ m, L });
  scene.add(new Mesh(g, m));
}

// grass blades along the nearest crest, swaying in the wind
const blades = (() => {
  const L = layers[0], N = 9000, r = rng(9);
  const g = new BufferGeometry(), pos = [], uv = [];
  const segs = 4;
  for (let i = 0; i <= segs; i++) { const t = i / segs, w = 0.022 * (1 - t * 0.9); pos.push(-w, t, 0, w, t, 0); uv.push(0, t, 1, t); }
  const idx = []; for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new MeshStandardMaterial({ roughness: 0.9, side: DoubleSide });
  const uniforms = { time: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = uniforms.time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float gust = sin(time * 0.7 + ip.x * 0.08) * 0.5 + 0.5;
        float sway = (sin(time * 2.1 + ip.x * 0.9 + ip.z * 0.5) * 0.6 + 0.4 + gust * 0.8) * 0.18;
        transformed.x += sway * uv.y * uv.y; transformed.y -= abs(sway) * 0.25 * uv.y * uv.y;`);
  };
  const mesh = new InstancedMesh(g, m, N), o = new Object3D(), c = new Color();
  let n = 0;
  while (n < N) {
    const x = -46 + r() * 92, z = L.zc - 1.5 + Math.pow(r(), 1.6) * 16;
    const y = heightAt(L, x, z);
    o.position.set(x, y - 0.02, z); o.rotation.set((r() - 0.5) * 0.4, r() * Math.PI, (r() - 0.5) * 0.4);
    const s = 0.14 + r() * 0.26; o.scale.set(1 + r(), s, 1); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.setScalar(0.7 + r() * 0.45)); n++;
  }
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return { mesh, m, uniforms };
})();

// Persian cypresses (sarv) on the middle hills: flame-shaped, slightly ragged
const cypress = (() => {
  const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new Vector2(Math.max(0.001, Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.55 * (1 - t * 0.35)), t * 4.2)); }
  const g = new LatheGeometry(prof, 10); const n = noise2(3, 64), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (n(x * 6 + y * 3, z * 6 + y * 2) - 0.5) * 0.45; p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ roughness: 0.95 });
  const L = layers[1], r = rng(17), N = 34, mesh = new InstancedMesh(g, m, N), o = new Object3D();
  for (let i = 0; i < N; i++) {
    const cluster = Math.floor(r() * 5), x = -110 + cluster * 50 + (r() - 0.5) * 18, z = L.zc + 4 + (r() - 0.5) * 10;
    o.position.set(x, heightAt(L, x, z) - 0.2, z); const s = 0.7 + r() * 0.8; o.scale.set(s, s * (0.9 + r() * 0.5), s); o.rotation.y = r() * 6; o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  scene.add(mesh);
  return { m };
})();

  return {
    camera: { pos: new Vector3(0, 9, 14), look: new Vector3(0, 16.5, -40), fov: 42 },
    flock: { yMin: 15, yMax: 32, zMin: -80, zMax: -25 },
    update(t) { blades.uniforms.time.value = t; },
    applyColors(col, night) {
      for (const { m, L } of hillMats) { m.color.copy(col[L.color]); if (L.mix) m.color.lerp(col.sky3, L.mix); m.color.multiplyScalar(MathUtils.lerp(L.near ? 1.12 : 1.3, 1.6, night)); }
      blades.m.color.copy(col.hill2).multiplyScalar(MathUtils.lerp(1.12, 1.5, night));
      cypress.m.color.copy(col.hill2).lerp(new Color(night > 0.5 ? 0x02060c : 0x3d4a33), 0.55);
    },
  };
}
