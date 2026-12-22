// The Ottoman arcade (riwaq) round the mataf, as restored after the mataf expansion: one storey of pointed arches on
// slender marble columns, two rows deep, each square bay under its own small white dome with a gilded finial, the
// stone a warm cream with darker voussoirs; inside, the deep shade by day and lanterns and warm light at night
// (g02-466514, f04-417630, h01-555897, g01-776144). Built as instanced modules along the court's outline (path.js).
import { Group, InstancedMesh, Object3D, Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, Vector2, PlaneGeometry } from 'three';
import { OTTO, PASSAGES } from './plan.js';
import { frames } from './path.js';

export const meta = {
  id: 'masjid-al-haram/ottoman-arcade', name: { fa: 'رواق عثمانی', en: 'The Ottoman arcade' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 131, d: 183, h: 11.2 }, sources: ['places/masjid-al-haram/NOTES.md#ottoman-arcade'], budget: { tris: 120000 },
};

// a wall panel one bay wide with a pointed arch through it (springing at `spring`, apex at `top`), `t` thick
export function archPanel(bay, h, spring, top, pier, t, y0 = 0) {
  // one outline, no holes: along the foot, up the left pier, round the arch, down the right pier, then the top
  const w = bay / 2 - pier, s = new Shape();
  s.moveTo(-bay / 2, y0); s.lineTo(-w, y0); s.lineTo(-w, spring);
  // a two-centred pointed arch
  s.quadraticCurveTo(-w, spring + (top - spring) * 0.75, 0, top);
  s.quadraticCurveTo(w, spring + (top - spring) * 0.75, w, spring);
  s.lineTo(w, y0); s.lineTo(bay / 2, y0); s.lineTo(bay / 2, h); s.lineTo(-bay / 2, h); s.lineTo(-bay / 2, y0);
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -t / 2);
  return g;
}

export function placeAll(meshes, F, fn) {
  const o = new Object3D();
  F.forEach((f, i) => { o.position.set(f.x, 0, f.z); o.rotation.set(0, f.ry, 0); o.scale.set(1, 1, 1); fn && fn(o, f, i); o.updateMatrix(); for (const m of meshes) m.setMatrixAt(i, o.matrix); });
  for (const m of meshes) m.instanceMatrix.needsUpdate = true;
}

export function build(M) {
  const G = new Group(); G.name = 'ottoman-arcade';
  const { depth: D, bay, h: H, archTop } = OTTO;
  const F = frames(0, bay), n = F.length;
  const inst = (geo, mat, shadow = true) => { const m = new InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; G.add(m); return m; };
  // local module: x along the arcade, +z outward (away from the Kaaba), the court face at z = 0
  const front = archPanel(bay + 0.02, H - 0.9, 4.3, archTop, 0.42, 0.7); front.translate(0, 0, 0.35);
  const mid = archPanel(bay + 0.02, H - 0.9, 4.3, archTop, 0.42, 0.6); mid.translate(0, 0, D / 2);
  const back = new PlaneGeometry(bay + 0.02, H - 0.9); back.translate(0, (H - 0.9) / 2, D - 0.1); back.rotateY(0); back.scale(1, 1, 1);
  const backM = new PlaneGeometry(bay + 0.02, H - 0.9); backM.rotateY(Math.PI); backM.translate(0, (H - 0.9) / 2, D - 0.1);
  const roof = new BoxGeometry(bay + 0.05, 0.9, D); roof.translate(0, H - 0.45, D / 2);
  const cornice = new BoxGeometry(bay + 0.05, 0.28, 0.5); cornice.translate(0, H - 0.75, -0.05);
  const col = new CylinderGeometry(0.2, 0.24, 4.3, 10); col.translate(-bay / 2, 2.15, 0.35);
  const colM = new CylinderGeometry(0.2, 0.24, 4.3, 10); colM.translate(-bay / 2, 2.15, D / 2);
  const cap = new BoxGeometry(0.62, 0.35, 0.62); cap.translate(-bay / 2, 4.42, 0.35);
  // the domes: a low drum and a dome over each of the two bays across the depth
  const domeProf = [[1.95, 0], [1.95, 0.45], [1.9, 0.6], [1.7, 1.15], [1.35, 1.6], [0.85, 1.92], [0.3, 2.06], [0, 2.08]].map(([r, y]) => new Vector2(r, y));
  const domeA = new LatheGeometry(domeProf, 16); domeA.translate(0, H, D * 0.27);
  const domeB = new LatheGeometry(domeProf, 16); domeB.translate(0, H, D * 0.75);
  const finA = new CylinderGeometry(0.03, 0.06, 0.7, 5); finA.translate(0, H + 2.4, D * 0.27);
  const finB = new CylinderGeometry(0.03, 0.06, 0.7, 5); finB.translate(0, H + 2.4, D * 0.75);
  const ball = new SphereGeometry(0.1, 6, 4); ball.translate(0, H + 2.3, D * 0.27);
  const lantern = new CylinderGeometry(0.22, 0.16, 0.55, 6); lantern.translate(0, 4.6, 1.6);
  const ms = [
    inst(front, M.stone), inst(mid, M.stone), inst(back, M.stone, false), inst(backM, M.opening, false), inst(roof, M.stone), inst(cornice, M.stoneDark),
    inst(col, M.marble), inst(colM, M.marble), inst(cap, M.stoneDark),
    inst(domeA, M.plaster), inst(domeB, M.plaster), inst(finA, M.gold, false), inst(finB, M.gold, false), inst(ball, M.gold, false),
    inst(lantern, M.lampGlow, false),
  ];
  // the arches' soffits and the bays' ceilings: plaster under the roof
  const ceil = new PlaneGeometry(bay, D); ceil.rotateX(Math.PI / 2); ceil.translate(0, H - 0.91, D / 2);
  ms.push(inst(ceil, M.plaster, false));
  placeAll(ms, F);
  // the back wall is open where the gates' ways come in
  const shut = F.filter((f) => !PASSAGES.some(([x, z]) => Math.hypot(f.x - x, f.z - z) < 7));
  for (const m of [ms[2], ms[3]]) m.count = shut.length; placeAll([ms[2], ms[3]], shut);
  G.userData.frames = F;
  return G;
}
