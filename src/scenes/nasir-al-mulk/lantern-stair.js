// The stair to the lanterns (Nasir al-Mulk; its place and curl from the plan p02, its steps an estimate): behind the open door on the
// west side of the south iwan a short vaulted passage, then a brick spiral of 45 stone steps round a slender newel, 8.6 m up to the
// pishtaq's roof between the two lanterns, its head open to the sky within a low kerb. Built in the pishtaq's frame (u across, v
// into the block). For the explorer the turns lie over each other, so the steps come in runs of less than one turn (userData.runs).
import { Group, ExtrudeGeometry, Shape, CylinderGeometry } from 'three';
import { box, Parts, vaultGeo } from './arch.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as stone from './mat/stone.js';
import * as plaster from './mat/plaster.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/lantern-stair', name: { fa: 'پلکان گلدسته‌ها', en: 'Stair to the lanterns' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 2.85, d: 4.3, h: 9 }, sources: ['SOURCES.md p02 r23 r38', 'NOTES.md#stairs'], budget: { tris: 3200 },
};
export const LS = { u: -3.9, v: 3.75, R: 1.3, newel: 0.14, n: 45, door: -3.975, y1: SITE.SI.h - 0.02 };
const D = Math.PI / 180, ang = (i) => (-90 - 30 * i) * D;     // the middle of step i (0: the foot, before the passage), turning toward the west first, as on the plan
const sector = (a0, a1, r0, r1, y0, y1, n = 5) => { const s = new Shape(); for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; k ? s.lineTo(Math.cos(a) * r1, Math.sin(a) * r1) : s.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); } for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };

export function build() {
  const g = new Group(), P = new Parts(), F = SITE.CY.y + 0.12, { u, v, R, newel, n, y1, door } = LS, r = (y1 - F) / n, mI = brickIn.build(), mS = stone.build(), H = 15 * D, put = (q) => q.translate(u, 0, v);
  // the passage: floor, side walls, a low vault; the foot's floor
  const v0 = 0.8, v1 = v - R + 0.06, floor = new Parts(); floor.add(stone.underfoot(), box(1.2, 0.1, v1 - v0 + 0.1, door, F - 0.1, (v0 + v1) / 2), put(sector(-90 * D - H, -90 * D + H, newel, R + 0.02, F - 0.1, F)));
  for (const s of [-1, 1]) P.add(mI, box(0.12, 2.12, v1 - v0 - 0.1, door + s * 0.66, F, (v0 + v1) / 2 + 0.06));
  P.add(plaster.build(), vaultGeo(1.22, F + 2.08, F + 2.42, v1 - v0 - 0.1, 0.1).translate(door, 0, v0 + 0.12));
  // the shaft in 24 upright strips: open at the foot toward the passage, at the top toward the roof (a = 0)
  const top = y1 + 0.32; for (let k = 0; k < 24; k++) {
    const a = (k + 0.5) * 15 * D, w = 2 * R * Math.tan(7.5 * D) + 0.02, strip = (y0, y2, m = mI, d = 0.12) => P.add(m, box(w, y2 - y0, d, 0, y0, R + d / 2).rotateY(Math.PI / 2 - a).translate(u, 0, v));
    const deg = (k + 0.5) * 15, foot = Math.abs(deg - 270) < 30, exit = deg < 45 || deg > 315; strip(foot ? F + 2.2 : F - 0.1, exit ? y1 - 0.06 : top); if (!exit) strip(top, top + 0.06, brick.build(), 0.16);
  }
  P.add(mI, put(new CylinderGeometry(newel, newel, y1 - F + 0.9, 12).translate(0, (F + y1 + 0.9) / 2, 0)));
  const body = P.build('lantern-stair'); g.add(body, floor.build('lantern-stair-foot'));
  // the steps, in runs of up to eleven that overlap by three, so that no run passes over itself
  const runs = []; for (let i0 = 1; i0 <= n; i0 += 8) {
    const S = new Parts(); for (let i = i0; i < i0 + 8 && i <= n; i++) S.add(mS, put(sector(ang(i) - H - 0.02, ang(i) + H, newel - 0.01, R + 0.01, F + (i - 1) * r - 0.05, F + i * r)));
    if (i0 + 8 > n) S.add(mS, put(sector(ang(n) - H * 3.2, ang(n) - H + 0.02, newel - 0.01, R + 0.01, y1 - 0.06, y1)));   // the top landing reaches a step farther on
    const m = S.build('lantern-steps-' + i0); m.children.forEach((c) => (c.userData.noCollide = true)); g.add(m); runs.push(m);
  }
  // the overlaps, unseen: the same treads as thin sheets for the explorer's height maps
  const lap = runs.map((_, q) => { const S = new Parts(), a = 1 + q * 8; for (const i of [a - 2, a - 1, a + 8]) if (i >= 1 && i <= n) S.add(mS, put(sector(ang(i) - H, ang(i) + H, newel, R, F + i * r - 0.01, F + i * r))); if (!S.g.size) return null; const m = S.build('lap-' + q); m.children.forEach((c) => { c.userData.noCollide = true; c.castShadow = false; c.layers.disableAll(); }); g.add(m); return m; });
  g.userData = { runs: runs.map((m, q) => [m, lap[q]].filter(Boolean)), foot: g.getObjectByName('lantern-stair-foot') }; g.name = 'lantern-stair'; return g;
}
