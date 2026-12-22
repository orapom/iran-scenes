// The fountain heads of the long pool: slim stone drums standing out of the water, a plain shaft, a thin collar and a
// bud-like cap of six rounded lobes with the nozzle in its top, dark and greenish where the water laps them. They stand
// in three clusters along the pool, eight round one (aerials r034, r224), each with a small jet; lit at night.
import { LatheGeometry, CylinderGeometry, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial, Object3D, Group, Vector2, CanvasTexture, SRGBColorSpace, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';
import { shared, nightHook } from './context.js';
import { POOL } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/fountains', name: { fa: 'فواره‌های استخر', en: 'Fountain heads of the long pool' },
  kind: 'prop', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 6.9, d: 30.2, h: 1.3 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'], budget: { tris: 40000 },
};
export const CLUSTER = { first: 43.5, step: 11.6, ring: 3.3 };
export const POSTS = [0, 1, 2].flatMap((i) => [[0, 0], ...Array.from({ length: 8 }, (_, k) => [Math.cos(k * Math.PI / 4) * CLUSTER.ring, Math.sin(k * Math.PI / 4) * CLUSTER.ring])].map(([x, z]) => [x, CLUSTER.first + i * CLUSTER.step + z]));

export function build(ctx) {
  const S = shared(ctx), { U } = S, g = new Group(), jetTime = { value: 0 }, po = new Object3D();
  const postTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), r = rng(31);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128);
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() < 0.6 ? '90,88,80' : '255,255,250'},${0.05 + r() * 0.14})`; g.fillRect(r() * 64, r() * 128, 1 + r() * 3, 2 + r() * 9); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const pg = new LatheGeometry([[0, -0.3], [0.175, -0.3], [0.175, 0.24], [0.19, 0.26], [0.195, 0.29], [0.18, 0.31], [0.19, 0.34], [0.2, 0.38], [0.185, 0.42], [0.14, 0.455], [0.06, 0.47], [0.025, 0.49], [0, 0.49]].map(([x, y]) => new Vector2(x, y)), 30);
  {
    // the lobes of the cap, and the colour: waterline stain, weathered shaft, paler cap
    const p = pg.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x);
      if (y > 0.31 && y < 0.48) { const f = Math.min(1, (y - 0.31) / 0.05) * Math.min(1, (0.48 - y) / 0.05), k = 1 + 0.18 * f * (Math.pow(Math.abs(Math.cos(a * 3)), 0.7) - 0.5); p.setX(i, x * k); p.setZ(i, z * k); }
      const lobe = y > 0.31 ? 0.9 + 0.1 * Math.abs(Math.cos(a * 3)) : 1;
      const v = y < 0.03 ? 0.32 : y < 0.2 ? 0.42 + (y - 0.03) / 0.17 * 0.4 : y < 0.31 ? 0.8 + 0.06 * Math.sin(a * 2 + y * 9) : 0.92 * lobe;
      c[i * 3] = v * 0.98; c[i * 3 + 1] = v; c[i * 3 + 2] = v * (y < 0.2 ? 0.86 : 0.95);
    }
    pg.setAttribute('color', new Float32BufferAttribute(c, 3)); pg.computeVertexNormals();
  }
  const postMat = new MeshStandardMaterial({ map: postTex, color: 0xd6d1c6, roughness: 0.72, metalness: 0, vertexColors: true, emissive: 0xfff2dc, emissiveIntensity: 0 });
  // at night the lamp in each cap lights the stone of its lobes from inside (white, as in the photos at dusk)
  postMat.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYp = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying float vYp;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n// by night: the stone lit from the water below by the pool lights, fading upward, and only a soft warm glow where the jet leaves the head\ntotalEmissiveRadiance = diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * uLamp * (0.55 * (1.0 - smoothstep(0.0, 0.42, vYp)) + 0.14) + vec3(1.0, 0.9, 0.75) * uLamp * smoothstep(0.42, 0.5, vYp) * 0.35;');
  };
  postMat.customProgramCacheKey = () => 'tf-posts';
  const pm = new InstancedMesh(pg, postMat, POSTS.length);
  POSTS.forEach(([x, z], i) => { po.position.set(x, POOL.water - 0.02, z); po.rotation.set(0, i * 1.3, 0); po.scale.set(0.76, 0.95 + (i * 0.37 % 1) * 0.1, 0.76); po.updateMatrix(); pm.setMatrixAt(i, po.matrix); });
  pm.castShadow = true; g.add(pm);
  const jg = new CylinderGeometry(0.03, 0.012, 0.42, 6, 4, true); jg.translate(0, 0.21, 0);
  const jm = new MeshBasicMaterial({ color: 0xf4f8fa, transparent: true, opacity: 0.32, depthWrite: false });
  jm.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = jetTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vJ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = float(gl_InstanceID) * 1.7;
        float hgt = 0.85 + 0.15 * sin(uTime * 3.1 + ph);
        transformed.y *= hgt; transformed.xz *= 1.0 + 0.25 * sin(uTime * 9.0 + ph + position.y * 20.0);
        vJ = position.y / 0.42;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vJ;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity * (1.0 - smoothstep(0.55, 1.0, vJ)) * (0.6 + 0.4 * smoothstep(0.0, 0.2, vJ)) );');
  };
  jm.customProgramCacheKey = () => 'tf-jets';
  const jets = new InstancedMesh(jg, jm, POSTS.length);
  POSTS.forEach(([x, z], i) => { po.position.set(x, POOL.water + 0.46, z); po.rotation.set(0, 0, 0); po.scale.setScalar(1); po.updateMatrix(); jets.setMatrixAt(i, po.matrix); });
  jets.userData.noCollide = true; g.add(jets);
  g.userData.update = (t) => { jetTime.value = t; };
  g.userData.applyColors = nightHook(S);
  return g;
}
