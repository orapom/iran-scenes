// The lower storey: 33 pointed vaults through the bridge, each in a square panel (r52, survey), their limestone piers, the
// rounded stone cutwaters with tall brick cones on the upstream side, the broad blocks and barred windows of the three
// south spans (r07), the flat piers of the downstream side with the narrow blind windows beside the 18th span (r50).
import { ExtrudeGeometry, Shape, Mesh } from 'three';
import { W, PASSAGE_FLOOR, PIER_LEDGE, FLOOR, BODY, APRON_OUT, WEIR, RECESS, BACK_D, MID, CROSS, ARCH_RISE, PAVILION_SPAN, STAIR_PIER, Fabric, layout, archPts, wall, box, halfCyl, mirror, mergeAll } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'si-o-se-pol/arcade', name: { fa: 'طبقهٔ پایین: دهانه‌ها و پایه‌ها', en: 'Lower storey: spans and piers' },
  kind: 'building-part', place: 'si-o-se-pol', made: 'code', size: { w: 297.8, d: 35, h: 5.8 },
  sources: ['places/si-o-se-pol/NOTES.md#in-the-scene'], budget: { tris: 60000 },
};
const RING = 0.9, LANDING = 3;   // the first three (south) spans have a brick ring instead of a panel

// a tall half cone of brick lying against the face: every course a flat half ellipse, the outline slightly hollow
function cone(f, c, y0, y1, rx, rz) {
  const at = (u, v) => { const a = Math.PI * u, k = 0.1 * (1 - v) + 0.9 * Math.pow(1 - v, 1.5), y = y0 + (y1 - y0) * v; return { p: [c - Math.cos(a) * rx * k, y, Math.sin(a) * rz * k], uv: [a * rx * Math.max(k, 0.25), y * 1.12] }; };
  f.grid(16, 12, at, { mat: 1, glow: 0.03 });
}

export function arcadeGeometry(L = layout()) {
  const { spans, piers, end } = L, main = [], cones = new Fabric(), windows = [];
  // the outer layer: square panels down to the stone, the opening below them (a plain ring round the three south ones)
  const panel = (s) => [[s.xa, -1.2], [s.xa, PIER_LEDGE], [s.xa - 0.42, PIER_LEDGE], [s.xa - 0.42, BODY - 0.36], [s.xb + 0.42, BODY - 0.36], [s.xb + 0.42, PIER_LEDGE], [s.xb, PIER_LEDGE], [s.xb, -1.2]];
  const outer = wall(end, 0, -1.5, BODY, spans.map((s, i) => (i < LANDING ? archPts(s.xa - RING / 2, s.xb + RING / 2, -1.2, s.spring, 16) : panel(s))), 0, RECESS);
  main.push(outer, mirror(outer));
  // the vaults: from each face to where the corridor crosses them (corridor.js)
  const vault = wall(end, 0, -1.5, BODY, spans.map((s) => archPts(s.xa, s.xb, -1.2, s.spring, 16)), -RECESS, -MID - CROSS - RECESS);
  main.push(vault, mirror(vault));
  piers.forEach((p, i) => {
    if (p.tower || i === PAVILION_SPAN || i === PAVILION_SPAN - 1) return;   // the drums, the pavilion's own shafts
    if (!p.landing) {
      main.push(halfCyl(p.c, 0, 1.66, -1.3, 0.16, 1, 20), halfCyl(p.c, 0, 1.52, 0.16, PIER_LEDGE - 0.07, 1, 20), halfCyl(p.c, 0, 1.58, PIER_LEDGE - 0.07, PIER_LEDGE, 1, 20));
      cone(cones, p.c, PIER_LEDGE, 3.0, 1.5, 1.48);
    } else {
      const s = new Shape(), x0 = p.xa - 0.25, x1 = p.xb + 0.25, z0 = -0.3, z1 = 1.25, r = 1.25;
      s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1); s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r); s.closePath();
      const g = new ExtrudeGeometry(s, { depth: PIER_LEDGE + 1.3, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -1.3, 0);
      main.push(g);
      windows.push({ x: p.c, y: PIER_LEDGE + 0.15, w: 0.79, h: 1.32 });
    }
  });
  // the band under the gallery, and the gallery's floor (open over the two stairs)
  const band = box(end, 0, BODY - 0.22, BODY + 0.1, 0.1, 0); main.push(band, mirror(band));
  const sc = piers[STAIR_PIER].c, hw = 0.55;
  const floor = [box(end, sc - hw, BODY, FLOOR, -RECESS, -BACK_D), box(sc + hw, 0, BODY, FLOOR, -RECESS, -BACK_D), box(sc - hw, sc + hw, BODY, FLOOR, -RECESS, -1.1),
    box(end, 0, BODY, FLOOR, 0, -RECESS)];
  main.push(...floor, ...floor.map(mirror));
  // the stone apron under the water, and its edge downstream where it drops (weir.js runs the water over it)
  main.push(box(end, 0, -1.7, PASSAGE_FLOOR, APRON_OUT, -W - WEIR));
  // downstream the landings step up from the apron to both banks in broad slabs (r45), the lowest running in under the first vault
  const s0 = spans[0], s1 = spans.at(-1), zd = [-W, -W - WEIR];
  for (const [x0, x1, y] of [[-3.5, 2, 0.66], [-7.5, -3.5, 0.42], [-17, -7.5, 0.18], [end - 2, end + 3.5, 0.66], [end + 3.5, end + 7.5, 0.42], [end + 7.5, end + 15, 0.18]]) main.push(box(x0, x1, -0.9, y, ...zd));
  main.push(box(s0.xa, s0.xb, -0.9, 0.16, -W + 3, -W), box(s1.xa, s1.xb, -0.9, 0.16, -W + 3, -W));
  main.push(box(s0.xa, s0.xa + 1.8, -0.9, 0.15, MID + 1.2, -W + 3), box(s1.xb - 1.8, s1.xb, -0.9, 0.15, MID + 1.2, -W + 3));   // and on to the corridor
  main.push(box(0, 20, -1.5, FLOOR - 0.15, 0, -W), box(end - 13, end, -1.5, FLOOR - 0.15, 0, -W));   // the landing wings (paved by deck.js)
  return { main: mergeAll(main), cones: cones.geometry(), windows };
}

export function build(ctx) {
  const S = shared(ctx), g = arcadeGeometry(S.L);
  const m = new Mesh(g.main, S.masonry); m.add(new Mesh(g.cones, S.fabric)); m.userData.windows = g.windows;
  m.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return m;
}
