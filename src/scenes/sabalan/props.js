// What else lies on the Sabalan pastures: grey andesite boulders half sunk in the turf (whole fields of them), round
// cushions of thorny milk-vetch.
import { IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, Group, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { addUniforms, hazeFrag } from './shade.js';
import { cut } from '../../lib/cells.js';

const DEG = Math.PI / 180;

export function hazed(m, desat = 0.4) {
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
export function boulderGeometry(seed, detail = 4) {
  const r = rng(seed), n = simplex2(seed + 1);
  const g = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv'));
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

export function rockMaterial(tex) {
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
  const posts = [], group = new Group(), r = rng(808), o = new Object3D(), c = new Color();
  const geos = [boulderGeometry(11), boulderGeometry(23), boulderGeometry(37), boulderGeometry(41), boulderGeometry(59)];
  const nCl = simplex2(64), N = 900, small = [11, 23, 37, 41, 59].map((k) => boulderGeometry(k, 2)), meshes = [...geos, ...small].map((g) => { const im = new InstancedMesh(g, m, N); im.count = 0; group.add(im); return im; });
  // volcanic blocks rolled down off the massif: grey andesite, a few red-brown, lichen-crusted
  const cols = ['#86837e', '#7a7874', '#918d86', '#6e6c69', '#9a958c', '#7d7570', '#8a7568', '#706c6a'].map((h) => new Color(h));
  for (let t = 0; t < 9000; t++) {
    const rr = 4 + Math.pow(r(), 1.5) * 230, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {};
    const edge = L.river.dist(x, z) - L.river.width(x, z) * 0.5;
    if (edge < 0.6 && r() > 0.3) continue;          // some lie in the stream itself
    const onBar = edge < 6, cl = fbm2(nCl, x * 0.045, z * 0.045, 2); // stones lie in fields: many together, then none
    if (r() > (onBar ? 0.18 : cl > 0.05 ? 0.8 : 0.03)) continue;
    if (L.worn(x, z) > 0.05 || Math.hypot(x, z) < 8) continue; // the camp ground and the paths are cleared
    const y = L.land(x, z, info, false, true);
    const big = r() < (onBar ? 0.04 : 0.1) && rr > 24;
    const s = (big ? 0.5 + r() * 0.75 : 0.06 + Math.pow(r(), 2.2) * 0.32) * (rr < 12 ? 0.6 : 1);
    const im = meshes[Math.floor(r() * 5) + (s / rr < 0.034 ? 5 : 0)]; // the far and small ones are simpler
    if (im.count >= N) continue;
    o.position.set(x, y - s * (0.08 + r() * 0.25), z); o.rotation.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5); o.scale.setScalar(s); o.updateMatrix(); // partly sunk in the turf
    im.setMatrixAt(im.count, o.matrix); im.setColorAt(im.count, c.copy(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.3));
    let inWay = false; if (s > 0.15) for (let k = 0; k < 8 && !inWay; k++) inWay = L.worn(x + Math.cos(k * 0.785) * (s + 0.6), z + Math.sin(k * 0.785) * (s + 0.6)) > 0.15;
    if (inWay) continue;                                       // nothing big reaches over a path
    im.count++;
    if (s > 0.38) posts.push([x, z, s * 0.75]);
  }
  cut(group, { cells: 32, pad: 0.1 });
  return { group, posts };
}

// a cushion of thorny milk-vetch (gavan): a low dome packed with stiff spiny leaf-stalks that all point outwards, dark
// between them, each one paling to its tip
export function cushionGeometry(seed = 5, spikes = 420) {
  const r = rng(seed), n = simplex2(seed), pos = [], nor = [], col = [], idx = [];
  const core = lumpy(2, seed, 0.16, 0.5), cp = core.attributes.position, cn = core.attributes.normal;
  for (let i = 0; i < cp.count; i++) { pos.push(cp.getX(i) * 0.86, cp.getY(i) * 0.86, cp.getZ(i) * 0.86); nor.push(cn.getX(i), cn.getY(i), cn.getZ(i)); col.push(0.55, 0.55, 0.48); idx.push(i); }
  for (let k = 0; k < spikes; k++) {
    const y = r(), a = k * 2.39996, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], lump = 1 + 0.16 * fbm2(n, d[0] * 1.3 + d[1] * 0.7, d[2] * 1.3 - d[1] * 0.9, 3);
    const e = [d[0] + (r() - 0.5) * 0.8, d[1] + 0.35 + (r() - 0.5) * 0.6, d[2] + (r() - 0.5) * 0.8], l = Math.hypot(...e), len = 0.13 + r() * 0.13, w = 0.012 + r() * 0.012, b = pos.length / 3, t = r() * 6.283;
    const ax = Math.cos(t), az = Math.sin(t), o = [d[0] * 0.84 * lump, d[1] * 0.42 * lump, d[2] * 0.84 * lump], sh = 0.75 + r() * 0.45;
    pos.push(o[0] - ax * w, o[1], o[2] - az * w, o[0] + ax * w, o[1], o[2] + az * w, o[0] + e[0] / l * len, o[1] + e[1] / l * len, o[2] + e[2] / l * len);
    for (let j = 0; j < 3; j++) { nor.push(d[0] * 0.8, 0.35 + d[1] * 0.65, d[2] * 0.8); const c = (j < 2 ? 0.8 : 2.1) * sh; col.push(c, c, c * 0.92); }
    idx.push(b, b + 1, b + 2);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}

export function cushions(L) {
  const g = lumpy(2, 9, 0.18, 0.55), group = new Group();
  const N = 520, NEAR = 45, far = new InstancedMesh(g, hazed(new MeshLambertMaterial()), N), near = new InstancedMesh(cushionGeometry(), hazed(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })), N), o = new Object3D(), c = new Color(), r = rng(909);
  const base = [new Color('#6f7a52'), new Color('#7f8660'), new Color('#5d6a43')], pink = new Color('#b04a90'), dry = new Color('#9a9068');
  let n = 0; near.count = far.count = 0;
  for (let t = 0; t < N * 6 && n < N; t++) {
    const rr = 7 + Math.pow(r(), 1.3) * 260, az = (-58 + r() * 116) * DEG;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, info = {}, y = L.land(x, z, info);
    if (info.rd < info.rw * 0.5 + 2 || L.worn(x, z) > 0.1 || r() > 0.35 + 0.65 * (1 - L.flowers(x, z))) continue; // they grow where flowers don't
    const s = 0.22 + r() * 0.3, mesh = rr < NEAR ? near : far;
    o.position.set(x, y - s * 0.12, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s * (1 + r() * 0.4), s, s * (1 + r() * 0.4)); o.updateMatrix();
    c.copy(base[Math.floor(r() * 3)]); const k = r(); if (k < 0.12) c.lerp(pink, 0.4 + r() * 0.3); else if (k < 0.5) c.lerp(dry, 0.6);
    mesh.setMatrixAt(mesh.count, o.matrix); mesh.setColorAt(mesh.count, c.multiplyScalar(0.85 + r() * 0.3)); mesh.count++; n++;
  }
  near.frustumCulled = far.frustumCulled = false;
  group.add(near, far); return group;
}
