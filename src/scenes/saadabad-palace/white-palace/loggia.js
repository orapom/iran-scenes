// The garden front's two-storey loggia: a recess 16.35 m wide and 3.85 m deep (its depth solved from white-palace-168),
// six round columns a floor at 3.04 m centres, the slab of the upper floor with its moulded edge, plastered walls with a
// string line, five doors a floor and one in each end, a red stone dado below (white-palace-001, 166, 168).
import { InstancedMesh, Matrix4 } from 'three';
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, GZ, LOG, LOG_DOORS, UPPER, GARDEN_STAIR } from './plan.js';
import { columnSoups } from './column.js';
import { doorHoles } from './door.js';

export const meta = {
  id: 'saadabad-palace/white-palace-loggia', name: { fa: 'ایوان دوطبقهٔ باغ', en: 'White Palace: the garden loggia' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 17, d: 4.2, h: 13.4 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (001, 166, 168)'], budget: { tris: 36000 },
};
export function build() {
  const M = materials(), g = placed('white-palace-loggia'), w = new Soup(), t = new Soup(), r = new Soup(), f = new Soup(), { x0, x1, back: B, open1, open2, cols, colZ } = LOG;
  w.wash = 1; for (const [y0, y1] of [[0, open1 + 0.12], [UPPER, open2 + 0.12]]) {
    w.ao = 0.68; w.wall([x0, B], [x1, B], y0, y1, doorHoles([x0, B], [x1, B], y0 - 0.1, y1)); w.ao = 0.78;
    w.wall([x1, B], [x1, GZ], y0, y1, doorHoles([x1, B], [x1, GZ], y0 - 0.1, y1)); w.wall([x0, GZ], [x0, B], y0, y1, doorHoles([x0, GZ], [x0, B], y0 - 0.1, y1));
    w.ao = 0.6; w.quad([x0, y1, B], [x1, y1, B], [x1, y1, GZ - 0.9], [x0, y1, GZ - 0.9]);
    // the beam over the columns
    w.ao = 0.75; w.box(x0, y1 - 0.12, GZ - 0.9, x1, y1 + 0.02, GZ - 0.002, 'xXY');
    t.ao = 0.7; for (const y of [y1 - 1.75, y1 - 1.68]) t.box(x0, y, B, x1, y + 0.035, B + 0.03, 'xXz');
  }
  // the end doors of the lower floor stand in front of these walls' faces; the upper floor's slab with its edge
  t.ao = 0.95; t.sweep([[x1 + 0.28, GZ - 0.02], [x0 - 0.28, GZ - 0.02]], [[0, open1], [0.05, open1], [0.05, open1 + 0.55], [0.11, open1 + 0.6], [0.16, open1 + 0.68], [0.16, open1 + 0.78], [0.02, open1 + 0.83]], false, true);
  f.ao = 0.75; f.quad([x0, UPPER, GZ + 0.12], [x1, UPPER, GZ + 0.12], [x1, UPPER, B], [x0, UPPER, B]);
  const lo = new Soup(); lo.ao = 0.85; lo.quad([x0 - 0.2, 0, GARDEN_STAIR.o0], [x1 + 0.2, 0, GARDEN_STAIR.o0], [x1 + 0.2, 0, B], [x0 - 0.2, 0, B]);
  // red dado below, between the doors
  r.ao = 0.72; const e = [x0, ...LOG_DOORS.flatMap((x) => [x - 1.02, x + 1.02]), x1]; for (let i = 0; i < e.length; i += 2) r.box(e[i], 0, B, e[i + 1], 0.8, B + 0.05, 'zy');
  g.add(w.mesh(M.plaster, 'wp-loggia-walls'), t.mesh(M.trim, 'wp-loggia-mouldings'), r.mesh(M.red, 'wp-loggia-dado')); const F = lo.mesh(M.paving, 'wp-loggia-floor'), Fu = f.mesh(M.paving, 'wp-loggia-floor-upper'); g.add(F, Fu); g.userData.ground = [F];
  // the twelve columns
  const m = new Matrix4(), C = columnSoups(open1 + 0.01);
  for (const [k, mat] of [['shaft', M.trim], ['base', M.pink]]) { const I = new InstancedMesh(C[k].geometry(), k === 'base' ? mat : mat, 12); I.name = `wp-columns-${k}`; I.castShadow = I.receiveShadow = true;
    for (let i = 0; i < 12; i++) { const up = i > 5; m.makeScale(1, up ? (open2 - UPPER) / open1 : 1, 1); m.setPosition(cols[i % 6], up ? UPPER : 0, colZ); I.setMatrixAt(i, m); } I.computeBoundingSphere(); g.add(I); }
  return g;
}
