// What else lies on the Lar plain: grey boulders half sunk in the turf, round cushions of thorny milk-vetch (gavan,
// some in pink flower), and a flock of sheep grazing far off on the left, drifting slowly as they eat.
import { IcosahedronGeometry, SphereGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, MathUtils } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { addUniforms, hazeFrag } from './shade.js';

const DEG = Math.PI / 180;

function hazed(m, desat = 0.4) {
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <color_fragment>', `#include <color_fragment>
      { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.8, 0.9, 1.15), ${desat.toFixed(2)} * uNight); }`);
  };
  return m;
}

function lumpy(detail, seed, amt, squash = 1) {
  const g = new IcosahedronGeometry(1, detail), p = g.attributes.position, n = simplex2(seed);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + fbm2(n, x * 1.3 + y * 0.7, z * 1.3 - y * 0.9, 3) * amt;
    p.setXYZ(i, x * k, y * k * squash, z * k);
  }
  g.computeVertexNormals();
  return g;
}

export function rocks(L, tex) {
  const g = lumpy(3, 5, 0.38, 0.7);
  const m = hazed(new MeshStandardMaterial({ roughness: 0.92, metalness: 0 }));
  const inner = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    inner(sh);
    sh.uniforms.uDetail = { value: tex.detail };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; varying vec3 vObj;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 ta = texture2D(uDetail, vObj.xz * 0.9 + vObj.y * 0.3), tb = texture2D(uDetail, vObj.xy * 2.1 + 0.4);
        diffuseColor.rgb *= 0.62 + 0.55 * ta.r * tb.a + 0.2 * tb.r;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.44, 0.30), smoothstep(0.6, 0.85, ta.b + tb.g * 0.4) * 0.5); // lichen
        diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(-0.55, 0.2, vObj.y));                                              // damp, dark at the foot`);
  };
  const N = 260, mesh = new InstancedMesh(g, m, N), o = new Object3D(), c = new Color(), r = rng(808);
  const greys = ['#7a756d', '#6b655d', '#8a8378', '#5c5750', '#7d7466'].map((h) => new Color(h));
  let n = 0;
  for (let t = 0; t < N * 4 && n < N; t++) {
    const rr = 5 + Math.pow(r(), 1.6) * 170, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {}, y = L.land(x, z, info);
    const nearRiver = info.rd < info.rw * 0.5 + 7;
    if (!nearRiver && r() < 0.55) continue; // more stones along the river
    if (info.rd < info.rw * 0.5) continue;
    const big = r() < 0.08 && rr > 25, s = (big ? 0.9 + r() * 1.1 : 0.12 + Math.pow(r(), 2) * 0.5) * (rr < 14 ? 0.6 : 1);
    o.position.set(x, y - s * 0.3, z); o.rotation.set(r() * 0.5, r() * 6.3, r() * 0.5); o.scale.set(s * (0.8 + r() * 0.6), s, s * (0.8 + r() * 0.6)); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.copy(greys[Math.floor(r() * greys.length)]).multiplyScalar(0.8 + r() * 0.35)); n++;
  }
  mesh.count = n;
  return mesh;
}

export function cushions(L) {
  const g = lumpy(2, 9, 0.18, 0.55);
  const m = hazed(new MeshLambertMaterial());
  const N = 520, mesh = new InstancedMesh(g, m, N), o = new Object3D(), c = new Color(), r = rng(909);
  const base = [new Color('#6f7a52'), new Color('#7f8660'), new Color('#5d6a43')], pink = new Color('#a58a9a'), dry = new Color('#9a9068');
  let n = 0;
  for (let t = 0; t < N * 6 && n < N; t++) {
    const rr = 14 + Math.pow(r(), 0.9) * 260, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {}, y = L.land(x, z, info);
    if (info.rd < info.rw * 0.5 + 2 || r() > 0.35 + 0.65 * (1 - L.flowers(x, z))) continue; // they grow where flowers don't
    const s = 0.22 + r() * 0.3;
    o.position.set(x, y - s * 0.12, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s * (1 + r() * 0.4), s, s * (1 + r() * 0.4)); o.updateMatrix();
    c.copy(base[Math.floor(r() * 3)]); const k = r(); if (k < 0.18) c.lerp(pink, 0.35 + r() * 0.3); else if (k < 0.4) c.lerp(dry, 0.6);
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.multiplyScalar(0.85 + r() * 0.3)); n++;
  }
  mesh.count = n;
  return mesh;
}

// a sheep: woolly body, dark head and legs (vertex colours), about 1.3 m long
function sheepGeometry() {
  const paint = (g, hex) => { const c = new Color(hex), a = []; for (let i = 0; i < g.attributes.position.count; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };
  const body = paint(lumpy(1, 21, 0.12, 1).scale(0.62, 0.36, 0.34).translate(0, 0.62, 0), '#e6e0d2');
  const head = paint(new SphereGeometry(1, 8, 6).scale(0.17, 0.13, 0.11).translate(0.62, 0.62, 0), '#2e2925');
  const legs = [[0.38, 0.14], [0.38, -0.14], [-0.38, 0.14], [-0.38, -0.14]].map(([x, z]) => paint(new BoxGeometry(0.07, 0.42, 0.07).translate(x, 0.21, z), '#2e2925'));
  const g = mergeGeometries([body, head, ...legs].map((x) => { x.deleteAttribute('uv'); return x.index ? x.toNonIndexed() : x; }));
  return g;
}

export function sheep(L) {
  const g = sheepGeometry();
  const m = hazed(new MeshLambertMaterial({ vertexColors: true }), 0.5);
  const N = 34, mesh = new InstancedMesh(g, m, N), o = new Object3D(), r = rng(4242);
  const flock = [];
  const cx = -66, cz = -150; // centre of the flock: left of the cone, ~160 m away
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 22;
    flock.push({ x: cx + Math.cos(a) * d * 1.6, z: cz + Math.sin(a) * d * 0.7, h: r() * Math.PI * 2, v: 0.05 + r() * 0.12, s: 0.85 + r() * 0.3, ph: r() * 10 });
  }
  const c = new Color();
  for (let i = 0; i < N; i++) mesh.setColorAt(i, c.setScalar(0.85 + r() * 0.2));
  function place(t, dt) {
    for (let i = 0; i < N; i++) {
      const s = flock[i];
      // graze: mostly still, now and then a few steps in a slowly turning direction, never far from the flock
      const walk = Math.max(0, Math.sin(t * 0.21 + s.ph)) ** 6;
      s.h += Math.sin(t * 0.13 + s.ph * 3) * 0.003 + ((Math.atan2(cz - s.z, cx - s.x) - s.h + 9 * Math.PI) % (2 * Math.PI) - Math.PI) * 0.0015 * (Math.hypot(cx - s.x, cz - s.z) > 18 ? 1 : 0);
      s.x += Math.cos(s.h) * s.v * walk * dt * 6; s.z += Math.sin(s.h) * s.v * walk * dt * 6;
      o.position.set(s.x, L.land(s.x, s.z) - 0.05, s.z); o.rotation.set(0, -s.h, 0); o.scale.setScalar(s.s); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  place(0, 0);
  return { mesh, place };
}
