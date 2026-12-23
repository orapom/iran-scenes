// The Ottoman mosque of 1849-61 from outside and above: whitewashed outer walls in long panels, the leaded domes over every bay,
// the open court with its arcades and iron railing, the north building, the gates' places. Plan: MOSQUE in plan.js (B); heights by
// old-sadiq-court-1881 and old-roof-1908 (C). The court's own detail (garden, well, lamps) belongs to a later part.
import { Group, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOSQUE_PLAN as M } from './plan.js';
import { MOVE } from '../../prophets-mosque/plan.js';
import { KIND, shared } from './materials.js';
import { BAYS, raised } from '../../prophets-mosque/roof.js';
import { Shape, Path, panel, arch, rect, slab, turned, stand, tag, cut, finish } from './masonry.js';
import { ExtrudeGeometry } from 'three';
export const meta = {
  id: 'baqi/old-mosque', name: { fa: 'مسجدالنبی عثمانی از بیرون', en: 'The Ottoman mosque from outside' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 95, d: 139, h: 16 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'places/prophets-mosque/NOTES.md#about-1910'], budget: { tris: 70000 },
};
const edge = (a, b) => ({ l: Math.hypot(b[0] - a[0], b[1] - a[1]), mx: (a[0] + b[0]) / 2, mz: (a[1] + b[1]) / 2, ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) });
export function build(ctx) {
  const L = [], H = M.roof, put = (g, e, x = 0, y = 0, z = 0) => L.push(g.translate(x, y, z).rotateY(e.ry).translate(e.mx, 0, e.mz));
  M.out.forEach((a, i) => { const b = M.out[(i + 1) % M.out.length], e = edge(b, a), n = Math.max(1, Math.round(e.l / 5)), north = i === 4 || i === 3 || i === 5, h = north ? 9.6 : H + 1.5; put(slab(e.l + 0.8, h + 1, 1.1, KIND.wash, 0.25, 3), e, 0, (h - 1) / 2, -0.5); put(slab(e.l + 1, 0.3, 1.35, KIND.wash, 0.6), e, 0, h, -0.5);
    if (e.l > 9) for (let k = 0; k <= n; k++) put(slab(0.5, h - 0.4, 0.3, KIND.wash, 0.35), e, -e.l / 2 + k * e.l / n, h / 2, 0.12);
    if (e.l > 40) for (let k = 0; k < n; k++) { put(slab(1.1, 1.5, 0.1, KIND.black), e, -e.l / 2 + (k + 0.5) * e.l / n, h - 3.4, 0.06); put(slab(1.35, 0.14, 0.2, KIND.wash, 0.6), e, -e.l / 2 + (k + 0.5) * e.l / n, h - 4.25, 0.08); } });
  // gates: a tall recessed arch and a dark door in the wall (their places by the plan; their faces are not known)
  for (const [x, z, ry, w, h] of [[49.6, -57.3, 1.53, 3, 5.2], [42.6, -70.9, 1.53, 3, 5], [-37.6, -31.5, -1.56, 3.6, 6], [-37.1, -70.5, -1.56, 3, 5.4], [20.5, -161.6, Math.PI, 3.4, 5.6]]) { const s = new Shape(), o = new Path(); rect(s, -w * 0.95, -0.6, w * 0.95, h + 2.6); arch(o, w, -0.1, h - w / 2, 1.1); s.holes.push(o); L.push(panel(s, 0.6, { a: 0.3, len: 2 }).translate(0, 0, 0.5).rotateY(ry).translate(x, 0, z), slab(w + 0.3, h + 0.6, 0.1, KIND.wood).translate(0, h / 2, -0.02).rotateY(ry).translate(x, 0, z)); }
  // the roof with the court cut out, a lower one over the north building
  const deck = (P, hole, y, t) => { const s = new Shape(P.map(([x, z]) => ({ x, y: -z }))); if (hole) s.holes.push(new Path(hole.map(([x, z]) => ({ x, y: -z })))); return tag(cut(new ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0), 5), KIND.wash, 0.7, -99); };
  L.push(deck([...M.out.slice(0, 4), [35.9, M.north], [-32, M.north], ...M.out.slice(6)], M.court, H - 0.5, 0.5), deck([[35.9, M.north], [34.1, -161], [-31.2, -161], [-32, M.north]], null, 8.6, 0.4), slab(68, 3.6, 0.7, KIND.wash, 0.4, 3).translate(1.9, 9.9, M.north));
  for (let i = 0; i < 9; i++) for (const y of [2.6, 6.6]) L.push(slab(1.1, 1.6, 0.1, KIND.black).translate(-27 + i * 7.2, y, -161.42));
  // the four fronts to the court, bays of 4.4 m; the railing with its onion posts; the crest over the hall's middle
  M.court.forEach((a, i) => { const b = M.court[(i + 1) % 4], e = edge(a, b), n = Math.round(e.l / 4.4), p = e.l / n, s = new Shape(); rect(s, -e.l / 2, -1, e.l / 2, H); for (let k = 0; k < n; k++) { const o = new Path(); arch(o, p - 0.75, 0.05, 6, 1.2, -e.l / 2 + (k + 0.5) * p); s.holes.push(o); } put(panel(s, 0.75, { bevel: 0, a: 0.25, len: 3 }), e, 0, 0, 0.3); put(slab(e.l, 0.3, 1.1, KIND.wash, 0.5), e, 0, H, 0);
    for (let k = 0; k <= n; k++) { put(slab(0.32, 2, 0.32, KIND.wash, 0.3), e, -e.l / 2 + k * p, H + 1, 0); put(turned([[0.14, 0], [0.21, 0.14], [0.10, 0.36], [0.17, 0.46], [0.03, 0.72], [0, 0.74]], 7, KIND.dark), e, -e.l / 2 + k * p, H + 2, 0); } for (const y of [0.35, 1.55]) put(slab(e.l, 0.05, 0.05, KIND.dark), e, 0, H + y, 0); for (let k = 0; k < e.l * 3; k++) put(slab(0.03, 1.35, 0.03, KIND.dark), e, -e.l / 2 + k / 3, H + 0.95, 0); });
  L.push(tag(new Shape() && panel((() => { const s = new Shape(); s.moveTo(-2, 0); s.lineTo(2, 0); for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI, r = i % 2 ? 1.95 : 1.6; s.lineTo(Math.cos(t) * r, 1.6 + Math.sin(t) * r); } return s; })(), 0.35, { bevel: 0, len: 0 }), KIND.pale).translate(5.2, H + 0.3, -73.6));
  const G = new Group(), body = finish(ctx, L, { amp: 0.03 }); G.add(body); G.position.set(MOVE[0], 0, MOVE[1]);   // built in the plan's own frame
  // domes: one low ribbed cap a bay; over the hall every second one on a windowed drum, some under an eave
  const cap = (r, h, y = 0) => turned(Array.from({ length: 7 }, (_, i) => [r * Math.cos(i / 6 * Math.PI / 2) + 0.001, y + h * Math.sin(i / 6 * Math.PI / 2)]), 18, KIND.lead, 18), low = mergeGeometries([cap(1.75, 0.95), turned([[0.07, 0.93], [0.09, 1.05], [0.02, 1.3], [0, 1.3]], 5, KIND.dark)]);
  const up = mergeGeometries([turned([[1.85, -0.3], [1.85, 1.75], [2.35, 1.8], [2.3, 1.92], [1.9, 2.1]], 8, KIND.wash, 0.2), cap(1.9, 1.35, 2.05), turned([[0.09, 3.35], [0.12, 3.5], [0.03, 3.85], [0, 3.86]], 5, KIND.dark), ...Array.from({ length: 8 }, (_, i) => slab(0.6, 0.95, 0.06, KIND.black).translate(0, 1.05, 1.72).rotateY((i + 0.5) / 8 * Math.PI * 2))]);
  const lo = [], hi = []; for (const b0 of BAYS) { const b = { ...b0, x: b0.x - MOVE[0], z: b0.z - MOVE[1] }; const big = Math.hypot(b.x - 13, b.z + 29.5) < 7 || (b.x > 25 && b.z < -31 && b.z > -51); if (!big) (raised(b) ? hi : lo).push([b.x, b.z, Math.min(1.1, Math.min(b.w, b.d) / 4.2)]); }
  for (let k = 0; k < 13; k++) { const z = -76 - k * 5.35, t = (z + 73) / -70; for (const x of [29.2 - 2 * t, 35.6 - 2.6 * t]) lo.push([x, z, 1.15]); for (const x of [-17.6 + 1.1 * t, -23.2 + 1.4 * t, -29.4 + 1.6 * t]) lo.push([x, z, 1.05]); } for (let k = 0; k < 7; k++) for (const z of [-136.4, -142.4]) lo.push([20.5 - k * 5.4, z, 1.1]);
  const o = new Object3D(), B = shared(ctx).build; for (const [g, l] of [[low, lo], [up, hi]]) { const K = g.attributes.aK; for (let i = 0; i < K.count; i++) K.setZ(i, -99); const m = new InstancedMesh(g, B, l.length); l.forEach(([x, z, s], i) => { o.position.set(x, H, z); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); }
  G.userData.update = (t, dt, cam) => { const on = cam.position.y > 9 || cam.position.x < 222; for (const o of G.children) o.visible = on; };   // the town wall hides it from the ground outside
  return G;
}
