// The door to the triumphal arch: its ground and the unseen solids for explore mode are made at the start, the building when the eye comes near: today the ruin (ruin.js, within
// 240 m), in 270 the whole arch (whole.js, soon after the start: it stands higher than the rampart and is seen from the town).
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
import { later } from '../../../lib/ready.js';
import { stoneMat } from '../mats.js';
import { STATE } from '../outline.js';
import { DATUM, FLOOR, PIERS, TOPS, WHOLE, COLUMNS, BOULDER, at, inside } from './plan.js';
import { covers, groundAt, sheet, scatter } from './ground.js';
import { turn } from '../share.js';

const MID = at(10.5, -4), dim = new Color();
// the piers as upright prisms; in 270 their straightened outlines
function solids(whole) {
  const P = [], box = (q, lo, hi) => { q.forEach((a, i) => { const b = q[(i + 1) % q.length]; P.push(a[0], lo, a[1], b[0], lo, b[1], b[0], hi, b[1], a[0], lo, a[1], b[0], hi, b[1], a[0], hi, a[1]); }); }, top = (u0, v0, u1, v1, y) => { const [a, b, c, d] = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; P.push(a[0], y, a[1], c[0], y, c[1], b[0], y, b[1], a[0], y, a[1], d[0], y, d[1], c[0], y, c[1]); }, rect = (u0, v0, u1, v1, hi) => { box([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], FLOOR - 0.6, hi); top(u0, v0, u1, v1, hi); };
  if (whole) { const K = WHOLE, [F0, F1] = K.F, [A0, A1] = K.A, [H0, H1] = K.hall, [N0, N1] = K.niche, n = K.narrow, w = K.wide, hi = FLOOR + 3; for (const [f, a, q, h] of [[F0, A0, N0, H0], [F1, A1, N1, H1]]) { const s = (u0, v0, u1, v1) => rect(Math.min(u0, u1), v0, Math.max(u0, u1), v1, hi); s(f, K.C[0], q, n[0][0]); s(a, K.O[0], h, w[0][0]); s(f, n[0][1], q, n[1][0]); s(q, w[0][1], h, w[1][0]); s(f, n[1][1], q, n[2][0]); s(q, w[1][1], h, w[2][0]); s(f, n[2][1], q, K.C[1]); s(a, w[2][1], h, K.O[1]); for (const c of K.columns) s(f, c - 0.45, f + (f === F0 ? -0.5 : 0.5), c + 0.45); } }
  else {
    for (const [id, { p }] of Object.entries(PIERS)) { const m = p.reduce((s, [u, v]) => s + TOPS[id](u, v) / p.length, 0); box([...p].reverse().map((q) => at(...q)), DATUM - 1, DATUM + m); const st = 0.45, us = p.map((q) => q[0]), vs = p.map((q) => q[1]); for (let u = Math.min(...us); u < Math.max(...us); u += st) for (let v = Math.min(...vs); v < Math.max(...vs); v += st) if (inside(p, u + st / 2, v + st / 2)) top(u, v, u + st, v + st, DATUM + TOPS[id](u + st / 2, v + st / 2)); }
    for (const c of COLUMNS) rect(c.u - 0.35, c.v - 0.35, c.u + 0.35, c.v + 0.35, DATUM + c.top); rect(BOULDER[0] - 0.5, BOULDER[1] - 0.5, BOULDER[0] + 0.5, BOULDER[1] + 0.5, DATUM + 0.1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const m = new Mesh(g, new MeshBasicMaterial({ visible: false })); m.name = 'arch-solid'; return m;
}
export function arch(ctx, { scene, real = scene, renderer, onshow }) {
  const whole = ctx.era === 'complete', night = { value: 0 }, wait = turn; let arrived = null, G = null, asked = false, was = false, land = null, solid = null, last = null, d = 1e9, mats = null, shown = 0;
  // (both states can be alive: while this one's parts are made the land's state is its own, and given back at every rest)
  const mine = (f) => { const s = STATE.complete; STATE.complete = whole; try { return f(); } finally { STATE.complete = s; } }, rest = async () => { STATE.complete = was; await wait(); was = STATE.complete; STATE.complete = whole; };
  const drain = async (g) => { let t = performance.now(); for (;;) { const s = g.next(); if (s.done) return s.value; if (performance.now() - t > 6) { await rest(); t = performance.now(); } } };
  const paint = () => { if (!last) return; const [n, day, dark] = last; night.value = n; for (const m of mats || []) m.userData.bounce.value.copy(day).multiplyScalar(0.7).lerp(dim.copy(dark).multiplyScalar(0.5), n); };
  // the mountain's own fine sheet runs out over this ground and would stand through it: its triangles here are taken away
  const trim = () => { let r = scene; while (r.parent) r = r.parent; r.traverse((m) => { if (m.name !== 'mountain-ne' || !m.isMesh || !m.geometry.index) return; const P = m.geometry.attributes.position, I = m.geometry.index, A = I.array; let n = 0; for (let i = 0; i < I.count; i += 3) { let q = 0; for (let k = 0; k < 3; k++) if (covers(P.getX(A[i + k]), P.getZ(A[i + k]))) q++; if (q === 3) { A[i + 1] = A[i + 2] = A[i]; n++; } } if (n) I.needsUpdate = true; }); };
  async function load() {
    was = STATE.complete; STATE.complete = whole; let g, near, far = { position: { x: 1e5, y: 0, z: 0 } };
    try {
      const cut = stoneMat(ctx.detail, '#efe4d0', { scale: 1.3, amp: 0.8, bump: 0.42, roughness: 0.93, vertexColors: true, bounce: true }), lime = stoneMat(ctx.detail, '#b9ab98', { scale: 1.6, amp: 0.8, bump: 0.5, roughness: 0.98, vertexColors: true, bounce: true }); mats = [cut, lime];
      if (whole) { const m = await import('./whole.js'); g = await drain(m.whole(ctx.town)); } else { const m = await import('./ruin.js'); g = await drain(m.parts({ cut, lime, bounce: lime.userData.bounce })); for (const w of g.userData.walls) w.userData.update(0, 0, far); const f = await import('./feet.js'); g.add(f.feet(), (await import('./pavement.js')).pavement(cut, night)); }
      near = await drain(scatter(whole, cut)); g.add(near); g.userData.small = near;
    } finally { STATE.complete = was; }
    paint(); try { await renderer.compileAsync(g, ctx.camera, real); } catch {} scene.add(g); G = g; onshow();
  }
  return {
    get on() { return !!G && d < 60; }, get busy() { return asked && (!G || (!whole && d < 200 && G.userData.busy)); }, get model() { return G; },
    ground: () => { if (!land) { land = mine(() => { const g = sheet(whole, night); let s; do s = g.next(); while (!s.done); return s.value; }); scene.add(land); trim(); } return [land]; },
    solids: () => [solid ||= solids(whole)],
    update(cam, t = 0, dt = 0) {
      const p = cam.position; d = Math.hypot(p.x - MID[0], p.z - MID[1], Math.max(0, p.y - 12)); if (!asked && (whole || d < 240)) { asked = true; load().catch((e) => console.error(e)); if (d < 130) later(new Promise((r) => { arrived = r; setTimeout(r, 60000); }), 'triumphal-arch'); } if (d < 420 && !land) this.ground(); if (land) land.visible = d < 520;
      if (G) { G.visible = whole || d < 420; G.userData.small.visible = d < 70; if (whole) arrived?.(); if (!whole && G.visible) { G.userData.near(cam, t, dt); const b = G.userData.busy; if (!b) arrived?.(); if (!b && shown !== 1) { shown = 1; onshow(); } else if (b) shown = 0; } }
    },
    applyColors(n, day, dark) { last = [n, day.clone(), dark.clone()]; paint(); },
  };
}
export { groundAt };
