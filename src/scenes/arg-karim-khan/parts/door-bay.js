// The narrow entrance bays: an arched light of small panes above a dark beam, and below it a deep porch with a timber
// door wall: transom lights, a small-paned side light over a panel on each side, and a pair of panelled leaves that
// stand open inward (r0479, r0110, r0142).
import { Group, Shape, ShapeGeometry, Matrix4 } from 'three';
import { DOOR, FLOOR, archY } from '../wing-layout.js';
import { windowTimber, doorTimber } from '../materials/window-wood.js';
import { clearGlass } from '../materials/clear-glass.js';
import { cornerTile } from '../materials/corner-tile.js';
import { bar, sheet, archSheet, archFrame, merge, bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/door-bay', name: { fa: 'درگاه حیاط', en: 'Door bay' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 2.9, d: 2.2, h: 5.9 },
  sources: ['inventory #25, #22', 'r0479: the whole bay straight on; r0110: the leaves open inward; r0142: the tiled corners and the coved porch'],
  budget: { tris: 9000 },
};
const Z = -.3, WALL = -1.38, HALF = DOOR.w / 2, BEAM = 3.95, LIGHT = 4.27;

export function build(ctx, wings = null) {
  const root = new Group(); root.name = 'Door bays';
  const dark = windowTimber(), honey = doorTimber(), tile = cornerTile();
  const light = clearGlass({ cols: 5, rows: 6, seed: 5147, curtained: (i, j) => (j < 3 ? .92 : i === 4 ? .5 : i === 1 && j === 3 ? 0 : .06) });
  const side = clearGlass({ cols: 2, rows: 2, seed: 5153, top: [92, 102, 106], bottom: [58, 64, 62] });
  // the arched light and the beam under it
  const f = [archFrame(DOOR, 0, .09, LIGHT, Z + .06, .2)];
  for (const x of [-.84, -.29, .29, .84]) f.push(bar(x - .03, LIGHT, x + .03, archY(DOOR, x, .06), Z + .03, .09));
  for (const y of [4.8, 5.32, 5.84, 6.36]) { let x = HALF - .06; while (archY(DOOR, x, .06) < y) x -= .02; f.push(bar(-x, y - .03, x, y + .03, Z + .03, .09)); }
  f.push(...[-.55, -.03, .5].map((x) => bar(x, LIGHT + .06, x + .05, 5.32, Z + .06, .06)));   // two small casements
  f.push(bar(-HALF - .1, BEAM, HALF + .1, BEAM + .1, .05, .5), bar(-HALF - .06, BEAM + .1, HALF + .06, BEAM + .24, .02, .5), bar(-HALF - .12, BEAM + .24, HALF + .12, LIGHT + .02, .07, .5));
  for (let i = -20; i <= 20; i++) f.push(bar(i * .073 - .024, BEAM - .035, i * .073 + .024, BEAM, .04, .06));  // the dentils
  const pane = archSheet(DOOR, .07, LIGHT, Z - .02, (x, y) => [x / DOOR.w + .5, (y - LIGHT) / 2.75]);
  // the door wall at the back of the porch
  const d = [], B = FLOOR, T = 3.9, D = .62;
  for (const x of [-HALF + .1, -D - .04, D + .04, HALF - .1]) d.push(bar(x - .05, B, x + .05, T, WALL + .05, .12));
  for (const [y, t] of [[3.32, .07], [3.6, .05], [T - .06, .06]]) d.push(bar(-HALF + .05, y, HALF - .05, y + t, WALL + .05, .12));
  const lights = [sheet(-HALF + .1, 3.38, HALF - .1, T - .05, WALL - .02)];
  for (const s of [-1, 1]) {
    const c = s * (HALF - .1 + D + .04) / 2, w = (HALF - .1 - D - .04) / 2 - .05;
    d.push(bar(c - w, B, c + w, 2.2, WALL + .01, .05), bar(c - w, 2.16, c + w, 2.24, WALL + .04, .08), bar(c - w, B, c + w, B + .12, WALL + .04, .08), bar(c - .035, B, c + .035, 3.32, WALL + .035, .08));
    for (const t of [-1, 1]) { const m = c + t * w / 2; d.push(bar(m - .011, 2.24, m + .011, 3.32, WALL + .02, .03)); for (let j = 1; j < 4; j++) d.push(bar(m - w / 2 + .03, 2.24 + j * .27 - .011, m + w / 2 - .03, 2.24 + j * .27 + .011, WALL + .02, .03)); }
    lights.push(sheet(c - w, 2.24, c + w, 3.32, WALL - .02));
    // a leaf, three raised panels, swung inward to stand along the passage
    const leaf = [bar(0, B + .02, D, 3.3, 0, .05)];
    for (const [a, b] of [[B + .12, B + .55], [B + .68, B + 1.5], [B + 1.62, 3.18]]) leaf.push(bar(.09, a, D - .09, b, .022, .094));
    const m = new Matrix4().makeRotationY(1.62).setPosition(s * (D - .03), 0, WALL - .05);
    d.push(...leaf.map((g) => g.applyMatrix4(m)));
  }
  // tiled corners where the beam meets the jambs, over the cove
  const corners = [-1, 1].map((s) => {
    const q = new Shape(); q.moveTo(0, 0); q.lineTo(.42, 0); q.quadraticCurveTo(.1, -.06, 0, -.4); q.closePath();
    const g = new ShapeGeometry(q, 8).toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / .42, p.getY(i) / .42);
    if (s > 0) { g.scale(-1, 1, 1); for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i)]; p.setXY(i, p.getX(i + 1), p.getY(i + 1)); p.setXY(i + 1, ...a); const b = [uv.getX(i), uv.getY(i)]; uv.setXY(i, uv.getX(i + 1), uv.getY(i + 1)); uv.setXY(i + 1, ...b); } }
    g.computeVertexNormals(); return g.translate(s * (HALF - .02), BEAM - .03, .012);
  });
  const at = wings ? bayPlaces(wings, (b) => b.kind === 'door') : bayPlaces({ west: { bays: [{ u: 0, k: 1 }] } }, () => true);
  instances(root, at, [['arched lights', merge(f), dark, true], ['light panes', pane, light, true], ['door walls', merge(d), honey], ['door panes', merge(lights), side], ['tiled corners', merge(corners), tile]]);
  root.userData.applyColors = (col, n) => { for (const m of [dark, honey, light, side, tile]) m.userData.setNight(n); };
  return root;
}
