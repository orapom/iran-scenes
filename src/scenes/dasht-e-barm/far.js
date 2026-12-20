// The oaks far off, on the foothills and up the ridge: hundreds of small trees a few pixels to a few dozen across.
// Each is a short trunk under a crown of several overlapping leafy clumps (never one ball), its leaf texture drawn in
// the shader (dark gaps between lit clumps), lit from the sun's side, darker below. They thin out up the slope and
// stop short of the bare crest, as on the real ridge.
import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, MathUtils } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2 } from './noise.js';
import { addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';

function crownGeometry(seed) {
  const r = rng(seed), nz = simplex2(seed), parts = [];
  const n = 8 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 0.45, y = 0.5 + (r() - 0.45) * 0.42;   // low, broad crowns that nearly hide the trunk
    const s = 0.17 + r() * 0.17;
    const g = new IcosahedronGeometry(1, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), f = 1 + 0.25 * nz(x * 2 + i * 3, z * 2 + yy);
      p.setXYZ(k, Math.cos(a) * d + x * s * f, y + yy * s * f * 0.8, Math.sin(a) * d + z * s * f);
    }
    g.deleteAttribute('uv'); g.deleteAttribute('normal'); const gi = mergeVertices(g); gi.computeVertexNormals(); parts.push(gi);
  }
  const t = new CylinderGeometry(0.035, 0.06, 0.4, 5, 1, true); t.translate(0, 0.2, 0); t.deleteAttribute('uv');
  const tc = new Float32Array(t.attributes.position.count).fill(1); t.setAttribute('aTrunk', new Float32BufferAttribute(tc, 1));
  for (const g of parts) g.setAttribute('aTrunk', new Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  return mergeGeometries([t, ...parts]);
}

export function farOaks(L, { count = 400 } = {}) {
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTrunk; varying float vTrunk; varying vec3 vOP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrunk = aTrunk; vOP = position;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader, '1.5')
      .replace('#include <common>', `#include <common>\nvarying float vTrunk; varying vec3 vOP;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float leaf = vnoise(vOP.xz * 9.0 + vOP.y * 7.0) * 0.6 + vnoise(vOP.xy * 21.0) * 0.4;
        vec3 c = vColor.rgb * mix(0.55, 1.15, smoothstep(0.25, 0.75, leaf)) * mix(0.7, 1.05, smoothstep(0.25, 0.8, vOP.y));
        c = mix(c, vec3(0.13, 0.11, 0.09), vTrunk);
        diffuseColor.rgb = c;
        totalEmissiveRadiance += c * vec3(0.45, 0.55, 0.5) * 0.35 * (1.0 - uNight) * (1.0 - vTrunk);   // sky light on the crowns: never black lumps
        diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.8, 0.88, 1.1), 0.45 * uNight);`);
  };
  const geos = [crownGeometry(11), crownGeometry(12), crownGeometry(13), crownGeometry(14)];
  const r = rng(4242), o = new Object3D(), c = new Color(), nD = simplex2(4243);
  const meshes = geos.map((g) => new InstancedMesh(g, m, count)); const ns = geos.map(() => 0);
  const base = new Color('#5d7040');
  let tries = 0, total = 0;
  while (total < count * 4 && tries < count * 40) {
    tries++;
    const az = (-74 + 148 * r()) * Math.PI / 180, rr = 230 + r() * 440;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, y = L.height(x, z);
    // density: sparse on the open plain, thick on the foothills and lower ridge, thinning to nothing at the crest
    const crestY = Math.tan(L.crestDeg(az * 180 / Math.PI) * Math.PI / 180) * L.RC;
    const up = MathUtils.clamp(y / crestY, 0, 1);
    let dens = MathUtils.lerp(0.035, 0.42, MathUtils.smoothstep(rr, L.RF - 30, L.RR)) * (1 - Math.pow(up, 1.4));
    dens *= MathUtils.clamp(0.6 + nD(x * 0.012, z * 0.012) * 0.9, 0.05, 1.2);
    if (r() > dens) continue;
    const k = Math.floor(r() * 4); if (ns[k] >= count) continue;
    // the real trees are 5-9 m; the hills are set nearer than they are, so the trees shrink with them
    const real = rr < L.RF ? 1 : MathUtils.lerp(1, 0.4, MathUtils.clamp((rr - L.RF) / (L.RC - L.RF), 0, 1));
    const h = (4.0 + r() * 3.5) * real * (1 - 0.3 * up), w = h * (1.15 + r() * 0.45);
    o.position.set(x, y - 0.2, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(w, h, w); o.updateMatrix();
    meshes[k].setMatrixAt(ns[k], o.matrix);
    c.copy(base).multiplyScalar(0.75 + r() * 0.45); c.g *= 0.95 + r() * 0.12;
    meshes[k].setColorAt(ns[k], c); ns[k]++; total++;
  }
  meshes.forEach((mm, i) => { mm.count = ns[i]; mm.frustumCulled = false; mm.receiveShadow = false; });
  return meshes;
}
