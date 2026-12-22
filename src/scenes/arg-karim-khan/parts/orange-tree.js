// The court's sour orange trees: several slim, slanting stems from a low fork, and a rounded crown 3-4 m across that starts above a
// walker's head, so that the wings show between the stems (r0102, r0124, r0140). The crown is a shell of leafy sprigs lit as one round body.
import { BufferGeometry, Color, CylinderGeometry, DataTexture, DoubleSide, Float32BufferAttribute, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshLambertMaterial, MeshStandardMaterial, SRGBColorSpace, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { canvas } from '../materials/canvas.js';

export const meta = {
  id: 'arg-karim-khan/orange-tree', name: { fa: 'درخت نارنج', en: 'Sour orange tree' },
  kind: 'tree', place: 'arg-karim-khan', made: 'code', size: { w: 3.6, d: 3.6, h: 4.7 },
  sources: ['inventory #18: r0102, r0124, r0140 (stems, crown, height beside people)'], budget: { tris: 300 },
};
// A sprig: glossy pointed leaves 7-10 cm long, set along a few twigs. The empty texels carry the leaves' mean colour, so far mipmaps keep it.
function sprig() {
  const w = 512, g = canvas(w, w), r = rng(4409);
  for (let i = 0; i < 360; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * .86, x = w / 2 + d * Math.sin(a) * w / 2, y = w / 2 + d * Math.cos(a) * w / 2, L = 16 + 11 * r(), W = L * (.36 + .12 * r()), turn = a + Math.PI / 2 + (r() - .5) * 2.4;
    const l = .42 + .3 * i / 360 + .36 * r() - .14 * Math.cos(a) * d - .12 * Math.abs(Math.sin(a) * d);
    g.save(); g.translate(x, y); g.rotate(turn);
    for (const [s, k] of [[1, 1], [-1, .86]]) { g.fillStyle = `rgb(${232 * l * k | 0},${Math.min(255, 259 * l * k) | 0},${185 * l * k | 0})`; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * .2, s * W * 1.5, L, 0); g.closePath(); g.fill(); }
    g.strokeStyle = `rgba(250,255,205,${.35 * l})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L * .9, 0); g.stroke(); g.restore();
  }
  const d = g.getImageData(0, 0, w, w).data, px = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((w - 1 - y) * w + x) * 4, on = d[i + 3] > 200; for (let k = 0; k < 3; k++) px[o + k] = on ? d[i + k] : [165, 184, 131][k]; px[o + 3] = d[i + 3]; }
  const t = new DataTexture(px, w, w); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// `trees`: [{ x, z, h, R?, foot?, color? }] (crown radius, height of its underside, leaf colour: for the square's broader trees); `bark`: the trunk's material. Returns the leaves and the stems; userData.posts are the stems to walk round.
export function build(ctx, trees = [{ x: 0, z: 0, h: 4.7 }], bark = new MeshStandardMaterial({ color: 0x6a5c4e, roughness: 1 })) {
  const xyz = [], nor = [], uv = [], colors = [], idx = [], stems = [], posts = [], up = new Vector3(0, 0, 1);
  const rod = (a, b, r0, r1) => { const A = new Vector3(...a), B = new Vector3(...b), D = B.clone().sub(A); stems.push(new CylinderGeometry(r1, r0, D.length(), 6, 1, true).applyMatrix4(new Matrix4().lookAt(B, A, up).multiply(new Matrix4().makeRotationX(Math.PI / 2))).translate(...A.lerp(B, .5).toArray())); };
  trees.forEach(({ x, z, h, R: wide, foot: low, color = 0x74913b }, n) => {
    const r = rng(9001 + n * 17), foot = (low ?? 1.72) + .3 * r(), R = (wide ?? 1.5) + (wide ? .3 : .4) * r(), Y = (h - foot) / 2, mid = foot + Y;
    const col = new Color(color).multiplyScalar(1.3 * (.73 + .48 * r()));
    // stems: two to four from a fork at knee to waist height, spreading into the crown
    const fork = .35 + .5 * r(), count = 2 + Math.floor(r() * 2.6), a0 = r() * 6.283, rad = (.058 + .02 * r()) * Math.max(1, h / 4.9);
    rod([x, 0, z], [x, fork, z], rad * 1.25, rad); posts.push([x, z, .1]);
    for (let j = 0; j < count; j++) {
      const a = a0 + j * 6.283 / count + (r() - .5) * .7, s = .34 + .3 * r(), k = [x + Math.cos(a) * s, foot + .1, z + Math.sin(a) * s];
      rod([x, fork - .05, z], k, rad * .74, rad * .52);
      for (const t of [-1, 1]) { const b = a + t * (.45 + .3 * r()); rod(k, [x + Math.cos(b) * R * .66, mid + (r() - .4) * Y * .5, z + Math.sin(b) * R * .66], rad * .5, rad * .22); }
    }
    // The crown: sprigs on a lumpy shell, facing out and a little up, with a few darker ones inside. The shell is open underneath.
    const lumps = Array.from({ length: 5 }, () => { const a = r() * 6.283, t = .2 + .7 * r(); return [Math.cos(a), t, Math.sin(a)]; }), N = Math.round(62 * Math.max(1, R * R / 3.4));
    for (let j = 0; j < N; j++) {
      const inside = j % 6 === 5, t = 1 - 1.86 * (j + .5) / N, a = a0 + j * 2.39996, q = Math.sqrt(1 - t * t), d = [q * Math.cos(a), t, q * Math.sin(a)];
      const lump = Math.max(...lumps.map((l) => (d[0] * l[0] + d[1] * l[1] + d[2] * l[2]) / Math.hypot(...l))), k = (inside ? .42 : .82) * (.68 + .42 * lump) + .16 * (r() - .5);
      const c = [x + d[0] * R * k, mid + d[1] * Y * k, z + d[2] * R * k], N3 = new Vector3(d[0] + (r() - .5) * .9, d[1] * .8 + .25 + (r() - .5) * .8, d[2] + (r() - .5) * .9).normalize();
      const U = new Vector3().crossVectors(up, N3).normalize().applyAxisAngle(N3, r() * 6.283), V = new Vector3().crossVectors(N3, U), size = Math.min(R, 1.75) * (.27 + .16 * r()), i = xyz.length / 3, shade = (.72 + r() * .48 + t * .21) * (inside ? .6 : 1);
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 1, 2].map((m) => c[m] + (U.getComponent(m) * u + V.getComponent(m) * v) * size); xyz.push(...p); uv.push(u * .5 + .5, v * .5 + .5);
        const o = new Vector3((p[0] - x) / R, (p[1] - mid) / Y + .12, (p[2] - z) / R).normalize().addScaledVector(N3, .35).normalize(); nor.push(o.x, o.y, o.z);
        const e = shade * (.93 + .42 * Math.max(-.9, Math.min(1, (p[1] - mid) / Y))); colors.push(col.r * e, col.g * e, col.b * e);
      }
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  });
  const g = new BufferGeometry(); for (const [k, a, s] of [['position', xyz, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', colors, 3]]) g.setAttribute(k, new Float32BufferAttribute(a, s)); g.setIndex(idx);
  const mat = new MeshLambertMaterial({ map: sprig(), vertexColors: true, side: DoubleSide, alphaTest: .42 });
  // both faces of a sprig take the crown's own light, not a mirrored one
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); };
  const leaves = new Mesh(g, mat), wood = new Mesh(mergeGeometries(stems), bark), root = new Group(); leaves.name = 'Orange trees'; wood.name = 'Orange tree stems'; root.name = 'Orange orchard';
  for (const m of [wood, leaves]) { m.castShadow = m.receiveShadow = true; root.add(m); }
  root.userData.posts = posts; return root;
}
