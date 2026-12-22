// What people have set up at the tombs (part 9). Today: panes of glass on steel posts along the edge of the northern tomb's upper floor and before its portico, a rail on the southern one's edge, floodlights
// on the courts (photographs). As built: bronze braziers on the upper floors and by the buildings (A, low: no fitting survives; the braziers are the gate's).
import { Mesh, MeshStandardMaterial, CylinderGeometry, BoxGeometry, MathUtils, Group, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TOMB, tombGroup, tombSite, cut } from './tomb-plan.js';
import { ROCK, NLT } from './tomb-stone.js';
import { taPlain } from './tachara-ground.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fireGlow } from './complete-light.js';
import { fires as flames } from './fire.js';

const ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni)), mix = MathUtils.lerp;
// the floodlights: [place, what it looks at, power, cone] in the tomb's frame
const FLOOD = {   // low by the walls' feet, thrown up: bright below, dying away upward, pools between the columns; the carved panel gets one weak lamp from the edge of the floor
  N: [[[-6.8, 0.2, 3.5], [-6.6, 5, 0.2], 44, -0.6], [[-2.6, 0.2, 3.5], [-2.2, 5, 0.2], 38, 0.0], [[2.6, 0.2, 3.5], [2.2, 5, 0.2], 41, 0.0], [[6.8, 0.2, 3.5], [6.6, 5, 0.2], 40, -0.6], [[0, 0.25, 12.5], [0.6, 11.6, 0.4], 125, 0.66],
    [[-6, -5.1, 21.5], [-5, -1.5, 16.4], 28, -0.5], [[6, -5.1, 21.5], [5, -1.5, 16.4], 24, -0.5], [[0.9, 0.5, -1.3], [-1.0, 1.6, -4.5], 2.2, -0.3]],
  S: [[[-6.2, 0.25, 3.6], [-6.0, 5, 0.2], 42, -0.6], [[-2.2, 0.25, 3.6], [-2.0, 5, 0.2], 36, 0.0], [[5.4, 0.25, 3.6], [4.6, 5, 0.2], 44, -0.6], [[0.4, 0.25, 7.0], [0.4, 11.6, 0.4], 88, 0.55], [[-6, -4.3, 12.5], [-5, -1, 7.6], 28, -0.5], [[4, -4.3, 12.5], [3, -1, 7.6], 24, -0.5],
    [[-1.0, 0.5, -1.4], [-4.5, 1.6, -4], 2.2, -0.3], [[1.2, 0.5, -1.6], [4.5, 1.6, -5], 2.2, -0.3]],
  U: [[[-3, 9.0, 5.2], [-1.5, 14, 0.4], 22, 0.2], [[3, 9.0, 5.2], [2, 13.5, 0.4], 18, 0.2]],
};
const BRAZIER = { N: [[-3.4, 0, 3.4], [3.4, 0, 3.4], [-8.2, 0, 12], [8.2, 0, 12], [-5.4, -5.9, 29], [5.4, -5.9, 29], [-1.75, -0.1, -2.75]], S: [[-3.4, 0, 3.2], [3.4, 0, 3.2], [-7.6, -4.6, 14], [6.4, -4.7, 20], [-5.4, -4.75, 25], [2.3, -0.1, -3.6], [-3.2, -0.1, -1.2]] };
const FIRE = 8;   // a brazier's strength: pools of light with the dark between them
export function tombFittings(era = 'today') {
  const C = era === 'complete', site = new Group(); site.name = 'tomb-fittings';
  for (const id of ['N', 'S', 'U']) { const R = ROCK[id], { site: s1, g } = tombGroup(id, `tomb-fittings-${id}`); site.add(s1); for (let i = 0; i < NLT; i++) R.u.taLp.value[i].set(0, -999, 0, 0);
    if (C) { if (BRAZIER[id]) burn(id, R, g, site); continue; }
    R.u.taLc.value.set(1.0, 0.7, 0.43); const bx = [], post = [], pane = []; FLOOD[id].slice(0, NLT).forEach(([p, a, pw, cone], i) => { const A = tombSite(id, ...p), D = tombSite(id, ...a).sub(A).normalize(); R.u.taLp.value[i].set(A.x, A.y, A.z, pw * (p[2] < 0 ? 0.13 : 0.105)); R.u.taLd.value[i].set(D.x, D.y, D.z, cone); if (p[2] > 0) bx.push(new BoxGeometry(0.34, 0.24, 0.2).rotateX(-0.5).translate(p[0], p[1] - 0.08, p[2] + 0.14)); });
    const run = (u0, w0, u1, w1, y, glass) => { const L = Math.hypot(u1 - u0, w1 - w0), n = Math.max(1, Math.round(L / 1.9)), a = Math.atan2(-(w1 - w0), u1 - u0); for (let i = 0; i <= n; i++) { const u = mix(u0, u1, i / n), w = mix(w0, w1, i / n); post.push(new CylinderGeometry(0.02, 0.024, 1.05, 6).translate(u, y + 0.52, w)); if (i < n) { const x = mix(u0, u1, (i + 0.5) / n), z = mix(w0, w1, (i + 0.5) / n); if (glass) pane.push(new BoxGeometry(L / n - 0.1, 0.92, 0.014).rotateY(a).translate(x, y + 0.56, z)); else for (const h of [0.55, 1.02]) post.push(new CylinderGeometry(0.017, 0.017, L / n, 5).rotateZ(Math.PI / 2).rotateY(a).translate(x, y + h, z)); } } };
    if (id === 'N') { const c = cut('N', 15.6); run(c[0] + 2.0, 15.75, c[1] - 1.95, 15.75, -0.06, true); run(-9.0, 2.6, -1.1, 2.6, 0, true); run(1.1, 2.6, 9.0, 2.6, 0, true); } if (id === 'S') { const c = cut('S', 7.4); run(c[0] + 1.6, 7.5, c[1] - 2.5, 7.5, -0.06, false); }
    const M = (q, m, n, solid) => { const o = new Mesh(merge(q), m); o.name = n; o.userData.noCollide = !solid; g.add(o); return o; }; M(bx, R.lit(taPlain(0x34363a, 0.5)), `tomb-${id}-floodlights`); if (post.length) R.casts(M(post, R.lit(taPlain(0xaeb2b2, 0.45)), `tomb-${id}-rails`, true)); if (pane.length) { const o = M(pane, new MeshStandardMaterial({ color: 0xa8c4b8, roughness: 0.06, transparent: true, opacity: 0.17, depthWrite: false }), `tomb-${id}-glass`, true); o.renderOrder = 2; } }
  return site;
}
function burn(id, R, g, site) {
  const S9 = 0.8, met = [], fl = [], w = [], p0 = new Vector3(); void p0; BRAZIER[id].forEach(([u, y, v], i) => { const S = S9; for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(u + Math.cos(a) * 0.13, y, v - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.33, 0.14, 0.22, 16, 1, true).translate(u, y + S + 0.07, v), new CylinderGeometry(0.34, 0.34, 0.03, 16).translate(u, y + S + 0.16, v)); fl.push({ x: u, y: y + S + 0.13, z: v }); const p = tombSite(id, u, y + S + 0.5, v); w.push(p); R.u.taLp.value[i].set(p.x, p.y, p.z, v < 0 ? 0.7 : FIRE); R.u.taLd.value[i].set(0, 1, 0, -2); });
  R.u.taLc.value.set(1.0, 0.56, 0.28); const m = new Mesh(merge(met), R.lit(gateGroundMaterial('bronze', { metalness: 0.7 }))); R.casts(m); m.name = `tomb-${id}-braziers`; g.add(m);
  const f = flames(fl, { w: 0.74, h: 1.04 }); f.onBeforeRender = () => { const t = performance.now() / 1000; f.tick(); for (let i = 0; i < w.length; i++) R.u.taLp.value[i].w = (BRAZIER[id][i][2] < 0 ? 0.7 : FIRE) * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }; g.add(f); site.add(fireGlow(w, 3.6)); void TOMB;
}
export const meta = {
  id: 'persepolis-site/tomb-fittings', name: { fa: 'نرده‌ها، نورافکن‌ها و منقل‌های آرامگاه‌ها', en: 'Rails, floodlights and braziers at the tombs' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 20, d: 30, h: 2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 20000 },
};
export function build(ctx = {}) { return tombFittings(ctx.era); }
