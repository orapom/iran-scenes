// The meadow: tens of thousands of grass tufts (each a handful of curved, tapering blades) spread so the screen is
// evenly covered — dense under the camera, larger tufts farther out — all bending to the same rolling gusts.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D, Color, DoubleSide, MathUtils } from 'three';
import { rng } from '../../tex.js';
import { U, WIND, addUniforms, hazeFrag } from './shade.js';

const DEG = Math.PI / 180;

function tuftGeometry(seed, blades = 6, segs = 4) {
  const r = rng(seed), pos = [], nor = [], aT = [], aR = [], idx = [];
  for (let b = 0; b < blades; b++) {
    const ox = (r() - 0.5) * 0.09, oz = (r() - 0.5) * 0.09, yaw = r() * Math.PI * 2;
    const h = 0.26 + r() * 0.3, w = 0.009 + r() * 0.007, lean = 0.08 + r() * 0.3, rnd = r();
    const cx = Math.cos(yaw), sx = Math.sin(yaw); // blade faces along (sx, cx); leans along its normal
    const base = pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, ww = w * (1 - Math.pow(t, 1.6)) + 0.0006, y = h * t, f = lean * h * t * t;
      // two vertices across the blade (across = (cx, -sx)), pushed forward along the face normal as it bends
      for (const sgn of [-1, 1]) {
        if (i === segs && sgn === 1) break; // the tip is one point
        const across = i === segs ? 0 : sgn * ww;
        pos.push(ox + cx * across + sx * f, y, oz - sx * across + cx * f);
        // normal: the blade's face, tilted toward the sky so tufts shade softly
        const nx = sx * 0.55, ny = 0.8, nz = cx * 0.55, l = Math.hypot(nx, ny, nz);
        nor.push(nx / l, ny / l, nz / l); aT.push(t); aR.push(rnd);
      }
    }
    for (let i = 0; i < segs - 1; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const a = base + (segs - 1) * 2; idx.push(a, a + 1, a + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1));
  g.setIndex(idx);
  return g;
}

// a material for anything rooted in the ground that sways: the vertex's height fraction aT says how much it bends
export function swayMaterial(extraFrag) {
  const m = new MeshLambertMaterial({ side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        ${WIND}
        attribute float aT; attribute float aR; varying float vT; varying float vR; varying float vDist;`)
      .replace('#include <project_vertex>', `
        vT = aT; vR = aR;
        vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float tall = length(instanceMatrix[1].xyz);
        vec2 wd = windAt(root + vec3(aR * 0.6, 0.0, 0.0));
        float k = aT * aT * tall;
        wpos.xz += wd * k * 0.55;
        wpos.y -= dot(wd, wd) * k * 0.16;
        vec4 mvPosition = viewMatrix * wpos;
        gl_Position = projectionMatrix * mvPosition;
        vDist = length(wpos.xz - cameraPosition.xz);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', '#include <common>\nvarying float vT; varying float vR; varying float vDist;')
      .replace('#include <normal_fragment_begin>', `float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`)
      .replace('#include <color_fragment>', extraFrag);
  };
  return m;
}

export function grassField(L, { count = 30000, r0 = 2.0, r1 = 55, a0 = -56 * DEG, a1 = 56 * DEG } = {}) {
  const geo = tuftGeometry(7);
  const m = swayMaterial(`
    diffuseColor.rgb *= vColor.rgb;
    float g = mix(0.16, 1.1, smoothstep(0.0, 0.9, vT));                  // dark at the root, bright at the tips
    diffuseColor.rgb *= g;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.12, 0.6), smoothstep(0.75, 1.0, vT) * vR * 0.7); // sun-dried tips
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.75, 0.9, 1.2), 0.5 * uNight);`);
  const mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(91);
  const greens = ['#3f6a1c', '#355e19', '#4f7a25', '#5d7f2a', '#2f5420', '#6a7c33', '#46702a'].map((h) => new Color(h));
  const straw = new Color('#a49a5c');
  let n = 0, tries = 0;
  while (n < count && tries < count * 3) {
    tries++;
    const rr = r0 + (r1 - r0) * Math.pow(r(), 1.15), az = a0 + (a1 - a0) * r();
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr;
    const info = {}; const y = L.land(x, z, info);
    if (info.rd < info.rw * 0.5 + 1.8) continue; // not in the river nor on its gravel
    const bank = 0.45 + 0.55 * Math.min(1, (info.rd - info.rw * 0.5 - 1.8) / 6); // short, grazed grass by the water
    const s = 0.7 + r() * 0.6, edge = 1 - 0.55 * Math.pow(Math.max(0, (rr - r1 * 0.6) / (r1 * 0.4)), 1.5);
    const wide = 1 + rr / 22; // far tufts spread wider (to keep covering the ground) but not taller
    o.position.set(x, y - 0.03, z); o.rotation.set((r() - 0.5) * 0.25, r() * Math.PI * 2, (r() - 0.5) * 0.25);
    o.scale.set(s * wide, s * (0.7 + r() * 0.6) * edge * bank * (1 + rr / 70), s * wide); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix);
    c.copy(greens[Math.floor(r() * greens.length)]).lerp(greens[Math.floor(r() * greens.length)], r());
    if (r() < 0.06) c.lerp(straw, 0.6 + r() * 0.4);
    c.multiplyScalar(0.85 + r() * 0.3);
    mesh.setColorAt(n, c); n++;
  }
  mesh.count = n; mesh.frustumCulled = false;
  return mesh;
}
