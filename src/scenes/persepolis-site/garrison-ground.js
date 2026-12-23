// The ground of the garrison, the Hall of Thirty-two Columns and the rooms north of it: the rooms' floors (today trodden reddish earth under dry grass, as built mud plaster), the bank under the southern
// wall down to the street by the Treasury, and today's things here: the two show cases before the portico, the grated pit over the great drain in the sixth room, the ropes along the way, the floodlights.
import { BoxGeometry, CylinderGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup, toSite } from './frame.js';
import { SB, rnd } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fires as flames } from './fire.js';
import { fireGlow } from './complete-light.js';
import { EAST } from './edge-light.js';
import { groundH } from './hundred-ground.js';
import { dryEarth, floors, put } from './mudworks.js';
import { GQ, H32, NR, yG } from './garrison-plan.js';

const ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni));
export function garrisonGround(era = 'today') {
  const C = era === 'complete', site = terraceGroup('garrison-ground'), b = new SB(), s = new SB(), r = rnd(4.4);
  floors(b, [...NR.rooms, ...NR.doors, ...H32.rooms, ...H32.doors, H32.in, ...GQ.rooms, ...GQ.doors, GQ.yard, ...(C ? [H32.porch] : [])], C ? yG : groundH, { s: C ? 60 : 1.6, up: C ? 0.1 : 0.06 });
  put(site, EAST, b, C ? EAST.ground('plaster', { foot: -50, top: 90, color: 0xcbb9a0 }) : dryEarth(EAST, { grass: 0.65, red: 0.75 }), 'garrison-floors', { casts: false });
  // the drop to the street south of it: rough blocks under the wall, in two courses
  for (let x = 229.7; x < 258.4;) { const l = Math.min(258.5 - x, 1.1 + r() * 1.6); for (const [y0, y1] of [[-2.7, -1.35], [-1.34, yG]]) C ? s.box(x + 0.003, x + l - 0.003, y0, y1, 199.0, 199.62, { id: r(), fin: 0.4, skip: '-y' }) : s.rock(x + 0.01, x + l - 0.01, y0, y1, 198.9, 199.6, { id: r(), fin: 1, amp: 0.05, wear: 0.03, step: 0.5, seed: x + y0, skip: '-y -d -s +s' }); x += l; }
  put(site, EAST, s, EAST.stone({ fresh: C, seed: 5.8, tint: [0.98, 0.9, 0.8] }), 'garrison-scarp');
  if (C) braziers(site); else fittings(site);
  return site;
}
const lamp = (i, p, a, pw, cone) => { const A = toSite(...p), D = toSite(...a).sub(A).normalize(); EAST.u.taLp.value[i].set(A.x, A.y, A.z, pw); EAST.u.taLd.value[i].set(D.x, D.y, D.z, cone); };
function fittings(g) {
  for (let i = 0; i < 10; i++) EAST.u.taLp.value[i].set(0, -999, 0, 0);
  const cs = [], gl = [], st = [], bx = [];
  for (const z of [63.7, 83.2]) { cs.push(new BoxGeometry(2.5, 0.5, 2.3).translate(221.7, 0.3, z)); gl.push(new BoxGeometry(2.3, 0.35, 2.1).translate(221.7, 0.72, z)); for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) st.push(new BoxGeometry(0.05, 0.4, 0.05).translate(221.7 + a * 1.18, 0.74, z + c * 1.08)); }
  const T = (geo, m, n, cast = true) => { const o = new Mesh(geo, m); o.name = n; if (cast) EAST.casts(o); EAST.hook(o); g.add(o); return o; };
  T(merge(cs), EAST.lit(taPlain(0xb6aa97, 0.85)), 'garrison-cases'); const gm = EAST.lit(taPlain(0x93aaa2, 0.15)); gm.transparent = true; gm.opacity = 0.35; gm.depthWrite = false; T(merge(gl), gm, 'garrison-case-glass', false);
  // the pit over the drain: a kerb and a grating of flat bars
  const [x0, x1, z0, z1] = [246.2, 249.4, 163.9, 167.4]; for (const [a, b2, c, d] of [[x0, x1, z0, z0 + 0.14], [x0, x1, z1 - 0.14, z1], [x0, x0 + 0.14, z0, z1], [x1 - 0.14, x1, z0, z1]]) st.push(new BoxGeometry(b2 - a, 0.22, d - c).translate((a + b2) / 2, 0.14, (c + d) / 2)); for (let x = x0 + 0.24; x < x1 - 0.15; x += 0.12) st.push(new BoxGeometry(0.02, 0.05, z1 - z0).translate(x, 0.2, (z0 + z1) / 2));
  { const o = new Mesh(new BoxGeometry(x1 - x0 - 0.2, 0.02, z1 - z0 - 0.2).translate((x0 + x1) / 2, 0.09, (z0 + z1) / 2), EAST.lit(taPlain(0x0c0b0a, 1))); EAST.hook(o); g.add(o); }
  // ropes on thin posts along the eastern way and before the hall
  const run = (a, b, c, d, p = 3) => { const L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / p)); for (let i = 0; i <= n; i++) { const x = a + (c - a) * i / n, z = b + (d - b) * i / n, y = groundH(x, z); st.push(new CylinderGeometry(0.02, 0.024, 0.8, 6).translate(x, y + 0.4, z)); if (i) { const x9 = a + (c - a) * (i - 1) / n, z9 = b + (d - b) * (i - 1) / n, y9 = groundH(x9, z9), l = L / n; for (let k = 0; k < 4; k++) { const s = (t) => (y9 + (y - y9) * t) + 0.74 - 0.5 * t * (1 - t), t0 = k / 4, t1 = t0 + 0.25, dy = s(t1) - s(t0), m = Math.hypot(l / 4, dy); st.push(new CylinderGeometry(0.007, 0.007, m, 4).rotateZ(Math.PI / 2 + Math.atan2(dy, l / 4)).rotateY(-Math.atan2(z - z9, x - x9)).translate(x9 + (x - x9) * (t0 + t1) / 2, (s(t0) + s(t1)) / 2, z9 + (z - z9) * (t0 + t1) / 2)); } } } };
  run(217.6, 57, 217.6, 89.5); run(260.4, 98, 260.4, 196, 3.5);
  const LP = [[[218.4, 0.3, 60], [229, 1, 72], 24, 0.3], [[218.4, 0.3, 86], [229, 1, 74], 24, 0.3], [[232, 0.3, 57], [246, 0.2, 74], 22, 0.3], [[259.8, 0.4, 104], [252, 0.4, 122], 22, 0.3], [[259.8, 0.4, 150], [250, 0.3, 160], 22, 0.3], [[231.4, 0.3, 122], [244, 0.3, 126], 22, 0.3], [[231.4, 0.3, 172], [244, 0.3, 186], 22, 0.3], [[218.6, 0.4, 14], [227, 0.6, 28], 22, 0.3]];
  LP.forEach(([p, a, w, k], i) => { lamp(i, p, a, w * 0.3, k); bx.push(new BoxGeometry(0.3, 0.2, 0.2).translate(p[0], p[1] - 0.12, p[2])); }); EAST.u.taLc.value.set(1.0, 0.56, 0.25);
  const o = T(merge([...st, ...bx]), EAST.lit(taPlain(0x7e7d78, 0.55)), 'garrison-fittings'); o.userData.noCollide = true;
}
function braziers(site) {
  const at = [[237.0, 72.3], [245.6, 72.3], [222.8, 64.8], [222.8, 79.9], [240.2, 108], [240.4, 123.4], [240.4, 161], [240.4, 186], [228, 19], [228, 39]], S = 0.8, met = [], fl = [], w = [];
  at.forEach(([x, z], i) => { const y = yG + 0.05; for (let q = 0; q < 3; q++) { const a = q * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(x + Math.cos(a) * 0.13, y, z - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.31, 0.13, 0.22, 14, 1, true).translate(x, y + S + 0.07, z), new CylinderGeometry(0.32, 0.32, 0.03, 14).translate(x, y + S + 0.16, z)); fl.push({ x, y: y + S + 0.11, z }); const p = toSite(x, y + S + 0.5, z); w.push(p); EAST.u.taLp.value[i].set(p.x, p.y, p.z, 15); EAST.u.taLd.value[i].set(0, 1, 0, -2); });
  EAST.u.taLc.value.set(1.0, 0.52, 0.22); const m = new Mesh(merge(met), EAST.lit(gateGroundMaterial('bronze', { metalness: 0.7 }))); EAST.casts(m); EAST.hook(m); m.name = 'garrison-braziers'; site.add(m);
  const f = flames(fl, { w: 0.7, h: 1.0 }); f.onBeforeRender = () => { const t = performance.now() / 1000; f.tick(); for (let i = 0; i < w.length; i++) EAST.u.taLp.value[i].w = 15 * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }; site.add(f); void fireGlow;
}
export const meta = {
  id: 'persepolis-site/garrison-ground', name: { fa: 'زمین پادگان و تالار سی‌ودو ستون', en: 'The ground of the garrison and the Hall of Thirty-two Columns' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 195, h: 3 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 30000 },
};
export function build(ctx = {}) { return garrisonGround(ctx.era); }
