// The pool of the east corner (shapur-1, -4): yellow-green water a hand below a blue rim, pale tiles round it, two dark rocks rising out of
// it, the statue towards its far side.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould, offset, signed } from './geom.js';
import { rocks } from './rock.js';
import { floating } from './floating.js';
import { water } from './water.js';
import { build as statue } from './statue.js';
import { CORNER, SPOOL as P, STATUE } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/statue-pool', name: { fa: 'استخر تندیس شاپور', en: 'Pool of the statue' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 23, d: 26, h: 4.8 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 140000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), q = [[P.x0, P.z0], [P.x0, P.z1], [P.x1, P.z1], [P.x1, P.z0]], o = signed(q) < 0 ? q : q.slice().reverse();
  M.rim(offset(o, -0.55), 0.56, -0.6, P.rim, '#cfcfc6', '#c9cac3', '#4a93bd').rim(o, 0.16, 0.05, P.rim + 0.06, '#4a93bd', '#5fa6cc', '#3f86b0');
  for (const [a, b] of o.map((p, i) => [offset(o, -0.55)[i], offset(o, -0.55)[(i + 1) % 4]])) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let t = 0.5; t < L; t += 0.5) M.turned(a[0] + dx * t + dz * -0.27 * -1, a[1] + dz * t + dx * -0.27, Math.atan2(dz, dx) + Math.PI / 2, 0.5, 0.008, P.rim, P.rim + 0.002, '#8d8e88'); }
  const m = M.mesh(matt(S, 'spool', { grain: 0.18, size: 0.8, stain: 0.3 }), { name: 'rim' }); G.add(m); const st = statue(ctx); st.position.set(STATUE.x, 0, STATUE.z); st.rotation.y = -Math.PI / 2; G.add(st);
  
  // the rocks and what floats are made in the first moments after the opening, a piece at a time
  const ROCKS = [[-7.3, -4.7, 1, [0.92, 0.68, 0.72]], [-6.9, 3, 4, [0.95, 0.74, 0.76]], [-1.3, -11.6, 7, [0.5, 0.5, 0.5]], [-1.2, 11.4, 9, [0.42, 0.42, 0.46]]], fl = new Group(), parts = 9, n = S.phone ? 3500 : 9000;
  const steps = [...ROCKS.map((q) => () => G.add(rocks(S, [q], 0.14, P.water))), ...Array.from({ length: parts }, (_, i) => () => fl.add(floating(S, { x0: P.x0 + 0.17, x1: P.x1 - 0.17, z0: P.z0 + 0.17, z1: P.z1 - 0.17 }, P.water + 0.006, Math.round(n / parts), 75 + i)))]; G.add(fl);
  if (ctx.slow) G.userData.work = () => { steps.shift()?.(); return !steps.length; }; else while (steps.length) steps.shift()();
  const w = water(S, ctx.renderer, o, [], P.water, { body: '#c8c246', deep: '#949436', steep: [0.12, 0.2, 0.2], pow: 2.7, murk: 0.4, scum: 0.05 }, () => [fl, ...(S.noMirror || [])]); G.add(w); G.userData.solids = [m, ...st.userData.solids]; G.userData.update = (t, dt, c) => { w.userData.update(t, dt, c); if (c) fl.visible = Math.hypot(c.position.x - CORNER.x, c.position.z - CORNER.z) < 45; }; G.userData.applyColors = w.userData.applyColors; G.position.set(CORNER.x, 0, CORNER.z); G.rotation.y = CORNER.lean - Math.PI / 2; return G;
}
