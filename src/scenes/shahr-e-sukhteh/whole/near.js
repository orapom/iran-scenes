// The buildings round the visitor in full, rooms and all (raise.js): made while they come near, a few milliseconds a frame, taken away again
// when they are far; the far shell of a building stands in until its full one is ready.
import { Group, Mesh } from 'three';
import { raise, roofOf } from './raise.js';
import { homeFolk } from './life/home.js';
export function makeNear(town, shells, mats, G) {
  const group = new Group(), live = new Set(); group.name = 'town-near'; let job = null; const keep = [];
  const mesh = (B, mat, T, cast) => { const m = new Mesh(B.geometry(), mat); m.castShadow = cast; m.receiveShadow = true; if (!T.known) { m.position.set(T.ox, 0, T.oz); m.rotation.y = T.turn; } m.updateMatrix(); m.matrixAutoUpdate = false; return m; };
  function* build(T) {
    homeFolk(T); const g = new Group(), o = yield* raise(T.B, T.base, { seed: T.seed, foot: town.foot(T), land: (u, v) => { const x = T.known ? u : T.ox + u * T.c + v * T.s, z = T.known ? v : T.oz - u * T.s + v * T.c; return town.over(x, z) === T && town.inside(T, x, z) > 0.4 ? T.base : G.height(x, z); } }); T.solids = o.solids; T.glow = o.glow; T.chart = null;
    const parts = [o]; if (T.up) parts.push(yield* raise(T.up, roofOf(T.B, T.base) - 0.02, { seed: T.seed + 1, foot: 0.1 }));
    for (const p of parts) { g.add(mesh(p.mud, mats.mud, T, true)); yield; if (p.stuff.n) g.add(mesh(p.stuff, mats.stuff, T, true)); if (p.reed.n) g.add(mesh(p.reed, mats.reed, T, false)); if (p.stuff.shade.n) { const m = mesh(p.stuff.shade, mats.shade, T, false); m.receiveShadow = false; g.add(m); } yield; }
    g.name = T.id; group.add(g); T.near = g; live.add(T); shells.hide(T, true);
  }
  const drop = (T) => { group.remove(T.near); T.near.traverse((m) => m.geometry?.dispose()); T.near = null; live.delete(T); shells.hide(T, false); };
  const dist = (T, x, z) => Math.max(0, Math.hypot(Math.max(T.box[0] - x, 0, x - T.box[2]), Math.max(T.box[1] - z, 0, z - T.box[3])));
  function next(eye, up, reach) { let b = null, e = 1e9; const R = reach + 26; for (const T of town.list) { if (T.near || Math.abs(T.x - eye.x) > R + T.r || Math.abs(T.z - eye.z) > R + T.r) continue; const d = Math.hypot(dist(T, eye.x, eye.z), up) - (T.known ? 26 : 0); if (d < reach && d < e) { e = d; b = T; } } return b; }
  function update(eye, up, ms, reach = 38) {
    const t0 = performance.now(); let n = 0;
    while (performance.now() - t0 < ms) { if (!job) { const T = next(eye, Math.max(0, up - 3), reach); if (!T) break; job = { T, it: build(T) }; } if (job.it.next().done) { job = null; n++; } }
    if (live.size > 6) for (const T of live) { const d = Math.hypot(dist(T, eye.x, eye.z), Math.max(0, up - 3)) - (T.known ? 26 : 0); if (d > reach + 16) { drop(T); break; } }
    return n > 0;
  }
  return { group, update, live, busy: () => !!job, keep };
}
