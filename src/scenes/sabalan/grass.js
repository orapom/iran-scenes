// The meadow: tens of thousands of grass tufts (each a handful of curved, tapering blades) spread so the screen is
// evenly covered — dense under the camera, larger tufts farther out — all bending to the same rolling gusts.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D, Color, DoubleSide, MathUtils } from 'three';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { cutInstances } from './sectors.js';
import { cut } from '../../lib/cells.js';
import { U, WIND, addUniforms, hazeFrag } from './shade.js';

const DEG = Math.PI / 180;

export function tuftGeometry(seed, blades = 8, segs = 3) {
  const r = rng(seed), pos = [], nor = [], aT = [], aR = [], idx = [];
  for (let b = 0; b < blades; b++) {
    const ox = (r() - 0.5) * 0.12, oz = (r() - 0.5) * 0.12, yaw = r() * Math.PI * 2;
    const h = 0.11 + r() * r() * 0.22, w = 0.006 + r() * 0.005, lean = 0.08 + r() * 0.3, rnd = r(); // grazed alpine turf, ankle to shin high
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
        // far plants are drawn wider to cover the ground from the set view: seen from near, they come back to size
        float r0 = length(instanceMatrix[3].xz), shrink = min(1.0, (1.0 + length(instanceMatrix[3].xz - cameraPosition.xz) / 16.0) / (1.0 + r0 / 16.0));
        transformed.xz *= shrink;
        vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float tall = length(instanceMatrix[1].xyz);
        vec2 wd = windAt(root + vec3(aR * 0.6, 0.0, 0.0));
        float k = aT * aT * tall;
        wpos.xz += wd * k * 0.32;
        wpos.y -= dot(wd, wd) * k * 0.08;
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

export const GRASS_FRAG = `
    diffuseColor.rgb *= vColor.rgb;
    diffuseColor.rgb *= mix(0.3, 1.08, smoothstep(0.0, 0.9, vT));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.12, 0.6), smoothstep(0.75, 1.0, vT) * vR * 0.5);
    { float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.75, 0.9, 1.2), 0.5 * uNight); }`;

export function grassField(L, { count = 36000, r0 = 1.6, r1 = 95, a0 = -58 * DEG, a1 = 58 * DEG } = {}) {
  const geo = tuftGeometry(7);
  const m = swayMaterial(`
    diffuseColor.rgb *= vColor.rgb;
    float g = mix(0.3, 1.08, smoothstep(0.0, 0.9, vT));                  // dark at the root, bright at the tips
    diffuseColor.rgb *= g;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.12, 0.6), smoothstep(0.75, 1.0, vT) * vR * 0.5); // sun-dried tips
    diffuseColor.rgb *= 1.0 - 0.1 * smoothstep(40.0, 90.0, vDist);       // far tufts merge into the turf colour
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.75, 0.9, 1.2), 0.5 * uNight);`);
  const inner = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    inner(sh);
    // sunlight through the thin blades (the sun stands ahead of us, so the meadow glows)
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(0.55, 0.75, 0.2) * smoothstep(0.3, 1.0, vT) * mix(0.1, 0.0, uNight);`);
  };
  const mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(91);
  // Sabalan pasture turf is not one green: fresh green in the damp hollows, yellow-green on the swells, dry straw-coloured
  // patches where the soil is thin, all in broad soft-edged drifts (two noise fields), plus tuft-to-tuft variety
  const greens = ['#4f6c2a', '#5a7430', '#46622a', '#62783a', '#557035', '#6b7a3c', '#4b6630'].map((h) => new Color(h));
  const yelGreen = [new Color('#7f8a3a'), new Color('#8d8c42'), new Color('#76843c')];
  const straw = [new Color('#a89b62'), new Color('#9a8c58'), new Color('#b3a56e')];
  const nW = simplex2(717), nD = simplex2(733);
  let n = 0, tries = 0;
  while (n < count && tries < count * 3) {
    tries++;
    const rr = r0 + (r1 - r0) * Math.pow(r(), 1.45), az = a0 + (a1 - a0) * r();
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr;
    const info = {}; const y = L.land(x, z, info, false, true);
    const gap = info.rd - info.rw * 0.5 - 0.7;
    if (gap < 0) continue;                                       // not in the river nor on its gravel bars
    if (r() < L.worn(x, z) * 1.15) continue;                     // trodden bare round the tents and along the paths
    const bank = 0.4 + 0.6 * Math.min(1, gap / 8);               // close-cropped by the water
    const s = 0.75 + r() * 0.55;
    const fade = 1 - 0.8 * Math.pow(MathUtils.smoothstep(rr, r1 * 0.45, r1), 1.2); // shorter toward the edge: no rim
    const wide = 1 + rr / 16;                                    // far tufts spread wider to keep covering the ground
    o.position.set(x, y - 0.025, z); o.rotation.set((r() - 0.5) * 0.25, r() * Math.PI * 2, (r() - 0.5) * 0.25);
    o.scale.set(s * wide, s * (0.6 + r() * 0.8) * fade * bank * (1 + rr / 90), s * wide); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix);
    c.copy(greens[Math.floor(r() * greens.length)]).lerp(greens[Math.floor(r() * greens.length)], r());
    const wet = 1 - MathUtils.clamp(gap / 25, 0, 1);                                // greener along the river
    const yg = MathUtils.clamp(0.5 + fbm2(nW, x * 0.035, z * 0.035, 3) * 1.6 - wet * 0.6, 0, 1);
    const dry = MathUtils.clamp((fbm2(nD, x * 0.05 + 3, z * 0.05, 3) - 0.08) * 2.6 - wet, 0, 1);
    if (r() < yg) c.lerp(yelGreen[Math.floor(r() * 3)], 0.35 + r() * 0.5);
    if (r() < 0.04 + dry * 0.75) c.lerp(straw[Math.floor(r() * 3)], 0.45 + r() * 0.5);
    c.multiplyScalar(0.82 + r() * 0.32);
    mesh.setColorAt(n, c); n++;
  }
  mesh.count = n;
  return cut(cutInstances(mesh, a0, a1, 8, tuftGeometry(7, 8, 1)), { cells: 4, pad: 1 });
}
