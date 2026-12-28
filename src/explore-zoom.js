// Zooming and moving in the air (src/explore.js): both go by how far off what one looks at is (owner, 27 Dec 2026: "go very high, roam over the city, see what is where, and then zoom in"). Each
// turn of the wheel or pinch takes away a share of that distance, toward the point under the pointer or between the fingers; within a few metres it is the plain step in metres it always was.
import { MathUtils, Vector3 } from 'three';

const SHARE = 0.1, PINCH = 1.3;   // of the distance, per metre of the plain step (wheel); per e-fold of the fingers' spread
const SPRING = 10, STOP = 3, FAR = 8;   // 1/s; from farther than FAR one is held STOP metres before what one zooms to, until one pauses or has pressed on for HELD s
const HELD = 0.7, PAUSE = 250, LOW = 3;   // s, ms; the distance counts as at most LOW times the height: near the ground, looking at a far dome, the steps stay small
const GO = 0.9, SIDE = 0.4, NEAR = 12;   // shares of the distance a second, forward and sideways; under about NEAR metres the share fades and the plain speed is left

// How far along `d` from `p` is something? `at(x, z)`: the height of what stands there (NaN: not known, then `base`). { d } or { d: NaN, inside } (one is in or under something) or { d: NaN } (sky)
export function sight(at, p, d, base, height) {
  const S = (t) => { const s = at(p.x + d.x * t, p.z + d.z * t); return p.y + d.y * t - (Number.isFinite(s) ? s : base); };
  if (S(0) < 0) return { d: NaN, inside: true };
  const most = Math.min(20000, height * 12 + 60);
  for (let t = 0, n = 1; t < most; t = n, n = t + Math.max(1, t / 150)) if (S(n) < 0) { let a = t, b = n; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (S(m) < 0) b = m; else a = m; } return { d: b }; }
  return { d: NaN };
}
// the distance that counts, `h` metres above the ground: smoothly at most LOW x h, and fading out within NEAR metres
export function reach(d, h) { const m = LOW * Math.max(1, h), q = Number.isFinite(d) ? Math.max(0, d) : Math.max(1, h), r = q / (1 + (q / m) ** 4) ** 0.25; return r * r / (r + NEAR); }
// the most one may go in this picture with `room` metres left to an end of the world: one comes to rest there, no knock
export const ease = (room, dt, k = 6) => Math.max(0, room) * (1 - Math.exp(-dt * k));

// speeds of the keys and the stick, from the plain one (`v`, m/s) and `run` (faster with Shift): { go, side, up }
export function pace() {
  let was = NaN; return { rest() { was = NaN; }, at(v, run, s, h, dt) {
    const r = Math.log(1 + (s.inside ? 0 : reach(s.d, h))); was = Number.isNaN(was) ? r : was + (r - was) * (1 - Math.exp(-dt * 5)); const D = Math.exp(was) - 1;   // (a tower passing through the middle of the picture is no jolt)
    return { go: run * Math.hypot(v, GO * D), side: run * Math.hypot(v, SIDE * D), up: run * Math.hypot(v, GO * h * h / (h + NEAR)) };
  } };
}

export function zoomer() {
  let m = 0, l = 0, vm = 0, vl = 0;             // still to go: metres of the plain step, e-folds of the distance; and how fast they are being used up
  let aim = null, asked = null, last = -1e9;     // aim: { x, y (px), dir, d, held, vague, far }
  const dir = new Vector3(), out = new Vector3(); let k = 1, mt = 0;
  const clear = () => { m = l = vm = vl = 0; aim = asked = null; };
  return {
    clear, get on() { return Math.abs(m) + Math.abs(l) > 0.02; }, get aim() { return aim; },
    // metres of the plain step, e-folds of the distance, and the point of the picture meant (null: its middle)
    add(metres, folds, at) { const now = performance.now(), fresh = now - last > PAUSE; last = now; if (m * metres < 0) { m = l = 0; } m += metres; l += folds; asked = { at, fresh: fresh || !!asked?.fresh }; },
    wheel(e, at) { const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; if (e.ctrlKey) { const f = -MathUtils.clamp(d, -30, 30) / 100; this.add(f * 3.7, f * PINCH, at); } else { const f = -MathUtils.clamp(d, -120, 120) / 100 * 1.4; this.add(f, f * SHARE, at); } },   // (ctrlKey: two fingers on a trackpad, 100 for each e-fold)
    key(n) { this.add(n, n * SHARE * 1.5, null); },
    pinch(px, folds, at) { this.add(px * 0.025, folds * PINCH, at); },
    // this picture's move: `ray(at)` the direction through a point of the picture, `look(dir)` a sight() along it, `h` the height above the ground
    step(dt, pos, ray, look, h) {
      if (!m && !l) return null;
      const w = SPRING, e = Math.exp(-w * dt), use = (x, v) => { const c = v + w * x, x1 = (x + c * dt) * e; return [x1, (c - w * (x + c * dt)) * e]; };   // (a critically damped spring: begins and ends softly, never goes too far)
      const [m1, v1] = use(m, vm), [l1, w1] = use(l, vl), dm = m - m1, dl = l - l1; const quick = Math.abs(vm) + Math.abs(vl) > 0.05; m = m1; vm = v1; l = l1; vl = w1;
      if (asked || !aim) {   // (the same point is kept while one goes on turning: the edge of a roof beside it changes nothing)
        const at = asked?.at || null, to = ray(at); if (!aim || asked.fresh || aim.vague || to.dot(aim.dir) < 0.9995 || aim.d < 0.5 || pos.distanceTo(aim.eye) > 0.5) {
          const s = look(to), before = aim && quick ? reach(aim.d, h) : NaN; aim = { dir: to.clone(), d: s.d, vague: Number.isNaN(s.d), inside: s.inside, far: s.d > FAR && !(aim && !asked?.fresh && !aim.far && !aim.vague), held: 0, eye: pos.clone(), t: 0 };
          const now = reach(s.inside ? 0 : s.d, h); k = Number.isNaN(before) ? 1 : MathUtils.clamp((before + 1) / (now + 1), 0.05, 20); if (!quick) dir.copy(to);
        } asked = null;
      } else if (aim.vague && (aim.t += dt) > 0.15) { const s = look(aim.dir); aim.t = 0; if (s.inside !== aim.inside) { const a = aim.inside ? 0 : reach(NaN, h), b = s.inside ? 0 : reach(s.d, h); k = MathUtils.clamp(k * (a + 1) / (b + 1), 0.05, 20); aim.inside = s.inside; if (!s.inside && !Number.isNaN(s.d)) { aim.d = s.d; aim.vague = false; } } }
      k = Math.exp(Math.log(k) * Math.exp(-dt * 8)); dir.lerp(aim.dir, 1 - Math.exp(-dt * 14)).normalize();
      // the way: in small bits, as the distance changes with it
      const n = Math.max(1, Math.ceil(Math.abs(dl) / 0.03)), s = Math.sign(dm + dl) || 1; let go = 0; mt = aim.d;
      for (let i = 0; i < n; i++) { const D = (aim.inside ? 0 : (reach(mt, Math.max(1, h + dir.y * go)) + 1) * k - 1), q = s * Math.hypot(dm / n, dl / n * Math.max(0, D)); go += q; mt -= q; }
      if (aim.far && go > 0) { const most = ease(aim.d - STOP, dt, 8); if (go > most) { go = most; if (aim.d - STOP < 0.3) { aim.held += dt; if (performance.now() - last > PAUSE) { m = l = vm = vl = 0; } if (aim.held > HELD) aim.far = false; } } }
      aim.d -= go; if (Math.abs(m) + Math.abs(l) < 1e-3 && Math.abs(vm) + Math.abs(vl) < 0.01) m = l = vm = vl = 0;
      out.copy(dir).multiplyScalar(go); aim.eye.copy(pos).add(out); return out;
    },
  };
}
