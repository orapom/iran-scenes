// The twelve spiral-fluted stone columns of the west prayer hall (Nasir al-Mulk): one sculta column (12 ridges in a
// steep twist, a foot of round-topped tongues, a necking with hanging teeth, a palmette capital, a thin abacus, a carved
// impost block), instanced in two rows of six. The impost is made lower than the sculta model (r01: about half as tall
// as wide): squashed toward the springing, the column below stretched by under 3% to meet it.
import { Group, InstancedMesh, Matrix4 } from 'three';
import { scultaGeometry } from './sculta/load.js';
import * as stone from './mat/column-stone.js';
import { HALL, colX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/column', name: { fa: 'ستون سنگی پیچ', en: 'Spiral-fluted stone column' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-column.mjs',
  size: { w: 0.66, d: 0.66, h: 3.64 }, sources: ['NOTES.md#columns', 'SOURCES.md r01 r02 r03 r06 r08'], budget: { tris: 63000 },
};

// at: the column positions (default: the hall's twelve)
export function build(ctx = {}, at = null) {
  const g = new Group(); g.name = 'columns';
  const mat = stone.build(ctx);
  const IMP_K = 0.78, IMP0 = 3.22, SPRING = HALL.SPR, LOW_K = (SPRING - (SPRING - IMP0) * IMP_K) / IMP0;
  const pos = at || colX.flatMap((x) => [[x, -HALL.ROWS], [x, HALL.ROWS]]);
  const mats = [], impMats = [];
  for (const [x, z] of pos) {
    const r = new Matrix4().makeRotationY((x * 1.7 + z) % 6.28).setPosition(x, 0, z);
    mats.push(r.clone().multiply(new Matrix4().makeScale(1, LOW_K, 1)));
    impMats.push(r.clone().multiply(new Matrix4().makeTranslation(0, SPRING, 0)).multiply(new Matrix4().makeScale(1, IMP_K, 1)).multiply(new Matrix4().makeTranslation(0, -SPRING, 0)));
  }
  for (const part of ['shaft', 'foot', 'neck', 'capital', 'top', 'impost']) {
    const geo = scultaGeometry(part, part === 'top' || part === 'impost' ? 'box' : 'cyl', { m: 0.8, k: 2, aoMin: part === 'shaft' ? 0.6 : 0.45, aoPow: 1.0 });
    const im = new InstancedMesh(geo, mat, mats.length);
    (part === 'impost' ? impMats : mats).forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true; im.name = 'column-' + part; g.add(im);
  }
  return g;
}
