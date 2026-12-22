// The wide windows between the door bays, two kinds sharing one timber frame and three lattice panels below:
// `lattice`: star-lattice fields above (r0142, r0103); `glass`: a big sash of clear panes above (r0110, r0132).
import { Group } from 'three';
import { WIDE, FLOOR, archY } from '../wing-layout.js';
import { starLattice, girihStrip, windowPanel, windowTimber } from '../materials/window-wood.js';
import { clearGlass } from '../materials/clear-glass.js';
import { bar, sheet, archSheet, archFrame, archBand, merge, bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/wide-window', name: { fa: 'پنجرهٔ بزرگ گره‌چینی', en: 'Wide lattice window' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 4.2, d: .3, h: 6.2 },
  sources: ['inventory #25', 'r0142: three lower panels, a row of balusters, two rows of star fields and an arch head, strip along the arch',
    'r0426: panels and carved sill', 'r0110, r0132: the clear sash'],
  budget: { tris: 12000 },
};
const Z = -.3, M = .72;   // the frame's front behind the court face; the two mullions either side of the middle

export function build(ctx, wings = null) {
  const root = new Group(); root.name = 'Wide windows';
  const wood = windowTimber(), panel = windowPanel(), star = starLattice(), strip = girihStrip();
  const glass = clearGlass({ cols: 9, rows: 7, seed: 5119, top: [118, 146, 172], bottom: [92, 112, 130] });
  const h = WIDE.w / 2, y0 = FLOOR, rail = 3.62, up = 4.06;
  const frame = () => {
    const f = [archFrame(WIDE, 0, .12, y0, Z + .06, .24), bar(-h, y0, h, y0 + .2, Z + .12, .3)];
    for (const s of [-1, 1]) f.push(bar(s * M - .065, y0 + .2, s * M + .065, archY(WIDE, M, .1), Z + .09, .2));
    f.push(bar(-h + .1, rail - .07, h - .1, rail + .08, Z + .08, .18), bar(-h + .1, up - .09, h - .1, up, Z + .07, .16));
    for (let i = -7; i <= 7; i++) f.push(bar(i * .265 - .022, rail + .08, i * .265 + .022, up - .09, Z, .05));
    return f;
  };
  const xp = [-(M + h - .05) / 2, 0, (M + h - .05) / 2];
  const panels = merge(xp.map((x, i) => { const w = i === 1 ? .67 : .66; return sheet(x - w, y0 + .2, x + w, rail - .07, Z - .02); }));
  // lattice: rails across at the fields' edges and the strip under the arch
  const rails = [bar(-h + .1, 5.14, h - .1, 5.26, Z + .05, .14), bar(-M, 6.36, M, 6.46, Z + .05, .14)];
  const lattice = merge([archSheet(WIDE, .3, up, Z - .03, (x, y) => [x / 1.44 + .5, (y - up) / 1.12 + (y > 5.2 ? -.07 : 0)])]);
  const inner = [archFrame(WIDE, .32, .045, up, Z + .02, .08)];
  const band = archBand(WIDE, .12, .33, Z - .02, .44);
  const legs = merge([-1, 1].map((s) => { const g = sheet(s * (h - .225) - .105, up, s * (h - .225) + .105, WIDE.spring, Z - .02), uv = g.attributes.uv; for (let i = 0; i < 6; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v * 2.25, u); } return g; }));
  // glass: slim muntins, nine across and one every 0.42 m
  const muntins = [];
  for (let i = -4; i <= 4; i++) { const x = i * .46; if (Math.abs(Math.abs(x) - M) > .1) muntins.push(bar(x - .016, up, x + .016, archY(WIDE, x, .1), Z, .04)); }
  for (let y = up + .45; y < WIDE.spring + WIDE.rise - .3; y += .45) { let x = h - .1; while (archY(WIDE, x, .1) < y) x -= .02; muntins.push(bar(-x, y - .016, x, y + .016, Z, .04)); }
  const clear = archSheet(WIDE, .1, up, Z - .03, (x, y) => [x / WIDE.w + .5, (y - up) / 3.3]);
  for (const kind of ['lattice', 'glass']) {
    const at = wings ? bayPlaces(wings, (b) => b.kind === 'wide' && b.sash === kind) : bayPlaces({ west: { bays: [{ u: kind === 'glass' ? 3 : -3, k: 1 }] } }, () => true);
    if (!at.length) continue;
    if (kind === 'lattice') instances(root, at, [['lattice frames', merge([...frame(), ...rails, ...inner]), wood, true], ['window panels', panels, panel, true], ['star lattice', lattice, star, true], ['arch strip', merge([band, legs]), strip, true]]);
    else instances(root, at, [['sash frames', merge([...frame(), ...muntins]), wood, true], ['window panels', panels, panel, true], ['clear sash', clear, glass, true]]);
  }
  root.userData.applyColors = (col, n) => { for (const m of [wood, panel, star, strip, glass]) m.userData.setNight(n); };
  return root;
}
