// The Ottoman arcade (riwaq) round the mataf as it stands since it was put back after the mataf's enlargement (2016): two
// bays deep and open on both sides, pointed arches of ochre and tan stone with a voussoir ring, on slender marble columns
// with flared capitals that stand on granite pedestals; at every third column a stone pier that rises through the wall; roundels
// between the arches, a cresting of trefoil merlons, and over every bay a shallow pointed dome of pale plaster with a small
// finial. Steel ties run from capital to capital; inside, white vaults and rings of lamps (arcades-01 to -09).
import { Color, ExtrudeGeometry, Group, Mesh, Object3D, Shape } from 'three';
import { OTTO } from './plan.js';
import { bake, bays, instances, perimeter, section, sweep } from './arcade-path.js';
import { archCurve, archFaces, archRing, archSoffit, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';
import { lod } from './arcade-lod.js';
import { column, columnFar, disc, dome, finial, finialFar, lamp, lampFar, merlons, merlonsFar, pedestal, pedestalFar, pier, pierFoot, tie, vault } from './ottoman-parts.js';

export const meta = {
  id: 'masjid-al-haram/ottoman-arcade', name: { fa: 'رواق عثمانی', en: 'The Ottoman arcade' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 160, d: 162, h: 12.6 }, sources: ['places/masjid-al-haram/notes/arcades.md#ottoman-arcade'], budget: { tris: 330000 },
};
// heights since the columns were set on pedestals: springing, arch crown, top of the wall (then merlons and domes)
export const RIWAQ = { spring: 5.45, crown: 8.15, top: 9.7 };

// a wall panel one bay wide with a pointed arch through it (springing at `spring`, apex at `top`), `t` thick
export function archPanel(bay, h, spring, top, pier, t, y0 = 0) {
  // one outline, no holes: along the foot, up the left pier, round the arch, down the right pier, then the top
  const w = bay / 2 - pier, s = new Shape();
  s.moveTo(-bay / 2, y0); s.lineTo(-w, y0); s.lineTo(-w, spring);
  // a two-centred pointed arch
  s.quadraticCurveTo(-w, spring + (top - spring) * 0.75, 0, top);
  s.quadraticCurveTo(w, spring + (top - spring) * 0.75, w, spring);
  s.lineTo(w, y0); s.lineTo(bay / 2, y0); s.lineTo(bay / 2, h); s.lineTo(-bay / 2, h); s.lineTo(-bay / 2, y0);
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -t / 2);
  return g;
}

export function placeAll(meshes, F, fn) {
  const o = new Object3D();
  F.forEach((f, i) => { o.position.set(f.x, 0, f.z); o.rotation.set(0, f.ry, 0); o.scale.set(1, 1, 1); fn && fn(o, f, i); o.updateMatrix(); for (const m of meshes) m.setMatrixAt(i, o.matrix); });
  for (const m of meshes) m.instanceMatrix.needsUpdate = true;
}

export function build(M) {
  const G = new Group(); G.name = 'ottoman-arcade'; const A = arcadeMats(M), { spring: S, crown: C, top: T } = RIWAQ;
  // the number of bays is a multiple of three, so that a pier comes at every third column all the way round
  const n = Math.round(perimeter(0) / OTTO.bay / 3) * 3, step = perimeter(0) / n, B = bays(0, step), D = OTTO.depth, Z = [0.42, D / 2, D - 0.42], cross = (Z[1] - Z[0]);
  const ks = Array.from({ length: n }, (_, k) => k), add = (geo, mat, list, o) => { const m = instances(geo, mat, list, o); G.add(m); return m; };
  const spans = (z) => ks.map((k) => { const f = B.span(k, z); f.sx = f.len / step; return f; }), posts = (z) => ks.map((k) => B.post(k, z));
  const across = [0, 1].flatMap((r) => ks.map((k) => { const a = B.at(k, Z[r]), b = B.at(k, Z[r + 1]); return { k, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ry: Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2, sx: cross / step }; }));
  const rows = Z.flatMap(spans), all = [...rows, ...across];
  // ---- the arches of the three rows, and those across from row to row
  const cv = archCurve(step / 2 - 0.42, S, C, 9), cl = archCurve(step / 2 - 0.42, S, C, 5), t = 0.34, two = (hi, lo, mat, list, o) => { const m = lod(hi, lo, mat, list, o); G.add(m); return m; };
  const wall = (c) => merge([archFaces(step, S, T, c, -t, t), archSoffit(c, S, -t, t)]);
  two(wall(cv), wall(cl), A.brick, all, { name: 'arches' });
  two(archRing(cv, 0.42, -t, 0.05, t), archRing(cl, 0.42, -t, 0.05), A.voussoir, all, { cast: false, name: 'voussoirs' });
  // ---- columns and piers; the marbles differ from shaft to shaft
  const P = Z.flatMap(posts), pr = P.filter((p) => p.k % 3 === 0), co = P.filter((p) => p.k % 3);
  const tones = ['#f0ede6', '#dcdad5', '#c9c7c2', '#e8dfcf', '#b4b1ad', '#f3f1ec'].map((c) => new Color(c));
  two(column(S), columnFar(S), A.column, co, { name: 'columns', color: (i) => tones[(co[i].k * 7 + i * 3) % tones.length] });
  two(pedestal(), pedestalFar(), A.granite, co, { name: 'pedestals' }); add(pierFoot(), A.granite, pr, { name: 'pier-feet' }); add(pier(T + 0.12), A.brick, pr, { name: 'piers' });
  // ---- the wall's string course, the roof round the domes, the merlons to the court and to the back
  G.add(((m) => { m.name = 'string-course'; return m; })(instances(sweep(0, section(-0.04, 0.36, T - 0.02, T + 0.14), section(D - 0.36, D + 0.04, T - 0.02, T + 0.14)), A.voussoir, [{ x: 0, z: 0, ry: 0 }])));
  G.add(instances(sweep(0, section(0.3, D - 0.3, T - 0.25, T + 0.02)), A.vault, [{ x: 0, z: 0, ry: 0 }], { name: 'roof' }));
  two(merlons(step).translate(0, T + 0.12, 0), merlonsFar(step).translate(0, T + 0.12, 0), A.crest, [...spans(0.16), ...spans(D - 0.16)], { name: 'merlons' });
  // ---- over every bay a dome; under it the vault and a ring of lamps
  const mid = [(Z[0] + Z[1]) / 2, (Z[1] + Z[2]) / 2].flatMap(spans), r = step / 2 - 0.1;
  two(dome(r).translate(0, T, 0), dome(r, 10, 2).translate(0, T, 0), A.dome, mid.map((f) => ({ ...f, sx: 1 })), { name: 'domes' });
  two(vault(step + 0.05, cross + 0.05, S + 0.25, T - 0.3), vault(step + 0.05, cross + 0.05, S + 0.25, T - 0.3, 4), A.vault, mid, { cast: false, name: 'vaults' });
  const L = lamp(3), LF = lampFar(3), fin = (g) => g.scale(0.65, 0.75, 0.65).translate(0, T + r * 0.9 - 5.9, 0), at = mid.map((f) => ({ ...f, y: 5.9, sx: 1 })); two(merge([L.metal, fin(finial())]), merge([LF.metal, fin(finialFar())]), M.brass, at, { cast: false, name: 'lamp-rings-and-finials' }); two(L.glass, LF.glass, A.lamp, at, { cast: false, name: 'lamp-glasses' });
  two(tie(step, S + 0.02), tie(step, S + 0.02, true), A.tie, all, { cast: false, name: 'ties' });
  // ---- the roundels between the arches (the name of God: sacred-name.js)
  add(disc(0.44).translate(0, C + 0.12, -t - 0.1), A.roundelO, posts(Z[0]).filter((p) => p.k % 3), { cast: false, name: 'roundels' });
  G.userData.bays = B;
  return G;
}
