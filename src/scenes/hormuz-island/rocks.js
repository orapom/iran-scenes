// Fallen rock: angular blocks of red ochre, maroon, buff and grey-white salt rock that have broken off the slope along
// their beds and joints, lying on the rubble aprons and on ledges, a few rolled down onto the beach; a scatter of
// smaller chips and gravel on the aprons; and the band of dark, wet shingle the waves sort along the waterline.
// Each kind is one low-poly shape with flat facets, instanced, turned, squashed and tinted; each block sits in the
// ground and is darkened towards its foot (the contact shadow of the sand and grit piled against it).
import { IcosahedronGeometry, DodecahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color } from 'three';
import { simplex2 } from './noise.js';

// a block: a rough polyhedron cut by a few flat planes (bedding and joints), so it has sharp edges and flat faces
function blockGeo(seed, detail = 1) {
  const g = (detail ? new IcosahedronGeometry(1, detail) : new DodecahedronGeometry(1, 0)).toNonIndexed();
  const p = g.attributes.position, n = simplex2(seed);
  let s = seed * 7919; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const cuts = [];
  for (let i = 0; i < 5; i++) {
    const a = r() * 6.28, b = (r() - 0.5) * 2.6, nx = Math.cos(a) * Math.cos(b), ny = Math.sin(b), nz = Math.sin(a) * Math.cos(b);
    cuts.push([nx, ny, nz, 0.55 + r() * 0.35]);
  }
  cuts.push([0, 1, 0, 0.5 + r() * 0.2], [0, -1, 0, 0.45]);                         // flat top and bottom (the beds)
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.18 * n(x * 1.7 + z, y * 1.7);
    x *= k; y *= k; z *= k;
    for (const [nx, ny, nz, d] of cuts) {                                            // push the point back onto each cut plane
      const e = x * nx + y * ny + z * nz - d;
      if (e > 0) { x -= nx * e; y -= ny * e; z -= nz * e; }
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();                                                          // non-indexed: flat facets
  return g;
}

function material(U) {
  const m = new MeshStandardMaterial({ roughness: 0.88, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.uNight; sh.uniforms.uGlow = U.uGlow; sh.uniforms.uTime = U.uTime; sh.uniforms.uDetail = U.uDetail;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vFoot; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFoot = position.y; vWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFoot; varying vec3 vWp; uniform float uNight, uGlow, uTime; uniform sampler2D uDetail;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // stones at the waterline: the sea sparkle flares round them as each wave washes over, then fades
        if (uGlow > 0.001 && vWp.y < 0.4) {
          float ph = uTime * 0.88 + vWp.z * 0.045 + texture2D(uDetail, vec2(-vWp.z * 0.004, 0.31)).a * 6.0;
          float wave = floor((ph - 1.5708) / 6.2832), tS = (ph - 1.5708 - wave * 6.2832) / 0.88;
          float low = smoothstep(0.34, 0.08, vWp.y) * smoothstep(-0.4, 0.15, vFoot) * (1.0 - smoothstep(0.35, 0.8, vFoot));
          float h = fract(sin(floor(vWp.x * 3.0) * 12.9898 + floor(vWp.z * 3.0) * 78.233 + wave * 3.1) * 43758.5);
          float wash = exp(-max(0.0, tS - 0.8) / 0.9);
          totalEmissiveRadiance += vec3(0.03, 0.32, 1.0) * uGlow * low * wash * step(0.45, h) * 0.8;
          // sparks: single cells flashing in the film of water round the stone, lingering a few seconds after the wave
          vec3 q = vWp * 26.0; vec3 cq = floor(q);
          float hs = fract(sin(dot(cq, vec3(127.1, 311.7, 74.7)) + wave * 5.3) * 43758.5);
          float dot1 = smoothstep(0.45, 0.1, length(fract(q) - 0.5));
          float life = exp(-max(0.0, tS - 0.5) / (0.8 + 2.5 * fract(hs * 17.3)));
          totalEmissiveRadiance += vec3(0.12, 0.55, 1.0) * uGlow * smoothstep(0.32, 0.1, vWp.y) * step(0.86, hs) * dot1 * life * (0.7 + 0.3 * sin(uTime * 11.0 + hs * 50.0)) * 3.0;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(-0.55, 0.15, vFoot));          // grit piled at the foot, in its shadow
        diffuseColor.rgb *= 0.92 + 0.16 * fract(sin(dot(floor(vFoot * 9.0), 12.9898)) * 43758.5);   // beds in the block
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.8 * uNight);   // colour fades by moonlight`);
  };
  m.customProgramCacheKey = () => 'hormuz-rock';
  return m;
}

export function rocks(K, U, V = { x: -1.5, z: 0 }) {
  const mat = material(U);
  const group = [];
  const o = new Object3D(), c = new Color(), o2 = {}, wet = new Color('#231b19');
  const pal = ['#8e3022', '#a33326', '#6a2622', '#7c4a3e', '#b0a090', '#8a3a2a', '#5a2a24', '#b4503a', '#9a7a58', '#d2cbc0', '#5c4a48']
    .map((h) => new Color(h));
  let s = 99; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // find x for an inland distance d at a distance s along the shore (the shore runs nearly along -z here)
  const at = (s0, d) => { let x = 0; const z = -s0; for (let it = 0; it < 4; it++) x += d - K.dist(x, z); return x; };
  const slope = (x, z) => { const e = 0.8, a = K.land(x + e, z), b = K.land(x - e, z), c2 = K.land(x, z + e), d = K.land(x, z - e); return Math.hypot(a - b, c2 - d) / (2 * e); };

  function scatter(geo, N, pick) {
    const mesh = new InstancedMesh(geo, mat, N);
    let k = 0;
    for (let tries = 0; tries < N * 30 && k < N; tries++) {
      const p = pick(); if (!p) continue;
      const { x, z, size, tint, sink = 0.35, flat = 0.7 } = p;
      const near = Math.hypot(x - V.x, z - V.z);
      if (near < 2.5 || (near < 14 && size > 0.25 + near * 0.04)) continue;           // keep our feet clear; no boulder fills the view                                     // keep our feet clear
      const y = K.land(x, z, o2);
      o.position.set(x, y - size * flat * sink, z);
      o.rotation.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5);
      o.scale.set(size * (0.8 + r() * 0.6), size * flat * (0.7 + r() * 0.5), size * (0.8 + r() * 0.6));
      o.updateMatrix(); mesh.setMatrixAt(k, o.matrix);
      mesh.setColorAt(k, tint); k++;
    }
    mesh.count = k; mesh.castShadow = mesh.receiveShadow = true;
    group.push(mesh);
  }

  // blocks: on the aprons and the lower ledges, thinning out ahead; the biggest a few metres across
  for (const seed of [71, 83, 97]) {
    scatter(blockGeo(seed, 1), 260, () => {
      const s0 = -20 + Math.pow(r(), 1.5) * 560, bw = K.beachW(s0), roll = r();
      const d = roll < 0.12 ? 2 + r() * bw : bw - 1 + Math.pow(r(), 1.4) * 22;
      const x = at(s0, d), z = -s0; K.land(x, z, o2);
      if (slope(x, z) > 1.1) return null;                                             // nothing rests on the steep risers
      const up = Math.max(0, d - bw - 4) / 18, size = roll < 0.12 ? 0.15 + Math.pow(r(), 3) * 0.5 : (0.2 + Math.pow(r(), 2.8) * 1.5) * (1 - 0.5 * up);
      let pi = Math.floor(r() * pal.length); if ((pi === 4 || pi === 9) && r() < 0.7) pi = 2;   // few pale salt blocks
      c.copy(pal[pi]).multiplyScalar(0.8 + r() * 0.35);
      return { x, z, size, tint: c, flat: 0.55 + r() * 0.35 };
    });
  }
  // chips and gravel on the aprons and the upper beach, close to us
  scatter(blockGeo(113, 0), 2600, () => {
    const s0 = -25 + Math.pow(r(), 2.2) * 200, bw = K.beachW(s0);
    const d = bw - 6 + r() * 14;
    const x = at(s0, d), z = -s0;
    c.copy(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.75 + r() * 0.4);
    return { x, z, size: 0.04 + Math.pow(r(), 2.5) * 0.28, tint: c, sink: 0.3 };
  });
  // round us on the slope: fallen blocks and rubble of every colour, small at our feet, a few half a metre or more
  for (const seed of [151, 163]) {
    scatter(blockGeo(seed, 1), 160, () => {
      const a = (V.yaw || 0) * Math.PI / 180 + (r() - 0.5) * 2.4, R = 3 + Math.pow(r(), 1.3) * 45;
      const x = V.x + Math.sin(a) * R, z = V.z - Math.cos(a) * R;
      K.land(x, z, o2); if (o2.d < K.beachW(-z) - 2 || slope(x, z) > 1.0) return null;
      c.copy(pal[Math.floor(r() * 9) % 9 === 4 ? 0 : Math.floor(r() * 9)]).multiplyScalar(0.75 + r() * 0.35);   // mostly red rock near us
      return { x, z, size: 0.08 + Math.pow(r(), 2.6) * 0.9 * Math.min(1, R / 12), tint: c, flat: 0.5 + r() * 0.4 };
    });
  }
  scatter(blockGeo(173, 0), 1800, () => {
    const a = (V.yaw || 0) * Math.PI / 180 + (r() - 0.5) * 2.6, R = 2 + Math.pow(r(), 1.6) * 30;
    const x = V.x + Math.sin(a) * R, z = V.z - Math.cos(a) * R;
    K.land(x, z, o2); if (o2.d < K.beachW(-z) - 3) return null;
    c.copy(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.7 + r() * 0.45);
    return { x, z, size: 0.03 + Math.pow(r(), 2.5) * 0.14, tint: c, sink: 0.3 };
  });
  // the shingle band: dark grey and black pebbles, wet and sorted along the waterline
  scatter(blockGeo(127, 0), 5000, () => {
    const s0 = -30 + Math.pow(r(), 2.0) * 220;
    const d = 0.6 + Math.pow(r(), 0.8) * 4.6 + 0.6 * Math.sin(s0 * 0.07);
    const x = at(s0, d), z = -s0;
    c.copy(wet).lerp(pal[Math.floor(r() * pal.length)], r() * 0.35).multiplyScalar(0.8 + r() * 0.6);
    return { x, z, size: 0.03 + Math.pow(r(), 2.2) * 0.12, tint: c, sink: 0.45, flat: 0.55 };
  });
  // stones at the waterline itself, in the swash: rounded cobbles of dark rock and red ochre the waves wash round
  scatter(blockGeo(181, 0), 260, () => {
    const s0 = -30 + Math.pow(r(), 1.6) * 160;
    const d = -0.4 + Math.pow(r(), 1.2) * 2.2;
    const x = at(s0, d), z = -s0;
    c.copy(wet).lerp(pal[Math.floor(r() * pal.length)], r() * 0.5).multiplyScalar(0.8 + r() * 0.6);
    return { x, z, size: 0.08 + Math.pow(r(), 2.4) * 0.32, tint: c, sink: 0.4, flat: 0.6 };
  });
  return group;
}
