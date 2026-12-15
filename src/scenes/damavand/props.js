// What else lies on the Lar plain: grey boulders half sunk in the turf, round cushions of thorny milk-vetch (gavan,
// some in pink flower), and a flock of sheep grazing far off on the left, drifting slowly as they eat.
import { IcosahedronGeometry, SphereGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, MathUtils, Group } from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

// a boulder: a noisy lump cut by a few fracture planes (flat broken faces with sharp-ish edges), a flat seat below
function boulderGeometry(seed) {
  const r = rng(seed), n = simplex2(seed + 1);
  const g = mergeVertices(new IcosahedronGeometry(1, 6).deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position;
  const sx = 0.85 + r() * 0.5, sy = 0.5 + r() * 0.3, sz = 0.75 + r() * 0.4;
  const planes = [];
  for (let k = 0; k < 6 + Math.floor(r() * 4); k++) {
    const t = r() * Math.PI * 2, e = (r() - 0.25) * 1.3;
    planes.push([Math.cos(t) * Math.cos(e), Math.sin(e), Math.sin(t) * Math.cos(e), 0.55 + r() * 0.3]);
  }
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + fbm2(n, x * 1.1 + y * 0.6, z * 1.1 - y * 0.8, 4) * 0.22;
    x *= k; y *= k; z *= k;
    for (const [nx, ny, nz, d] of planes) {
      const s = x * nx + y * ny + z * nz;
      if (s > d) { const c = (s - d) * 0.94; x -= nx * c; y -= ny * c; z -= nz * c; }
    }
    // small chips and roughness on every face
    const ch = fbm2(n, x * 4.3 + 11, z * 4.3 + y * 3.1, 3) * 0.035;
    x *= 1 + ch; z *= 1 + ch; y *= 1 + ch;
    if (y < -0.35) y = -0.35 + (y + 0.35) * 0.15;
    p.setXYZ(i, x * sx, y * sy, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

export function rocks(L, tex) {
  const m = hazed(new MeshStandardMaterial({ roughness: 0.9, metalness: 0 }));
  const inner = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    inner(sh);
    sh.uniforms.uDetail = { value: tex.detail };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vON = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; varying vec3 vObj; varying vec3 vON;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        // triplanar: the same weathered surface on every side, no stretching
        vec3 bw = pow(abs(normalize(vON)), vec3(4.0)); bw /= bw.x + bw.y + bw.z;
        vec4 tX = texture2D(uDetail, vObj.zy * 1.3), tY = texture2D(uDetail, vObj.xz * 1.3), tZ = texture2D(uDetail, vObj.xy * 1.3);
        vec4 t = tX * bw.x + tY * bw.y + tZ * bw.z;
        vec4 f = texture2D(uDetail, vObj.zy * 5.1 + 0.3) * bw.x + texture2D(uDetail, vObj.xz * 5.1 + 0.3) * bw.y + texture2D(uDetail, vObj.xy * 5.1 + 0.3) * bw.z;
        float bh = t.r * 0.6 + f.r * 0.4;
        diffuseColor.rgb *= 0.62 + 0.7 * t.a + 0.45 * (f.r - 0.5) + 0.3 * (t.r - 0.5);
        // pale crust where rain runs off, dark streaks down the sides
        diffuseColor.rgb *= mix(1.0, 0.72 + 0.4 * texture2D(uDetail, vec2(vObj.x * 0.9 + vObj.z * 0.5, vObj.y * 0.15)).g, bw.x + bw.z);
        // lichen: grey-green crusts on the tops, a few orange spots
        float li = smoothstep(0.55, 0.8, t.b * 0.6 + f.a * 0.6) * smoothstep(0.2, 0.7, normalize(vON).y + 0.3);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.37, 0.25), li * 0.55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.28, 0.07), smoothstep(0.82, 0.95, f.b) * 0.7);
        diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(-0.32, 0.0, vObj.y / max(0.2, length(vObj) * 0.6)));  // damp, dark at the foot`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 dB = vec2(dFdx(bh), dFdy(bh));
          vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition);
          vec3 R1 = cross(sY, normal), R2 = cross(normal, sX);
          float det = dot(sX, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dB.x * R1 + dB.y * R2) * 0.03);
        }`);
  };
  const group = new Group(), r = rng(808), o = new Object3D(), c = new Color();
  const geos = [boulderGeometry(11), boulderGeometry(23), boulderGeometry(37), boulderGeometry(41)];
  const N = 90, meshes = geos.map((g) => { const im = new InstancedMesh(g, m, N); im.count = 0; group.add(im); return im; });
  // grey limestone, buff sandstone from the side valleys, and dark lava blocks rolled down from the volcano
  const cols = ['#a8a39a', '#968f85', '#b3a796', '#8a8076', '#5f5752', '#6e625a', '#bbb2a3'].map((h) => new Color(h));
  for (let t = 0; t < 1600; t++) {
    const rr = 4 + Math.pow(r(), 1.5) * 180, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {}, y = L.land(x, z, info);
    const edge = info.rd - info.rw * 0.5;
    if (edge < 0.6) continue;
    const onBar = edge < 6;
    if (!onBar && r() < 0.8) continue; // most stones lie along the river
    const big = r() < (onBar ? 0.05 : 0.18) && rr > 18;
    const s = (big ? 0.8 + r() * 1.3 : 0.1 + Math.pow(r(), 2.2) * 0.55) * (rr < 12 ? 0.6 : 1);
    const im = meshes[Math.floor(r() * meshes.length)];
    if (im.count >= N) continue;
    o.position.set(x, y - s * (0.12 + r() * 0.18), z); o.rotation.set((r() - 0.5) * 0.4, r() * 6.3, (r() - 0.5) * 0.4); o.scale.setScalar(s); o.updateMatrix();
    im.setMatrixAt(im.count, o.matrix); im.setColorAt(im.count, c.copy(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.3)); im.count++;
  }
  return group;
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
