// The arcade under the deck: a pointed passage pierces every pier on the bridge's axis, so one looks from bank to bank through
// 32 arches (r36, r57, r60). Where it crosses a vault the two brick shells meet in folds that rise to the crown (r31, r59); a limestone
// dado runs below, and a row of square stepping stones joins the paved platforms across each channel (r36, r39).
import { Mesh } from 'three';
import { PIER_LEDGE, MID, W, CROSS, PLATFORM, ARCH_RISE, STAIR_PIER, archH, layout, Fabric } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'si-o-se-pol/corridor', name: { fa: 'راهروی زیر پل', en: 'The corridor under the deck' }, kind: 'building-part', place: 'si-o-se-pol', made: 'code',
  size: { w: 291, d: 10.8, h: 4.4 }, sources: ['places/si-o-se-pol/NOTES.md#the-corridor'], budget: { tris: 90000 },
};
export const HALF = 1.62;                // half the clear width of the passage through a pier
export const LEDGE = 0.5, STONE = 0.42;  // how far the platforms reach into the channels; a stepping stone's side
export const DOOR_TOP = 2.2;             // the head of the two stair doors
export const RISE = 1.92, OUT = 0.2;            // the passage arch, and its second, larger order at either mouth

// where the stepping stones of a span stand (their centres along the bridge)
export function steppingStones(s) { const a = s.xa + LEDGE, b = s.xb - LEDGE, n = Math.max(2, Math.round((b - a) / 0.92) - 1); return Array.from({ length: n }, (_, k) => a + (b - a) * (k + 1) / (n + 1)); }

export function corridorGeometry(L = layout()) {
  const F = new Fabric(), Y0 = -0.95, D = PIER_LEDGE;
  const night = (q) => 0.1 + 0.8 * Math.max(0, Math.min(1, (q[1] - 0.6) / 1.4)) * (0.55 + 0.45 * Math.min(1, Math.abs(q[2] - MID) / CROSS));
  const wallO = { mat: (q) => (q[1] > D + 0.001 ? 1 : 0), glow: night, ao: (q) => 0.5 + 0.1 * Math.min(1, q[1] / 3) };
  const riseL = (s) => s.spring + ARCH_RISE * (s.xb - s.xa) - 0.03 - D;          // the corridor's shell meets the vault at its crown
  for (const s of L.spans) {
    const w = s.xb - s.xa, m = (s.xa + s.xb) / 2, hT = (x) => s.spring + archH(x - m, w, ARCH_RISE * w), rl = riseL(s), hL = (z) => D + archH(z, 2 * CROSS, rl);
    const fold = (x) => { const h = hT(x); if (h <= D) return CROSS; if (h >= D + rl) return 0; let a = 0, b = CROSS; for (let k = 0; k < 22; k++) { const c = (a + b) / 2; if (hL(c) > h) a = c; else b = c; } return a; };
    const N = 18, X = Array.from({ length: N + 1 }, (_, i) => m - Math.cos(Math.PI * i / N) * w / 2);
    let run = 0; const arc = X.map((x, i) => (i ? (run += Math.hypot(x - X[i - 1], hT(x) - hT(X[i - 1]))) : 0));
    for (let i = 0; i < N; i++) {
      const xa = X[i], xb = X[i + 1], za = fold(xa), zb = fold(xb), vault = { mat: 1, glow: night, ao: 0.5 };
      for (const g of [1, -1]) {
        // the vault's own shell, from the fold out to where arcade.js takes over
        F.quad([xa, hT(xa), MID + g * za], [xa, hT(xa), MID + g * CROSS], [xb, hT(xb), MID + g * CROSS], [xb, hT(xb), MID + g * zb],
          [g * za, arc[i]], [g * CROSS, arc[i]], [g * CROSS, arc[i + 1]], [g * zb, arc[i + 1]], vault);
        // the corridor's shell between the folds, its courses running along the corridor
        for (let j = 0; j < 6; j++) { const f = (x, z0, k) => { const z = z0 * k / 6; return [[x, hL(z), MID + g * z], [x, 1.25 * z + 3]]; };
          const [a, ua] = f(xa, za, j), [b, ub] = f(xa, za, j + 1), [c, uc] = f(xb, zb, j + 1), [d, ud] = f(xb, zb, j); F.quad(a, b, c, d, ua, ub, uc, ud, vault); }
      }
    }
    // the walls of the piers toward this span, cut by the passage (none at the two banks' ends: a closed wall there)
    for (const [x, inw, closed] of [[s.xa, -1, s === L.spans.at(-1)], [s.xb, 1, s === L.spans[0]]]) {
      const Z = 28;
      for (let j = 0; j < Z; j++) {
        const z0 = -CROSS + 2 * CROSS * j / Z, z1 = -CROSS + 2 * CROSS * (j + 1) / Z, top0 = hL(z0), top1 = hL(z1), hw = HALF + OUT;
        const low = (z) => (closed || Math.abs(z) >= hw ? Y0 : D + archH(z, 2 * hw, RISE + 0.24));
        const l0 = low(z0), l1 = low(z1); if (l0 === Y0 && l1 !== Y0 || l1 === Y0 && l0 !== Y0) { const zz = Math.sign(z0 + z1) * hw; // split at the jamb
          const oz = Math.abs(z0) > Math.abs(z1) ? z0 : z1, iz = oz === z0 ? z1 : z0;
          F.quad([x, Y0, MID + oz], [x, Y0, MID + zz], [x, hL(zz), MID + zz], [x, hL(oz), MID + oz], [oz, Y0], [zz, Y0], [zz, hL(zz)], [oz, hL(oz)], wallO);
          F.quad([x, D, MID + zz], [x, low(iz), MID + iz], [x, hL(iz), MID + iz], [x, hL(zz), MID + zz], [zz, D], [iz, low(iz)], [iz, hL(iz)], [zz, hL(zz)], { ...wallO, mat: 1 }); continue; }
        if (l0 === Y0) { for (const [a, b] of [[Y0, D], [D, 9]]) { const A0 = Math.min(b, top0), A1 = Math.min(b, top1); if (A0 > a || A1 > a) F.quad([x, a, MID + z0], [x, a, MID + z1], [x, A1, MID + z1], [x, A0, MID + z0], [z0, a], [z1, a], [z1, A1], [z0, A0], { ...wallO, mat: a >= D ? 1 : 0 }); } }
        else F.quad([x, l0, MID + z0], [x, l1, MID + z1], [x, top1, MID + z1], [x, top0, MID + z0], [z0, l0], [z1, l1], [z1, top1], [z0, top0], { ...wallO, mat: 1 });
      }
    }
    for (const x of steppingStones(s)) F.box(x - STONE / 2, x + STONE / 2, -0.9, PLATFORM + 0.02, MID - 0.3, MID + 0.3, { mat: 0, glow: 0.12, ao: 0.6 }, 'y0');
  }
  // the passage through each pier: two orders at each mouth, brick on edge along the arch, stone jambs
  const arch = (hw, rise, z) => D + archH(z, 2 * hw, rise);
  L.piers.forEach((p, i) => {
    const deep = 0.36, tube = (x0, x1, hw, rise) => {
      const K = 16; let run = 0, pz = -hw, py = D; const P = [];
      for (let k = 0; k <= K; k++) { const z = -Math.cos(Math.PI * k / K) * hw, y = arch(hw, rise, z); run += Math.hypot(z - pz, y - py); pz = z; py = y; P.push([z, y, run]); }
      const stair = i === STAIR_PIER && x1 - x0 > 1.5;      // the stairs come down here: the vault stops over their doors
      for (let k = 0; k < K; k++) { const [z0, y0, r0] = P[k], [z1, y1, r1] = P[k + 1], cut = stair && Math.min(y0, y1) < DOOR_TOP - 0.01;
        for (const [a, b] of cut ? [[x0, p.c - 0.55], [p.c + 0.55, x1]] : [[x0, x1]]) F.quad([a, y0, MID + z0], [b, y0, MID + z0], [b, y1, MID + z1], [a, y1, MID + z1], [a, r0], [b, r0], [b, r1], [a, r1], { mat: 1, glow: 0.32, ao: 0.42 }); }
      for (const g of [-1, 1]) {
        const door = stair ? [p.c - 0.55, p.c + 0.55] : null;
        for (const [a, b] of door ? [[x0, door[0]], [door[1], x1]] : [[x0, x1]]) F.quad([a, Y0, MID + g * hw], [b, Y0, MID + g * hw], [b, D, MID + g * hw], [a, D, MID + g * hw], [a, Y0], [b, Y0], [b, D], [a, D], { mat: 0, glow: 0.16, ao: 0.45 });
      }
    };
    tube(p.xa + deep, p.xb - deep, HALF, RISE);
    for (const [a, b, face] of [[p.xa, p.xa + deep, p.xa + deep], [p.xb - deep, p.xb, p.xb - deep]]) {
      tube(a, b, HALF + OUT, RISE + 0.24);
      const K = 16; for (let k = 0; k < K; k++) { const t0 = Math.PI * k / K, t1 = Math.PI * (k + 1) / K, q = (t, hw, r) => { const z = -Math.cos(t) * hw; return [face, arch(hw, r, z), MID + z]; };
        const A = q(t0, HALF, RISE), B = q(t1, HALF, RISE), C = q(t1, HALF + OUT, RISE + 0.24), E = q(t0, HALF + OUT, RISE + 0.24); F.quad(A, B, C, E, [0, t0 * 2], [0, t1 * 2], [0.24, t1 * 2], [0.24, t0 * 2], { mat: 1, glow: 0.4, ao: 0.5 }); }
      for (const g of [-1, 1]) F.quad([face, Y0, MID + g * HALF], [face, Y0, MID + g * (HALF + OUT)], [face, D, MID + g * (HALF + OUT)], [face, D, MID + g * HALF], [0, Y0], [OUT, Y0], [OUT, D], [0, D], { mat: 0, glow: 0.12, ao: 0.5 });
    }
    // its paved platform, and the ledge that runs along both sides of the pier inside the vaults (r59)
    F.box(p.xa - LEDGE, p.xb + LEDGE, -0.95, PLATFORM, -1.9, -W + 1.0, { mat: 0, glow: 0.06, ao: 0.55 }, 'y0');
  });
  return F.geometry();
}
export function build(ctx) { const S = shared(ctx), m = new Mesh(corridorGeometry(S.L), S.fabric); m.receiveShadow = true; return m; }
