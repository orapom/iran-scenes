// The pilgrims on the plaza, all from the shared people library (src/lib/people.js, palette 'shrine'): black abayas and
// chadors, white printed prayer chadors, long robes, jackets and trousers, families, walking both ways along the axis between
// the two shrines, small groups standing, some sitting at the edges of the open floor (p02 by day, p12 by night, when there are more).
// Walkers keep to the open floor between the stalls, go round those who stand, and leave free the place the scene opens in.
import { Group } from 'three';
import { peopleSteps, PALETTES } from '../../lib/people.js';
import { rng } from '../../tex.js';
import { AXIS, KIOSK, RY, STALL, STALLS, uv } from './plaza-plan.js';
import { VIEW } from './plan.js';
import { through } from '../../through.js';

export const meta = {
  id: 'bayn-al-haramayn/people', name: { fa: 'زائران', en: 'Pilgrims' },
  kind: 'person', place: 'bayn-al-haramayn', made: 'code', size: { w: 170, d: 32, h: 1.8 },
  sources: ['src/lib/people/README.md', 'p02, p12 (SOURCES.md)'], budget: { tris: 160000 },
};

const U0 = AXIS.u0 + 2, U1 = AXIS.u1 - 2, D = 9.4;          // where walkers go: clear of the stalls (from d 13) and the kiosk (from d -11.4)
const CLEAR = 7.2, HOME = [VIEW.pos[0], VIEW.pos[2]];         // nobody nearer than this to the opening eye
const toU = (x, z) => { const a = x - AXIS.O[0], b = z - AXIS.O[1]; return [AXIS.c * a - AXIS.s * b, -AXIS.s * a - AXIS.c * b]; };
const EAST = RY + Math.PI / 2;                              // the library's heading (sin, cos) that goes along +u
const MIX = { chador: 0.4, chadorWhite: 0.09, manteau: 0.02, shirt: 0.1, jacket: 0.21, thobe: 0.1, robe: 0.02, boy: 0.03, girlScarf: 0.02, girlChador: 0.01 };
// the winter clothes of p02: jeans, brown, blue and olive jackets, long robes in white, grey, brown and black
const SH = PALETTES.shrine, PAL = { ...SH, mix: MIX, colors: { ...SH.colors,
  jacket: { ...SH.colors.jacket, acc: ['#1f2023', '#2b2c30', '#3a2c22', '#5b3a26', '#2f4a68', '#4a4a35', '#5a2a2a', '#6b5a45'], bottom: ['#1f2023', '#3c4a63', '#4b5a73', '#2c3445', '#35332f'] },
  shirt: { ...SH.colors.shirt, bottom: ['#25272b', '#3c4a63', '#2c3445', '#3a3c42', '#45423c'] },
  thobe: { top: ['#e9e6de', '#d8d2c3', '#8d8a84', '#4a3426', '#26262a', '#5d5a55'], acc2: ['#f2f0ea', '#e8e4da'], shoe: SH.colors.robe.shoe } } };
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// small groups facing each other, and rings of people sitting on the floor at the sides
function standing(seed, n) {
  const r = rng(seed), out = [], at = [];
  for (let k = 0; k < 400 && at.length < n; k++) {
    const u = U0 + 4 + r() * (U1 - U0 - 8), d = (r() < 0.5 ? -1 : 1) * (2.5 + r() * 6.6), [x, z] = uv(u, d), m = 1 + Math.floor(r() * r() * 5), R = m > 1 ? 0.45 + 0.13 * m : 0;
    if (Math.hypot(x - HOME[0], z - HOME[1]) < CLEAR + 2 || at.some((p) => Math.hypot(p[0] - x, p[1] - z) < 5)) continue;
    at.push([x, z, R + 0.9]); const a0 = r() * 6.28;
    for (let i = 0; i < m; i++) { const a = a0 + i / m * 6.283 + (r() - 0.5) * 0.35; out.push({ x: x + Math.sin(a) * R, z: z + Math.cos(a) * R, rot: m > 1 ? a + Math.PI + (r() - 0.5) * 0.4 : a0, pose: r() < 0.1 ? 'phone' : 'stand' }); }
  }
  return { out, at };
}
function seated(seed, n) {
  const r = rng(seed), out = [], at = [];
  for (let k = 0; k < 400 && at.length < n; k++) {
    const u = U0 + 8 + r() * (U1 - U0 - 16), side = r() < 0.5 ? -1 : 1, d = side * (12.8 + r() * 1.2), [x, z] = uv(u, d), m = 2 + Math.floor(r() * 4), R = 0.5 + 0.12 * m;      // in the gaps between the stalls and the kiosk
    if (STALLS.some((q) => q.side === side && Math.abs(q.u - u) < STALL.len / 2 + R + 0.5) || (side === Math.sign(KIOSK.d) && Math.abs(KIOSK.u - u) < KIOSK.len / 2 + R + 0.8) || Math.hypot(x - HOME[0], z - HOME[1]) < CLEAR + 2 || at.some((p) => Math.hypot(p[0] - x, p[1] - z) < 4)) continue; at.push([x, z]); const a0 = r() * 6.28;
    for (let i = 0; i < m; i++) { const a = a0 + i / m * 6.283 + (r() - 0.5) * 0.3; out.push({ x: x + Math.sin(a) * R, z: z + Math.cos(a) * R, rot: a + Math.PI, pose: 'sitCross' }); }
  }
  return out;
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const small = Math.min(innerWidth, innerHeight) < 600; yield;
  const common = { palette: PAL, still: ctx.STILL, ground: () => 0, lod: small ? { near: 7, far: 28 } : { near: 11, far: 38 } }; yield;
  const strip = { poly: [uv(U0, -D), uv(U1, -D), uv(U1, D), uv(U0, D)] }; yield;
  const walk = { ...common, area: strip, flow: EAST, poses: { walk: 1 }, groups: { family: 0.16, pair: 0.3 } }; yield;
  const st = standing(5, 22); yield; const st2 = standing(17, 14); yield;
  const day = [yield* peopleSteps({ ...walk, seed: 11, count: small ? 90 : 130 }), yield* peopleSteps({ ...common, seed: 12, points: st.out }), yield* peopleSteps({ ...common, seed: 13, points: seated(23, 9) })]; yield;
  // before the two fronts, near the gates: coming and going, some standing (clear of the big screen's foot and of the walls)
  const front = { ...common, poses: { walk: 0.6, stand: 0.36, phone: 0.04 }, groups: { family: 0.15, pair: 0.3 } }; yield;
  day.push(yield* peopleSteps({ ...front, seed: 41, count: 30, flow: 0.15, area: { poly: [[-108, 11], [-95, 11], [-97, 56], [-115.5, 56], [-111.5, 33]] } }), yield* peopleSteps({ ...front, seed: 42, count: 30, flow: 0.15, area: { poly: [[84, -13], [90.5, -13], [90.5, -30], [97, -60], [84, -62]] } })); yield;
  const more = [yield* peopleSteps({ ...walk, seed: 21, count: small ? 40 : 80 }), yield* peopleSteps({ ...common, seed: 22, points: st2.out }), yield* peopleSteps({ ...common, seed: 24, points: seated(31, 12) })]; yield;      // only by night
  const all = [...day, ...more]; const G = new Group(); yield; G.name = 'people'; yield; for (const s of all) { G.add(s.group); yield; } yield;
  G.userData.noCollide = true; yield; G.traverse((o) => { o.userData.noCollide = true; }); yield;

  // nobody starts inside the clear place or in a group
  const avoid = (list) => [[...HOME, CLEAR], ...list]; yield;
  const dayRound = avoid(st.at); yield; const nightRound = avoid([...st.at, ...st2.at]); yield;
  for (const s of [day[0], more[0]]) { for (const r of s.people) {
    if (r.follow) continue; r.dir = Math.cos(r.rot - EAST) > 0 ? 1 : -1;
    for (const [x, z, R] of nightRound) { const dx = r.x - x, dz = r.z - z, d = Math.hypot(dx, dz) || 1; if (d < R + 0.6) { r.x += dx / d * (R + 0.6 - d); r.z += dz / d * (R + 0.6 - d); } }
  } yield; } yield;

  // each walker keeps to the axis, turns back at its ends and steers round what stands in the way: `round` is [x, z, radius]
  function steer(s, dt, round) {
    for (const r of s.people) {
      if (!r.walking || r.follow) continue;
      const [u, d] = toU(r.x, r.z); if (u > U1 - 5) r.dir = -1; else if (u < U0 + 5) r.dir = 1;
      let want = EAST + (r.dir > 0 ? 0 : Math.PI); const side = d > D - 2 ? 1 : d < 2 - D ? -1 : 0;
      if (side) want -= side * r.dir * 0.35;      // back towards the middle
      const sx = Math.sin(want), sz = Math.cos(want); let turn = 0, close = 1e9;
      for (const [x, z, R] of round) {
        const dx = x - r.x, dz = z - r.z, q = Math.hypot(dx, dz); if (q > (R > 5 ? 26 : R + 6) || q >= close) continue;
        const along = dx * sx + dz * sz, off = dx * sz - dz * sx, w = R + 0.5;      // off > 0: it stands on the heading's + side
        if (along > -0.3 && Math.abs(off) < w) { close = q; const go = R < 5 && Math.abs(d) > D - 3 ? (d > 0 ? -r.dir : r.dir) : off > 0 ? -1 : 1; const need = Math.asin(Math.min(1, w / Math.max(q, 0.01))), to = Math.atan2(dx, dz); turn = wrap(to + go * need - want); }
        if (q < R) { r.x -= dx / (q || 1) * Math.min(R - q, 0.8 * dt); r.z -= dz / (q || 1) * Math.min(R - q, 0.8 * dt); }
      }
      r.turnDir = 0; const e = wrap(want + turn - r.rot); r.rot += Math.sign(e) * Math.min(Math.abs(e), 1.6 * dt);
    }
  }

  const eye = [0, 0, 1.4]; yield; let night = 0; yield;
  G.userData.update = (t, dt, camera) => {
    const busy = night > 0.5; for (const s of more) s.group.visible = busy;
    const list = busy ? nightRound : dayRound, p = camera.position, near = p.y < 3 && Math.hypot(p.x - HOME[0], p.z - HOME[1]) > 0.5;
    eye[0] = p.x; eye[1] = p.z; const round = near ? [...list, eye] : list;
    if (!ctx.STILL) { steer(day[0], Math.min(dt, 0.1), round); if (busy) steer(more[0], Math.min(dt, 0.1), round); }
    for (const s of all) if (s.group.visible) s.update(t, dt, camera);
  }; yield;
  G.userData.applyColors = (col, n, lamps = n) => { night = n; for (const s of all) { s.applyColors(col, n); s.setFill(0.58 * lamps, 0.55 * lamps, 0.48 * lamps); } }; yield;
  G.userData.stats = () => all.map((s) => ({ on: s.group.visible, ...s.stats() })); yield;
  G.userData.sets = all; yield;
  return G;
}
