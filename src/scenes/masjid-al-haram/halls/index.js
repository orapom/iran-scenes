// The prayer halls round the mataf: the mataf expansion's own depth, the first Saudi expansion's ring of halls, the King
// Fahd halls to the west and the third expansion to the north, with their first floors, roofs and domes, inside and out.
// A section of the Masjid al-Haram scene (contract: sections.js). Outlines in outlines.js, columns in field.js; the shell
// (roofs, slabs, domes, stairs) is always there; the inside (interior.js, people.js) is made when someone first comes
// near and drawn only while they are inside or close by.
import { Group, InstancedMesh } from 'three';
import { frames, polygon } from '../path.js';
import { OTTO, RING } from '../plan.js';
import { ringParts } from '../ring.js';
import { MEZZ } from '../gallery.js';
import { inUpper, doorDist, wall, Y2 } from './upper-plan.js';
import { MAIN, NORTH, MAIN_1, NORTH_1, NORTH_UP, NORTH_IN, FAHD_WELL, FAHD_DOMES, NORTH_DOMES, SKYLIGHTS, inside, edgeDist, inset, through } from './outlines.js';
import { fields, skyRect } from './field.js';
import { build as shellOf, along } from './shell.js';
import { build as interiorOf, circle, openAt } from './interior.js';
import { build as stairsOf } from './stairs.js';
import { build as peopleOf } from './people.js';
import { domeInside } from './domes.js';
import { parts as arcadeParts } from './arcade.js';
import { box, colliders, flat, merge, mesh, setAt } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls', name: { fa: 'شبستان‌های توسعه‌های سعودی', en: 'Prayer halls of the Saudi expansions' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 505, d: 537, h: 52 }, sources: ['places/masjid-al-haram/notes/halls.md'], budget: { tris: 1000000 },
};
// the lower balcony between the ground and the first floor: its walkable band, metres in from the galleries' line
const BALCONY = [0.62, 4.0];
const G0 = OTTO.depth + RING.gap, F1 = RING.floors[1], ROOF = RING.floors[2], REACH = 60;

export function build({ M, ctx }) {
  const group = new Group(); group.name = 'halls';
  const SH = shellOf({ M }), ST = stairsOf({ M }), sh = SH.userData, fl = ST.userData.flights;
  group.add(SH, ST);
  // ---- what explore mode reads: plain boxes for columns, walls and rails (never drawn)
  const F = fields(), col = [[], []];
  for (const f of Object.values(F)) for (const [x, z, r, s, pier] of f.N) for (const k of [0, 1]) { const w = (f.style === 'north' ? (pier ? 1.9 : 0.95) : pier ? 1.55 : 1.2) * s; col[k].push([x, k ? F1 : 0, z, w, 2.6, w, r]); }
  for (const f of frames(G0, RING.bay)) for (const k of [0, 1]) col[k].push([f.x - f.tx * RING.bay / 2 + f.nx * 0.55, k ? F1 : 0, f.z - f.tz * RING.bay / 2 + f.nz * 0.55, 1.9, 2.6, 1.2, f.ry]);
  for (const x of [-162.6, -179.4]) for (const z of [-14, 6]) col[0].push([x, 0, z, 2.1, 2.6, 2.1]);
  const colG = colliders(col[0], 'columns-g'), col1 = colliders(col[1], 'columns-1');
  const wallBoxes = (P, y, h, t, skip) => colliderMesh(along(P, y, h, t, skip));
  const colliderMesh = (g) => { const m = mesh(merge(g), colG.material, 'collider'); return m; };
  const rail1 = wallBoxes(polygon(G0 + 0.3), F1, 1.2, 0.3), railR = wallBoxes(polygon(G0 + 0.45), ROOF, 1.2, 0.3);
  const domesR = colliderMesh([...FAHD_DOMES.flatMap((d) => along(circle([...d, 7.4]), ROOF, 2.4, 0.3)), ...along([[-216.5, 27.5], [-199.5, 27.5], [-199.5, 56.5], [-216.5, 56.5]], ROOF, 2.4, 0.3)]);
  const rimR = colliderMesh([...along(inset(MAIN, 1.3), ROOF, 1.6, 0.3), ...along(inset(NORTH, 1.3), ROOF, 1.6, 0.3)]), masa = inset(MAIN, 1.2), rim1 = colliderMesh([...along(MAIN_1, F1, 2.4, 0.4, (i) => { const a = MAIN_1[i], b = MAIN_1[(i + 1) % MAIN_1.length], on = (p) => masa.slice(43).concat([masa[0]]).some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01); return on(a) && on(b); }), ...along(NORTH_1, F1, 2.4, 0.4)]);
  const colM = colliders(frames(G0, RING.bay).map((f) => [f.x - f.tx * RING.bay / 2 + f.nx * 0.55, MEZZ, f.z - f.tz * RING.bay / 2 + f.nz * 0.55, 1.9, 2.6, 1.2, f.ry]), 'columns-m');
  const railM = colliderMesh([...along(polygon(G0 + 0.3), MEZZ, 1.2, 0.3), ...along(polygon(G0 + 4.2), MEZZ, 1.2, 0.3)]), floorM = mesh(flat(polygon(G0 + BALCONY[1]), [polygon(G0 + BALCONY[0])], MEZZ + 0.02), M.marble, 'balcony-floor');
  const masts = colliders(sh.mast.map(([x, z]) => [x, ROOF, z, 0.5, 3, 0.5]), 'masts');
  const wellRails = colliderMesh([...along(FAHD_WELL, F1, 1.1, 0.3), ...[...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))].flatMap((w) => along(w, F1, 1.1, 0.3))]);
  const wallG = []; for (const [P, end] of [[inset(MAIN, 1.2), 43], [inset(NORTH, 1.2), 1e9]]) P.forEach((a, i) => { if (i >= end) return; const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 2.5); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (!openAt(x, z)) wallG.push([x, 0, z, l / n + 0.1, 2.6, 0.3, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]); } });
  const linG = colliders(wallG, 'lining-g');
  const posts = (k) => colliders(fl[k].flatMap((f) => f.posts || []), 'stair-sides-' + k), pS = posts('south'), pN = posts('north'), pF = posts('fan'), pU = posts('up');
  const col2 = colliders(F.north.N.filter((n) => inUpper(n[0], n[1])).map(([x, z, r, s, pier]) => { const w = (pier ? 1.9 : 0.95) * s; return [x, Y2, z, w, 2.6, w, r]; }), 'columns-2');
  const wellRails2 = colliderMesh([...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))].flatMap((w) => along(w, Y2, 1.1, 0.3)));
  const wallUp = colliderMesh(wall(Y2, Y2 + 2.6, 0.5, true, 0, NORTH_IN, 0.3));
  for (const o of [col2, wellRails2, wallUp, pU, colG, linG, pS, pN, pF, col1, rail1, railR, domesR, rimR, rim1, masts, wellRails, colM, railM]) { o.castShadow = o.receiveShadow = false; group.add(o); }
  // the floor of the third expansion, always there (the mataf's own floor plane ends before its north side)
  const floorN = mesh(flat(inset(NORTH, 1.2), [], 0.02), M.marble, 'floor-north'); group.add(floorN, floorM);

  // ---- the inside, on first need
  let IN = null, PE = null, on = false, ready = false;
  function open() {
    IN = interiorOf({ M }); group.add(IN.group);
    for (const [x, z] of FAHD_DOMES) IN.group.add(domeInside(IN.I, x, z, 6.65, ROOF, 4.2, 4.7));
    for (const [x, z, r] of NORTH_DOMES) IN.group.add(domeInside(IN.I, x, z, r, 36, r > 10 ? 6.8 : 4.8, r > 10 ? 8.6 : 4));
    // the wells' upper walls, and the flat between the square well and the round domes
    const W = [...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))].flatMap((w) => along(w, 36, 0.3, 0.2)), up = mesh(merge(W), IN.I.pink, 'well-walls'); IN.group.add(up);
    IN.group.add(mesh(flat(FAHD_WELL, FAHD_DOMES.map(([x, z]) => circle([x, z, 6.65])), 22.45, true), IN.I.pink, 'well-ceiling'));
    IN.group.add(mesh(merge(FAHD_DOMES.flatMap(([x, z]) => along(circle([x, z, 6.65]), 22.4, 1.1, 0.1))), IN.I.plaster, 'dome-throats'));
    IN.group.add(mesh(merge([...along(FAHD_WELL, F1, 1.05, 0.26), ...[...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))].flatMap((w) => along(w, F1, 1.05, 0.26))]), IN.I.balustrade, 'balustrades'));
    // between the domes a great arch springs across the well from tall piers (halls-19, halls-43)
    { const P = [], ph = 9.4, sy = (22.4 - ph) / 5.9, g = arcadeParts().archN_fahd; const A = new InstancedMesh(g, IN.archM.fahd, 2); [-14, 6].forEach((z, i) => { setAt(A, i, -171, ph - 6.4 * sy, z, 0, 16.6 / 7.2, sy, 1.7); for (const x of [-162.6, -179.4]) P.push(box(1.5, 22.4, 1.7, x, 11.2, z), box(2.1, 0.5, 2.1, x, 0.25, z), box(1.9, 0.6, 2.0, x, ph - 0.2, z)); }); A.name = 'great-arches'; A.frustumCulled = false; IN.group.add(A, mesh(merge(P), IN.I.lining, 'great-piers')); }
    IN.upper.userData.night(lamp); PE = peopleOf(ctx, IN.near); group.add(PE.group);
    // its shaders are made in the background; until they are, the ring's closed back walls stay
    IN.group.visible = false; const go = () => { ready = true; }; if (ctx.renderer.compileAsync) ctx.renderer.compileAsync(IN.group, ctx.camera, ctx.scene).then(go, go); else go();
  }
  const courtEdge = polygon(-2);   // from under the Ottoman arcade the halls already show through its passages
  function where(e) {   // which storey's inside the eye should see, or -1
    if (e.y > ROOF - 0.4) return e.y < 35 && (inside(NORTH_UP, e.x, e.z) || (e.y < 30 && doorDist(e.x, e.z) < 40)) ? 2 : -1;
    const s = e.y > F1 - 0.6 ? 1 : 0;
    if (inside(MAIN, e.x, e.z)) return inside(courtEdge, e.x, e.z) ? -1 : s;
    if (inside(NORTH, e.x, e.z)) return s;
    if (through(e.x, e.z)?.any === false) return -1;   // outside, with no open gate near
    return e.y < 14 && Math.min(edgeDist(MAIN, e.x, e.z), edgeDist(NORTH, e.x, e.z)) < REACH ? s : -1;
  }
  let lamp = 0, start = null;
  return {
    group,
    ground: [floorN, ...fl.south.map((f) => f.ground), ...fl.fan.map((f) => f.ground)],
    solids: [colG, linG, pS, pF],
    levels: [
      { id: 'm', y: MEZZ, name: { fa: 'ایوان پایینی', en: 'Lower balcony' }, ground: [floorM], solids: [colM, railM] },
      { id: '1', y: F1, name: { fa: 'طبقهٔ اول', en: 'First floor' }, ground: [sh.floor1, sh.floor1N, ringParts.slab1, ...fl.south.map((f) => f.ground), ...fl.fan.map((f) => f.ground), ...fl.north.map((f) => f.ground), ...fl.up.map((f) => f.ground)].filter(Boolean), solids: [col1, pS, pF, pN, pU, rail1, rim1, wellRails, sh.rails1] },
      { id: 'roof', y: ROOF, name: { fa: 'بام', en: 'Roof' }, ground: [sh.roof, sh.roofN, ...fl.north.map((f) => f.ground), ...fl.up.map((f) => f.ground)], solids: [col2, wellRails2, wallUp, pU, railR, pN, domesR, rimR, masts, sh.walls, sh.railsR] },
    ],
    update(t, dt, eye) {
      const s = where(eye), inThere = s >= 0, show = inThere && ready;
      if (!start) start = eye.clone();
      if (!IN && (inThere || (eye.y < 22 && eye.distanceTo(start) > 8))) open();   // as soon as someone leaves the set view for the floors below
      if (inThere) for (const o of ringParts.backs) o.visible = s === 2 || !show;   // from the terrace the ring stays closed
      if (show !== on) { on = show; if (IN) IN.group.visible = show; if (!show) PE?.hide(); for (const o of ringParts.backs) o.visible = !show; }
      if (!show) return;
      IN.update(eye, s); PE.update(t, dt, eye, s, [0.02, F1 + 0.02, Y2 + 0.02][s]);
      PE.crowd.setFill?.(0.34 + 0.2 * lamp, 0.32 + 0.19 * lamp, 0.28 + 0.18 * lamp);
    },
    applyColors(c, night, l) { lamp = l; sh.night?.(l); IN?.upper.userData.night(l); PE?.crowd.applyColors(c, night); },
  };
}
