// Walkers keep out of walls, graves, kerbs, counters and basins, and step up where the ground does. What stands where comes from explore mode, which
// puts `walkAt(x, z, y)` on the scene (scene.userData.walkAt, src/explore.js) and answers from the grids it has made: { h: the ground there, solid }, or null
// where it knows nothing (then people walk as before). So every scene with explore mode has it, a few seconds after it opens, without asking for it.
//   makeAvoid({ group, recs, area, ground, clear, R }) → { on(), settle(), step(r, dt), y(r, y) }
import { Vector3 } from 'three';

const STEP = 0.45, DEEP = 0.9,   // what one steps up; how far a scene's own ground may lie off the real one and be put right
   LOOK = [0.45, 0.95, 1.5], TURNS = [0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0, 2.6, -2.6, Math.PI];
const ALOFT = /^(sitLedge|lean|leanWall|headLoad|squatRim)$/;   // these belong to the thing they sit on, lean on or work at
export function makeAvoid({ group, recs, area, ground, clear, off = false }) {
  let at = null, asked = 0; const v = new Vector3(), side = new Map();
  for (const r of recs) if (r.follow) { const s = side.get(r.follow.rec) || [0, 0]; s[0] = Math.min(s[0], r.follow.dx); s[1] = Math.max(s[1], r.follow.dx); side.set(r.follow.rec, s); }   // how wide a couple or a family walks
  const find = () => { let o = group; while (o.parent) o = o.parent; at = o.userData.walkAt || null; return at; };
  const what = (x, z, y) => { v.set(x, y, z).applyMatrix4(group.matrixWorld); const q = at(v.x, v.z, v.y); return q && { solid: q.solid, up: q.h - v.y }; };   // (crowds are turned about the upright axis only)
  const ok = (x, z, y) => { const q = what(x, z, y); return !q || (!q.solid && Math.abs(q.up) < STEP); };
  // is the way free from r in direction a, as far as it looks ahead?
  function free(r, a) {
    const s = Math.sin(a), c = Math.cos(a), w = side.get(r) || [0, 0];
    // (walkers set down at points have no area: what explore mode does not know is out of bounds for them, or they would walk away for ever)
    const here = !area && what(r.x, r.z, r.y);
    for (const d of LOOK) { if (area ? !area.inside(r.x + s * d, r.z + c * d) || !clear(r.x + s * d, r.z + c * d) : here && !what(r.x + s * d, r.z + c * d, r.y)) return false; for (const k of [w[0] - 0.28, 0, w[1] + 0.28]) if (!ok(r.x + s * d + c * k, r.z + c * d - s * k, r.y)) return false; }
    return true;
  }
  // to the nearest free place within `far` metres
  function out(r, far = 14) {
    const s = side.get(r), w = 0.35 + (s ? Math.max(-s[0], s[1]) : 0);
    for (let d = 0.2; d < far; d += d < 1 ? 0.2 : 0.4) for (let k = 0, n = Math.ceil(d * 8); k < n; k++) {
      const a = (k / n) * 6.2832 + r.phase, x = r.x + Math.sin(a) * d, z = r.z + Math.cos(a) * d; if (area && (!area.inside(x, z) || !clear(x, z))) continue; const y = area ? ground(x, z) : r.y;
      if ([[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]].every(([i, j]) => ok(x + i, z + j, y))) { r.x = x; r.z = z; r.y = y; r.goal = undefined; return true; }
    }
    return false;
  }
  return {
    // is anything known of this scene? (asked again now and then until it is)
    on(t) { if (off) return false; if (at) return true; if (t < asked) return false; asked = t + 1; if (!find()) return false; group.updateWorldMatrix(true, false); if (recs.length && !recs.some((r) => what(r.x, r.z, r.y))) { at = null; return false; } return true; },
    // once: whoever was set down inside something steps to the nearest free place; true if anyone moved
    settle() {
      if (!area) { let n = false; for (const r of recs) if (!r.walking && !r.fixed && !ALOFT.test(r.pose) && what(r.x, r.z, r.y)?.solid && out(r, /^sit|^kneel|^squat/.test(r.pose) ? 1.3 : 3)) n = true; return n; }   // people at points of the scene's own choice: a few steps aside at most
      let moved = false; for (const r of recs) if (!r.follow) { const q = what(r.x, r.z, r.y); if (!q) continue; if (!q.solid && Math.abs(q.up) < DEEP) { if (Math.abs(q.up) > 0.05) { r.y += q.up; moved = true; } } else if (out(r)) moved = true; }
      return moved;
    },
    // turn r in time; false: nothing in the way
    step(r, dt) {
      r.look = (r.look ?? r.phase * 0.02) - dt;
      if (r.look <= 0) { r.look = 0.14; if (ok(r.x, r.z, r.y)) r.shut = 0; else if ((r.shut = (r.shut || 0) + 0.14) > 2) { r.shut = 0; out(r); }   // (something was built over it)
        if (r.goal !== undefined ? !free(r, r.goal) : !free(r, r.rot)) { const s = r.hand || 1; r.goal = undefined; for (const a of TURNS) if (free(r, r.rot + a * s)) { r.goal = r.rot + a * s; r.hand = Math.sign(a * s); break; } if (r.goal !== undefined) r.jam = 0; else { r.goal = r.rot + 2.2 * s; if ((r.jam = (r.jam || 0) + 1) > 24) { r.jam = 0; out(r); } } } }   // (hemmed in on every side: out of there)
      if (r.goal === undefined) return false;
      const d = Math.atan2(Math.sin(r.goal - r.rot), Math.cos(r.goal - r.rot)), m = 2.6 * dt; if (Math.abs(d) <= m) { r.rot = r.goal; r.goal = undefined; } else r.rot += Math.sign(d) * m;
      return true;
    },
    // may r step to (x, z)? (else it turns on the spot)
    may: (r, x, z) => ok(x, z, r.y),
    // the ground under r: the scene's own height, or the step, kerb or carpet that lies there
    y(r, y, dt) { const q = what(r.x, r.z, y); if (!q || q.solid || Math.abs(q.up) > DEEP || Math.abs(q.up) < 0.05) return y; const to = y + q.up, m = 1.6 * dt; return Math.abs(to - r.y) < m || Math.abs(to - r.y) > 0.6 ? to : r.y + Math.sign(to - r.y) * m; },
  };
}
