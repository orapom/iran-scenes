// The mataf expansion (2013-2020) round the Ottoman arcade: a ring of pale marble-clad storeys, tall arches on the
// ground floor and a second tier above with a balustrade, the roof terrace with its light masts (white floodlight
// clusters that light the mataf at night) (g02-466514, f04-807942, g01-776144, h01-581197). Instanced modules along
// path.js. The halls behind it, their floors and the roof terrace itself are halls/'s: its rooms open behind these arches
// when someone comes near, and the lit panels that stand for them from across the mataf are then put away (ringParts).
import { Group, InstancedMesh, BoxGeometry, CylinderGeometry, PlaneGeometry, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, AdditiveBlending, DoubleSide, Mesh } from 'three';
import { glowTexture } from '../../tex.js';
import { OTTO, RING, CAM_LOCAL } from './plan.js';
import { frames, polygon } from './path.js';
import { archPanel, placeAll } from './ottoman.js';

export const meta = {
  id: 'masjid-al-haram/expansion', name: { fa: 'توسعهٔ مطاف', en: 'The mataf expansion' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 164, d: 166, h: 35 }, sources: ['places/masjid-al-haram/NOTES.md#expansion'], budget: { tris: 150000 },
};

export const G0 = OTTO.depth + RING.gap;            // the expansion's court face, metres out from the court outline
export const ROOF = RING.floors[2];                 // the roof terrace (the camera stands on it)

// what halls/ needs of the ring: the first-floor gallery's slab, and the panels it replaces when seen from inside
export const ringParts = { slab1: null, backs: [] };

export function build(M) {
  const G = new Group(); G.name = 'expansion';
  const bay = RING.bay, F = frames(G0, bay), n = F.length;
  const f1 = RING.floors[1], roof = ROOF;
  const inst = (geo, mat, shadow = true) => { const m = new InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; G.add(m); return m; };
  // ground storey: tall arches on square piers; first storey: arches with a balustrade; a cornice under the roof
  const a0 = archPanel(bay + 0.04, f1, 7.6, 10.6, 0.9, 1.1); a0.translate(0, 0, 0.55);
  const a1 = archPanel(bay + 0.04, roof - f1, 5.8, 8.3, 0.9, 1.0); a1.translate(0, f1, 0.5);
  const back0 = new PlaneGeometry(bay + 0.04, f1); back0.rotateY(Math.PI); back0.translate(0, f1 / 2, 9);
  const back1 = new PlaneGeometry(bay + 0.04, roof - f1); back1.rotateY(Math.PI); back1.translate(0, f1 + (roof - f1) / 2, 7);
  const slab1 = new BoxGeometry(bay + 0.05, 0.9, 9.2); slab1.translate(0, f1 - 0.45, 4.6);
  const ceil0 = new PlaneGeometry(bay, 9); ceil0.rotateX(Math.PI / 2); ceil0.translate(0, f1 - 0.91, 4.5);
  const ceil1 = new PlaneGeometry(bay, 7); ceil1.rotateX(Math.PI / 2); ceil1.translate(0, roof - 0.01, 3.5);
  const band = new BoxGeometry(bay + 0.05, 0.55, 0.4); band.translate(0, f1 + 0.2, 0.0);
  const corn = new BoxGeometry(bay + 0.05, 0.5, 0.5); corn.translate(0, roof - 0.3, 0.0);
  // a thin balustrade on the first storey and a metal rail on the roof edge (the roof is open to the mataf)
  const bal = new BoxGeometry(bay, 1.0, 0.18); bal.translate(0, f1 + 0.5, 0.2);
  const rail = new BoxGeometry(bay, 0.06, 0.06); rail.translate(0, roof + 1.05, 0.3);
  const post = new BoxGeometry(0.05, 1.05, 0.05); post.translate(-bay / 2, roof + 0.52, 0.3);
  const curb = new BoxGeometry(bay + 0.05, 0.25, 0.4); curb.translate(0, roof + 0.12, 0.2);
  // gilded capitals and lamps in the ground storey (the photos: brass lanterns in every arch)
  const capG = new BoxGeometry(1.3, 0.5, 1.3); capG.translate(-bay / 2, 7.4, 0.55);
  const lamp0 = new CylinderGeometry(0.32, 0.22, 0.9, 6); lamp0.translate(0, 8.4, 2.5);
  const lamp1 = new CylinderGeometry(0.28, 0.2, 0.75, 6); lamp1.translate(0, f1 + 5.2, 2.2);
  const ms = [
    inst(a0, M.stoneW), inst(a1, M.stoneW), inst(back0, M.openingW, false), inst(back1, M.openingW, false), inst(slab1, M.stoneW),
    inst(ceil0, M.plaster, false), inst(ceil1, M.plaster, false), inst(band, M.stoneW), inst(corn, M.stoneW),
    inst(bal, M.stoneW), inst(rail, M.silver, false), inst(post, M.silver, false), inst(curb, M.stoneW, false),
    inst(capG, M.gold, false), inst(lamp0, M.lampGlow, false), inst(lamp1, M.lampGlow, false),
  ];
  placeAll(ms, F);
  ringParts.slab1 = ms[4];   // the panels leave slits where the ring curves: one dim band all round behind them
  const band0 = [], P = polygon(G0 + 9.3); P.forEach(([x, z], i) => { const [u, v] = P[(i + 1) % P.length]; band0.push(x, 0, z, u, 0, v, u, roof - 0.9, v, x, 0, z, u, roof - 0.9, v, x, roof - 0.9, z); });
  const bg = new BufferGeometry(); bg.setAttribute('position', new Float32BufferAttribute(band0, 3)); bg.computeVertexNormals();
  const dim = new Mesh(bg, M.openingW); dim.material.side = DoubleSide; G.add(dim); ringParts.backs = [ms[2], ms[3], dim];
  // the light masts on the roof: every third bay, 2.5 m in from the edge, 10 m tall, a cluster of floodlights on top
  const MF = F.filter((f, i) => i % 3 === 0 && Math.hypot(f.x - CAM_LOCAL.pos[0], f.z - CAM_LOCAL.pos[2]) > 30), nm = MF.length;   // none right beside the camera
  const mastG = new CylinderGeometry(0.16, 0.26, 10, 8); mastG.translate(0, roof + 5, 3.2);
  const headG = new BoxGeometry(1.4, 0.7, 0.9); headG.translate(0, roof + 10.2, 3.2);
  const mast = new InstancedMesh(mastG, M.silver, nm), head = new InstancedMesh(headG, M.lampGlow, nm);
  mast.castShadow = true; G.add(mast, head); placeAll([mast, head], MF);
  // the floodlights' glare at night: a soft glow on every mast head (one point cloud)
  const gp = new Float32Array(nm * 3);
  MF.forEach((f, i) => { gp.set([f.x + f.nx * 3.2, roof + 10.2, f.z + f.nz * 3.2], i * 3); });
  const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(gp, 3));
  const glow = new Points(gg, new PointsMaterial({ map: glowTexture(), size: 7, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, color: 0xfff6e8, fog: false }));
  glow.renderOrder = 5; G.add(glow); G.userData.glow = glow;
  G.userData.frames = F;
  return G;
}
