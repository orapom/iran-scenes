// The flat ground, the streets and the plaza's floor, from the map's outlines; the slabs are drawn in mats.js.
import { Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './mats.js';
import { flat, ribbon } from './shapes.js';
import { pit } from './husayn-inside/plan.js';
import { PLAZA, STREETS, STREET_W } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/ground', name: { fa: 'زمین، خیابان‌ها و کف بین‌الحرمین', en: 'Ground, streets and the plaza floor' },
  kind: 'terrain', place: 'bayn-al-haramayn', made: 'code', size: { w: 5000, d: 5000, h: 0.1 }, sources: ['plan.js', 'make-plan.mjs'], budget: { tris: 3000 },
};

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(); g.name = 'ground';
  const add = (geo, mat, name) => { const m = new Mesh(geo, mat); m.name = name; m.receiveShadow = true; g.add(m); return m; };
  const land = add(flat(Array.from({ length: 96 }, (_, i) => [2500 * Math.cos(i / 48 * Math.PI), 2500 * Math.sin(i / 48 * Math.PI)]), -0.15, [pit()]), M.land, 'land');
  add(mergeGeometries(STREETS.map((s) => ribbon(s.p, s.w || STREET_W[s.kind] || 5, -0.04))), M.street, 'streets');
  const plaza = add(flat(PLAZA.p, 0), M.plaza, 'plaza');
  plaza.renderOrder = 5;      // after every other solid thing: what stands on the floor hides it before its costly material runs
  g.userData.floors = [land, plaza];
  return g;
}
