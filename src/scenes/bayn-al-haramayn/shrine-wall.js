// The whole outer wall of a shrine: runs the bays and gates of wall-line.js round the outline, places what a front supplies, and collects the
// solids for walking. Used by husayn-front.js and facade.js (Abbas).
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clockTower } from './clock-tower.js';
import { gate } from './gate.js';
import { behind } from './plan.js';
import { roofSolids } from './roof-solids.js';
import { layOut } from './wall-line.js';

export const meta = { id: 'bayn-al-haramayn/shrine-wall', name: { fa: 'دیوار پیرامونی حرم', en: 'Outer wall of a shrine, all round' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['plan.js'], budget: { tris: 0 } };

// F: pitch, proud, gates; dress(put, bays): the front's own bays, put(geometry, material, name, list)
export function shrineWall(name, outline, gates, F, M, dress) {
  const G = new Group(), o = new Object3D(), { bays, gates: cut } = layOut(outline, gates, F.pitch), solids = []; G.name = `${name}-front`;
  const put = (geo, mat, part, list = bays) => { if (!list.length) return; const m = new InstancedMesh(geo, mat, list.length); list.forEach((f, i) => { o.position.set(f.x, 0, f.z); o.rotation.set(0, f.ry, 0); o.scale.set(f.w / F.pitch * 1.01, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = `${name}-front-${part}`; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; G.add(m); };
  dress(put, bays);
  for (const f of bays) solids.push(new BoxGeometry(f.w + 0.1, 2.6, 0.7).translate(0, 1.3, -0.05).rotateY(f.ry).translate(f.x, 0, f.z));
  // behind the bays of the plaza side lies a hollow strip under a thin roof: a level sheet at body height shuts it on the walking grid, so
  // that whoever lands there is set down in a hall, on the plaza or on the roof, never between the walls. The halls stay open.
  const shut = (w, d0, d1, x, f) => solids.push(new BoxGeometry(w, 0.1, d1 - d0).translate(x, 1.3, -(d0 + d1) / 2).rotateY(f.ry).translate(f.x, 0, f.z));
  for (const f of bays) shut(f.w + 0.3, 0, behind[name]([f.x, f.z]) + 0.8, 0, f);
  for (const { g, f } of cut) if (!g.simple) { const hw = g.open === true ? f.w - 1.6 : g.arch[0], s = (f.w - hw) / 2, D = behind[name]([f.x, f.z]) + 0.8; for (const q of [-1, 1]) shut(s, 0, D, q * (hw + s) / 2, f); shut(f.w, 7.5 - F.proud, D, 0, f); }
  solids.push(...roofSolids(name));
  G.userData.halls = [];
  for (const { g, f } of cut) {
    const O = g.simple ? 1 : F.proud, P = gate(g, f.w, O, M); P.position.set(f.x, 0, f.z); P.rotation.y = f.ry; G.add(P); if (P.userData.open) (G.userData.doors ||= []).push(P.userData.open); solids.push(P.userData.solid.rotateY(f.ry).translate(f.x, 0, f.z).toNonIndexed());
    if (g.clock) { const t = clockTower(g.h, g.clock, M); t.position.set(f.x - Math.sin(f.ry) * 1.5, 0, f.z - Math.cos(f.ry) * 1.5); t.rotation.y = f.ry; G.add(t); }
    if (!g.simple) { const c = Math.cos(f.ry), s = Math.sin(f.ry), at = (x, z) => [f.x + x * c + z * s, f.z - x * s + z * c], r = g.arch[0] / 2; G.userData.halls.push([at(-r, O + 1), at(r, O + 1), at(r, O - 7), at(-r, O - 7)]); }      // floor of the open hall
  }
  const solid = new Mesh(mergeGeometries(solids.map((q) => (q.index ? q.toNonIndexed() : q))), new MeshBasicMaterial()); solid.name = `${name}-solids`; G.userData.solids = solid;      // not drawn: for explore mode only
  return G;
}
