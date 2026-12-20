// Visitors on the red beach (x62 shows a dozen or so, tiny at that distance): pairs and lone walkers strolling along
// the strand, a family standing at the water's edge, two climbing the path up the slope. Each is a simple figure
// (legs, body, arms, head) about 1.6-1.8 m tall in light summer clothes or a dark chador; legs and arms swing in the
// vertex shader as they walk. By night they have gone home.
import { CapsuleGeometry, SphereGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Float32BufferAttribute, InstancedBufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function part(g, x, y, z, kind, swing, pivot) {
  g.translate(x, y, z);
  const n = g.attributes.position.count;
  g.setAttribute('aKind', new Float32BufferAttribute(new Float32Array(n).fill(kind), 1));   // 0 clothes, 1 trousers, 2 head
  g.setAttribute('aSwing', new Float32BufferAttribute(new Float32Array(n).fill(swing), 1));
  g.setAttribute('aPivot', new Float32BufferAttribute(new Float32Array(n).fill(pivot), 1));
  g.deleteAttribute('uv');
  return g;
}

function figure() {
  return mergeGeometries([
    part(new CapsuleGeometry(0.065, 0.72, 2, 6), -0.09, 0.44, 0, 1, 1, 0.86),
    part(new CapsuleGeometry(0.065, 0.72, 2, 6), 0.09, 0.44, 0, 1, -1, 0.86),
    part(new CapsuleGeometry(0.16, 0.4, 3, 8).scale(1.05, 1, 0.7), 0, 1.16, 0, 0, 0, 0),
    part(new CapsuleGeometry(0.045, 0.52, 2, 5), -0.23, 1.13, 0, 0, -0.7, 1.42),
    part(new CapsuleGeometry(0.045, 0.52, 2, 5), 0.23, 1.13, 0, 0, 0.7, 1.42),
    part(new SphereGeometry(0.105, 8, 6), 0, 1.58, 0, 2, 0, 0),
  ]);
}

export function people(K, U) {
  const geo = figure();
  const CL = ['#e8e4dc', '#3a4a6a', '#b8423a', '#f0f0ec', '#6a7a5a', '#d8b878', '#1c1c20', '#4a78a8', '#e0a0a8', '#202022'].map((h) => new Color(h));
  const TR = ['#2a2c34', '#3a4658', '#c8c0b0', '#1c1c20', '#5a5048'].map((h) => new Color(h));
  const HD = [new Color('#8a6048'), new Color('#1a1616'), new Color('#6a4a38')];   // face and hair, a dark headscarf
  let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  // who is where: kind 'walk' (along the strand at inland distance d, between s0 and s1), 'stand', 'path' (on the slope path)
  const P = [];
  const walk = (s, d, v, n = 1) => { for (let i = 0; i < n; i++) P.push({ k: 'walk', s: s + i * 1.4, d: d + i * 0.7, v, s0: 30, s1: 330 }); };
  walk(70, 9, 1.0, 2); walk(120, 6, -1.1); walk(165, 12, 0.9, 2); walk(230, 4, -1.0, 3); walk(300, 8, 1.2);
  for (const [s, d] of [[205, 1.6], [206.2, 1.9], [207, 1.2], [140, 2.4]]) P.push({ k: 'stand', s, d, v: 0 });
  P.push({ k: 'path', s: 70, d: 0, v: 0.55 }, { k: 'path', s: 74, d: 0, v: 0.5 });
  const N = P.length;
  const mesh = new InstancedMesh(geo, new MeshStandardMaterial({ roughness: 0.85 }), N);
  const tr = new Float32Array(N * 3), hd = new Float32Array(N * 3), ph = new Float32Array(N);
  const c = new Color();
  P.forEach((p, i) => {
    const chador = r() < 0.25;
    c.copy(chador ? CL[6] : CL[Math.floor(r() * CL.length)]); mesh.setColorAt(i, c);
    c.copy(chador ? CL[6] : TR[Math.floor(r() * TR.length)]); c.toArray(tr, i * 3);
    c.copy(chador ? HD[1] : r() < 0.4 ? HD[1].clone().lerp(CL[Math.floor(r() * CL.length)], 0.5) : HD[r() < 0.5 ? 0 : 2]); c.toArray(hd, i * 3);
    ph[i] = r() * 6.28; p.h = 0.92 + r() * 0.14;
  });
  geo.setAttribute('aTr', new InstancedBufferAttribute(tr, 3)); geo.setAttribute('aHd', new InstancedBufferAttribute(hd, 3));
  geo.setAttribute('aPh', new InstancedBufferAttribute(ph, 1)); geo.setAttribute('aMove', new InstancedBufferAttribute(new Float32Array(N), 1));
  const mat = mesh.material;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uNight = U.uNight;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aKind, aSwing, aPivot, aPh, aMove; attribute vec3 aTr, aHd; uniform float uTime; varying vec3 vPartCol; varying float vKind;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float a = aSwing * sin(uTime * 5.2 + aPh) * 0.42 * aMove, cs = cos(a), sn = sin(a);
          vec2 q = vec2(transformed.y - aPivot, transformed.z);
          transformed.y = aPivot + q.x * cs - q.y * sn; transformed.z = q.x * sn + q.y * cs; }
        vKind = aKind; vPartCol = aKind > 1.5 ? aHd : aTr;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPartCol; varying float vKind; uniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vKind > 0.5) diffuseColor.rgb = vPartCol;`);
  };
  mat.customProgramCacheKey = () => 'hormuz-people';
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const mv = geo.attributes.aMove;
  const o = new Object3D();
  const at = (s, d) => { let x = 0; const z = -s; for (let it = 0; it < 4; it++) x += d - K.dist(x, z); return x; };
  const pathD = (s) => 22 + (s - 20) * 0.55;                 // the slope path (same line as in the land shader)
  return {
    mesh,
    update(t, night) {
      mesh.visible = night < 0.5;
      if (!mesh.visible) return;
      P.forEach((p, i) => {
        let s = p.s, d = p.d, dir = 1;
        if (p.k === 'walk') {
          const L = p.s1 - p.s0, u = ((p.s - p.s0) + p.v * t) / L, w = ((u % 2) + 2) % 2;   // walk to the end and back
          s = p.s0 + (w < 1 ? w : 2 - w) * L; dir = (w < 1) === (p.v > 0) ? 1 : -1;
        } else if (p.k === 'path') {
          const L = 60, w = (((p.v * t / L + (p.s - 20) / L) % 2) + 2) % 2;
          s = 20 + (w < 1 ? w : 2 - w) * L; d = pathD(s); dir = w < 1 ? 1 : -1;
        }
        const x = at(s, d), z = -s;
        const x2 = p.k === 'path' ? at(s + dir, pathD(s + dir)) : at(s + dir, d);
        o.position.set(x, K.land(x, z), z);
        o.rotation.set(0, p.k === 'stand' ? -Math.PI / 2 : Math.atan2(x2 - x, -dir), 0);   // standing ones look out to sea
        o.scale.setScalar(p.h); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
        mv.array[i] = p.v ? 1 : 0;
      });
      mesh.instanceMatrix.needsUpdate = true; mv.needsUpdate = true;
    },
  };
}
