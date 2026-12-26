// Rock on the red slope and the beach. Blocks: angular slabs of iron-oxide red, maroon, purple-grey and ochre rock
// that broke off the beds above, half buried in the soil where they came to rest, a few long ribs of bedrock breaking
// through the slope; white salt crusts in their cracks and hollows. Cobbles: clusters of dark basalt-grey stones rolled
// out at the slope foot and sorted into a band along the waterline. Chips and grit of every colour on the aprons.
// Each kind is a few displaced, smooth-shaded meshes (a sphere cut by soft planes, then worn by noise), instanced,
// tilted to the ground and sunk into it, darkened at the foot where soil and grit are piled against it.
import { Group, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Vector3, Quaternion, Float32BufferAttribute } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2, fbm2 } from './noise.js';
import { SHELVES } from './terrain.js';
import { detailTextures } from './textures.js';
import { inCells } from '../../lib/cells.js';

// a stone: a sphere cut by a few soft planes (beds and joints) into a slab, then worn by noise; aCav marks the
// hollows and cracks (where salt crusts and dust lie)
export const meta = {
  id: 'hormuz-island/rocks', name: { fa: 'سنگ‌ها و قلوه‌سنگ‌ها', en: 'Rocks, scree and cobbles' }, kind: 'prop', place: 'hormuz-island', made: 'code',
  size: { w: 6.5, d: 3, h: 1.6 }, sources: ['places/hormuz-island/NOTES.md#rocks'], budget: { tris: 330000 },
};

export function stoneGeo(seed, detail, { cuts = 5, flatTop = true, worn = 0.12, crack = 0.05, facets = false } = {}) {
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
  if (facets) { const f = g.toNonIndexed(); f.computeVertexNormals(); f.computeBoundingSphere(); return f; }   // small broken stones: every face flat
  g.computeVertexNormals();                                                        // indexed: smooth shading
  g.computeBoundingSphere();
  return g;
}

export function stoneMaterial(U, tex) {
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
          float h = texture2D(uDetail, vec2(vWp.x + vWp.y, vWp.z) * 0.35 + wave * 0.31).r;
          float low = smoothstep(0.2 + 0.12 * h, 0.0, vWp.y) * step(-0.05, vWp.y);
          float wash = exp(-max(0.0, tS - 0.8) / 0.9);
          totalEmissiveRadiance += vec3(0.03, 0.32, 1.0) * uGlow * low * wash * smoothstep(0.42, 0.7, h) * 0.55;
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

export function rocks(K, paint, U, V, tex) {
  const mat = stoneMaterial(U, tex), group = [];
  const o = new Object3D(), c = new Color(), g0 = new Color(), o2 = {}, mt = [0, 0, 0, 0], up = new Vector3(0, 1, 0), nrm = new Vector3(), q = new Quaternion(), qy = new Quaternion();
  const hex = (h) => new Color(h), BASALT = ['#5d5049', '#4a413c', '#6a5a50', '#7a665a', '#3e3834'].map(hex), DARK = ['#4a3c36', '#3e3430', '#5a4438', '#54403a'].map(hex);
  const RED = ['#9c5c50', '#8c5044', '#a86a5a', '#7e4a42'].map(hex), PURPLE = ['#7a625e', '#675452', '#8c766e'].map(hex);
  let s = 99; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  // the point d metres inland of the south shore's waterline at e metres east: scene [x, z]
  const at = (e, d) => { let x = 60; for (let i = 0; i < 6; i++) x += Math.max(-60, Math.min(60, K.dist(x, -e) - d)); return [x, -e]; };
  const grad = (x, z) => { const e = 0.6; return [(K.land(x + e, z, o2, 0.5) - K.land(x - e, z, o2, 0.5)) / (2 * e), (K.land(x, z + e, o2, 0.5) - K.land(x, z - e, o2, 0.5)) / (2 * e)]; };
  // a rock takes after the ground it broke from: that colour, darker and greyer where it is fresh
  const groundCol = (x, z, k) => { const y = K.land(x, z, o2); paint(o2, y, 0.75, g0, mt); return c.copy(g0).lerp(pick(r() < 0.55 ? RED : PURPLE), 0.35).multiplyScalar(k); };

  // place one instance: tilt it to the ground (partly), set it on the lowest point under it and sink it in
  function seat(mesh, k, x, z, sx, sy, sz, sink, tiltK, tint, small, wade) {
    const [gx, gz] = grad(x, z);
    nrm.set(-gx, 1, -gz).normalize(); q.setFromUnitVectors(up, nrm.lerp(up, 1 - tiltK).normalize());
    qy.setFromAxisAngle(up, r() * 6.28); o.quaternion.copy(q).multiply(qy);
    let y = K.land(x, z, o2);
    if (!small) { const R = Math.max(sx, sz) * 0.8; for (let i = 0; i < 6; i++) { const a = i * 1.047; y = Math.min(y, K.land(x + Math.cos(a) * R, z + Math.sin(a) * R, o2)); } }
    o.position.set(x, wade ? 0.05 * sy : y + sy * (0.4 - sink * 0.9), z);          // (wade: standing in the shallows, its foot under water)
    o.scale.set(sx, sy, sz); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); mesh.setColorAt(k, tint);
  }
  function scatter(geo, N, place, { shadow = true, solid = false } = {}) {
    const mesh = new InstancedMesh(geo, mat, N); let k = 0;
    for (let tries = 0; tries < N * 12 && k < N; tries++) {
      const p = place(); if (!p) continue;
      const near = Math.hypot(p.x - V.x, p.z - V.z);
      if ((near < 2.2 && p.size > 0.09) || near < 1.0 || (near < 12 && p.size > 0.2 + near * 0.06)) continue;          // keep our feet clear; no block fills the view
      seat(mesh, k++, p.x, p.z, p.size * (0.85 + r() * 0.5), p.size * (p.flat ?? 0.55), p.size * (0.85 + r() * 0.5), p.sink ?? 0.35, p.tilt ?? 0.6, p.tint, p.size < 0.35, p.wade);
    }
    mesh.count = k; mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.userData.solid = solid; mesh.computeBoundingSphere(); if (solid) group.push(mesh); else group.push(inCells(mesh, { cells: 48, pad: 0.1 }));
  }
  const slope = (x, z) => Math.hypot(...grad(x, z));
  const ahead = (R, w) => { const a = V.yaw * Math.PI / 180 + (r() - 0.5) * w; return [V.x + Math.sin(a) * R, V.z - Math.cos(a) * R]; };

  // blocks: fractured (many hard cuts: joints and beds leave flat faces meeting at sharp, chipped edges, n10), half
  // buried on the slope over the beach, a few rolled down onto the sand
  const blockGeos = [stoneGeo(71, 3, { cuts: 10, worn: 0.05, crack: 0.08 }), stoneGeo(83, 3, { cuts: 9, worn: 0.06, crack: 0.07 }), stoneGeo(97, 3, { cuts: 11, worn: 0.045, crack: 0.09 })];
  for (const geo of blockGeos) scatter(geo, 74, () => {
    const e = 66 + Math.pow(r(), 1.3) * 430, roll = r(), [x, z] = at(e, 0); K.land(x, z, o2);
    const [X, Z] = at(e, roll < 0.14 ? 32 + r() * 8 : 38 + Math.pow(r(), 1.1) * 40); if (slope(X, Z) > 1.5) return null;
    const size = roll < 0.14 ? 0.35 + r() * r() * 0.7 : 0.5 + Math.pow(r(), 1.9) * 2.4;
    return { x: X, z: Z, size, tint: groundCol(X, Z, 0.62 + r() * 0.3), flat: 0.5 + r() * 0.35, sink: 0.3 + r() * 0.2, tilt: 0.7 };
  }, { solid: true });
  // round the viewpoint: stones small at our feet, some half a metre or more further off
  const midGeos = [stoneGeo(151, 2, { cuts: 12, worn: 0.05, facets: true }), stoneGeo(163, 2, { cuts: 14, worn: 0.04, facets: true })];
  for (const geo of midGeos) scatter(geo, 300, () => {
    const R = 3 + Math.pow(r(), 1.2) * 60, [x, z] = ahead(R, 2.2); K.land(x, z, o2); if (o2.d < o2.bw - 3 || slope(x, z) > 1.4) return null;
    return { x, z, size: 0.1 + Math.pow(r(), 2.4) * 0.75 * Math.min(1, R / 10), tint: groundCol(x, z, 0.62 + r() * 0.4), flat: 0.5 + r() * 0.3, sink: 0.4 };
  });
  // rubble, chips and clods over the slope: denser near us (x62's foreground)
  const chip = stoneGeo(113, 1, { cuts: 9, worn: 0.18, crack: 0, facets: true });
  scatter(chip, 5200, () => {
    const R = 1.1 + Math.pow(r(), 1.6) * 80, [x, z] = ahead(R, 2.3); K.land(x, z, o2); if (o2.d < o2.bw - 5) return null;
    return { x, z, size: (0.03 + Math.pow(r(), 2.4) * 0.24) * Math.min(1, 0.45 + R / 25), tint: groundCol(x, z, 0.6 + r() * 0.55), sink: 0.3, flat: 0.62, tilt: 0.85 };
  }, { shadow: false });
  // dark boulders and cobbles spilled out at the slope's foot onto the sand (x62, below the slope)
  const cob = stoneGeo(141, 1, { cuts: 4, flatTop: false, worn: 0.1, crack: 0 }), SP = [[104, 34, 9], [118, 36, 12], [135, 35, 8], [160, 38, 10], [205, 37, 9], [260, 36, 8], [330, 37, 9]];
  scatter(cob, 620, () => {
    const [ce, cd, w] = SP[Math.floor(Math.pow(r(), 1.4) * SP.length)], [x, z] = at(ce + (r() + r() - 1) * w, cd + (r() + r() - 1) * 6);
    return { x, z, size: 0.07 + Math.pow(r(), 2.4) * 0.6, tint: c.copy(pick(BASALT)).lerp(pick(PURPLE), r() * 0.4).multiplyScalar(0.7 + r() * 0.4), sink: 0.4, flat: 0.6, tilt: 0.8 };
  });
  // the cobble band along the waterline: dark, wet, rounded, sorted by the waves
  const small = stoneGeo(142, 1, { cuts: 3, flatTop: false, worn: 0.1, crack: 0 });
  scatter(small, 5600, () => {
    const e = 46 + Math.pow(r(), 1.7) * 330, [x, z] = at(e, 0.6 + Math.pow(r(), 0.85) * (9 - 3.5 * Math.min(1, e / 380)) + 0.8 * Math.sin(e * 0.07));
    return { x, z, size: 0.04 + Math.pow(r(), 2.6) * 0.2, tint: c.copy(pick(BASALT)).lerp(pick(RED), r() * 0.3).multiplyScalar(0.6 + r() * 0.55), sink: 0.45, flat: 0.6, tilt: 0.9 };
  }, { shadow: false });
  // stones in the swash itself (they light up by night)
  scatter(cob, 300, () => { const e = 40 + Math.pow(r(), 1.4) * 200, [x, z] = at(e, -1.2 + Math.pow(r(), 1.2) * 3); return { x, z, size: 0.08 + Math.pow(r(), 2.4) * 0.36, tint: c.copy(pick(BASALT)).lerp(pick(RED), r() * 0.4).multiplyScalar(0.65 + r() * 0.4), sink: 0.4, flat: 0.6 }; });
  // the black rock shelves and the reefs off the beach: jagged blocks standing out of the water (n17, n27, n20)
  const REEF = [[330, -118, 7, 9], [345, -122, 4, 5], [200, -112, 5, 6], [118, -96, 12, 16], [150, -92, 10, 8], [-10, -86, 16, 14]];
  scatter(stoneGeo(59, 3, { cuts: 12, flatTop: false, worn: 0.12, crack: 0.12 }), 230, () => {
    const u = r(); let e, n, size;
    if (u < 0.75) { const h = SHELVES[Math.floor(r() * SHELVES.length)], a = r() * 6.28, t = Math.sqrt(r()) * 1.05, x = Math.cos(a) * h[2] * t, y = Math.sin(a) * h[3] * t; e = h[0] + x * Math.cos(h[4]) - y * Math.sin(h[4]); n = h[1] + x * Math.sin(h[4]) + y * Math.cos(h[4]); size = 0.5 + Math.pow(r(), 1.8) * 2; }
    else { const h = REEF[Math.floor(r() * REEF.length)]; e = h[0] + (r() + r() - 1) * h[2] * 1.4; n = h[1] + (r() + r() - 1) * 7; size = 0.6 + r() * r() * 1.8; }
    const y = K.land(-n, -e, o2); if (y < -3.2) return null; const wade = y < -0.3; if (wade) size = Math.max(size, 0.7 - y * 0.8);
    return { x: -n, z: -e, size, tint: c.copy(pick(DARK)).lerp(pick(PURPLE), r() * 0.35).multiplyScalar(0.7 + r() * 0.35), flat: wade ? 0.55 + r() * 0.45 : 0.6 + r() * 0.4, sink: 0.3, tilt: wade ? 0 : 0.4, wade };
  }, { solid: true });
  return group;
}

// on its own (the part viewer): a block, a slab, a cobble and a chip side by side
export function build() {
  const g = new Group(), tex = detailTextures(), mat = stoneMaterial({ uNight: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uDetail: { value: tex.detail } }, tex), o = new Object3D();
  [[stoneGeo(71, 3, { cuts: 10, worn: 0.05, crack: 0.08 }), -2.4, 1.2, '#9c5c50'], [stoneGeo(151, 2, { cuts: 12, worn: 0.05, facets: true }), 0.2, 0.7, '#7a625e'], [stoneGeo(141, 1, { cuts: 4, flatTop: false, worn: 0.1, crack: 0 }), 1.8, 0.45, '#5d5049']].forEach(([geo, x, s, c]) => {
    const m = new InstancedMesh(geo, mat, 1); o.position.set(x, s * 0.4, 0); o.scale.set(s, s * 0.8, s); o.updateMatrix(); m.setMatrixAt(0, o.matrix); m.setColorAt(0, new Color(c)); g.add(m);
  });
  return g;
}
