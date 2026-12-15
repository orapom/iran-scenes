// What else lies on the Sabalan pastures: grey andesite boulders half sunk in the turf (whole fields of them), round
// cushions of thorny milk-vetch, a flock of sheep grazing by the nomad camp, and the wind-carved rock figures at the
// mouth of Shirvan-Darreh on the right.
import { IcosahedronGeometry, SphereGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, MathUtils, Group } from 'three';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

// a volcanic block: a convex lump sliced flat by many fracture planes (broken faces meeting at sharp edges, as andesite
// and basalt split), a little chipped, with the base buried. Normals are creased, so faces stay flat and edges crisp.
function boulderGeometry(seed) {
  const r = rng(seed), n = simplex2(seed + 1);
  const g = mergeVertices(new IcosahedronGeometry(1, 4).deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position;
  const sx = 0.8 + r() * 0.6, sy = 0.75 + r() * 0.4, sz = 0.7 + r() * 0.45;
  const planes = [];
  const np = 7 + Math.floor(r() * 5);
  for (let k = 0; k < np; k++) {
    const t = r() * Math.PI * 2, e = Math.asin(r() * 1.6 - 0.6);
    planes.push([Math.cos(t) * Math.cos(e), Math.sin(e), Math.sin(t) * Math.cos(e), 0.6 + r() * 0.3]);
  }
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + fbm2(n, x * 0.9 + y * 0.6, z * 0.9 - y * 0.8, 2) * 0.12;
    x *= k; y *= k; z *= k;
    for (let pass = 0; pass < 2; pass++) for (const [nx, ny, nz, d] of planes) {
      const s = x * nx + y * ny + z * nz;
      if (s > d) { const c = s - d; x -= nx * c; y -= ny * c; z -= nz * c; }
    }
    // shallow chips and the odd step on the broken faces
    const ch = fbm2(n, x * 3.1 + 11, z * 3.1 + y * 2.3, 2);
    const kk = 1 + Math.round(ch * 4) / 4 * 0.03 + ch * 0.012;
    p.setXYZ(i, x * kk * sx, y * kk * sy, z * kk * sz);
  }
  // the cuts shrink the lump: scale back so it spans about ±1 sideways, and set its widest part at ground level
  g.computeBoundingBox();
  const bb = g.boundingBox, w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
  g.translate(0, -(bb.min.y + (bb.max.y - bb.min.y) * 0.3), 0).scale(1 / w, 1 / w, 1 / w);
  return toCreasedNormals(g.toNonIndexed(), 44 * DEG); // weathered: only the sharpest breaks keep an edge
}

function rockMaterial(tex) {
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
        vec3 on = normalize(vON);
        // vesicular volcanic rock: fine dark pores and pale grains, broad tonal blotches
        diffuseColor.rgb *= 0.7 + 0.5 * t.a + 0.35 * (f.r - 0.5) + 0.25 * (t.r - 0.5);
        diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.6, 0.85, f.b);
        // rain streaks down the sides
        diffuseColor.rgb *= mix(1.0, 0.78 + 0.35 * texture2D(uDetail, vec2(vObj.x * 0.9 + vObj.z * 0.5, vObj.y * 0.15)).g, bw.x + bw.z);
        // lichen: crusts of pale grey-green and yellow-green on the tops and the faces turned to the sky, rusty orange
        // rosettes here and there, all in patches with ragged edges
        float up = smoothstep(-0.1, 0.6, on.y);
        float lp = t.a * 0.55 + f.a * 0.35 + texture2D(uDetail, vObj.xz * 11.0 + vObj.y * 3.0).r * 0.35;
        float li = smoothstep(0.64, 0.72, lp) * up;
        vec3 lc = mix(vec3(0.66, 0.67, 0.6), vec3(0.6, 0.62, 0.33), smoothstep(0.55, 0.8, t.a));
        diffuseColor.rgb = mix(diffuseColor.rgb, lc, li * 0.75);
        float orng = smoothstep(0.8, 0.92, texture2D(uDetail, vObj.zx * 4.3 + 0.7).b) * (0.4 + 0.6 * up);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.33, 0.08), orng * 0.8);
        float dk = smoothstep(0.62, 0.75, t.g * 0.6 + f.g * 0.5) * up;           // black crustose patches
        diffuseColor.rgb *= 1.0 - 0.45 * dk * (1.0 - li);
        // damp, dark and mossy where it meets the turf
        float foot = 1.0 - smoothstep(-0.05, 0.12, vObj.y / max(0.2, length(vObj)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.58, 0.42), foot * 0.8);
        bh += li * 0.25;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 dB = vec2(dFdx(bh), dFdy(bh));
          vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition);
          vec3 R1 = cross(sY, normal), R2 = cross(normal, sX);
          float det = dot(sX, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dB.x * R1 + dB.y * R2) * 0.03);
        }`);
  };
  return m;
}

export function rocks(L, tex) {
  const m = rockMaterial(tex);
  const group = new Group(), r = rng(808), o = new Object3D(), c = new Color();
  const geos = [boulderGeometry(11), boulderGeometry(23), boulderGeometry(37), boulderGeometry(41), boulderGeometry(59)];
  const nCl = simplex2(64), N = 300, meshes = geos.map((g) => { const im = new InstancedMesh(g, m, N); im.count = 0; group.add(im); return im; });
  // volcanic blocks rolled down off the massif: grey andesite, a few red-brown, lichen-crusted
  const cols = ['#86837e', '#7a7874', '#918d86', '#6e6c69', '#9a958c', '#7d7570', '#8a7568', '#706c6a'].map((h) => new Color(h));
  for (let t = 0; t < 9000; t++) {
    const rr = 4 + Math.pow(r(), 1.5) * 230, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {};
    const edge = L.river.dist(x, z) - L.river.width(x, z) * 0.5;
    if (edge < 0.6) continue;
    const onBar = edge < 6, cl = fbm2(nCl, x * 0.045, z * 0.045, 2); // stones lie in fields: many together, then none
    if (r() > (onBar ? 0.18 : cl > 0.05 ? 0.8 : 0.03)) continue;
    if (Math.hypot(x + 30, z + 82) < 30) continue; // the camp ground is cleared
    const y = L.land(x, z, info, false, true);
    const big = r() < (onBar ? 0.04 : 0.1) && rr > 16;
    const s = (big ? 0.5 + r() * 0.75 : 0.06 + Math.pow(r(), 2.2) * 0.32) * (rr < 12 ? 0.6 : 1);
    const im = meshes[Math.floor(r() * meshes.length)];
    if (im.count >= N) continue;
    o.position.set(x, y - s * (0.08 + r() * 0.25), z); o.rotation.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5); o.scale.setScalar(s); o.updateMatrix(); // partly sunk in the turf
    im.setMatrixAt(im.count, o.matrix); im.setColorAt(im.count, c.copy(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.3)); im.count++;
  }
  return group;
}

export function cushions(L) {
  const g = lumpy(2, 9, 0.18, 0.55);
  const m = hazed(new MeshLambertMaterial());
  const N = 520, mesh = new InstancedMesh(g, m, N), o = new Object3D(), c = new Color(), r = rng(909);
  const base = [new Color('#6f7a52'), new Color('#7f8660'), new Color('#5d6a43')], pink = new Color('#b04a90'), dry = new Color('#9a9068');
  let n = 0;
  for (let t = 0; t < N * 6 && n < N; t++) {
    const rr = 7 + Math.pow(r(), 1.3) * 260, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {}, y = L.land(x, z, info);
    if (info.rd < info.rw * 0.5 + 2 || r() > 0.35 + 0.65 * (1 - L.flowers(x, z))) continue; // they grow where flowers don't
    const s = 0.22 + r() * 0.3;
    o.position.set(x, y - s * 0.12, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s * (1 + r() * 0.4), s, s * (1 + r() * 0.4)); o.updateMatrix();
    c.copy(base[Math.floor(r() * 3)]); const k = r(); if (k < 0.12) c.lerp(pink, 0.4 + r() * 0.3); else if (k < 0.5) c.lerp(dry, 0.6);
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
  const N = 60, mesh = new InstancedMesh(g, m, N), o = new Object3D(), r = rng(4242);
  const flock = [];
  const cx = 4, cz = -150; // centre of the flock: grazing beyond the camp, ~150 m away
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 26;
    flock.push({ x: cx + Math.cos(a) * d * 1.6, z: cz + Math.sin(a) * d * 0.7, h: r() * Math.PI * 2, v: 0.05 + r() * 0.12, s: 0.85 + r() * 0.3, ph: r() * 10 });
  }
  const c = new Color();
  // Shahsevan flocks are mixed: mostly white and cream, some brown, a few black, and goats among them
  const coat = [new Color('#ffffff'), new Color('#f2e6d0'), new Color('#9a6e4a'), new Color('#3a332e')];
  for (let i = 0; i < N; i++) { const k = r(); mesh.setColorAt(i, c.copy(coat[k < 0.62 ? 0 : k < 0.8 ? 1 : k < 0.92 ? 2 : 3]).multiplyScalar(0.85 + r() * 0.2)); }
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

// The rock figures of Shirvan-Darreh: knobbly towers of red-brown andesite breccia, carved by wind and frost into
// heads, mushrooms and leaning stacks, standing on the grassy ridge where the valley opens on the right.
function figureGeometry(seed, h) {
  const r = rng(seed), n = simplex2(seed + 3), parts = [];
  let y = 0, x = 0, z = 0;
  const K = 2 + Math.floor(r() * 2);
  for (let k = 0; k < K; k++) {
    const top = k === K - 1, rad = h * (0.36 + r() * 0.14) * (top ? 1.0 + r() * 0.3 : 1 - k * 0.1); // a broad head on a thinner neck
    const g = mergeVertices(new IcosahedronGeometry(1, 5).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      const f = 1 + fbm2(n, px * 1.2 + k * 3.1 + py * 0.8, pz * 1.2 - py * 1.1, 5) * 0.5 - 0.18 * Math.max(0, -py) * (top ? 1 : 0); // hollows and an undercut head
      p.setXYZ(i, px * f * rad * (0.9 + r() * 0.0), py * f * rad * (top ? 0.75 : 0.95), pz * f * rad * 0.85);
    }
    g.translate(x, y + rad * 0.7, z); parts.push(g);
    y += rad * (top ? 1 : 1.0); x += (r() - 0.5) * rad * 0.5; z += (r() - 0.5) * rad * 0.3;
  }
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
}

export function figures(L, tex) {
  const m = rockMaterial(tex), group = new Group(), r = rng(616);
  const cols = ['#957664', '#86695a', '#9c7a66', '#7d665a'].map((h) => new Color(h));
  // a cluster on the right-hand ridge, ~220-300 m off, the tallest ~16 m
  const spots = [[22.5, 236, 11], [26.5, 262, 8], [19, 250, 5.5], [25, 222, 4]];
  for (const [azd, rr, h] of spots) {
    const az = azd * DEG, x = Math.sin(az) * rr, z = -Math.cos(az) * rr;
    const g = figureGeometry(1000 + Math.round(h * 13 + rr), h);
    const c = cols[Math.floor(r() * cols.length)];
    const im = new InstancedMesh(g, m, 1), o = new Object3D();
    o.position.set(x, Math.min(L.land(x, z), L.land(x + 3, z), L.land(x - 3, z), L.land(x, z + 3), L.land(x, z - 3)) - h * 0.12, z); o.rotation.y = r() * 6.3; o.updateMatrix(); im.setMatrixAt(0, o.matrix); im.setColorAt(0, c);
    group.add(im);
  }
  return group;
}
