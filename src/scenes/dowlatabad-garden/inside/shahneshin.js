// A shahneshin of the hashti: one of the three long alcoves between the hall and an orsi (front, left, right), 4.5 m wide
// and 7.9 m high under a pointed vault carried on three broad ribs. Below: rose-white plaster over a stone dado, a
// panelled door and a niche in each side, a ledge at 3 m; above it arched windows with coloured heads to the upper
// corridors. Down the middle a long shallow pool in a marble kerb with a spout; the coloured light of the orsi lies on
// the brick floor. Refs w09, w12, w49; plan: NOTES.md. build(ctx) makes the front one; arm(ctx, k, glass) any.
import { Mesh, Group, MeshBasicMaterial, AdditiveBlending, PlaneGeometry, CylinderGeometry } from 'three';
import { ARM, PL, HC, HX, T, OR, CZ } from '../layout.js';
import { archPts, persianArch, rect, panel, tube, edging, box, finish, flat, merge, at, WORLD, frameLine } from '../geom.js';
import { kit, bag, leaf, rib } from './kit.js';
import { side, DOORS, DOOR_Y, WINS, winPts } from './hall.js';
import { build as buildOrsi } from '../orsi.js';

export const meta = {
  id: 'dowlatabad-garden/shahneshin', name: { fa: 'شاه‌نشین', en: 'Shahneshin (orsi alcove)' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 7.1, d: 7, h: 7.9 }, sources: ['refs w09, w12, w49', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 9000 },
};
export const DOOR_R = 8.0, WIN_R = [7.0, 10.0], WIN_Y = 4.4;
export function arm(ctx, k, glass) {
  const K = kit(ctx), B = bag(K), { hw, r0, spring, rise } = ARM, D = (k ? HX : HC) - T, L = D - r0, ax = side(k, 0), n = [-ax.nx, -ax.nz], G = new Group(), leaves = [];
  // frames: the hall's end (looking out to the orsi), the orsi's end, the two long walls (u = 0 at their middle)
  const inn = { cx: n[0] * r0, cz: CZ + n[1] * r0, nx: n[0], nz: n[1] }, out = { cx: n[0] * D, cz: CZ + n[1] * D, nx: -n[0], nz: -n[1] };
  const sec = persianArch(-hw, hw, PL, spring, rise, 14), sh = (kk) => (u, y) => kk * (1 - 0.3 * Math.max(0, (y - 4) / 4));
  B.add('plaster', finish(panel(sec, [...DOORS.map(([u, w]) => rect(u - w / 2, u + w / 2, PL + 0.001, DOOR_Y)), ...WINS.map(([u, w]) => winPts(u, w))]), inn, sh(0.5)));
  B.add('line', finish(merge([...DOORS.map(([u, w]) => edging(rect(u - w / 2, u + w / 2, PL, DOOR_Y), 0.03, 0.012)), ...WINS.map(([u, w]) => edging(winPts(u, w), 0.03, 0.012))]), inn, 0.6));
  const orsi = persianArch(-OR.w / 2 + 0.06, OR.w / 2 - 0.06, OR.base, OR.spring, OR.apex - OR.spring - 0.04, 14);
  B.add('plaster', finish(panel(sec, [orsi]), out, 0.42));
  for (const s of [-1, 1]) {
    // the long wall at u = s hw of `inn`: its frame faces the axis
    const c = at(inn, s * hw, L / 2), f = { cx: c[0], cz: c[1], nx: -s * inn.nz, nz: s * inn.nx }, uR = (r) => (at(f, 1)[0] - f.cx) * n[0] * (r - r0 - L / 2) + (at(f, 1)[1] - f.cz) * n[1] * (r - r0 - L / 2);
    const dr = uR(DOOR_R), nr = uR(10.4), door = rect(dr - 0.55, dr + 0.55, PL, 2.75), niche = archPts(nr - 0.4, nr + 0.4, PL + 0.75, 2.3, 6, 0.1), wins = WIN_R.map((r) => archPts(uR(r) - 0.6, uR(r) + 0.6, WIN_Y, 5.35, 8, 0.12)), th = 3.54 - hw;
    B.add('white', finish(panel(rect(-L / 2, L / 2, PL, 3.05), [door, niche]), f, (u, y) => 0.46 + 0.12 * (0.5 - Math.abs(u) / L)));
    B.add('plaster', finish(panel(rect(-L / 2, L / 2, 3.05, spring), wins), f, 0.44));
    B.add('plaster', finish(tube(door, 0, -th, { foot: false }), f, 0.36), finish(tube(niche, 0, -0.35, { back: true }), f, 0.4)); for (const w of wins) B.add('plaster', finish(tube(w, 0, -th), f, 0.32));
    B.add('brick', finish(flat([at(f, dr - 0.55), at(f, dr + 0.55), at(f, dr + 0.55, -th), at(f, dr - 0.55, -th)], PL), WORLD, 0.36));
    B.add('white', finish(box(-L / 2, L / 2, 2.98, 3.1, 0, 0.09), f, 0.62)); B.add('marble', finish(merge([box(-L / 2, dr - 0.62, PL, PL + 0.72, 0, 0.025), box(dr + 0.62, L / 2, PL, PL + 0.72, 0, 0.025)]), f, 0.5));
    B.add('line', finish(merge([...wins.map((w) => edging(w, 0.035, 0.012)), edging(niche, 0.03, 0.012), frameLine(-L / 2 + 0.1, L / 2 - 0.1, PL + 0.8, 2.9, 0.02)]), f, 0.6)); B.add('wood', finish(merge([box(dr - 0.63, dr - 0.55, PL, 2.83, 0, 0.04), box(dr + 0.55, dr + 0.63, PL, 2.83, 0, 0.04), box(dr - 0.55, dr + 0.55, 2.75, 2.83, 0, 0.04)]), f, 0.6));
    for (const r of WIN_R) leaves.push(leaf(K, 'head', f, uR(r), WIN_Y, 1.2, 1.75, -0.3));
    // the panelled door leaf, standing open into the thickness of the wall
    const e = uR(DOOR_R + 0.55) > dr ? 1 : -1, w = [box(0, 0.05, PL + 0.02, 2.72, -0.95, 0)]; for (let i = 0; i < 3; i++) w.push(box(-0.015, 0.065, PL + 0.18 + i * 0.7, PL + 0.72 + i * 0.7, -0.82, -0.14)); for (const q of w) { q.translate(dr + e * 0.55 - (e > 0 ? 0.06 : 0), 0, -0.05); B.add('wood', finish(q, f, 0.62)); }
  }
  // ---- the vault and its ribs
  const v = tube(persianArch(-hw, hw, spring - 0.01, spring, rise, 14), 0, L, { foot: false }); B.add('plaster', finish(v, inn, (u, y, w) => 0.42 - 0.05 * Math.sin(w / L * Math.PI)));
  for (const r of [0.3, 0.52, 0.86]) rib(B, { ...inn, cx: inn.cx + n[0] * L * r, cz: inn.cz + n[1] * L * r }, 2 * hw, persianArch(-hw + 0.2, hw - 0.2, 3.1, spring - 0.12, rise - 0.12, 12), spring + rise * 0.4, r > 0.8 ? 0.3 : 0.42, 0.46);
  // ---- the floor, the pool in its marble kerb, a spout
  const p = (r, u) => at(inn, u, r - r0), pr = [6.35, D - 1.15], ph = 0.98, q4 = (a, b, h) => [p(a, -h), p(a, h), p(b, h), p(b, -h)];
  B.add('brick', finish(flat(q4(r0, D, hw), PL, true, [q4(pr[0], pr[1], ph)]), WORLD, 0.5));
  const W0 = pr[0] - r0, W1 = pr[1] - r0, kr = (u0, u1, w0, w1, y0, y1) => finish(box(u0, u1, y0, y1, w0, w1), inn, 0.6);
  B.add('marble', kr(-ph, -ph + 0.15, W0, W1, 0.2, PL + 0.1), kr(ph - 0.15, ph, W0, W1, 0.2, PL + 0.1), kr(-ph, ph, W0, W0 + 0.15, 0.2, PL + 0.1), kr(-ph, ph, W1 - 0.15, W1, 0.2, PL + 0.1), kr(-ph + 0.15, -ph + 0.36, W0 + 0.15, W1 - 0.15, 0.2, PL - 0.06), kr(ph - 0.36, ph - 0.15, W0 + 0.15, W1 - 0.15, 0.2, PL - 0.06), finish(flat(q4(pr[0], pr[1], ph), 0.3), WORLD, 0.36), finish(new CylinderGeometry(0.06, 0.08, 0.34, 10).translate(0, 0.46, (W0 + W1) / 2), inn, 0.6));
  G.add(B.mesh()); const wt = new Mesh(finish(flat(q4(pr[0] + 0.1, pr[1] - 0.1, ph - 0.12), 0.37), WORLD, 1), K.mats.water); wt.userData.noCollide = true; G.add(wt, ...leaves);
  // ---- the coloured light on the floor before the window, by day
  if (glass) {
    const lm = new MeshBasicMaterial({ map: glass, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.2 }), g = new PlaneGeometry(3.6, 4.6); g.rotateX(-Math.PI / 2);
    const c = at(out, 0, 2.9), l = new Mesh(g, lm); l.position.set(c[0], PL + 0.115, c[1]); l.rotation.y = Math.atan2(n[0], n[1]); l.userData.noCollide = true; G.add(l); G.userData.applyColors = (col, night) => { lm.opacity = 0.2 * (1 - night); l.visible = night < 0.9; };
  }
  G.userData.floor = G.children[0].getObjectByName('brick');
  return G;
}
export const build = (ctx) => { const o = buildOrsi(ctx), G = arm(ctx, 0, o.glass), w = o.make(); w.position.z = CZ + HC; G.add(w); G.userData.night = o.userData.applyColors; return G; };
