// The way to a place that is not ready yet (src/explore.js, goto): no waiting where one stands. One lifts off at once and flies there, over what stands between, to a point
// in the air before the place, looking at it; there one hovers until there is a floor and a whole picture below, and comes down. Any move of the visitor's own takes over.
import { MathUtils, Raycaster, Sphere, Vector3 } from 'three';

const BACK = 20, OVER = 22;   // metres: how far before the place and how far above it one hovers

// the highest thing at (x, z) in the look from above (explore-near.js, skyline); NaN where nothing is known
export function topAt(M, x, z) {
  if (!M) return NaN; const i = Math.floor((x - M.x0) / M.cell), j = Math.floor((z - M.z0) / M.cell); if (i < 0 || j < 0 || i >= M.nx || j >= M.nz) return NaN;
  const t = M.top[j * M.nx + i]; return Number.isFinite(t) ? t : NaN;
}

// Is there a roof over (x, y, z)? How high the top of all that stands over it is, NaN under the open sky (or leaves). A few ms at a time: `share()` says how many; what is hidden now (a room not seen
// from here) counts too, and shapes whose numbers are on the card alone are fetched without a stop (fit/arrays.js)
export function* roofOver(scene, x, y, z, share, reach = 60) {
  const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, 1, 0), 0, reach), S = new Sphere(), todo = []; let top = NaN, t0 = performance.now();
  scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.renderOrder <= -9 || !o.geometry?.attributes?.position || [].concat(o.material).every((m) => !m || m.transparent)) return; todo.push(o); });
  for (const o of todo) {
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (Math.hypot(S.center.x - x, S.center.z - z) > S.radius || S.center.y + S.radius < y) { if (performance.now() - t0 > share()) { yield true; t0 = performance.now(); } continue; }
    const p = o.geometry.attributes.position; for (const t = performance.now(); p.__away && !p.__away() && performance.now() - t < 1500;) { yield false; t0 = performance.now(); }
    for (const h of ray.intersectObject(o, false)) if (!(h.point.y <= top)) top = h.point.y; if (performance.now() - t0 > share()) { yield true; t0 = performance.now(); }
  }
  return top;
}

const LOW = -0.5;   // never looking down more steeply than this on the way: with the horizon in the picture one sees the land; bare ground filled it for half a minute (Persepolis, the road)
// where one hovers for the place (x, z) with its ground at h, whose view looks along `yaw`; A: [x0, z0, x1, z1], how far one may fly
export function hover(x, z, h, yaw, M, A, max) {
  const hx = MathUtils.clamp(x + Math.sin(yaw) * BACK, A[0] + 2, A[2] - 2), hz = MathUtils.clamp(z + Math.cos(yaw) * BACK, A[1] + 2, A[3] - 2), t = topAt(M, hx, hz);
  return { x: hx, z: hz, y: Math.min(max - 1, Math.max(h + OVER, Number.isNaN(t) ? -Infinity : t + 7)) };
}

// the speed one would like now: up first, then on, over what stands ahead, slower as one gets there. `fast`: metres a second at most
export function onward(pos, H, M, fast, max, out) {
  const dx = H.x - pos.x, dz = H.z - pos.z, d = Math.hypot(dx, dz); let y = H.y;
  if (M && d > 6) for (const a of [6, 14, 24, 36]) { if (a > d) break; const t = topAt(M, pos.x + dx / d * a, pos.z + dz / d * a); if (t + 5 > y) y = t + 5; }
  y = Math.min(y, max - 1); const rise = MathUtils.clamp(1 - (y - pos.y) / 16, 0.12, 1), v = d < 0.5 ? 0 : Math.min(fast, d * 0.9) * rise / d;
  return out.set(dx * v, MathUtils.clamp((y - pos.y) * 1.2, -12, 12), dz * v);
}

// turning the look toward the place, gently: { yaw, pitch } to add in this picture
export function toward(pos, x, y, z, yaw, pitch, own, dt) {
  const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz), Y = d < 5 ? own : Math.atan2(-dx, -dz); let dy = (Y - yaw) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
  const k = 1 - Math.exp(-dt * 1.6), most = dt * 1.3; return { yaw: MathUtils.clamp(dy * k, -most, most), pitch: MathUtils.clamp((MathUtils.clamp(Math.atan2(y - pos.y, Math.max(d, 4)), LOW, 0.5) - pitch) * k, -most, most) };
}
