// The Tachara's building as built (part 4; complete state only: today nothing of it stands but its stone frames). How sure each
// choice is: PLAN.md, "Part 4: the Tachara".
//  - mud-brick walls between the stone frames, plastered pale, 1.5 m thick round the hall (the measured plan); doors only where the report found
//    their pivots: the hall's south doorway, its two northern ones, the western entrance;
//  - wooden columns on the two-stepped stone bases (no shaft or capital was ever found: wood), 0.435 m thick, carrying double-bull
//    brackets as on the royal tombs' carved fronts; cedar beams bedded in the antae's cuts at 5.93 m, joists, planks, rammed earth, a stepped parapet.
import { Mesh, InstancedMesh, CylinderGeometry, Object3D } from 'three';
import { TA, WALLS, FRAMES, COLS, KIND, frameW, frameTop, tacharaGroup, yF } from './tachara-plan.js';
import { SB, merlonT } from './tachara-geo.js';
import { palaceLeaf, bronzeLook, goldLook } from './hall-doors.js';
import { columnPaint, BLUE, RED, WHITE, OCHRE } from './column-paint.js';
import { taStone, taLight, casts } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS, SADDLE } from './apadana-capital.js';

// the shafts' wood: the doors' grain, upright, without their plank joints
function upright() {
  const m = gateGroundMaterial('door'), f = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { f(sh, r); sh.fragmentShader = sh.fragmentShader.replace('float pl = fract(ac / 0.42);', 'float pl = 0.5;'); }; m.customProgramCacheKey = () => k() + '-upright'; return m;
}
const Y = (h) => yF + h, US = 0.36, RT = TA.roof;
export function tacharaHall(era = 'today') {
  const { site, g } = tacharaGroup('tachara-hall'); if (era !== 'complete') return site;
  const wall = new SB(), wood = new SB(), door = new SB(), brz = new SB(), gld = new SB(), base = new SB(), byId = new Map(FRAMES.map((f) => [f.id, f])), { W, n, s, hu } = TA, i = 0.012;
  // ---------------------------------------------------------------- the walls, cut for the frames
  for (const w of WALLS) {
    const [u0, u1, v0, v1] = w.r, al = w.ax === 'u', a0 = al ? u0 : v0, a1 = al ? u1 : v1, c0 = al ? v0 : u0, c1 = al ? v1 : u1;
    const bx = (p, q, y0, y1, d0 = c0 + i, d1 = c1 - i) => { if (q - p < 0.01) return; al ? wall.box(p, q, Y(y0), Y(y1), d0, d1) : wall.box(d0, d1, Y(y0), Y(y1), p, q); };
    const cuts = [...(w.f || []).map((k) => byId.get(k)).map((f) => ({ a: f.c - frameW(f.k), b: f.c + frameW(f.k), f })), ...(w.o || []).map(([c, x]) => ({ a: c - x / 2, b: c + x / 2 }))].sort((x, y) => x.a - y.a);
    let a = a0; for (const c of cuts) { bx(a, c.a, -0.03, RT); a = c.b;
      if (!c.f) { bx(c.a, c.b, 2.3, RT); continue; }
      const K = KIND[c.f.k], top = frameTop(c.f.k) + K.roll + K.cav + K.slab; bx(c.a, c.b, top - 0.01, RT);
      if (c.f.k === 'W') bx(c.a, c.b, -0.03, 0.385);
      if (c.f.niche) { const back = c.f.t - c.f.niche * c.f.T / 2; c.f.niche > 0 ? bx(c.a, c.b, -0.03, RT, c0 + i, back) : bx(c.a, c.b, -0.03, RT, back, c1 - i); }
    }
    bx(a, a1, -0.03, RT);
  }
  // ---------------------------------------------------------------- the ceiling: beams east-west over the columns, joists, planks, earth
  const bt = TA.beam + 0.42, jt = bt + 0.24, x0 = 12.95;
  for (const v of [-3.75, 0, 3.75, 12.86, 16.6]) wood.box(-hu, hu, Y(TA.beam), Y(bt), v - 0.24, v + 0.24, { id: 0.4 });
  for (const v of [-16.49, -12.8]) for (const [a, b] of [[-10.7, -1.55], [1.55, 10.75]]) wood.box(a, b, Y(TA.beam), Y(bt), v - 0.24, v + 0.24, { id: 0.6 });
  for (let u = -hu + 0.2; u < hu; u += 0.48) { wood.box(u - 0.09, u + 0.09, Y(bt), Y(jt), -7.56, 7.56, { id: u % 1, skip: '-d +d' }); wood.box(u - 0.09, u + 0.09, Y(bt), Y(jt), 9.06, s - 0.3, { id: u % 1, skip: '-d +d' }); }
  for (let u = -x0 + 0.2; u < x0; u += 0.48) wood.box(u - 0.09, u + 0.09, Y(bt), Y(jt), -20.18, -9.06, { id: u % 1, skip: '-d +d' });
  for (const k of [-1, 1]) for (let v = -8.9; v < 16.6; v += 0.48) wood.box(k > 0 ? 9.2 : -x0, k > 0 ? x0 : -9.2, Y(bt), Y(jt), v - 0.09, v + 0.09, { id: v % 1, skip: '-s +s' });
  wood.q([-W + 0.1, Y(jt), n + 0.1], [W - 0.1, Y(jt), n + 0.1], [W - 0.1, Y(jt), s - 0.4], [-W + 0.1, Y(jt), s - 0.4], [0, -1, 0], 0.5);
  wall.box(-W + i, W - i, Y(jt + 0.06), Y(RT), n + i, s - 0.5, { skip: '-y' });
  // the portico's eaves: beam upon beam stepping out into the antae's cuts, then the earth roof's plastered edge
  { let y = TA.beam; const st = [[0.35, 0.41], [0.283, 0.38], [0.19, 0.315], [0.175, 0.284], [0.18, 0.255], [0.188, 0.225], [0.225, 0.194]]; for (const [h, left] of st) { (y < 7.0 ? wood : wall).box(-hu - 0.25, hu + 0.25, Y(y), Y(y + h), s - 1.1, s - left - 0.004, { id: y % 1 }); y += h; } wall.box(-W + i, W - i, Y(7.5), Y(RT), s - 1.2, s + 0.02); }
  // the parapet: a coping and stepped merlons
  const para = (a, b, map) => { wall.at(map).box(a, b, Y(RT), Y(RT + 0.45), -0.42, 0, {}); const c = Math.round((b - a) / 0.95); for (let k = 0; k < c; k++) merlonT(wall.at(map), a + (k + 0.5) * (b - a) / c, Y(RT + 0.45), -0.21, { th: 0.4, scale: 1.75 }); wall.at((x, y, z) => [x, y, z]); };
  para(-W, W, (x, y, z) => [x, y, s + 0.02 + z]); para(-W, W, (x, y, z) => [-x, y, n - z]); para(n + 0.42, s - 0.42, (x, y, z) => [W + z, y, -x + n + s]); para(n + 0.42, s - 0.42, (x, y, z) => [-W - z, y, x]);
  // ---------------------------------------------------------------- the doors: pairs of leaves are not attested; one leaf each, against the sill's inner edge, open
  for (const [id, hinge, into] of [['south', -1, -1], ['north1', 1, -1], ['north2', -1, -1], ['entry', 1, 1]]) {
    const f = byId.get(id), K = KIND[f.k], w = K.w, d0 = into * f.T / 2, an = 94 * Math.PI / 180, c = Math.cos(an), q = Math.sin(an), sx = hinge * w / 2;
    const m = (a, y, t) => { const x = sx - hinge * (a * c + t * q), z = d0 + into * (a * q - t * c) + into * 0.05; return f.ax === 'u' ? [f.c + x, y, f.t + z] : [f.t + z, y, f.c - x]; };
    palaceLeaf(door.at(m), brz.at(m), gld.at(m), w, Y(0.07), Y(K.h + 0.04));
  }
  // ---------------------------------------------------------------- the columns: stone bases, wooden shafts, the bull brackets
  for (const [u, v] of COLS) { base.box(u - 0.39, u + 0.39, Y(0), Y(0.145), v - 0.39, v + 0.39, { id: (u + v + 40) % 1, skip: '-y' }); base.box(u - 0.305, u + 0.305, Y(0.145), Y(0.275), v - 0.305, v + 0.305, { id: (u + v + 40) % 1, skip: '-y' }); }
  const T = (b, m, name) => { const o = new Mesh(b.build(), m); o.name = name; casts(o); g.add(o); return o; };
  const mWood = taLight(gateGroundMaterial('beam'), { roof: true });
  // the shafts painted: a thin red wash, blue, white and yellow rings at foot and head (after the Treasury's painted columns; A)
  const ring = (y) => [{ y0: y, y1: y + 0.12, a: BLUE, k: 0.75 }, { y0: y + 0.12, y1: y + 0.16, a: WHITE, k: 0.75 }, { y0: y + 0.16, y1: y + 0.3, a: OCHRE, b: RED, n: 12, k: 0.7 }, { y0: y + 0.3, y1: y + 0.34, a: WHITE, k: 0.75 }], near = [...new Set(COLS.map((q) => q.join()))].map((q) => q.split(',').slice(0, 2));
  const mShaft = columnPaint(taLight(upright(), { roof: true }), { cx: TA.cx, cz: TA.cz, y: yF, centre: near.map(([u, v]) => `if (abs(q.x - ${(+u).toFixed(2)}) < 0.5 && abs(q.y - ${(+v).toFixed(2)}) < 0.5) cc = vec2(${(+u).toFixed(2)}, ${(+v).toFixed(2)});`).join(' '), bands: [{ y0: 0.6, y1: 4.9, a: '#7a3a2c', k: 0.5 }, ...ring(0.32), ...ring(TA.beam - SADDLE * US - 0.4)], tag: 'ta' });
  T(wall, taLight(gateGroundMaterial('plaster', { foot: yF, top: Y(RT) }), { roof: true }), 'tachara-walls'); T(wood, mWood, 'tachara-ceiling'); T(door, taLight(gateGroundMaterial('door', { color: 0xb59a8a }), { roof: true }), 'tachara-doors'); for (const [b, m, n] of [[brz, bronzeLook(), 'bronze'], [gld, goldLook(), 'gold']]) T(b, taLight(m, { roof: true }), 'tachara-doors-' + n).userData.noCollide = true; T(base, taStone({ fresh: true, seed: 3.3 }), 'tachara-bases');
  const foot = TA.beam - SADDLE * US, sh = new InstancedMesh(new CylinderGeometry(0.2, 0.2175, foot - 0.275, 28).translate(0, (foot + 0.275) / 2, 0), mShaft, COLS.length), o = new Object3D();
  COLS.forEach(([u, v], k) => { o.position.set(u, yF, v); o.updateMatrix(); sh.setMatrixAt(k, o.matrix); }); sh.name = 'tachara-shafts'; sh.castShadow = true; g.add(sh);
  // the shafts are drawn instanced; for the palace's own sun shadow a plain copy, unseen
  { const c = new SB(); for (const [u, v] of COLS) c.box(u - 0.19, u + 0.19, Y(0.2), Y(TA.beam), v - 0.19, v + 0.19, { skip: '-y +y' }); const q = new Mesh(c.build(), taStone({ fresh: true })); q.visible = false; q.userData.noCollide = true; casts(q); g.add(q); }
  site.userData.ready = sculpt({ prims: bullUnit(), cell: 0.085, bounds: UNIT_BOUNDS, noise: 0 }).then((geo) => {
    const im = new InstancedMesh(geo, mWood, COLS.length); COLS.forEach(([u, v], k) => { o.position.set(u, Y(foot), v); o.scale.setScalar(US); o.rotation.set(0, Math.PI / 2, 0); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.name = 'tachara-brackets'; im.userData.noCollide = true; g.add(im); });
  site.userData.tris = wall.tris + wood.tris + door.tris + base.tris;
  return site;
}
export const meta = {
  id: 'persepolis-site/tachara-hall', name: { fa: 'تالار تچر، کامل', en: 'The Tachara\'s hall as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 28.9, d: 39.9, h: 9.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return tacharaHall(ctx.era ?? 'complete'); }
