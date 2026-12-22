// The twelve spiral-fluted stone columns of the west prayer hall (Nasir al-Mulk): one sculta column (20 flutes in a
// steep spiral that turns upright under a ring of hanging teeth, a bell with eight palmettes, a carved square impost),
// instanced in two rows of six. The spiral turns the other way in every other column (r08; the survey paper p02 says so).
import { Group, InstancedMesh, Matrix4, Mesh, CylinderGeometry, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scultaGeometry } from './sculta/load.js';
import * as stone from './mat/column-stone.js';
import { HALL, colX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/column', name: { fa: 'ستون سنگی پیچ', en: 'Spiral-fluted stone column' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-column.mjs',
  size: { w: 0.74, d: 0.74, h: 2.9 }, sources: ['NOTES.md#columns', 'SOURCES.md r01 r03 r04 r06 r08 r11 p02'], budget: { tris: 88000 },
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
  // every part twice: as cut, for the columns near the eye, and thinned (sculta/column-far.sculta), for those beyond NEAR; the impost
  // always whole, its relief as cut within FINE, thinned as far as FAR (under a pixel beyond). `sets`: [mesh, the columns it may stand for, near?]
  const NEAR = 9, FINE = 5, FAR = 13, sets = [], m4 = new Matrix4();
  const mk = (geo, list, name, when = null) => {
    if (!list.length) return;
    const im = new InstancedMesh(geo, mat, list.length);
    list.forEach(([x, z], i) => im.setMatrixAt(i, m4.makeTranslation(x, 0, z)));
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = 'column-' + name; g.add(im); if (when) sets.push([im, list, when]);
  };
  // the spiral, the steps in which it dies away and the upright flutes: one mesh, and its mirror image for every other column
  const cyl = (part) => { const q = scultaGeometry(part, 'cyl', { m: 0.8, k: 2, aoMin: /shaft/.test(part) ? 0.5 : 0.42, aoPow: 1.0 }); if (/shaft|upright|bend|foot/.test(part)) groove(q); return q; };
  const near = (d) => d < NEAR, far = (d) => d >= NEAR;
  for (const [pre, when, tag] of [['', near, ''], ['far_', far, '-far']]) {
    const fluted = mergeGeometries(['shaft', 'upright', ...Array.from({ length: 8 }, (_, i) => 'bend' + i)].map((n) => cyl(pre + n)));
    mk(fluted, pos.filter((p) => !p[2]), 'shaft' + tag, when); mk(mirrored(fluted), pos.filter((p) => p[2]), 'shaft-mirrored' + tag, when);
    mk(mergeGeometries(['foot', 'neck', 'bell'].map((n) => cyl(pre + n))), pos, 'capital' + tag, when);
  }
  mk(scultaGeometry('impost', 'box', { m: 0.8, k: 2, aoMin: 0.42, aoPow: 1.0 }), pos, 'impost', () => true); mk(scultaGeometry('relief', 'box', { m: 0.8, k: 2, aoMin: 0.42, aoPow: 1.0 }), pos, 'relief', (d) => d < FINE);
  mk(scultaGeometry('far_relief', 'box', { m: 0.8, k: 2, aoMin: 0.42, aoPow: 1.0 }), pos, 'relief-far', (d) => d >= FINE && d < FAR);
  // eye: the camera's place; fwd: its direction, once the shadows are drawn: columns behind it are left out
  // (for walking every column always stands: an unseen drum in each)
  const keep = new Mesh(mergeGeometries(pos.map(([x, z]) => new CylinderGeometry(0.27, 0.27, 2, 16).translate(x, 1, z))), new MeshBasicMaterial({ visible: false })); keep.name = 'columns-keep-out'; g.add(keep);
  let last = '';
  g.userData.lod = (eye, fwd = null) => {
    const dist = ([x, z]) => Math.hypot(x - eye.x, z - eye.z), behind = ([x, z]) => fwd && Math.abs(fwd.y) < 0.6 && (x - eye.x) * fwd.x + (z - eye.z) * fwd.z < -0.8;
    const k = pos.map((p) => (behind(p) ? 3 : dist(p) < FINE ? 2 : dist(p) < NEAR ? 1 : dist(p) < FAR ? 4 : 0)).join(''); if (k === last) return; last = k;
    for (const [im, list, when] of sets) { const l = list.filter((p) => when(dist(p)) && !behind(p)); l.forEach(([x, z], i) => im.setMatrixAt(i, m4.makeTranslation(x, 0, z))); im.count = l.length; im.visible = l.length > 0; im.instanceMatrix.needsUpdate = true; }
  };
  g.userData.lod({ x: pos[0][0], z: pos[0][1] });
  return g;
}
