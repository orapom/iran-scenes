// The hand on a thing in the treasury: turn it, come nearer to the very point under the finger or the pointer (until its strokes
// fill the picture), push it aside, go back. One finger or the mouse turns; wheel or two fingers come nearer; two fingers or the right
// button push; arrow keys, + - and 0. A thing that hangs on a wall, or has no back (`front`), is only looked at from the front half.
import { Raycaster, Spherical, Vector2, Vector3 } from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
export function orbit(camera, el, { still = false } = {}) {
  const home = { target: new Vector3(), dist: 5, yaw: 0, pitch: 0.1 }, now = { target: new Vector3(), dist: 5, yaw: 0, pitch: 0.1 }, goal = { target: new Vector3(), dist: 5, yaw: 0, pitch: 0.1 };
  const S = { touched: false, hung: false, front: false, near: 0.1, far: 10, root: null, spin: !still, onstart: null, onchange: null, tap: null, live: true };
  const ray = new Raycaster(), v2 = new Vector2(), a = new Vector3(), sph = new Spherical(); let t0 = 0;
  const place = () => { sph.set(now.dist, Math.PI / 2 - now.pitch, now.yaw); camera.position.setFromSpherical(sph).add(now.target); camera.lookAt(now.target); };
  const limit = () => {
    goal.dist = clamp(goal.dist, S.near, S.far); goal.pitch = S.hung ? clamp(goal.pitch, -1.1, 1.1) : clamp(goal.pitch, S.low ?? -0.05, S.high ?? 1.45); if (S.hung || S.front) goal.yaw = clamp(goal.yaw, S.yaw0 - 1.25, S.yaw0 + 1.25);
    if (S.box) goal.target.clamp(S.box.min, S.box.max);
  };
  // the point of the thing under a place of the picture, else the point as far away as the thing's middle
  function under(x, y) {
    const r = el.getBoundingClientRect(); v2.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2); camera.updateMatrixWorld(); ray.setFromCamera(v2, camera);
    if (S.root && S.hits !== false) { let h = null; try { h = ray.intersectObject(S.root, true).find((q) => q.object.visible && !q.object.isSprite && !q.object.isPoints && !q.object.isLine); } catch { /* a mesh that cannot be asked */ } if (h) return h.point.clone(); }
    const n = a.copy(now.target).sub(camera.position), d = n.length(); n.normalize(); const c = ray.ray.direction.dot(n); return ray.ray.origin.clone().addScaledVector(ray.ray.direction, d / Math.max(0.2, c));
  }
  let P = null, Pt = 0;
  function zoom(f, x, y, fresh) {
    touch(); const t = performance.now(); if (fresh || !P || t - Pt > 350) P = under(x, y); Pt = t;
    const d = clamp(goal.dist * f, S.near, S.far), k = d / goal.dist; if (k === 1) return; goal.dist = d;
    if (k < 1) goal.target.lerp(P, 1 - k); else goal.target.lerp(home.target, clamp((k - 1) * 1.6 * (d / home.dist), 0, 1)); limit();
  }
  function push(dx, dy) { const h = 2 * now.dist * Math.tan(camera.fov * Math.PI / 360) / el.clientHeight; a.setFromMatrixColumn(camera.matrix, 0).multiplyScalar(-dx * h); goal.target.add(a); a.setFromMatrixColumn(camera.matrix, 1).multiplyScalar(dy * h); goal.target.add(a); limit(); }
  function touch() { if (!S.touched) { S.touched = true; goal.yaw = now.yaw; goal.pitch = now.pitch; S.onstart?.(); } }
  function turn(dx, dy) { const k = clamp(now.dist / home.dist, 0.12, 1); goal.yaw -= dx * 0.0062 * k; goal.pitch += dy * 0.005 * k; limit(); }

  const pts = new Map(); let moved = 0, gap = 0, mid = null;
  const two = () => { const [p, q] = [...pts.values()]; return [Math.hypot(p.x - q.x, p.y - q.y), { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }]; };
  const down = (e) => { if (!S.live) return; el.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button || (e.shiftKey ? 2 : 0) }); if (pts.size === 1) moved = 0; if (pts.size === 2) { [gap, mid] = two(); P = under(mid.x, mid.y); Pt = 1e15; } };
  const move = (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (moved < 4) return; touch();
    if (pts.size === 1) { if (p.b === 2) push(dx, dy); else turn(dx, dy); }
    else if (pts.size === 2) { const [g, m] = two(); zoom(gap / Math.max(8, g), m.x, m.y); push(m.x - mid.x, m.y - mid.y); gap = g; mid = m; }
  };
  const up = (e) => { if (!pts.delete(e.pointerId)) return; Pt = 0; P = null; if (moved < 6 && pts.size === 0) S.tap?.(e); };
  const wheel = (e) => { if (!S.live) return; e.preventDefault(); const k = e.deltaMode === 1 ? 18 : 1; zoom(Math.exp(clamp(e.deltaY * k, -120, 120) * (e.ctrlKey ? 0.012 : 0.0026)), e.clientX, e.clientY); };
  const twice = (e) => { if (!S.live) return; if (goal.dist < home.dist * 0.5) back(); else zoom(0.3, e.clientX, e.clientY, true); };
  const menu = (e) => e.preventDefault();
  for (const [n, f, o] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel, { passive: false }], ['dblclick', twice], ['contextmenu', menu]]) el.addEventListener(n, f, o);
  function back() { touch(); goal.target.copy(home.target); goal.dist = home.dist; goal.pitch = home.pitch; goal.yaw = home.yaw + Math.round((now.yaw - home.yaw) / TAU) * TAU; }
  return Object.assign(S, {
    now, goal, home, place, back, zoom: (f) => { const r = el.getBoundingClientRect(), c = S.centre?.() ?? [r.left + r.width / 2, r.top + r.height / 2]; zoom(f, c[0], c[1], true); }, turn: (x, y) => { touch(); turn(x, y); },
    set(o) { Object.assign(home, { dist: o.dist, yaw: o.yaw, pitch: o.pitch }); home.target.copy(o.target); for (const q of [now, goal]) { q.target.copy(o.target); q.dist = o.dist; q.yaw = o.yaw; q.pitch = o.pitch; } S.hung = !!o.hung; S.front = !!o.front; S.yaw0 = o.yaw; S.box = o.box; S.root = o.root; S.near = o.near; S.far = o.far; S.low = o.low; S.high = o.high; S.hits = o.hits; S.touched = false; t0 = 0; pts.clear(); S.walk = o.walk || null; if (S.walk) for (const q of [now, goal]) { q.dist = home.dist * S.walk.dist; q.target.copy(S.walk.a); } place(); },
    // the frame grew or shrank, or the card moved: the same view, fitted anew
    refit(dist) { const k = dist / home.dist; home.dist = dist; S.far = dist * 1.7; now.dist *= k; goal.dist *= k; },
    update(dt) {   // true when something moved
      if (!S.touched && S.spin) { t0 += dt; now.dist *= Math.pow(goal.dist / now.dist, 1 - Math.exp(-dt * 6)); const e = Math.min(1, t0 / 2.5); if (S.walk) { const w = S.walk, u = (t0 / w.secs) % 2, k = u < 1 ? u : 2 - u; now.target.lerpVectors(w.a, w.b, k * k * (3 - 2 * k)); goal.target.copy(now.target); } else if (S.hung || S.front) { now.yaw = goal.yaw = home.yaw + Math.sin(t0 * 0.32) * (S.front ? 0.5 : 0.3) * e; } else now.yaw = goal.yaw = now.yaw + dt * 0.2 * e; place(); return true; }
      const k = still ? 1 : 1 - Math.exp(-dt * 11), d = Math.abs(goal.yaw - now.yaw) + Math.abs(goal.pitch - now.pitch) + Math.abs(goal.dist - now.dist) / now.dist + goal.target.distanceTo(now.target) / now.dist; if (d < 1e-5) return false;
      now.yaw += (goal.yaw - now.yaw) * k; now.pitch += (goal.pitch - now.pitch) * k; now.dist *= Math.pow(goal.dist / now.dist, k); now.target.lerp(goal.target, k); place(); return true;
    },
    dispose() { for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel], ['dblclick', twice], ['contextmenu', menu]]) el.removeEventListener(n, f); },
  });
}
