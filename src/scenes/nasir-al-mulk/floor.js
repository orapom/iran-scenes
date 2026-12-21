// The prayer hall's floor (Nasir al-Mulk): turquoise glazed tiles, bare along the walls and between the rugs (r05,
// r13); under each window a dark stone threshold and the orosi's wooden sill.
import { Group, Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from './light.js';
import { floorTexture } from './tex.js';
import { HALL, WIN, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/floor', name: { fa: 'کف کاشی شبستان', en: 'Prayer hall floor' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 25.2, d: 12.5, h: 0.12 }, sources: ['SOURCES.md r05 r13'], budget: { tris: 400 },
};
export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'hall-floor';
  const floorT = floorTexture(); floorT.repeat.set((2 * HALL.END_X) / 1.2, (HALL.WALL_Y + WIN.y + 0.4) / 1.2);
  const floor = new Mesh(new PlaneGeometry(2 * HALL.END_X, HALL.WALL_Y + WIN.y + 0.4), glassPatch(new MeshStandardMaterial({ map: floorT, roughness: 0.3 }), U, { key: 'floor', out: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = (HALL.WALL_Y - WIN.y - 0.4) / 2; floor.receiveShadow = true; floor.name = 'floor';
  const sills = [], woods = [];
  for (const x of bayX) {
    sills.push(new BoxGeometry(WIN.recessW, 0.05, WIN.y - HALL.WALL_Y + 0.06).translate(x, 0.025, -(HALL.WALL_Y + WIN.y) / 2));
    woods.push(new BoxGeometry(WIN.w + 0.04, 0.12, 0.1).translate(x, 0.06, -WIN.y + 0.03));
  }
  const sill = new Mesh(mergeGeometries(sills), glassPatch(new MeshStandardMaterial({ color: 0x4a4038, roughness: 0.7 }), U, { key: 'sill' }));
  const wood = new Mesh(mergeGeometries(woods), glassPatch(new MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.6 }), U, { key: 'wood' }));
  sill.receiveShadow = wood.receiveShadow = true; sill.name = 'sills'; wood.name = 'orosi-sills';
  g.add(floor, sill, wood);
  return g;
}
