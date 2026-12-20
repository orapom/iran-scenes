// Rock on the red slope and the beach. Blocks: angular slabs of iron-oxide red, maroon, purple-grey and ochre rock
// that broke off the beds above, half buried in the soil where they came to rest, a few long ribs of bedrock breaking
// through the slope; white salt crusts in their cracks and hollows. Cobbles: clusters of dark basalt-grey stones rolled
// out at the slope foot and sorted into a band along the waterline. Chips and grit of every colour on the aprons.
// Each kind is a few displaced, smooth-shaded meshes (a sphere cut by soft planes, then worn by noise), instanced,
// tilted to the ground and sunk into it, darkened at the foot where soil and grit are piled against it.
import { CylinderGeometry, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Vector3, Quaternion, Float32BufferAttribute } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2, fbm2 } from './noise.js';

// a stone: a sphere cut by a few soft planes (beds and joints) into a slab, then worn by noise; aCav marks the
// hollows and cracks (where salt crusts and dust lie)
function stoneGeo(seed, detail, { cuts = 5, flatTop = true, worn = 0.12, crack = 0.05 } = {}) {
  const g = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position, n = simplex2(seed), n2 = simplex2(seed + 5);
  let s = seed * 7919; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const planes = [];
  for (let i = 0; i < cuts; i++) {
    const a = r() * 6.28, b = (r() - 0.5) * 1.6, nx = Math.cos(a) * Math.cos(b), ny = Math.sin(b), nz = Math.sin(a) * Math.cos(b);
    planes.push([nx, ny, nz, 0.3 + r() * 0.24]);
  }
  if (flatTop) planes.push([(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5, 0.32 + r() * 0.18].map((v, i, a) => i < 3 ? v / Math.hypot(a[0], a[1], a[2]) : v), [0, -1, 0, 0.4]);
  const cav = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    for (const [nx, ny, nz, d] of planes) {                                       // soft cut: the edge stays a little rounded
      const e = x * nx + y * ny + z * nz - d;
      if (e > 0) { const k = e - 0.014 * (1 - Math.exp(-e / 0.014)); x -= nx * k; y -= ny * k; z -= nz * k; }
    }
    // wear: broad lumps, finer pitting, and a few sharp cracks along joints
    const w = fbm2(n, x * 1.6 + z * 0.3, y * 1.6 + z * 1.1, 4) * worn;
    const cq = Math.abs(n2(x * 2.2 + y * 0.7, z * 2.2 - y * 0.5));
    const ck = crack * Math.max(0, 1 - cq / 0.12);
    const L = Math.hypot(x, y, z) || 1, f = 1 + w - ck;
    x += (x / L) * (f - 1) * L; y += (y / L) * (f - 1) * L; z += (z / L) * (f - 1) * L;
    p.setXYZ(i, x, y, z);
    cav[i] = Math.min(1, Math.max(0, -w / worn * 0.6 + ck / Math.max(1e-4, crack) * 0.8));
  }
  g.setAttribute('aCav', new Float32BufferAttribute(cav, 1));
  g.computeVertexNormals();                                                        // indexed: smooth shading
  g.computeBoundingSphere();
  return g;
}

function material(U, tex) {
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.uNight; sh.uniforms.uGlow = U.uGlow; sh.uniforms.uTime = U.uTime; sh.uniforms.uDetail = U.uDetail;
    sh.uniforms.uDetailN = { value: tex.normal };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCav; varying float vCav; varying float vFoot; varying vec3 vWp; varying vec3 vOp; varying vec3 vWn;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCav = aCav; vFoot = position.y; vOp = position;
        vWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
        vWn = normalize(mat3(modelMatrix * instanceMatrix) * normal);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vCav; varying float vFoot; varying vec3 vWp; varying vec3 vOp; varying vec3 vWn;
        uniform float uNight, uGlow, uTime; uniform sampler2D uDetail, uDetailN; float gSalt;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          // the stone's own grain and mottling (in its own space, so each block keeps its pattern), beds across it
          vec3 an = abs(normalize(vWn));
          vec2 uv = an.y > 0.6 ? vWp.xz : (an.x > an.z ? vWp.zy : vWp.xy);
          vec4 t1 = texture2D(uDetail, uv * 0.22);
          vec4 t2 = texture2D(uDetail, uv * 0.8 + 0.37);
          vec3 c = diffuseColor.rgb;
          c *= 0.82 + 0.34 * t1.a + 0.1 * (t2.r - 0.5);
          c = mix(c, c * vec3(0.8, 0.76, 0.88), smoothstep(0.55, 0.8, t2.a) * 0.5);     // purple-grey patches
          c = mix(c, c * vec3(1.2, 1.0, 0.75), smoothstep(0.62, 0.85, t1.r) * 0.3);      // ochre stain
          // pitted: small cavities with dark iron grit lodged in them, pale flecks of salt (n18)
          vec4 t3 = texture2D(uDetail, uv * 2.6 + 0.53);
          c = mix(c, vec3(0.13, 0.09, 0.09), smoothstep(0.64, 0.74, t3.b) * 0.65);
          c = mix(c, vec3(0.8, 0.74, 0.7), smoothstep(0.74, 0.8, t3.g) * 0.35);
          c *= 0.9 + 0.2 * fract(sin(floor(vOp.y * 6.0 + t1.r * 1.5) * 12.9898) * 43758.5);  // beds
          // salt and dust in the cracks and hollows, a little on the tops
          gSalt = clamp(smoothstep(0.3, 0.75, vCav + (t2.r - 0.5) * 0.5) * 0.8 + smoothstep(0.9, 0.99, an.y) * smoothstep(0.68, 0.8, t1.a) * 0.35, 0.0, 1.0);
          c = mix(c, vec3(0.82, 0.79, 0.75), gSalt * 0.75);
          c *= mix(0.42, 1.0, smoothstep(-0.55, 0.2, vFoot));                             // soil and grit piled at the foot
          diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))), 0.8 * uNight);  // colour fades by moonlight
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.97, gSalt);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 an2 = abs(vWn); vec3 dn = texture2D(uDetailN, (an2.y > 0.6 ? vWp.xz : (an2.x > an2.z ? vWp.zy : vWp.xy)) * 0.7 + 0.2).xyz * 2.0 - 1.0;
          vec3 Tv = normalize(cross(normal, vec3(0.0, 0.0, 1.0)) + 1e-4), Bv = cross(normal, Tv);
          normal = normalize(normal + (dn.x * Tv + dn.y * Bv) * 0.3);
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // stones at the waterline: the sea sparkle flares round them as each wave washes over, then fades
        if (uGlow > 0.001 && vWp.y < 0.4) {
          float ph = uTime * 0.88 + vWp.z * 0.045 + texture2D(uDetail, vec2(-vWp.z * 0.004, 0.31)).a * 6.0;
          float wave = floor((ph - 1.5708) / 6.2832), tS = (ph - 1.5708 - wave * 6.2832) / 0.88;
          float low = smoothstep(0.34, 0.08, vWp.y) * smoothstep(-0.4, 0.15, vFoot) * (1.0 - smoothstep(0.35, 0.8, vFoot));
          float h = fract(sin(floor(vWp.x * 3.0) * 12.9898 + floor(vWp.z * 3.0) * 78.233 + wave * 3.1) * 43758.5);
          float wash = exp(-max(0.0, tS - 0.8) / 0.9);
          totalEmissiveRadiance += vec3(0.03, 0.32, 1.0) * uGlow * low * wash * step(0.45, h) * 0.8;
          vec3 q = vWp * 26.0; vec3 cq = floor(q);
          float hs = fract(sin(dot(cq, vec3(127.1, 311.7, 74.7)) + wave * 5.3) * 43758.5);
          float dot1 = smoothstep(0.45, 0.1, length(fract(q) - 0.5));
          float life = exp(-max(0.0, tS - 0.5) / (0.8 + 2.5 * fract(hs * 17.3)));
          totalEmissiveRadiance += vec3(0.12, 0.55, 1.0) * uGlow * smoothstep(0.32, 0.1, vWp.y) * step(0.86, hs) * dot1 * life * (0.7 + 0.3 * sin(uTime * 11.0 + hs * 50.0)) * 3.0;
        }`);
  };
  m.customProgramCacheKey = () => 'hormuz-rock2';
  return m;
}

export function rocks(K, U, V, tex) {
  const mat = material(U, tex);
  const group = [];
  const o = new Object3D(), c = new Color(), o2 = {}, up = new Vector3(0, 1, 0), nrm = new Vector3(), q = new Quaternion(), qy = new Quaternion();
  const hex = (h) => new Color(h);
  // the rock colours, measured off the photos (x62, n18, x16): iron-oxide red, crimson, maroon, purple-grey, ochre, grey
  const RED = ['#9a3426', '#8a2c22', '#a8402c', '#7a2620'].map(hex), MAROON = ['#6a2a24', '#5c2a2a'].map(hex);
  const PURPLE = ['#6a5258', '#5c4a50', '#7a6262'].map(hex), OCHRE = ['#b0683a', '#a8703e'].map(hex), GREY = ['#7a7470', '#5e5a58'].map(hex);
  const BASALT = ['#56504c', '#4a4644', '#625a54', '#6e625a', '#3e3a38'].map(hex);
  let s = 99; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const rockCol = () => { const k = r(); return k < 0.42 ? pick(RED) : k < 0.62 ? pick(MAROON) : k < 0.86 ? pick(PURPLE) : k < 0.9 ? pick(OCHRE) : pick(GREY); };
  const at = (s0, d) => { let x = 0; const z = -s0; for (let it = 0; it < 4; it++) x += d - K.dist(x, z); return x; };
  const grad = (x, z) => { const e = 0.6; return [(K.land(x + e, z) - K.land(x - e, z)) / (2 * e), (K.land(x, z + e) - K.land(x, z - e)) / (2 * e)]; };

  // place one instance: tilt it to the ground (partly), set it on the lowest point under it and sink it in
  function seat(mesh, k, x, z, sx, sy, sz, sink, tiltK, tint) {
    const [gx, gz] = grad(x, z);
    nrm.set(-gx, 1, -gz).normalize();
    q.setFromUnitVectors(up, nrm.lerp(up, 1 - tiltK).normalize());
    qy.setFromAxisAngle(up, r() * 6.28);
    o.quaternion.copy(q).multiply(qy);
    const R = Math.max(sx, sz) * 0.8;
    let yMin = K.land(x, z, o2);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; yMin = Math.min(yMin, K.land(x + Math.cos(a) * R, z + Math.sin(a) * R)); }
    o.position.set(x, yMin + sy * (0.4 - sink * 0.9), z);                          // the base on the lowest ground under it, then sunk
    o.scale.set(sx, sy, sz); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); mesh.setColorAt(k, tint);
  }
  function scatter(geo, N, place, { shadow = true } = {}) {
    const mesh = new InstancedMesh(geo, mat, N);
    let k = 0;
    for (let tries = 0; tries < N * 30 && k < N; tries++) {
      const p = place(); if (!p) continue;
      const near = Math.hypot(p.x - V.x, p.z - V.z);
      if ((near < 2.2 && p.size > 0.09) || near < 1.0 || (near < 12 && p.size > 0.2 + near * 0.06)) continue;          // keep our feet clear; no block fills the view
      const fl = p.flat ?? 0.55;
      seat(mesh, k, p.x, p.z, p.size * (0.85 + r() * 0.5), p.size * fl, p.size * (0.85 + r() * 0.5), p.sink ?? 0.35, p.tilt ?? 0.6, p.tint);
      k++;
    }
    mesh.count = k; mesh.castShadow = shadow; mesh.receiveShadow = true;
    group.push(mesh);
    return mesh;
  }
  const slope = (x, z) => Math.hypot(...grad(x, z));

  // blocks: fewer, bigger, half buried on the slope and its aprons, a few rolled onto the upper beach
  // fractured: many hard cuts (joints and beds) leave flat faces meeting at sharp, slightly chipped edges (n10)
  const blockGeos = [stoneGeo(71, 3, { cuts: 10, worn: 0.035, crack: 0.08 }), stoneGeo(83, 3, { cuts: 9, worn: 0.04, crack: 0.07 }), stoneGeo(97, 3, { cuts: 11, worn: 0.03, crack: 0.09 })];
  for (const geo of blockGeos) {
    scatter(geo, 64, () => {
      const s0 = -30 + Math.pow(r(), 1.4) * 420, bw = K.beachW(s0), roll = r();
      const d = roll < 0.12 ? bw - 4 + r() * 5 : bw + Math.pow(r(), 1.2) * 28;
      const x = at(s0, d), z = -s0;
      if (slope(x, z) > 1.3) return null;
      const size = roll < 0.12 ? 0.4 + Math.pow(r(), 2) * 0.7 : 0.6 + Math.pow(r(), 1.7) * 2.8;
      c.copy(rockCol()).multiplyScalar(0.85 + r() * 0.3);
      return { x, z, size, tint: c, flat: 0.5 + r() * 0.35, sink: 0.25 + r() * 0.15, tilt: 0.7 };
    });
  }
  // ribs of bedrock breaking through the slope: long, low, dipping slabs, mostly maroon and purple-grey
  const ribGeo = stoneGeo(131, 3, { cuts: 8, worn: 0.05, crack: 0.09 });
  {
    const mesh = new InstancedMesh(ribGeo, mat, 40); let k = 0;
    for (let tries = 0; tries < 1200 && k < 40; tries++) {
      const s0 = -20 + r() * 300, bw = K.beachW(s0), d = bw + 3 + r() * 34, x = at(s0, d), z = -s0;
      if (Math.hypot(x - V.x, z - V.z) < 14 || slope(x, z) > 1.1) continue;
      const L = 3 + r() * 7;
      c.copy(r() < 0.5 ? pick(MAROON) : r() < 0.6 ? pick(PURPLE) : pick(RED)).multiplyScalar(0.8 + r() * 0.3);
      seat(mesh, k++, x, z, L, 0.7 + r() * 1.3, L * (0.35 + r() * 0.25), 0.5, 0.85, c);
    }
    mesh.count = k; mesh.castShadow = mesh.receiveShadow = true; group.push(mesh);
  }
  // round us on the slope: stones small at our feet, a few half a metre or more further off
  const midGeos = [stoneGeo(151, 2, { cuts: 9, worn: 0.04 }), stoneGeo(163, 2, { cuts: 10, worn: 0.03 })];
  for (const geo of midGeos) {
    scatter(geo, 220, () => {
      const a = V.yaw * Math.PI / 180 + (r() - 0.5) * 2.2, R = 3 + Math.pow(r(), 1.2) * 50;
      const x = V.x + Math.sin(a) * R, z = V.z - Math.cos(a) * R;
      K.land(x, z, o2); if (o2.d < K.beachW(-z) - 1 || slope(x, z) > 1.0) return null;
      c.copy(rockCol()).multiplyScalar(0.8 + r() * 0.3);
      return { x, z, size: 0.1 + Math.pow(r(), 2.4) * 0.8 * Math.min(1, R / 10), tint: c, flat: 0.5 + r() * 0.3, sink: 0.4 };
    });
  }
  // chips and grit on the aprons and the upper beach
  const chipGeo = stoneGeo(113, 0, { worn: 0.15, crack: 0 });
  scatter(chipGeo, 2400, () => {
    const s0 = -25 + Math.pow(r(), 2.2) * 220, bw = K.beachW(s0);
    const d = bw - 5 + r() * 26;
    const x = at(s0, d), z = -s0;
    c.copy(rockCol()).multiplyScalar(0.75 + r() * 0.35);
    return { x, z, size: 0.04 + Math.pow(r(), 2.5) * 0.22, tint: c, sink: 0.3, flat: 0.6 };
  }, { shadow: false });
  // rubble over the whole slope round us: chips and stones of every colour, denser in the gullies' fans
  scatter(chipGeo, 3200, () => {
    const a = V.yaw * Math.PI / 180 + (r() - 0.5) * 2.4, R = 2.5 + Math.pow(r(), 1.5) * 70;
    const x = V.x + Math.sin(a) * R, z = V.z - Math.cos(a) * R;
    K.land(x, z, o2); if (o2.d < K.beachW(-z) - 2 || (o2.gully < 0.4 && r() < 0.35)) return null;
    c.copy(rockCol()).multiplyScalar(0.7 + r() * 0.4);
    return { x, z, size: 0.04 + Math.pow(r(), 2.2) * 0.3 * Math.min(1, 0.4 + R / 20), tint: c, sink: 0.35, flat: 0.6 };
  }, { shadow: false });
  // grit at our feet: a dense litter of chips, clods and pebbles a few cm across (x62 foreground, n10)
  scatter(chipGeo, 2600, () => {
    const a = V.yaw * Math.PI / 180 + (r() - 0.5) * 2.2, R = 1.1 + Math.pow(r(), 1.3) * 16;
    const x = V.x + Math.sin(a) * R, z = V.z - Math.cos(a) * R;
    K.land(x, z, o2); if (o2.d < K.beachW(-z) - 1) return null;
    c.copy(r() < 0.75 ? pick(RED) : rockCol()).multiplyScalar(0.6 + r() * 0.5);
    return { x, z, size: 0.04 + Math.pow(r(), 2.2) * 0.16, tint: c, sink: 0.15, flat: 0.65, tilt: 0.9 };
  }, { shadow: false });
  // basalt cobbles: clusters spilled out at the slope foot onto the beach (x62, the dark patch below the slope)
  const cobGeo = stoneGeo(141, 1, { cuts: 3, flatTop: false, worn: 0.08, crack: 0 });
  {
    const C = []; for (let i = 0; i < 9; i++) C.push([-10 + Math.pow(r(), 1.3) * 260, r()]);
    scatter(cobGeo, 700, () => {
      const [cs, cr] = C[Math.floor(r() * C.length)], bw = K.beachW(cs);
      const s0 = cs + (r() - 0.5) * (10 + cr * 14), d = bw - 2 - Math.pow(r(), 1.5) * (4 + cr * 6) + (r() - 0.5) * 3;
      const x = at(s0, d), z = -s0;
      c.copy(pick(BASALT)).lerp(pick(PURPLE), r() * 0.3).multiplyScalar(0.8 + r() * 0.4);
      return { x, z, size: 0.06 + Math.pow(r(), 2.2) * 0.34, tint: c, sink: 0.4, flat: 0.5, tilt: 0.8 };
    });
  }
  // the cobble band along the waterline: dark, wet, rounded, sorted by the waves
  const cobSmall = stoneGeo(142, 0, { cuts: 3, flatTop: false, worn: 0.1, crack: 0 });
  scatter(cobSmall, 4600, () => {
    const s0 = -30 + Math.pow(r(), 1.8) * 260;
    const d = 0.4 + Math.pow(r(), 0.9) * (5.6 + 1.6 * Math.sin(s0 * 0.05)) + 0.6 * Math.sin(s0 * 0.07);
    const x = at(s0, d), z = -s0;
    c.copy(pick(BASALT)).lerp(pick(RED), r() * 0.25).multiplyScalar(0.7 + r() * 0.5);
    return { x, z, size: 0.04 + Math.pow(r(), 2.2) * 0.16, tint: c, sink: 0.45, flat: 0.6, tilt: 0.9 };
  }, { shadow: false });
  // stones at the waterline itself, in the swash (they light up by night)
  scatter(cobGeo, 260, () => {
    const s0 = -30 + Math.pow(r(), 1.6) * 160;
    const d = -0.4 + Math.pow(r(), 1.2) * 2.2;
    const x = at(s0, d), z = -s0;
    c.copy(pick(BASALT)).lerp(pick(RED), r() * 0.4).multiplyScalar(0.8 + r() * 0.5);
    return { x, z, size: 0.08 + Math.pow(r(), 2.4) * 0.3, tint: c, sink: 0.4, flat: 0.6 };
  });
  // shelves of dark rock at the headland's foot, running out into the surf and pinching the beach into pockets
  // (x62: the dark flats under the ochre hill; n20: a platform and boulders standing in the shallows)
  {
    const N = 60, mesh = new InstancedMesh(ribGeo, mat, N); let k = 0;
    const DARK = ['#4a3c36', '#3e3430', '#5a4438', '#54403a'].map(hex);
    for (const [s0, n, reach] of [[520, 10, 22], [585, 14, 30], [650, 12, 26], [700, 12, 34], [745, 10, 24]]) {
      for (let i = 0; i < n && k < N; i++) {
        const t = r(), d = 6 - t * reach + (r() - 0.5) * 3, ss = s0 + (r() - 0.5) * (8 + 10 * t);
        const x = at(ss, d), z = -ss, L = (2.5 + r() * 5) * (1 - 0.5 * t);
        c.copy(pick(DARK)).lerp(pick(MAROON), r() * 0.4).multiplyScalar(0.8 + r() * 0.3);
        seat(mesh, k++, x, z, L, 0.6 + r() * 1.1, L * (0.4 + r() * 0.3), 0.45, 0.3, c);
      }
    }
    mesh.count = k; mesh.castShadow = mesh.receiveShadow = true; group.push(mesh);
  }
  // the lone pinnacle on the headland's seaward ridge (x62, x42): a column of dark rock ~26 m tall, a third as wide,
  // fluted and jointed, swelling a little under a rounded cap
  {
    const g = mergeVertices(new CylinderGeometry(1, 1, 1, 18, 16, false).deleteAttribute('normal').deleteAttribute('uv'));
    const p = g.attributes.position, n = simplex2(707), cav = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + 0.5, z = p.getZ(i), a = Math.atan2(z, x);
      const prof = 0.78 + 0.22 * Math.sin(y * 2.6 + 0.4) - 0.1 * y + 0.25 * Math.max(0, 0.25 - y) * 4;      // wider foot, a waist, a swelling head
      const flute = 1 + 0.12 * fbm2(n, a * 2.2, y * 3.0, 3) - 0.06 * Math.abs(Math.sin(a * 3.0));
      let R = prof * flute, yy = y;
      if (y > 0.92) { const t = (y - 0.92) / 0.08; R *= Math.sqrt(Math.max(0, 1 - t * t)); }               // rounded cap
      p.setXYZ(i, x * R, yy - 0.5, z * R); cav[i] = Math.max(0, 1 - flute) * 4;
    }
    g.setAttribute('aCav', new Float32BufferAttribute(cav, 1)); g.computeVertexNormals();
    const mesh = new InstancedMesh(g, mat, 1);
    const S = K.SPIRE; let best = -1e9, x = 0, z = -S.s;
    for (let d = 22; d < 30; d += 2) { const xx = at(S.s, d), yy = K.land(xx, z); if (yy > best) { best = yy; x = xx; } }   // on the ridge crest
    let y = 1e9; for (let i = 0; i < 8; i++) { const a = i * 0.785; y = Math.min(y, K.land(x + Math.cos(a) * 4, z + Math.sin(a) * 4)); }
    o.position.set(x, y + 13, z); o.rotation.set(0.04, 0.6, -0.05); o.scale.set(4.6, 34, 4.0); o.updateMatrix();
    mesh.setMatrixAt(0, o.matrix); mesh.setColorAt(0, new Color('#5e4a40'));
    mesh.castShadow = mesh.receiveShadow = true; group.push(mesh);
  }
  return group;
}
