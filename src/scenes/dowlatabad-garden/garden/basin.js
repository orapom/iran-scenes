// The stone of the water: the long pool's flush coping and walls (5.8 x 205 m), the fountain heads on its middle line,
// little egg-shaped stones just over the water (c34, w47, w07), and the low marble basin before the orsi with its spout
// (c34, w01); their jets.
import { Mesh, InstancedMesh, Group, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, TorusGeometry, Object3D, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture, DoubleSide, LatheGeometry, Vector2 } from 'three';
import { rng } from '../../../tex.js';
import { stoneTextures } from '../tex.js';
import { POOL, BASIN } from '../layout.js';
import { box, merge, finish, WORLD } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/basin', name: { fa: 'لبه و فوارهٔ استخر', en: 'Pool coping and fountains' }, kind: 'prop', place: 'dowlatabad-garden', made: 'code',
  size: { w: 6.5, d: 218, h: 0.6 }, sources: ['OpenStreetMap way 440601777', 'refs c34, w47, w07'], budget: { tris: 9000 },
};
export const FOUNTAINS = (() => { const L = []; for (let z = POOL.first; z < POOL.z0 - 1; z += POOL.step) L.push(z); return L; })();
export function build(ctx) {
  const { U } = shared(ctx), G = new Group(), { hw, z0, z1, cope: c, top, water: wy } = POOL, cw = hw + c, C = [];
  C.push(box(-cw, -hw, -0.02, top, z1 - c, z0 + c), box(hw, cw, -0.02, top, z1 - c, z0 + c), box(-hw, hw, -0.02, top, z0, z0 + c), box(-hw, hw, -0.02, top, z1 - c, z1));
  C.push(box(-hw - 0.02, -hw + 0.01, wy - 0.5, top, z1, z0), box(hw - 0.01, hw + 0.02, wy - 0.5, top, z1, z0), box(-hw, hw, wy - 0.5, top, z1 - 0.01, z1 + 0.01));
  const { hw: b, z0: ba, z1: bb } = BASIN, k = 0.24, h = 0.17;
  C.push(box(-b, b, -0.02, h, ba, ba + k), box(-b, b, -0.02, h, bb - k, bb), box(-b, -b + k, -0.02, h, ba, bb), box(b - k, b, -0.02, h, ba, bb), box(-b, b, -0.02, 0.05, ba, bb), box(-0.34, -0.2, -0.02, h + 0.02, bb - k, z1 - c), box(0.2, 0.34, -0.02, h + 0.02, bb - k, z1 - c));
  const st = stoneTextures(512), m = new MeshStandardMaterial({ color: 0xc4bbac, roughness: 0.7, map: st.map, normalMap: st.normalMap }); litPatch(m, U, 'cope', 0.35);
  const stone = new Mesh(merge(C.map((g) => finish(g, WORLD, 1))), m); stone.castShadow = stone.receiveShadow = true; stone.name = 'stone'; G.add(stone);
  const bw = new Mesh(finish(box(-b + k, b - k, 0.1, 0.125, ba + k, bb - k), WORLD, 1), new MeshStandardMaterial({ color: 0x4a5240, roughness: 0.06, metalness: 0.1 })); bw.userData.noCollide = true; G.add(bw);
  // the heads: a round stone post with a ring near its top and a domed cap, on a flat foot (c12, w14, c29); one draw, culled as a whole
  const foot = new CylinderGeometry(0.1, 0.2, 0.05, 14).translate(0, 0.0, 0).toNonIndexed(), egg = new LatheGeometry([[0.088, 0], [0.084, 0.27], [0.076, 0.275], [0.076, 0.29], [0.084, 0.295], [0.082, 0.33], [0.066, 0.37], [0.036, 0.395], [0, 0.4]].map(([a, b]) => new Vector2(a, b)), 14).toNonIndexed(), hm = new MeshStandardMaterial({ color: 0xa79c88, roughness: 0.85 }); litPatch(hm, U, 'head', 0.4);
  const heads = new InstancedMesh(merge([foot, egg]), hm, FOUNTAINS.length), o = new Object3D(); FOUNTAINS.forEach((z, i) => { o.position.set(0, wy, z); o.updateMatrix(); heads.setMatrixAt(i, o.matrix); }); heads.castShadow = true; G.add(heads);
  // the jets that play: low ones, each head a finger-high bubble and a loose crown of drops (c36, w01)
  const J = FOUNTAINS.filter((z, i) => z < 60 && i % 2 === 1), jm = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: DoubleSide });
  const jets = new InstancedMesh(new CylinderGeometry(0.005, 0.014, 0.2, 6, 1, true).translate(0, 0.1, 0), jm, J.length); J.forEach((z, i) => { o.position.set(0, wy + 0.4, z); o.updateMatrix(); jets.setMatrixAt(i, o.matrix); }); jets.userData.noCollide = true; G.add(jets);
  const rm = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false }), rings = new InstancedMesh(new TorusGeometry(0.4, 0.035, 4, 20).rotateX(Math.PI / 2), rm, J.length); J.forEach((z, i) => { o.position.set(0, wy + 0.01, z); o.updateMatrix(); rings.setMatrixAt(i, o.matrix); }); rings.userData.noCollide = true; G.add(rings);
  const ND = 54, r = rng(31), D = []; for (const z of J) for (let i = 0; i < ND; i++) D.push({ z, a: r() * 6.28, v: 0.3 + r() * 0.5, up: 1.3 + r() * 0.7, ph: r() });
  const dg = new BufferGeometry(); dg.setAttribute('position', new Float32BufferAttribute(new Float32Array(D.length * 3), 3));
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; const x = dc.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const dm = new PointsMaterial({ map: new CanvasTexture(dc), size: 0.055, transparent: true, depthWrite: false, color: 0xf4f8f8, opacity: 0.8 }), drops = new Points(dg, dm); drops.frustumCulled = false; G.add(drops);
  G.userData.drops = drops;
  G.userData.applyColors = () => { const l = U.uLamp.value; jm.color.setRGB(1 - 0.5 * l, 1 - 0.6 * l, 1 - 0.7 * l); rm.color.copy(jm.color); dm.color.copy(jm.color); };
  G.userData.update = (t) => {
    jm.opacity = 0.6 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29); rm.opacity = 0.18 + 0.05 * Math.sin(t * 9);
    const P = dg.attributes.position.array; for (let i = 0; i < D.length; i++) { const d = D[i], T = ((t * 1.4 + d.ph) % 1) * 0.68, rr = d.v * T; P[i * 3] = Math.cos(d.a) * rr; P[i * 3 + 1] = Math.max(wy, wy + 0.42 + d.up * T - 4.9 * T * T); P[i * 3 + 2] = d.z + Math.sin(d.a) * rr; } dg.attributes.position.needsUpdate = true;
  };
  return G;
}
