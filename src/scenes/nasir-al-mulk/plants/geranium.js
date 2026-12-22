// Potted geraniums (Pelargonium zonale, the courtyard's flowers in r23, r27, r28): a plain clay pot about 0.3 m
// across, a mound of rounded leaves, and five to eight round heads of red, pink, salmon or white flowers held above
// the leaves on short stalks. Built as instanced meshes for many pots at once.
import { Group, InstancedMesh, LatheGeometry, IcosahedronGeometry, CylinderGeometry, Vector2, Vector3, Matrix4, Quaternion, Euler, Color, MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';

export const meta = {
  id: 'nasir-al-mulk/geranium', name: { fa: 'شمعدانی گلدانی', en: 'Potted geranium' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.45, d: 0.45, h: 0.62 }, sources: ['SOURCES.md r23 r27 r28', 'NOTES.md#planting'], budget: { tris: 900 },
};

const FLOWER = ['#d8202c', '#e83a4a', '#f06a7a', '#e8708a', '#f08060', '#f4f0ea', '#c8183a'];

// spots: [[x, y, z, scale]]
export function build(ctx = {}, spots = [[0, 0, 0, 1]]) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'geraniums';
  const mat = (c, r, key) => glassPatch(new MeshStandardMaterial({ color: c, roughness: r }), U, { key, out: true });
  const potG = new LatheGeometry([[0, 0], [0.11, 0], [0.12, 0.02], [0.15, 0.24], [0.165, 0.25], [0.165, 0.28], [0.15, 0.28], [0.14, 0.26], [0, 0.24]].map(([r, y]) => new Vector2(r, y)), 14);
  const leafG = new IcosahedronGeometry(0.1, 1).scale(1, 0.55, 1), headG = new IcosahedronGeometry(0.045, 1), stalkG = new CylinderGeometry(0.006, 0.008, 0.16, 4).translate(0, 0.08, 0);
  const NL = 9, NF = 6;
  const pots = new InstancedMesh(potG, mat(0x8a6a52, 0.9, 'gpot'), spots.length);
  const leaves = new InstancedMesh(leafG, mat(0xffffff, 0.8, 'gleaf'), spots.length * NL);
  const heads = new InstancedMesh(headG, mat(0xffffff, 0.7, 'ghead'), spots.length * NF);
  const stalks = new InstancedMesh(stalkG, mat(0x4f6e34, 0.8, 'gstalk'), spots.length * NF);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), c = new Color();
  let li = 0, fi = 0;
  spots.forEach(([x, y, z, s = 1], i) => {
    const R = (k) => { const t = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return t - Math.floor(t); };
    pots.setMatrixAt(i, m.compose(new Vector3(x, y, z), q.identity(), new Vector3(s, s, s)));
    pots.setColorAt(i, c.setHSL(0.07, 0.25 + R(1) * 0.1, 0.38 + R(2) * 0.12));
    for (let k = 0; k < NL; k++) {   // the mound of leaves
      const a = k / NL * 6.283 + R(k + 3), r = k === 0 ? 0 : 0.08 + R(k + 4) * 0.06, h = 0.3 + (k === 0 ? 0.1 : R(k + 5) * 0.08);
      e.set((R(k + 6) - 0.5) * 0.5, a, (R(k + 7) - 0.5) * 0.5); q.setFromEuler(e);
      const k2 = 0.8 + R(k + 8) * 0.5;
      leaves.setMatrixAt(li, m.compose(new Vector3(x + Math.cos(a) * r * s, y + h * s, z + Math.sin(a) * r * s), q, new Vector3(s * k2, s * k2, s * k2)));
      leaves.setColorAt(li++, c.setHSL(0.26 + R(k + 9) * 0.05, 0.45, 0.2 + R(k + 10) * 0.08));
    }
    const fc = new Color(FLOWER[Math.floor(R(20) * FLOWER.length)]);
    for (let k = 0; k < NF; k++) {   // the flower heads on their stalks
      const a = k / NF * 6.283 + R(k + 30), r = 0.05 + R(k + 31) * 0.1, h = 0.4 + R(k + 32) * 0.12;
      const p = new Vector3(x + Math.cos(a) * r * s, y + h * s, z + Math.sin(a) * r * s);
      heads.setMatrixAt(fi, m.compose(p, q.identity(), new Vector3(s, s * 0.85, s)));
      heads.setColorAt(fi, c.copy(fc).offsetHSL((R(k + 33) - 0.5) * 0.03, 0, (R(k + 34) - 0.5) * 0.08));
      stalks.setMatrixAt(fi++, m.compose(new Vector3(p.x, p.y - 0.16 * s, p.z), q.identity(), new Vector3(s, s, s)));
    }
  });
  for (const im of [pots, leaves, heads, stalks]) { im.castShadow = im.receiveShadow = true; im.userData.noCollide = im !== pots; }
  pots.name = 'geranium-pots'; leaves.name = 'geranium-leaves'; heads.name = 'geranium-flowers'; stalks.name = 'geranium-stalks';
  g.add(pots, leaves, heads, stalks);
  return g;
}
