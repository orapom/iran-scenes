// The Hadish's upper court (part 6), the ground between its portico, palace G and the two gates, 2.55 m over the courts outside; and the night's lamps of all four palaces. Today:
// pale gravel and spring grass, the four stones that carried the eastern gate's columns, the drain's line, glass railings along the visitors' way, floodlights. As built: trodden
// plaster, bronze braziers in the court, the portico and the hall (analogy with the gate's; no fitting survives).
import { Mesh, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, ConeGeometry, BoxGeometry, AdditiveBlending, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HD, PH, COLS, hadishGroup, yC, yF, yS } from './hadish-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { toSite } from './frame.js';
import { lampU } from './stone.js';
import { stone, ground, soil, lit, casts, hook, hdU, NLD } from './hadish-stone.js';
import { taPlain } from './tachara-ground.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fireGlow } from './complete-light.js';

const Pt = (u, y, v) => toSite(HD.cx + u, y, HD.cz + v), ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni));
export function hadishGround(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-ground'), fl = new SB(), r = rnd(5.5), c = HD.court, E = HD.gate;
  const patch = (u0, u1, v0, v1) => fl.grid((p, q) => { const u = u0 + (u1 - u0) * p, v = v0 + (v1 - v0) * q; return [u, C ? yF - 0.004 : yF - 0.05 + 0.05 * (vn(u * 0.35, v * 0.35, 3) - 0.5) + 0.018 * (vn(u * 1.4, v * 1.4, 2) - 0.5), v]; }, C ? 2 : Math.ceil((u1 - u0) / 1.1), C ? 2 : Math.ceil((v1 - v0) / 1.1), [0, 1, 0], 0.5, 0);
  patch(-c - 0.02, c, -52.8, -30.6); patch(-c - 0.02, c, -30.62, HD.n + 0.6); patch(c - 0.02, E.u1 - 0.3, E.n + 0.3, E.s - 0.3);
  const f = new Mesh(fl.build(), C ? ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : soil()); f.name = 'hadish-court'; hook(f); g.add(f);
  // the eastern gate's block: its core and faces (the stair stands before it)
  { const b = new SB(); b.box(c - 0.05, E.u1 - 0.02, yC - 0.3, yF - 0.09, E.n + 0.02, E.s - 0.02, { id: 0.5, fin: 1, skip: '-y' }); b.box(c - 0.3, c + 0.01, yC - 0.3, yF - 0.02, -30.7, HD.n + 0.1, { id: 0.45, fin: 0.6, skip: '-y' });
    if (!C) for (const [u, v, w] of COLS) if (w === 'gate') b.rock(u - 0.85, u + 0.85, yF - 0.1, yF + 0.03, v - 0.9 - r() * 0.2, v + 0.9, { id: r(), fin: 0.6, amp: 0.05, wear: 0.05, step: 0.4, seed: u + v });
    const m = new Mesh(b.build(), stone({ fresh: C, seed: 3.1 })); m.name = 'hadish-gate-stone'; casts(m); hook(m); g.add(m); }
  if (!C) { const mud = new SB(); for (const [u0, u1, v0, v1] of [[c, E.u1, E.n - 0.0, E.n + 0.45], [c, E.u1, E.s - 0.45, E.s], [E.u1 - 0.4, E.u1, E.n + 0.45, E.s - 0.45]]) mud.box(u0, u1, yC - 0.2, yF + 0.12, v0, v1, {}); const m = new Mesh(mud.build(), ground('mud')); m.name = 'hadish-gate-mud'; casts(m); hook(m); g.add(m); }
  for (let i = 0; i < NLD; i++) hdU.taLp.value[i].set(0, -999, 0, 0);
  if (C) fires(g, site); else fittings(g); return site;
}
function fittings(g) {
  const post = [], pane = [], run = (u0, v0, u1, v1, y) => { const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 1.55)), a = Math.atan2(-(v1 - v0), u1 - u0); for (let i = 0; i <= n; i++) { const t = i / n; post.push(new CylinderGeometry(0.018, 0.022, 0.98, 6).translate(u0 + (u1 - u0) * t, y + 0.49, v0 + (v1 - v0) * t)); if (i < n) { const m = (i + 0.5) / n; pane.push(new BoxGeometry(L / n - 0.08, 0.82, 0.012).rotateY(a).translate(u0 + (u1 - u0) * m, y + 0.52, v0 + (v1 - v0) * m)); } } };
  // along the front of the palace from the eastern stair, along the balcony's western end and the stair's head (photographs)
  run(23.5, -30.2, 23.5, -26.6, yF); run(23.5, -26.6, -21, -26.6, yF); run(26.2, -40.6, 8, -40.6, yF); run(-24.8, -39.2, -24.8, -31.2, yF); run(-24.8, -54, -24.8, -46.4, yF);
  const pm = new Mesh(merge(post), lit(taPlain(0xb8bcbc, 0.45))); pm.userData.noCollide = true; pm.name = 'hadish-rails'; casts(pm); g.add(pm);
  const gm = new Mesh(merge(pane), new MeshStandardMaterial({ color: 0xa8c4b8, roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false })); gm.renderOrder = 2; g.add(gm);
  const L = [[[-3, yF + 0.3, -21], [-7.6, yF + 3.4, -15.5], 13, 0.45], [[4, yF + 0.3, -21], [8.4, yF + 3.2, -15.5], 13, 0.45], [[-6, yF + 0.3, -3], [-14.2, yF + 3, 0], 12, 0.4], [[6, yF + 0.3, 3], [14.2, yF + 3, 0.5], 12, 0.4], [[0, yF + 0.3, 5], [5, yF + 2, 14], 12, 0.1], [[-34, yC + 0.3, -43], [-28, yC + 1.8, -42.5], 15, -0.1],
    [[43, yC + 0.3, -39], [36, yC + 1.6, -39.3], 15, 0.1], [[-46, yC + 0.3, -29], [-45, yC + 1.2, -22], 12, 0.0], [[-19, yF + 0.3, 1], [-24.7, yF + 2.6, 7], 9, 0.2], [[2, yS + 0.4, 27], [0, yF - 3, 17.6], 26, 0.0]], fx = [];
  L.forEach(([p, a, pw, cone], i) => { const A = Pt(...p), D = Pt(...a).sub(A).normalize(); hdU.taLp.value[i].set(A.x, A.y, A.z, pw * 0.42); hdU.taLd.value[i].set(D.x, D.y, D.z, cone); fx.push(new BoxGeometry(0.2, 0.13, 0.13).translate(p[0], p[1] - 0.27, p[2])); });
  hdU.taLc.value.set(1.0, 0.56, 0.25); const q = new Mesh(merge(fx), lit(taPlain(0x8f8c84, 0.6))); q.userData.noCollide = true; q.name = 'hadish-floodlights'; g.add(q);
}
function fires(g, site) {
  const at = [[-3.8, yF, -21.6], [3.8, yF, -21.6], [-5.7, yF, -5.7], [5.7, yF, 5.7], [5.7, yF, -5.7], [-5.7, yF, 5.7], [0, yF, -40], [-20.8, yF, 0], [-50.2, PH.y, -11.4], [52.5, yC + 0.06, -9.9]], S = 0.8, met = [], fl = [], w = [];
  at.forEach(([u, y, v], i) => { for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(u + Math.cos(a) * 0.13, y, v - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.33, 0.14, 0.22, 16, 1, true).translate(u, y + S + 0.07, v), new CylinderGeometry(0.34, 0.34, 0.03, 16).translate(u, y + S + 0.16, v));
    fl.push(new ConeGeometry(0.22, 0.68, 9, 1, true).translate(u, y + S + 0.5, v), new ConeGeometry(0.13, 0.46, 7, 1, true).translate(u + 0.07, y + S + 0.42, v - 0.05)); const p = Pt(u, y + S + 0.5, v); w.push(p); hdU.taLp.value[i].set(p.x, p.y, p.z, 11); hdU.taLd.value[i].set(0, 1, 0, -2); });
  hdU.taLc.value.set(1.0, 0.52, 0.22); const m = new Mesh(merge(met), lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true })); casts(m); m.name = 'hadish-braziers'; g.add(m);
  const fm = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), f = new Mesh(merge(fl), fm); f.renderOrder = 3; f.userData.noCollide = true;
  f.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; fm.opacity = Math.min(1, k * 1.2) * 0.85; for (let i = 0; i < w.length; i++) hdU.taLp.value[i].w = 11 * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }; g.add(f); site.add(fireGlow(w, 3.6));
}
export const meta = {
  id: 'persepolis-site/hadish-ground', name: { fa: 'حیاط هدیش', en: 'The Hadish\'s court' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 61.5, d: 26, h: 4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 12000 },
};
export function build(ctx = {}) { return hadishGround(ctx.era); }
