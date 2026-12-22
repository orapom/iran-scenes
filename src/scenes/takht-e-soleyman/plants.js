// What grows on the platform: low tufts of steppe grass, straw and sage with some green, in scattered patches; along the
// lake's lip, in the damp seams of the travertine, brighter overhanging grass; a few pale stones on the trodden ground.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, InstancedMesh, Object3D, Color, IcosahedronGeometry, DoubleSide, Group } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2, fbm2, smooth } from './noise.js';
import { groundY, lakeR, lakeD, ringE, channelD, toUV, CAM_SITE } from './geo.js';
import { addUniforms, hazeFrag, HEAD, WIND } from './shade.js';

export const meta = { id: 'takht-e-soleyman/plants', name: { fa: 'علف‌ها و سنگ‌ریزه‌ها', en: 'Grass and stones' }, kind: 'plant', place: 'takht-e-soleyman', made: 'code',
  size: { w: 300, d: 380, h: 3 }, sources: ['places/takht-e-soleyman/NOTES.md#lake'], budget: { tris: 320000 } };

const n1 = simplex2(701), n2 = simplex2(702), n3 = simplex2(703);
function tuft(R, blades, h0, h1, lean0, wid) {
  const pos = [], hgt = [], nor = [];
  for (let b = 0; b < blades; b++) {
    const a = R() * Math.PI * 2, lean = lean0 * (0.3 + R()), h = h0 + R() * (h1 - h0), w = wid * (0.7 + R() * 0.6), dx = Math.cos(a), dz = Math.sin(a), ox = (R() - 0.5) * 0.12, oz = (R() - 0.5) * 0.12, S = 3;
    for (let s = 0; s < S; s++) { const t0 = s / S, t1 = (s + 1) / S, w0 = w * (1 - t0 * t0), w1 = w * (1 - t1 * t1);
      const P = (t, ww, k) => [ox + dx * lean * t * t - dz * ww * k, h * (t - 0.25 * t * t * lean / 0.2 * 0.6), oz + dz * lean * t * t + dx * ww * k];
      pos.push(...P(t0, w0, -1), ...P(t0, w0, 1), ...P(t1, w1, -1)); hgt.push(t0, t0, t1); if (s < S - 1) { pos.push(...P(t0, w0, 1), ...P(t1, w1, 1), ...P(t1, w1, -1)); hgt.push(t0, t1, t1); } }
  }
  for (let i = 0; i < hgt.length; i++) nor.push(0, 1, 0);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('aH', new Float32BufferAttribute(hgt, 1));
  return g;
}
function grassMaterial() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\n${WIND}\nattribute float aH; varying float vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = aH; { vec3 wp = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; transformed.xz += windAt(wp) * 0.09 * aH * aH; }`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(2.2)) * (0.55 + 0.6 * vH);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'));
  };
  return m;
}
export function build() {
  const R = rng(4071), g = new Group(), mat = grassMaterial(), o = new Object3D(), c = new Color();
 
  // tufts on the ground: thick near the viewpoint, thinner over the whole platform
  const N = 3400, G = new InstancedMesh(tuft(R, 9, 0.05, 0.19, 0.12, 0.0045), mat, N); let n = 0;
  for (let k = 0; k < N * 14 && n < N; k++) {
    const nearCam = k % 3 === 0; let x, z;
    if (nearCam) { const r = 1.5 + Math.pow(R(), 1.3) * 30, a = R() * 6.283; x = CAM_SITE.x + Math.cos(a) * r; z = CAM_SITE.z + Math.sin(a) * r; }
    else { x = -170 + R() * 300; z = -225 + R() * 390; }
    const d = lakeD(x, z); if (d < 3.2 || ringE(x, z) > 0.96) continue;
    const a = fbm2(n1, x * 0.02, z * 0.02, 3), b = fbm2(n2, x * 0.08, z * 0.08, 2), [u, v] = toUV(x, z);
    if (Math.abs(u) < 11 && v > -14 && v < 34) continue;                          // paved floors
    const p = channelD(x, z) < 2.6 ? 0.9 : smooth(0.12, 0.55, a + 0.4 * b) * smooth(8, 22, d) + 0.22 * smooth(0.25, 0.6, n3(x * 0.3, z * 0.3));
    if (R() > p) continue;
    const s = 0.7 + R() * 0.8, green = channelD(x, z) < 2.6 ? 0.8 : smooth(-0.1, 0.5, b) * 0.6 * R(), grey = R() * 0.4, l = 0.85 + R() * 0.3;
    o.position.set(x, groundY(x, z) - 0.01, z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s, s * (0.7 + R() * 0.6), s); o.updateMatrix(); G.setMatrixAt(n, o.matrix);
    c.setRGB((0.66 - green * 0.27 - grey * 0.1) * l, (0.585 - green * 0.05 - grey * 0.05) * l, (0.38 - green * 0.16 + grey * 0.04) * l); G.setColorAt(n++, c);
  }
  G.count = n; G.frustumCulled = false;
  // the lip's grass: cushions hanging in the seams just over the water
  const NL = 1100, E = new InstancedMesh(tuft(R, 13, 0.12, 0.34, 0.26, 0.005), mat, NL); n = 0;
  for (let k = 0; k < NL * 12 && n < NL; k++) {
    const t = R() * 6.283, cs = Math.cos(t), sn = Math.sin(t), r = lakeR(t); if (fbm2(n1, cs * r * 0.07 + 9, sn * r * 0.07, 2) < 0.16) continue;
    const y = 0.22 + Math.pow(R(), 1.5) * 0.75, d = 0.12 - 0.2 * R(); o.position.set(cs * (r + d), y, sn * (r + d)); o.rotation.set(-sn * -0.5, R() * 6.28, cs * -0.5 * -1); const s = 0.7 + R() * 0.8; o.scale.setScalar(s); o.updateMatrix(); E.setMatrixAt(n, o.matrix);
    const l = 0.8 + R() * 0.35, dry = R() < 0.25 ? 1 : 0; c.setRGB((0.36 + 0.24 * dry) * l, (0.46 + 0.05 * dry) * l, (0.17 + 0.12 * dry) * l); E.setColorAt(n++, c);
  }
  E.count = n; E.frustumCulled = false;
  // stones: small, half sunk, brown-grey like the crust they broke from
  let sg = new IcosahedronGeometry(1, 1); sg.deleteAttribute('uv'); sg.deleteAttribute('normal'); sg = mergeVertices(sg); const q = sg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + 0.32 * fbm2(n3, x * 1.4, y * 1.4 + z, 2); q.setXYZ(i, x * k, y * k * 0.55, z * k); } sg.computeVertexNormals();
  const sm = new MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); sm.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const NS = 900, S = new InstancedMesh(sg, sm, NS); n = 0;
  for (let k = 0; k < NS * 8 && n < NS; k++) {
    const nr = k % 2, a = R() * 6.283, r = nr ? 2.5 + Math.pow(R(), 1.4) * 32 : 0, x = nr ? CAM_SITE.x + Math.cos(a) * r : -120 + R() * 220, z = nr ? CAM_SITE.z + Math.sin(a) * r : -160 + R() * 290;
    if (lakeD(x, z) < 0.7 || ringE(x, z) > 0.96) continue; const [u, v] = toUV(x, z); if (Math.abs(u) < 11 && v > -14 && v < 34) continue;
    const s = 0.012 + Math.pow(R(), 5) * (nr ? 0.075 : 0.2); o.position.set(x, groundY(x, z) + s * 0.05, z); o.rotation.set((R() - 0.5) * 0.5, R() * 6.28, (R() - 0.5) * 0.5); o.scale.set(s * (0.8 + R() * 0.7), s, s * (0.7 + R() * 0.6)); o.updateMatrix(); S.setMatrixAt(n, o.matrix);
    const l = 0.24 + R() * 0.14; c.setRGB(l, l * (0.84 + R() * 0.06), l * (0.66 + R() * 0.1)); S.setColorAt(n++, c);
  }
  S.count = n; S.receiveShadow = true; S.frustumCulled = false;
  g.add(G, E, S); g.name = 'plants'; return g;
}
