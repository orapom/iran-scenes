// The Takht-e Marmar (Marble Throne) building on the north side of the garden, facing south down the long pool: put
// together from its parts: the tile front (./facade.js), the twisted columns (./columns.js), the mirror hall
// (./hall.js) and the throne (./throne.js); here also the thin pale canopy over the iwan, the door stairs, the downpipes,
// the plain brick back and sides and the zinc roofs. Frame: x east, y up from the paving, the front face at z = ZF.
import { CylinderGeometry, Mesh, Group, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box } from './geo.js';
import { litPatch } from './materials.js';
import { facade, ZF, D } from './facade.js';
import { hall } from './hall.js';
import { column } from './columns.js';
import { throne } from './throne.js';
import { marbleTextures } from './tex.js';
import { alone } from './alone.js';

export const meta = {
  id: 'golestan-palace/palace', name: { fa: 'عمارت تخت مرمر', en: 'Marble Throne building' }, kind: 'building', place: 'golestan-palace', made: 'code',
  size: { w: 70.2, d: 11, h: 14.4 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 45000 },
};
export { ZF };
const { PIER, PLAT, LINTEL, EAVE, WALLTOP, COPE, MAIN, WINGTOP, BAY, WINGS, WALL_D } = D;

export function palace(U, stoneTex) {
  const G = new Group(), F = facade(U); G.add(F.front);
  const pale = new MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap }); litPatch(pale, U, 'eave');
  const eave = new Mesh(mergeGeometries([box(-PIER - 0.3, PIER + 0.3, EAVE + 0.06, EAVE + 0.16, ZF - WALL_D, ZF + 1.5), box(-PIER - 0.1, PIER + 0.1, EAVE, EAVE + 0.07, ZF - WALL_D, ZF + 1.1)]), pale);
  eave.castShadow = eave.receiveShadow = true; G.add(eave);
  // no stair in the middle: the carved base runs on unbroken; short stairs of five steps rise only to the four doors
  const steps = [];
  for (const s of [-1, 1]) for (const b of F.doors) for (let k = 0; k < 5; k++) steps.push(box(s * b.c - b.w / 2 - 0.1, s * b.c + b.w / 2 + 0.1, 0, F.DOOR_Y - k * 0.2, ZF - WALL_D, ZF + (k + 1) * 0.3));
  const stepMesh = new Mesh(mergeGeometries(steps), pale); stepMesh.receiveShadow = stepMesh.castShadow = true; G.add(stepMesh);

  const MARB = marbleTextures(512), colMat = new MeshStandardMaterial({ color: 0xd6c4ae, roughness: 0.5, metalness: 0, map: MARB.map }); litPatch(colMat, U, 'col');
  const cg = column(LINTEL - PLAT, 0.42);
  for (const x of [-3.75, 3.75]) { const m = new Mesh(cg, colMat); m.position.set(x, PLAT, ZF - 0.1); m.castShadow = m.receiveShadow = true; G.add(m); }
  const H = hall(U, stoneTex); G.add(H.group);
  const T = throne(MARB, (m) => litPatch(m, U, 'marble')); T.material.emissive.set('#4d4638'); T.position.set(0, PLAT, H.back + 3.75); G.add(T);

  const pipes = [];
  for (const s of [-1, 1]) for (const x of F.pipes) pipes.push(new CylinderGeometry(0.09, 0.09, WALLTOP - 0.2, 8).translate(s * x, (WALLTOP - 0.2) / 2, ZF + 0.12).toNonIndexed());
  const pipeMat = new MeshStandardMaterial({ color: 0xa9aaa6, roughness: 0.45, metalness: 0.4 }); litPatch(pipeMat, U, 'pipe');
  const pm = new Mesh(mergeGeometries(pipes), pipeMat); pm.castShadow = true; G.add(pm);

  // the back and the ends: plain buff brick (the building is 10.5 m deep); grey zinc roofs behind the coping
  const END = MAIN + WINGS * BAY, brick = new MeshStandardMaterial({ color: 0xc4a47c, roughness: 0.9 }); litPatch(brick, U, 'back', 0.12);
  const shell = [box(-MAIN, MAIN, 0, WALLTOP, ZF - 10.5, ZF - 10.2), box(-MAIN, MAIN, WALLTOP - 0.3, WALLTOP, ZF - 10.5, ZF - 0.9)];
  for (const s of [-1, 1]) { const q = (a, b) => (s < 0 ? [-b, -a] : [a, b]); shell.push(box(...q(MAIN - 0.3, MAIN), 0, WALLTOP, ZF - 10.5, ZF - 0.4), box(...q(MAIN, END), 0, WINGTOP, ZF - 10.5, ZF - 0.6), box(...q(PIER - 1.3, PIER - 1.1), PLAT, WALLTOP, ZF - 10.2, ZF - 0.5)); }
  const back = new Mesh(mergeGeometries(shell), brick); back.receiveShadow = back.castShadow = true; G.add(back);
  const roofM = new MeshStandardMaterial({ color: 0x8e918f, roughness: 0.55, metalness: 0.35 });
  const hip = (xa, xb, za, zb, ya, yb) => new CylinderGeometry(0.55, 1, 1, 4, 1, false, Math.PI / 4).scale((xb - xa) / Math.SQRT2, yb - ya, (zb - za) / Math.SQRT2).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2).toNonIndexed();
  const rm = new Mesh(mergeGeometries([hip(-20.5, 20.5, ZF - 10.3, ZF - 0.7, COPE - 0.1, COPE + 0.75), hip(MAIN, END, ZF - 10.3, ZF - 0.8, WINGTOP, WINGTOP + 0.7), hip(-END, -MAIN, ZF - 10.3, ZF - 0.8, WINGTOP, WINGTOP + 0.7)]), roofM);
  rm.receiveShadow = true; G.add(rm);
  return { group: G, steps: stepMesh, layout: { ...D, ZF, END } };
}
export function build() { return alone((U, stone) => palace(U, stone).group.translateZ(-ZF)); }
