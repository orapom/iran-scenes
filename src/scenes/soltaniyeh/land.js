// The plain of Soltaniyeh round the mausoleum: high (1800 m), flat, grazed and ploughed land. In front of us a dusty
// verge and a low wall of dressed limestone blocks with rough pale field stones heaped on top; behind it the field,
// a little higher, rising in a low bank of tall dry grass gone to seed, with yellow flowers and green shrubs, that
// hides the foot of the building (which stands lower, in its excavated site). Beyond, the plain rises very gently to
// the town's flat-roofed houses and groups of poplar, elm and willow, and low bare mountains far away.
import {
  BufferGeometry, Float32BufferAttribute, PlaneGeometry, InstancedMesh, Mesh, Object3D, Color, DoubleSide, IcosahedronGeometry,
  MeshLambertMaterial, MeshStandardMaterial, MeshBasicMaterial, MathUtils, BoxGeometry, CylinderGeometry, SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, noise2, fbm } from '../../tex.js';
import { SINK } from './building.js';

export const WALL_D = 11;      // the stone wall's distance in front of the camera
const WALL_H = 1.2;           // its top above the verge we stand on
const FIELD = 0.7;            // the field behind it

const WIND = `uniform float uTime;
  vec2 windAt(vec3 p) {
    float g = sin(p.x * 0.06 + uTime * 1.3) * 0.5 + sin(p.z * 0.09 - uTime * 0.9 + p.x * 0.03) * 0.35 + sin((p.x + p.z) * 0.21 + uTime * 2.7) * 0.15;
    return vec2(0.8, 0.35) * (0.35 + 0.65 * g);
  }`;
const ss = MathUtils.smoothstep;

// the height of the land: the verge (0) before the wall, the field behind it rising to a low bank, the excavated site
// round the building SINK m down, the plain far off rising gently toward the hills
const nH = noise2(512, 64);
export function heightAt(x, z, cam) {
  const wz = cam.z - WALL_D, d = Math.hypot(x, z), u = fbm(nH, x / 90 + 3, z / 90 + 3, 3) - 0.5;
  if (z > wz - 0.35) return 0.05 * u;
  let y = FIELD + 0.8 * ss(cam.z - z, 14, 55) + 0.35 * u * ss(cam.z - z, 12, 30);
  y += Math.max(0, d - 300) * 0.012 * (0.8 + 0.6 * (u + 0.5)) + 1.5 * u * ss(d, 120, 300);
  return MathUtils.lerp(y, -SINK, 1 - ss(d, 41, 58));
}

function groundMaterial(U, noiseTex, cam) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uNoise: { value: noiseTex }, uNight: U.uNight });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; uniform float uNight; varying vec3 vWp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 n1 = texture2D(uNoise, vWp.xz / 420.0), n2 = texture2D(uNoise, vWp.xz / 37.0), n3 = texture2D(uNoise, vWp.xz / 3.1), n4 = texture2D(uNoise, vWp.xz / 0.7);
        // the field: straw gold, darker olive where greener, brown ploughed strips far off
        vec3 straw = vec3(0.60, 0.50, 0.31), olive = vec3(0.40, 0.40, 0.22), earth = vec3(0.52, 0.42, 0.32), site = vec3(0.64, 0.56, 0.45);
        vec3 c = mix(straw, olive, smoothstep(0.42, 0.68, n1.r * 0.7 + n2.g * 0.3));
        float plough = step(0.55, fract(vWp.x / 9.0 + n1.b * 2.0)) * smoothstep(380.0, 600.0, length(vWp.xz)) * smoothstep(0.45, 0.6, n1.g);
        c = mix(c, earth, plough * 0.7);
        c = mix(c, site, 1.0 - smoothstep(38.0, 46.0, length(vWp.xz) + (n2.r - 0.5) * 8.0));
        // the verge we stand on: pale dusty earth and gravel
        float verge = smoothstep(${(cam.z - WALL_D - 0.6).toFixed(1)}, ${(cam.z - WALL_D).toFixed(1)}, vWp.z);
        c = mix(c, vec3(0.5, 0.44, 0.35) * (0.8 + 0.35 * n4.a) * (0.9 + 0.2 * n3.g), verge);
        c *= 0.82 + 0.36 * n3.a * n2.b + 0.1 * (n2.a - 0.5);
        diffuseColor.rgb *= c;`);
  };
  return m;
}

// the ground: a fine mesh over the near land (wall, bank, site) and a coarse one for the plain round it
export function ground(U, noiseTex, cam) {
  const m = groundMaterial(U, noiseTex, cam), grp = [];
  const X0 = -140, X1 = 140, Z0 = -95, Z1 = cam.z + 12;
  const near = new PlaneGeometry(X1 - X0, Z1 - Z0, 280, Math.round((Z1 - Z0) / 0.9)); near.rotateX(-Math.PI / 2); near.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const far = new PlaneGeometry(5000, 5000, 250, 250); far.rotateX(-Math.PI / 2);
  for (const [g, inner] of [[near, false], [far, true]]) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), inside = inner && x > X0 + 1 && x < X1 - 1 && z > Z0 + 1 && z < Z1 - 1;
      p.setY(i, heightAt(x, z, cam) - (inside ? 2.5 : 0));
    }
    g.computeVertexNormals();
    const mesh = new Mesh(g, m); mesh.receiveShadow = true; grp.push(mesh);
  }
  const o = new Object3D(); o.add(...grp);
  return o;
}

// a tuft of tall dry grass gone to seed: thin stems that bend over, each ending in a loose spikelet head, a few
// leaf blades at the foot. aT is the height fraction (for wind and shading).
function tuftGeometry(seed, stems, segs, leaves) {
  const r = rng(seed), pos = [], nor = [], aT = [], idx = [];
  const blade = (ox, oz, yaw, h, w, lean, segN, head) => {
    const cx = Math.cos(yaw), sx = Math.sin(yaw), base = pos.length / 3;
    for (let i = 0; i <= segN; i++) {
      const t = i / segN, ww = w * (1 - 0.6 * t) + 0.0015, y = h * t - lean * h * t * t * 0.25, f = lean * h * t * t;
      for (const sgn of [-1, 1]) {
        pos.push(ox + cx * sgn * ww + sx * f, y, oz - sx * sgn * ww + cx * f);
        const nx = sx * 0.4, ny = 0.85, nz = cx * 0.4, l = Math.hypot(nx, ny, nz); nor.push(nx / l, ny / l, nz / l); aT.push(t);
      }
    }
    for (let i = 0; i < segN; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    if (head) { // the seed head: a loose nodding panicle of a few narrow spikelets hanging off the tip
      const tx = ox + sx * lean * h, ty = h - lean * h * 0.25, tz = oz + cx * lean * h, nS = 2 + Math.floor(r() * 3);
      for (let q = 0; q < nS; q++) {
        const L = 0.035 + r() * 0.04, W = 0.004 + r() * 0.004, ya = yaw + (r() - 0.5) * 2.4, cy = Math.cos(ya), sy = Math.sin(ya), droop = -0.3 + r() * 1.2;
        const bx = tx - sx * q * 0.02, by = ty - q * 0.035, bz = tz - cx * q * 0.02;
        const dx = sy * 0.8, dy = droop, dz = cy * 0.8, dl = Math.hypot(dx, dy, dz), k = pos.length / 3;
        const ux = dx / dl * L, uy = dy / dl * L, uz = dz / dl * L;
        pos.push(bx, by, bz, bx + cy * W + ux * 0.5, by + uy * 0.5, bz - sy * W + uz * 0.5, bx + ux, by + uy, bz + uz, bx - cy * W + ux * 0.5, by + uy * 0.5, bz + sy * W + uz * 0.5);
        for (let j = 0; j < 4; j++) { nor.push(sx * 0.3, 0.9, cx * 0.3); aT.push(1.15); }
        idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
    }
  };
  for (let b = 0; b < stems; b++) {
    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.12;
    blade(Math.cos(a) * rr, Math.sin(a) * rr, r() * Math.PI * 2, 0.55 + r() * 0.6, 0.0035 + r() * 0.002, 0.08 + r() * 0.35, segs, true);
  }
  for (let b = 0; b < leaves; b++) blade((r() - 0.5) * 0.12, (r() - 0.5) * 0.12, r() * Math.PI * 2, 0.18 + r() * 0.22, 0.008 + r() * 0.005, 0.4 + r() * 0.6, 2, false);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setIndex(idx);
  return g;
}

function grassMaterial(U) {
  const m = new MeshLambertMaterial({ side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uNight: U.uNight });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      ${WIND}
      attribute float aT; varying float vT;`)
      .replace('#include <project_vertex>', `
        vT = aT;
        vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float tall = length(instanceMatrix[1].xyz);
        vec2 wd = windAt(root + transformed * 3.0);
        float k = min(aT, 1.0); k = k * k * tall;
        wpos.xz += wd * k * 0.2; wpos.y -= dot(wd, wd) * k * 0.04;
        vec4 mvPosition = viewMatrix * wpos;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying float vT;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(0.42, 1.12, smoothstep(0.0, 0.8, vT));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.08, 0.95) + 0.05, step(1.05, vT));   // paler seed heads`);
  };
  return m;
}

// dry grass beyond the wall, over the field and the bank: a detailed tuft near, a lighter one far; on the verge before
// the wall a few low weeds
export function grass(U, cam) {
  const m = grassMaterial(U), group = new Object3D();
  const golds = ['#c2a56a', '#b4975c', '#cdb47c', '#a88c55', '#bfa673', '#d2bd8a'].map((h) => new Color(h));
  const greens = ['#7c8442', '#6e7a3c', '#8a8f4c'].map((h) => new Color(h));
  const nG = noise2(733, 32), nD = noise2(734, 16);
  const make = (geo, count, r0, r1, az, seed, scale) => {
    const mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(seed);
    let n = 0, guard = 0;
    while (n < count && guard++ < count * 20) {
      const rr = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * r()), a = (r() - 0.5) * 2 * az;
      const x = cam.x + Math.sin(a) * rr, z = cam.z - Math.cos(a) * rr;
      if (Math.hypot(x, z) < 50) continue;
      const dens = fbm(nD, x / 14 + 2, z / 14 + 2, 3);
      if (r() > 0.35 + dens * 1.1) continue;                         // clumpy, not an even mat
      const y = heightAt(x, z, cam);
      const s = scale * (0.75 + r() * 0.55) * (0.85 + dens * 0.5) * MathUtils.lerp(0.62, 1.0, ss(rr, 12, 40)), wide = 1 + Math.max(0, rr - 25) / 40;
      o.position.set(x, y - 0.03, z); o.rotation.set((r() - 0.5) * 0.25, r() * Math.PI * 2, (r() - 0.5) * 0.25);
      o.scale.set(s * wide, s * (0.85 + r() * 0.5), s * wide); o.updateMatrix(); mesh.setMatrixAt(n, o.matrix);
      c.copy(golds[Math.floor(r() * golds.length)]);
      const gr = MathUtils.clamp((fbm(nG, x / 50 + 5, z / 50 + 5, 3) - 0.47) * 3, 0, 1);
      if (r() < gr * 0.7) c.lerp(greens[Math.floor(r() * 3)], 0.4 + r() * 0.5);
      c.multiplyScalar(0.82 + r() * 0.3);
      mesh.setColorAt(n, c); n++;
    }
    mesh.count = n; mesh.frustumCulled = false; group.add(mesh);
  };
  make(tuftGeometry(17, 11, 3, 4), 7500, WALL_D + 0.45, 30, 0.5, 93, 0.95);
  make(tuftGeometry(18, 7, 2, 2), 12000, 29, 92, 0.42, 94, 1.05);
  // the verge: sparse low weeds at the foot of the wall and along the road
  const NW = 1500, weeds = new InstancedMesh(tuftGeometry(19, 6, 2, 4), m, NW), o = new Object3D(), r = rng(95), c = new Color();
  for (let i = 0; i < NW; i++) {
    const d = WALL_D - 0.2 - Math.pow(r(), 2.2) * 9, x = cam.x + (r() - 0.5) * 2 * d * 0.75;
    o.position.set(x, 0, cam.z - d); o.rotation.set(0, r() * 6.28, 0); const s = 0.35 + r() * 0.4; o.scale.set(s, s * (r() < 0.8 ? 0.6 : 1.1), s); o.updateMatrix();
    weeds.setMatrixAt(i, o.matrix); weeds.setColorAt(i, c.copy(golds[i % 6]).lerp(greens[i % 3], r() * 0.5).multiplyScalar(0.8 + r() * 0.3));
  }
  weeds.frustumCulled = false; group.add(weeds);
  return group;
}

// yellow flowers (a wild crucifer / ragwort) in loose patches through the grass: small star heads on stalk height,
// larger far off so they still read
export function flowers(U, cam, count = 5000) {
  const g = new BufferGeometry(), pos = [], nor = [];
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, b = (k + 0.5) / 7 * Math.PI * 2; pos.push(0, 0.01, 0, Math.cos(b) * 0.05, 0, Math.sin(b) * 0.05, Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05); for (let q = 0; q < 3; q++) nor.push(0, 1, 0); }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  const m = new MeshLambertMaterial({ color: 0xf5c518, emissive: 0x4a3400 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: U.uTime });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${WIND}`)
      .replace('#include <project_vertex>', `
        vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        wpos.xz += windAt(root) * 0.12;
        vec4 mvPosition = viewMatrix * wpos; gl_Position = projectionMatrix * mvPosition;`);
  };
  const mesh = new InstancedMesh(g, m, count), o = new Object3D(), r = rng(57), nP = noise2(58, 16);
  let n = 0;
  while (n < count) {
    const rr = Math.sqrt((WALL_D + 1) ** 2 + (80 ** 2 - (WALL_D + 1) ** 2) * r()), az = (r() - 0.5) * 0.9;
    const x = cam.x + Math.sin(az) * rr, z = cam.z - Math.cos(az) * rr;
    if (Math.hypot(x, z) < 52 || fbm(nP, x / 18 + 1, z / 18 + 1, 3) < 0.45 + r() * 0.15) continue;
    const s = (0.7 + r() * 0.6) * (0.6 + rr / 28);
    o.position.set(x, heightAt(x, z, cam) + (0.4 + r() * 0.4) * MathUtils.lerp(0.62, 1.1, ss(rr, 12, 40)), z); o.rotation.set(Math.PI / 2 - 0.25 + (r() - 0.5) * 0.6, r() * 6.28, (r() - 0.5) * 0.5, 'XYZ');
    o.scale.setScalar(s); o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix);
  }
  mesh.frustumCulled = false;
  return mesh;
}

// the low wall in front of us: a course of big dressed limestone blocks (squared, the arrises worn round, fine joints)
// on a rougher footing course, and rough, rounded pale field stones heaped along its top
export function stoneWall(cam, noiseTex) {
  const r = rng(616), list = [], rough = [], z0 = cam.z - WALL_D, nS = noise2(77, 16);
  const half = WALL_D * 0.75 + 4;
  for (let x = -half; x < half;) {
    const w = 1.1 + r() * 1.4, h = 0.72 + r() * 0.05, d = 0.62;
    const g = new RoundedBoxGeometry(w - 0.03, h, d, 2, 0.018 + r() * 0.02).toNonIndexed(), p = g.attributes.position;
    const tilt = (r() - 0.5) * 0.02, sag = (r() - 0.5) * 0.03;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), e = fbm(nS, (x + px) * 0.9 + 3, (py + pz) * 0.9 + 3, 3) - 0.5;
      p.setXYZ(i, px + e * 0.012, py + e * 0.015 + (py > 0 ? tilt * px + sag : 0), pz + e * 0.02);
    }
    g.translate(x + w / 2, WALL_H - h / 2, z0 + (r() - 0.5) * 0.04);
    list.push(g); x += w;
  }
  for (let x = -half; x < half;) {
    const w = 0.7 + r() * 0.9, g = new RoundedBoxGeometry(w - 0.04, 0.5, 0.7, 2, 0.06).toNonIndexed();
    g.translate(x + w / 2, 0.22, z0 + 0.03 + (r() - 0.5) * 0.06); list.push(g); x += w;
  }
  { const g = new BoxGeometry(2 * half, WALL_H - 0.05, 0.4).toNonIndexed(); g.translate(0, (WALL_H - 0.05) / 2, z0 - 0.15); list.push(g); }
  // the field stones on top: lumpy, rounded, pale, in irregular runs with gaps
  const nR = noise2(78, 8);
  for (let x = -half; x < half;) {
    if (r() < 0.22) { x += 0.4 + r() * 1.6; continue; }
    const sx = 0.1 + r() * 0.22, sy = 0.05 + r() * 0.09, sz = 0.1 + r() * 0.18, g = new IcosahedronGeometry(1, 1), p = g.attributes.position, ph = r() * 9;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), e = 0.6 + 0.8 * fbm(nR, vx * 2.6 + ph, vy * 2.6 + vz * 1.7 + ph, 4);
      p.setXYZ(i, vx * sx * e, Math.max(vy, -0.55) * sy * e, vz * sz * e);
    }
    g.rotateY(r() * 3); g.rotateZ((r() - 0.5) * 0.4); g.translate(x + sx, WALL_H + sy * 0.3, z0 - 0.12 + (r() - 0.5) * 0.25);
    rough.push(g.toNonIndexed()); x += sx * (0.9 + r() * 1.4);
  }
  const uvFor = (geo) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 2.4; uv[i * 2 + 1] = (p.getY(i) + p.getZ(i)) / 2.4; } geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return geo; };
  const strip = (l) => l.map((g) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; });
  const geo = uvFor(mergeGeometries(strip(list))), geoR = mergeGeometries(strip(rough)); geoR.computeVertexNormals(); uvFor(geoR);
  const mat = (col, flat) => {
    const m = new MeshStandardMaterial({ color: col, roughness: 0.93, metalness: 0, flatShading: flat });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNoise = { value: noiseTex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp;').replace('#include <project_vertex>', '#include <project_vertex>\nvSp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vSp;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 a = texture2D(uNoise, vSp.xy * 0.31 + vSp.z * 0.2), b = texture2D(uNoise, vSp.xy * 2.3 + vSp.z), c = texture2D(uNoise, vSp.xy * 9.0 + vSp.z * 3.0);
          float blk = fract(sin(floor(vSp.x / 1.9 + 0.3) * 91.7) * 4375.5);                       // each block its own tone
          diffuseColor.rgb *= (0.9 + 0.14 * a.g) * (0.93 + 0.1 * b.a) * (0.9 + 0.18 * blk) * mix(vec3(1.0), vec3(1.03, 1.0, 0.94), blk);
          diffuseColor.rgb *= 1.0 - 0.18 * smoothstep(0.7, 0.8, c.r);                            // pitting
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.84, 0.85, 0.78), smoothstep(0.6, 0.75, texture2D(uNoise, vSp.xy * 0.9 + vSp.z).b) * 0.45);  // lichen, grime
          diffuseColor.rgb *= 0.7 + 0.3 * smoothstep(0.0, 0.45, vSp.y);`);
    };
    return m;
  };
  const o = new Object3D();
  const wall = new Mesh(geo, mat(0xd4c6aa, false)), stones = new Mesh(geoR, mat(0xe0d3b8, true));
  wall.castShadow = wall.receiveShadow = stones.castShadow = stones.receiveShadow = true;
  o.add(wall, stones);
  return o;
}

// the town: flat-roofed houses of mud brick and plastered block, walls round yards, a few two-storey blocks and a
// small domed tomb; in irregular groups on the plain on both sides and far behind
export function village(U, cam) {
  const r = rng(321), list = [], cols = [];
  const tones = ['#b89e80', '#c2ad91', '#a88f74', '#cdbba0', '#9d8a73', '#d6cab6', '#b5a48d'];
  const push = (g, col) => { list.push(g); const c = new Color(col).multiplyScalar(0.85 + r() * 0.25); for (let i = 0; i < g.attributes.position.count; i++) cols.push(c.r, c.g, c.b); };
  const add = (x, z, w, d, h, rot, col) => {
    const y = heightAt(x, z, cam) - 0.5, g = new BoxGeometry(w, h + 0.5, d).toNonIndexed(); g.rotateY(rot); g.translate(x, y + (h + 0.5) / 2, z); push(g, col);
  };
  const cluster = (cx, cz, n, sx, sz) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (r() + r() - 1) * sx, z = cz + (r() + r() - 1) * sz, rot = (r() - 0.5) * 0.25;
      const w = 6 + r() * 11, d = 6 + r() * 9, h = r() < 0.2 ? 6 + r() * 2 : 3 + r() * 1.8, col = tones[Math.floor(r() * tones.length)];
      add(x, z, w, d, h, rot, col);
      if (r() < 0.6) add(x + w * 0.55, z + d * (r() - 0.5), 0.4, d * 1.3, 2.2, rot, tones[Math.floor(r() * tones.length)]);   // yard wall
      if (r() < 0.15) add(x - w * 0.2, z, w * 0.4, d * 0.4, h + 1.2, rot, '#d9d2c4');   // a stair head or water tank
    }
  };
  cluster(-260, -70, 16, 60, 30); cluster(-430, -230, 22, 90, 60); cluster(270, -60, 14, 50, 30); cluster(420, -260, 20, 90, 70);
  cluster(60, -520, 30, 220, 70); cluster(-200, -650, 18, 120, 50); cluster(330, -700, 14, 120, 50);
  cluster(-180, 40, 4, 20, 10); cluster(240, 60, 3, 18, 10);
  // a small domed tomb in the town to the left
  { const x = -330, z = -150, y = heightAt(x, z, cam); const b = new CylinderGeometry(5, 5, 7, 8).toNonIndexed(); b.translate(x, y + 3.5, z); push(b, '#c9b494');
    const d = new SphereGeometry(5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(); d.translate(x, y + 7, z); push(d, '#b9a88e'); }
  const g = mergeGeometries(list.map((q) => { q.deleteAttribute('uv'); return q; })); g.setAttribute('color', new Float32BufferAttribute(cols, 3));
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp2; varying vec3 vWn2;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp2 = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn2 = objectNormal;');
    // a lit window here and there at night
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vWp2; varying vec3 vWn2;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 q = abs(vWn2.x) > 0.5 ? vec2(vWp2.z, vWp2.y) : vec2(vWp2.x, vWp2.y);
          vec2 cell = floor(q / vec2(4.0, 3.0)); vec2 f = fract(q / vec2(4.0, 3.0));
          float on = step(0.8, fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453));
          float win = step(0.4, f.x) * step(f.x, 0.62) * step(0.35, f.y) * step(f.y, 0.65) * (1.0 - step(0.5, abs(vWn2.y)));
          totalEmissiveRadiance += vec3(1.0, 0.66, 0.32) * win * on * uLamp * 2.4; }`);
  };
  const mesh = new Mesh(g, m); mesh.receiveShadow = true;
  return mesh;
}

// trees: irregular groups of different kinds and sizes round the town and along field ditches, some alone; green
// shrubs in the field before the building
export function treeList(cam) {
  const r = rng(707), list = [], R = (a, b) => a + r() * (b - a);
  const kinds = {
    poplar: { h: [13, 22], tint: [0.19, 0.25, 0.12], wk: [0.8, 1.3] },
    elm: { h: [7, 13], tint: [0.15, 0.21, 0.09], wk: [0.8, 1.25] },
    willow: { h: [6, 10], tint: [0.22, 0.27, 0.15], wk: [1.2, 1.6], kind: 'elm' },
    mulberry: { h: [5, 8], tint: [0.17, 0.24, 0.1], wk: [1.1, 1.5], kind: 'walnut' },
  };
  const tree = (k, x, z, sc = 1) => {
    const K = kinds[k], g = R(0.8, 1.1);
    list.push({ kind: K.kind || k, x, y: heightAt(x, z, cam), z, h: R(K.h[0], K.h[1]) * sc, wk: R(K.wk[0], K.wk[1]), tint: K.tint.map((v) => v * g) });
  };
  const group = (cx, cz, n, sx, sz, mix) => {
    for (let i = 0; i < n; i++) {
      const k = mix[Math.floor(r() * mix.length)];
      tree(k, cx + (r() + r() + r() - 1.5) * sx, cz + (r() + r() + r() - 1.5) * sz);
    }
  };
  // a ragged poplar line along a ditch, broken by gaps, with a few elms in it
  const ditch = (x0, z0, x1, z1, n) => {
    for (let i = 0; i < n; i++) { if (r() < 0.25) { i += Math.floor(r() * 3); continue; } const t = i / n + R(-0.02, 0.02); tree(r() < 0.8 ? 'poplar' : 'elm', x0 + (x1 - x0) * t + R(-3, 3), z0 + (z1 - z0) * t + R(-3, 3)); }
  };
  group(-210, -40, 9, 25, 12, ['elm', 'elm', 'mulberry', 'willow']);
  group(-300, -110, 6, 14, 8, ['poplar', 'poplar', 'elm']);
  group(-470, -200, 14, 45, 20, ['elm', 'poplar', 'mulberry', 'willow']);
  group(205, -30, 7, 18, 10, ['elm', 'mulberry', 'elm']);
  group(330, -120, 11, 30, 15, ['poplar', 'elm', 'willow', 'poplar']);
  group(480, -280, 12, 40, 25, ['elm', 'mulberry', 'poplar']);
  group(-130, -420, 10, 50, 20, ['poplar', 'elm']);
  group(160, -480, 14, 70, 25, ['elm', 'poplar', 'mulberry']);
  ditch(-420, -330, -240, -360, 26); ditch(250, -380, 470, -350, 24); ditch(-90, -260, 120, -290, 14);
  for (let i = 0; i < 10; i++) tree(r() < 0.5 ? 'elm' : 'mulberry', (r() < 0.5 ? -1 : 1) * R(120, 300), R(-200, 40), R(0.7, 1.1));
  // green shrubs in the field (tamarisk, wild rose), the biggest overlapping the building's foot as in the photos
  for (const [x, z, h, wk] of [[-15, 86, 2.4, 1.6], [-21, 92, 1.6, 1.4], [-30, 112, 1.1, 1.5], [22, 116, 0.9, 1.4], [6, 96, 1.3, 1.3], [-9, 80, 1.5, 1.2], [26, 78, 1.7, 1.5], [31, 72, 1.2, 1.3], [-36, 75, 1.4, 1.5], [12, 104, 0.9, 1.2], [45, 95, 1.2, 1.4]]) {
    list.push({ kind: 'bush', x, y: heightAt(x, z, cam) - 0.2, z, h, wk, tint: [0.2, 0.27, 0.11] });
  }
  return list;
}

// low bare mountains far round the horizon (one strip; coloured by the haze in applyColors)
export function mountains(centre, radius) {
  const n = noise2(921, 64), seg = 360, pos = [], colA = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = (-110 + 220 * t) * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a);
    const big = Math.exp(-Math.pow((t - 0.62) / 0.12, 2)) + 0.6 * Math.exp(-Math.pow((t - 0.25) / 0.08, 2));
    const h = radius * 0.009 * (0.3 + 1.4 * big + 1.1 * fbm(n, t * 22, 0.5, 5)) + 22;
    const rr = radius * (1 + 0.08 * Math.sin(t * 9));
    pos.push(centre.x + dx * rr, -8, centre.z + dz * rr, centre.x + dx * rr, h, centre.z + dz * rr);
    const sh = 0.8 + 0.4 * (fbm(n, t * 60, 7.5, 3) - 0.5) * 2, snow = h > radius * 0.022 ? 1.4 : 1;
    colA.push(1, 1, 1, sh * snow, sh * snow, sh * snow);
    if (i < seg) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(colA, 3)); g.setIndex(idx);
  const m = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide, color: 0xffffff });
  return { mesh: new Mesh(g, m), mat: m };
}
