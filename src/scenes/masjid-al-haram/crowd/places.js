// Where the pilgrims are, and what they do there. The tawaf: loose bands of lanes, each turning as one so that people
// in it keep their distances, thickest near the Kaaba (about 4 to 5 people on a square metre) and loosening outward,
// with thin patches and knots; some drift in and out across the lanes. The press at the Black Stone's corner, under
// the door and along the walls. The Hijr: almost empty, a few at prayer; the walkers pass outside its wall. Beyond the tawaf, clusters standing, sitting and
// praying toward the Kaaba, and people walking in from the gates and back. Counted on f01-327266, f07-889481,
// f07-362522 and f07-489253 (notes/crowd.md).
import { HULL, RM, PRESS, hullR, press, pathAt } from './paths.js';
import { person } from './wardrobe.js';
import { KAABA, HIJR, MAQAM, COURT, PASSAGES } from '../plan.js';

const TAU = Math.PI * 2, X = KAABA.dx / 2 + KAABA.shadW, ZW = KAABA.dz / 2 + KAABA.shadW;
const density = (R) => (0.75 + 4.5 * Math.exp(-R / 12)) * (R < 30 ? 1 : 1 - 0.7 * Math.min(1, (R - 30) / 14));
const EDGE = 44;   // the tawaf's outer lanes
export const inCourt = (x, z, m = 0) => { const a = Math.max(0, Math.abs(x) - COURT.hx + COURT.r), b = Math.max(0, Math.abs(z - COURT.cz) - COURT.hz + COURT.r); return Math.hypot(a, b) < COURT.r - m; };
export const toKaaba = (x, z) => Math.atan2(-x, -z);
// the Hijr's floor, inside its wall
export const inHijr = (x, z, m = 0) => { const z0 = -KAABA.dz / 2 - HIJR.gap, A = KAABA.dx / 2 - m, B = KAABA.dz / 2 + HIJR.reach - m + z0; return z < -KAABA.dz / 2 && Math.abs(x) < A && (z > z0 || ((x / A) ** 2 + ((z0 - z) / B) ** 2) < 1); };

// people keep their distance: a grid of what is taken
function taken(cell = 0.6) {
  const m = new Map(), key = (i, j) => i * 4096 + j;
  return {
    free(x, z, d) { const i = Math.floor(x / cell) + 2048, j = Math.floor(z / cell) + 2048, k = Math.ceil(d / cell); for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { const l = m.get(key(i + a, j + b)); if (l) for (let c = 0; c < l.length; c += 2) if ((l[c] - x) ** 2 + (l[c + 1] - z) ** 2 < d * d) return false; } return true; },
    add(x, z) { const k = key(Math.floor(x / cell) + 2048, Math.floor(z / cell) + 2048); const l = m.get(k); if (l) l.push(x, z); else m.set(k, [x, z]); },
  };
}
function noise(r) { const g = Array.from({ length: 64 * 64 }, () => r()); const at = (i, j) => g[(((j % 64) + 64) % 64) * 64 + (((i % 64) + 64) % 64)]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; }

export function tawaf(r, share = 1) {
  const out = [], N = noise(r); let b = 0;
  for (let R0 = 0.3; R0 < EDGE; b++) {
    const wide = 2.3 + r() * 0.9, R1 = Math.min(EDGE, R0 + wide), Rm = (R0 + R1) / 2, rho = density(Rm) * share;
    const v = 0.42 + 0.5 * Math.min(1, Rm / 20) + (r() - 0.5) * 0.05, w = v / (RM + Rm), len = TAU * (RM + Rm), sect = Math.max(6, Math.round(len / 8));
    const T = taken(0.6), want = rho * len * (R1 - R0), d = Math.max(0.43, Math.min(0.75, 0.62 / Math.sqrt(rho))), seed = b * 17.3;
    let got = 0; const put = (ph, R, o = {}) => {
      const L = ((ph / TAU) % 1 + 1) % 1 * len; if (!T.free(L, R, d) || R < R0 + 0.2 || R > R1 - 0.2) return false;
      T.add(L, R); if (L < 1) T.add(L + len, R); if (L > len - 1) T.add(L - len, R); got++;
      const p = person(r, { tawaf: true, sex: o.sex }), sp = v * (RM + R) / (RM + Rm); ph = (L / len) * TAU;
      out.push({ ...p, pose: 'walk', speed: sp, phase: r() * TAU, path: [R, ph, w, 0], sway: [0.05 + 0.1 * r(), 0.25 + 0.4 * r(), r() * TAU, 0], ao: Math.min(1, density(R) / 3), group: `b${b}|${Math.floor((L / len) * sect)}` });
      return true;
    };
    for (let k = 0; got < want && k < want * 14; k++) {
      const ph = r() * TAU, R = R0 + r() * (R1 - R0), L = (ph / TAU) * len;
      if (r() > (Rm < 9 ? 0.55 : Rm < 18 ? 0.28 : 0.1) + 1.5 * (N(L / 3.1 + seed, R / 2 + seed) * 0.65 + N(L / 9 + seed, 3 + R / 7) * 0.35) ** (Rm < 8 ? 0.8 : Rm < 16 ? 2 : 3)) continue;
      if (put(ph, R) && r() < 0.3) { const m = 1 + Math.floor(r() * 3); for (let g = 0; g < m; g++) put(ph + ((r() - 0.5) * 1.3) / (RM + Rm), R + (r() - 0.5) * 1.1); }   // companions
    }
    R0 = R1;
  }
  // people crossing the lanes, inward or outward, as they go round
  for (let i = 0; i < 420 * share; i++) { const a = 2.5 + r() * 5, R = a + 0.8 + r() * 24, v = 0.75 + r() * 0.2; out.push({ ...person(r, { tawaf: true }), pose: 'walk', speed: v, phase: r() * TAU, path: [R, r() * TAU, v / (RM + R), 0], sway: [Math.min(a, 0.99 * a), 0.5 / a * (0.4 + 0.4 * r()), r() * TAU, 0], ao: 0.5, group: 'x' + i }); }
  // walking in from the gates and out again
  for (let i = 0; i < 620 * share; i++) {
    const g = PASSAGES[Math.floor(r() * PASSAGES.length)], a = Math.atan2(-(g[1] - HULL.cz), g[0]), half = 8 + r() * 6, out1 = hullR(g[0], g[1]) + 6, R = out1 - half, v = 0.85 + 0.25 * r();
    let ph = a; for (let k = 0; k < 6; k++) ph = a - (1.35 / (RM + R)) * Math.sin(2 * ph);
    out.push({ ...person(r, { tawaf: r() < 0.5 }), pose: 'walk', speed: v, phase: r() * TAU, path: [R, ph + (r() + r() - 1) * 7.5 / (RM + R), 0, 0], sway: [half, v / half, r() * TAU, 0], ao: 0.1, group: 'g' + i });
  }
  return out;
}

const still = (r, x, z, yaw, pose, o = {}) => ({ ...person(r, o), pose, path: [x, z, yaw, 0], sway: [0, 0, 0, 1], ao: o.ao ?? 0.2, group: o.group });

// the press at the walls: palms on the kiswa in front, the others behind them, facing the wall or the Stone
export function walls(r) {
  const out = [], T = taken(), try1 = (x, z) => {
    if (Math.abs(x) < X + 0.22 && z < ZW + 0.22) return; if (z < -ZW + 0.3) return;
    const ang = Math.atan2(-(z - HULL.cz), x), R = hullR(x, z), room = press(ang) * 0.86 - 0.05; if (R > room) return;
    if (Math.hypot(x - 7.1, z - 7.6) < 0.4 || Math.hypot(x + 7.1, z - 7.6) < 0.45 || Math.hypot(x - MAQAM.x, z - MAQAM.z) < 1.5) return;
    const front = Math.min(Math.abs(Math.abs(x) - X), Math.abs(z - ZW)) < 0.5 && (Math.abs(x) < X || z < ZW), stone = Math.hypot(x - X, z - ZW), door = x > 0 && z > 0.5;
    if (r() > (stone < 3.5 ? 1 : door ? 0.85 : 0.5) || !T.free(x, z, stone < 3 ? 0.43 : 0.5)) return;
    T.add(x, z);
    const yaw = stone < 2.6 ? Math.atan2(X - 0.3 - x, ZW - 0.3 - z) : z < ZW ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : Math.PI, q = r();
    const p = still(r, x, z, yaw + (r() - 0.5) * 0.5, front && q < 0.7 && stone > 0.8 ? 'haramReach' : q < 0.25 ? 'haramDua' : q < 0.6 ? 'prayStand' : 'stand', { tawaf: r() < 0.8, ao: 0.9 });
    if (/^haram/.test(p.pose) && /chador/.test(p.outfit)) p.pose = 'prayStand';
    out.push(p);
  };
  for (let k = 0; k < 5200; k++) { const s = r(); if (s < 0.4) try1(X + 0.25 + r() * 3.4, -5.6 + r() * 14.5); else if (s < 0.6) try1(-X - 0.25 - r() * 1.4, -5.6 + r() * 12.5); else try1(-X + r() * (2 * X + 3), ZW + 0.25 + r() * 3.4); }
  return out;
}

// The Hijr: nobody walks through it; a few dozen people at most, praying in twos and threes toward the wall, some sitting
// against the inside of the curved wall, one or two at the kiswa with raised hands, most of the marble bare (f01-213078, f07-489253)
export function hijr(r) {
  const out = [], T = taken(), put = (x, z, pose, yaw, o = {}) => {
    if (!inHijr(x, z, 1.05) || !T.free(x, z, 0.62)) return; T.add(x, z);
    const p = still(r, x, z, yaw + (r() - 0.5) * 0.16, pose, { ao: 0.05, group: 'hijr', ...o }); if (/^haram/.test(p.pose) && /chador/.test(p.outfit)) p.pose = 'prayStand'; out.push(p);
  };
  for (const [x, pose] of [[-2.6, 'haramReach'], [-1.9, 'haramDua'], [1.7, 'haramReach'], [3.4, 'haramDua']]) put(x + (r() - 0.5) * 0.4, -ZW - 0.26, pose, 0);
  for (const [x, z, n, pose] of [[-2.7, -8.3, 3, 'prayStand'], [1.5, -8.9, 2, 'sujud'], [3.2, -8.1, 1, 'prayStand'], [-0.7, -10.2, 2, 'ruku'], [2.3, -11.0, 2, 'prayStand']])
    for (let i = 0; i < n; i++) put(x + i * 0.72 + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.12, r() < 0.8 ? pose : 'sitCross', 0);
  const A = KAABA.dx / 2 - 1.15, z0 = -KAABA.dz / 2 - HIJR.gap, B = HIJR.reach - HIJR.gap - 1.15;
  for (const a of [0.32, 0.4, 1.25, 1.36, 2.2, 2.75]) { const x = Math.cos(a) * A, z = z0 - Math.sin(a) * B; put(x, z, 'sitCross', Math.atan2(-x, -7 - z)); }
  return out;
}

// the outer court: knots of people standing, sitting or praying in a few short rows, all toward the Kaaba
export function court(r, count = 2300) {
  const out = [], T = taken(), lanes = PASSAGES.map(([x, z]) => { const d = Math.hypot(x, z - HULL.cz); return [x / d, (z - HULL.cz) / d]; });
  const ok = (x, z, d) => inCourt(x, z, 1.2) && hullR(x, z) > 37 + 5 * Math.sin(x * 0.21 + 1) * Math.sin(z * 0.17) && !lanes.some(([a, b]) => x * a + (z - HULL.cz) * b > 0 && Math.abs(x * b - (z - HULL.cz) * a) < 6.5) && T.free(x, z, d);
  for (let k = 0; out.length < count && k < count * 3; k++) {
    const a = r() * TAU, d = 42 + r() * 38, cx = Math.cos(a) * d, cz = HULL.cz + Math.sin(a) * d; if (!inCourt(cx, cz, 1.5)) continue;
    const yaw = toKaaba(cx, cz), sx = Math.cos(yaw), sz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), kind = r();
    const at = (u, w, pose, turn = 0) => { const x = cx + sx * u + fx * w, z = cz + sz * u + fz * w; if (!ok(x, z, /sujud|sit/.test(pose) ? 0.68 : 0.5)) return; T.add(x, z); out.push(still(r, x, z, toKaaba(x, z) + turn, pose, { ao: 0.15 })); };
    if (kind < 0.3) {   // a few short rows at prayer, most of a row doing the same
      const rows = 1 + Math.floor(r() * 3), n = 3 + Math.floor(r() * 8), what = r(), pose = what < 0.45 ? 'prayStand' : what < 0.6 ? 'ruku' : what < 0.8 ? 'sujud' : 'sitCross';
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) if (r() < 0.9) at((i - n / 2) * 0.68 + (r() - 0.5) * 0.12, -j * 1.25 + (r() - 0.5) * 0.12, r() < 0.88 ? pose : 'prayStand', (r() - 0.5) * 0.08);
    } else if (kind < 0.62) { const n = 2 + Math.floor(r() * 6); for (let i = 0; i < n; i++) at((r() - 0.5) * 2.6, (r() - 0.5) * 2, 'sitCross', (r() - 0.5) * 1.6); }
    else { const n = 1 + Math.floor(r() * 4); for (let i = 0; i < n; i++) at((r() - 0.5) * 1.8, (r() - 0.5) * 1.5, r() < 0.15 ? 'haramDua' : 'stand', (r() - 0.5) * (r() < 0.3 ? 4 : 1)); }
  }
  for (const p of out) if (/^haram/.test(p.pose) && /chador/.test(p.outfit)) p.pose = 'prayStand';
  return out;
}

// people given as [x, z, heading, pose or 0] (the arcades, the upper floors, the plazas): standing, some at prayer or sitting
export function given(r, pts, rest = 0.2) {
  return pts.map(([x, z, h, pose]) => { const q = r(); return still(r, x, z, h, pose ? pose : q < rest * 0.6 ? 'sitCross' : q < rest ? 'prayStand' : 'stand'); });
}
export { pathAt };
