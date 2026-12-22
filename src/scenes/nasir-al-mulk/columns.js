// The twelve spiral-fluted stone columns of the west prayer hall (Nasir al-Mulk): one sculta column (18 flutes in a
// steep spiral that turns upright under a ring of hanging teeth, a bell with eight palmettes, a carved square impost),
// instanced in two rows of six. The spiral turns the other way in every other column (r08; the survey paper p02 says so).
import { Group, InstancedMesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scultaGeometry } from './sculta/load.js';
import * as stone from './mat/column-stone.js';
import { HALL, colX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/column', name: { fa: 'ستون سنگی پیچ', en: 'Spiral-fluted stone column' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-column.mjs',
  size: { w: 0.74, d: 0.74, h: 2.9 }, sources: ['NOTES.md#columns', 'SOURCES.md r01 r03 r04 r06 r08 r11 p02'], budget: { tris: 53500 },
};

// the mirror image of a non-indexed geometry (x -> -x, the winding turned back)
function mirrored(g) {
  const m = g.clone().scale(-1, 1, 1);
  for (const k of Object.keys(m.attributes)) {
    const a = m.attributes[k], n = a.itemSize;
    for (let t = 0; t < a.count; t += 3) for (let c = 0; c < n; c++) { const i = (t + 1) * n + c, j = (t + 2) * n + c, v = a.array[i]; a.array[i] = a.array[j]; a.array[j] = v; }
  }
  return m;
}

// the grooves between the flutes a little darker: old dust and the light they do not get
function groove(g) {
  const p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (Math.hypot(p.getX(i), p.getZ(i)) - 0.23) / 0.036)), k = 0.5 + 0.5 * Math.sqrt(t); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
}

// at: the column positions (default: the hall's twelve), [x, z, mirrored?]
export function build(ctx = {}, at = null) {
  const g = new Group(); g.name = 'columns';
  const mat = stone.build(ctx);
  const pos = at || colX.flatMap((x, i) => [[x, -HALL.ROWS, i % 2 === 1], [x, HALL.ROWS, i % 2 === 0]]);
  const mk = (geo, list, name) => {
    if (!list.length) return;
    const im = new InstancedMesh(geo, mat, list.length);
    list.forEach(([x, z], i) => im.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, z)));
    im.castShadow = im.receiveShadow = true; im.name = 'column-' + name; g.add(im);
  };
  // the spiral, the steps in which it dies away and the upright flutes: one mesh, and its mirror image for every other column
  const cyl = (part) => { const q = scultaGeometry(part, 'cyl', { m: 0.8, k: 2, aoMin: part === 'shaft' ? 0.5 : 0.42, aoPow: 1.0 }); if (/shaft|upright|bend|foot/.test(part)) groove(q); return q; };
  const fluted = mergeGeometries(['shaft', 'upright', ...Array.from({ length: 8 }, (_, i) => 'bend' + i)].map(cyl));
  mk(fluted, pos.filter((p) => !p[2]), 'shaft'); mk(mirrored(fluted), pos.filter((p) => p[2]), 'shaft-mirrored');
  mk(mergeGeometries(['foot', 'neck', 'bell', 'leaves'].map(cyl)), pos, 'capital');
  for (const part of ['impost', 'relief']) mk(scultaGeometry(part, 'box', { m: 0.8, k: 2, aoMin: 0.42, aoPow: 1.0 }), pos, part);
  // the finest carving (the impost's relief) is drawn only on the columns near the eye: it is under a pixel beyond
  const fine = g.getObjectByName('column-relief'), near = 13; let last = '';
  g.userData.lod = (eye) => {
    const l = pos.filter(([x, z]) => (x - eye.x) ** 2 + (z - eye.z) ** 2 < near * near), k = l.map((p) => p[0] + ',' + p[1]).join(' '); if (k === last) return; last = k;
    l.forEach(([x, z], i) => fine.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, z))); fine.count = l.length; fine.instanceMatrix.needsUpdate = true;
  };
  return g;
}
