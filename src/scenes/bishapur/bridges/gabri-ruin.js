// What stands of the ancient bridge (pol-e Gabri): the far abutment, a block of rubble some 10 m wide and 7 m over the water, its downstream half
// standing out rough where the arch broke away, the other half a flat coursed face with a small vaulted room open in it near the top (pl. IX, 3 and 4;
// the site's director, 2026: "signs of a room in the bridge's foot"); the near one, lower, its back in the bank (pl. IX, 1 and 2). Nothing between.
import { Group } from 'three';
import { groundY, fbm } from '../site.js';
import { BridgeWork, grey } from './masonry.js';
import { ANC, NORTH, SOUTH, northTop, southTop } from './plan.js';

export const meta = {
  id: 'bishapur/gabri-bridge', name: { fa: 'پل گبری، دو پایهٔ کناری بازمانده', en: 'Gabri bridge, the two abutments left' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 38, d: 10.4, h: 7 }, sources: ['g1-pl09', 'sat-ancient-bridge', 'report I p. 30', 'places/bishapur/NOTES.md#the-bridges'], budget: { tris: 700000 },
};
export function gabriRuin({ core, stone }) {
  const S = new BridgeWork(83), B = ANC, H = B.half, N = NORTH, land = (s, t) => { const [x, z] = B.at(s, t); return groundY(x, z) - 0.5; };
  // a broken face from a to b (s, t), leaning with noise in and out by `rough`; its stones follow
  const F = (a, b, n, hi, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = B.n(...n), q = (u) => { const f = u / L, w = (fbm(u * 0.55 + (o.seed || 0), 4.4, 3) - 0.5) * (o.rough ?? 0.5) * Math.min(1, u / 0.6, (L - u) / 0.6); return [a[0] + (b[0] - a[0]) * f + n[0] * w, a[1] + (b[1] - a[1]) * f + n[1] * w]; }; S.face(L, (u) => { const [x, z] = B.at(...q(u)); return [x, z, ...M]; }, (u) => land(...q(u)), (u) => hi(...q(u)) + (fbm(u * 1.7 + (o.seed || 0), 1.2, 2) - 0.5) * (o.rag ?? 0.4), { style: 'slabs', step: 0.25, ...o }); };
  // ---- the far abutment. Its corners are worn round: short slanting faces
  const nT = (s, t) => northTop(s, t), c = 0.75;
  F([N.back, -H], [N.s0 + c, -H], [0, -1], nT, { seed: 3, style: 'core', mud: 0.02 }); F([N.s0 + c, -H], [N.s0, -H + c], [-0.707, -0.707], nT, { seed: 6, style: 'core' });
  F([N.s0, -H + c], [N.s0, N.split - 0.3], [-1, 0], nT, { seed: 9, style: 'core', rough: 1.1, mud: 0.05 }); F([N.s0, N.split - 0.3], [N.s0 + 0.35, N.split], [-0.65, 0.76], nT, { seed: 12, style: 'core' }); F([N.s0 + 0.35, N.split], [N.s1, N.split], [0, 1], nT, { seed: 15, style: 'core', rough: 0.7 });
  const R = N.room, arch = (a) => N.sill + R.h * 0.62 + R.h * 0.38 * Math.sqrt(Math.max(0, 1 - (a / (R.w / 2)) ** 2)), u0 = R.t - N.split;
  F([N.s1, N.split], [N.s1, H - 0.4], [-1, 0], nT, { seed: 18, rough: 0.16, step: 0.17, dressed: true, hole: (u, y, m) => Math.abs(u - u0) < R.w / 2 + m && y > N.sill - m && y < arch(Math.min(R.w / 2, Math.abs(u - u0))) + m });
  F([N.s1, H - 0.4], [N.s1 + 0.7, H], [-0.8, 0.6], nT, { seed: 21 }); F([N.s1 + 0.7, H], [N.back, H], [0, 1], nT, { seed: 24, style: 'core' });
  // the little room: walls, vault, floor and back, in its own shade
  { const p = (s, a, y) => { const [x, z] = B.at(s, R.t + a); return [x, y, z]; }, s0 = N.s1 - 0.06, w = R.w / 2, K = 8, dark = (f) => 0.42 - 0.2 * f; for (let k = 0; k < 6; k++) { const a = s0 + R.deep * k / 6, b = s0 + R.deep * (k + 1) / 6, d = dark(k / 6); for (const g of [-1, 1]) S.quad(p(a, g * w, N.sill), p(b, g * w, N.sill), p(b, g * w, arch(w)), p(a, g * w, arch(w)), d); S.quad(p(a, -w, N.sill), p(a, w, N.sill), p(b, w, N.sill), p(b, -w, N.sill), d * 1.15); for (let i = 0; i < K; i++) { const e = -w + 2 * w * i / K, f = -w + 2 * w * (i + 1) / K; S.quad(p(a, e, arch(e)), p(a, f, arch(f)), p(b, f, arch(f)), p(b, e, arch(e)), d * 0.8); } } const b = s0 + R.deep; S.quad(p(b, -w, N.sill), p(b, w, N.sill), p(b, w, arch(0)), p(b, -w, arch(0)), 0.2);
    for (let i = 0; i < 9; i++) { const f = Math.PI * (i + 0.5) / 9, C = Math.cos(f), Q = Math.sin(f), [x, z] = B.at(N.s1 - 0.02, R.t + C * (w + 0.13)), T = B.n(0, 1), M = B.n(-1, 0); S.lay([x, N.sill + R.h * 0.62 + Q * (R.h * 0.38 + 0.13), z], [T[0] * C, Q, T[1] * C], [-T[0] * Q, C, -T[1] * Q], [M[0], 0, M[1]], 0.3, 0.19, 0.11, S.squared(), grey(S.r, 0.95)); } }
  // (the core's top keeps inside its faces, cut at the corners as they are, and lies lower along the rim: the last course stands over it)
  const rim = (a, b) => 0.34 * Math.max(0, 1 - Math.min(a, 1 - a, b, 1 - b) * 9);
  S.top((a, b) => { const t = (-H + 0.22) + (2 * H - 0.44) * b, f = (t < N.split ? N.s0 + 0.32 : N.s1 + 0.12) + Math.max(0, Math.abs(t) - (H - 0.85)) * 1.05, s = f + (N.back - f) * a, [x, z] = B.at(s, t); return [x, nT(s, t) - 0.12 - rim(a, b), z]; }, N.back - N.s0, 2 * H, { many: 9, big: 0.3, step: 0.35, rim: 0.75 });
  // ---- the near abutment, broken lower
  const sT = (s, t) => southTop(s, t), e = SOUTH.s1; F([SOUTH.back, -H], [e - 0.8, -H], [0, -1], sT, { seed: 33, style: 'core' }); F([e - 0.8, -H], [e, -H + 0.8], [0.707, -0.707], sT, { seed: 36, style: 'core' }); F([e, -H + 0.8], [e, 1], [1, 0], sT, { seed: 39, rough: 0.5 }); F([e, 1], [e - 0.9, H - 0.2], [0.98, 0.2], sT, { seed: 42, style: 'core', rough: 1 }); F([e - 0.9, H - 0.2], [SOUTH.back, H], [0, 1], sT, { seed: 45, style: 'core' });
  S.top((a, b) => { const t = (-H + 0.22) + (2 * H - 0.44) * b, s = SOUTH.back + (e - 0.3 - 0.95 * Math.max(0, (t - 1) / 4.2) - Math.max(0, -t - (H - 0.95)) * 1.05 - SOUTH.back) * a, [x, z] = B.at(s, t); return [x, sT(s, t) - 0.12 - rim(a, b), z]; }, e - SOUTH.back, 2 * H, { many: 9, big: 0.28, step: 0.4, rim: 0.7 });
  // ---- fallen: stones down the slopes, lumps of masonry in the gravel where the arches came down
  const r = S.r, drop = (s, t, k) => { const [x, z] = B.at(s, t); S.loose(x, groundY(x, z) - k * 0.12, z, k); };
  for (let i = 0; i < 420; i++) { const f = r(); f < 0.55 ? drop(N.s0 - 0.2 - r() * r() * 5, -7 + r() * 15, 0.08 + r() ** 2.5 * 0.4) : f < 0.8 ? drop(N.s0 + r() * 12, (r() < 0.5 ? -1 : 1) * (5.4 + r() * r() * 5), 0.08 + r() ** 2.5 * 0.33) : drop(e + 0.2 + r() * r() * 2.2, -6 + r() * 12, 0.08 + r() ** 2.5 * 0.35); }
  for (const [s, t, k] of [[21.8, -3.1, 0.75], [20.4, 1.6, 0.6], [23.2, 5.4, 0.8], [18.9, -5.8, 0.5], [22.7, 0.9, 0.55]]) for (let i = 0; i < 9; i++) drop(s + (r() - 0.5) * k, t + (r() - 0.5) * k * 1.4, k * (0.35 + r() * 0.5));
  return S.finish('gabri-bridge', core, stone);
}
export function build(ctx = {}) { const G = gabriRuin({ core: ctx.mat, stone: ctx.mat }), R = new Group(), [x, z] = ANC.at(14, 0); G.userData.near({ position: { x, y: 0, z } }); G.position.set(-x, 6, -z); R.add(G); return R; }
