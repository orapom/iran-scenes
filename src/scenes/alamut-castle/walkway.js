// The visitors' walkway along the crest today: a narrow way of planks on a rusty frame, stepping up and down with the
// rock from the head of the path, through the low walls of the dig and behind the great mass to its west end, with a
// pipe railing. Known: visitors go up by steps and railed walkways over the dig (site photographs). Its exact line is
// invented to follow the scene's rock.
import { alone } from './chamber.js';

export const meta = {
  id: 'alamut-castle/walkway', name: { fa: 'راهرو بازدید امروز', en: "Today's visitor walkway" }, kind: 'prop', place: 'alamut-castle', made: 'code',
  size: { w: 178, d: 8, h: 32 }, sources: ['places/alamut-castle/SOURCES.md'], budget: { tris: 26000 },
};
export const LINE = [[22.4, -664.6], [-57, -663.2], [-70, -671], [-143, -671], [-151, -669.2]];
export const W = 1.5;
export function buildWalkway({ P, K, R }, line = LINE) {
  const { top } = P, ds = 0.3, S = [], RISE = 0.19, PLANK = [0.3, 0.225, 0.15], RUST = [0.3, 0.15, 0.08];
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / ds), T = [(bx - ax) / L, (bz - az) / L];
    for (let k = 0; k < n; k++) S.push({ x: ax + (bx - ax) * (k + 0.5) / n, z: az + (bz - az) * (k + 0.5) / n, T, N: [-T[1], T[0]] });
  }
  for (const p of S) p.g = Math.max(...[-0.8, 0, 0.8].flatMap((v) => [-0.3, 0.3].map((u) => top.y(p.x + p.N[0] * v + p.T[0] * u, p.z + p.N[1] * v + p.T[1] * u))));
  // over the rock everywhere, never steeper than a stair
  S.forEach((p, i) => { let y = -1e9; for (let j = Math.max(0, i - 130); j < Math.min(S.length, i + 130); j++) y = Math.max(y, S[j].g + 0.06 - Math.abs(i - j) * RISE * 0.98); p.y = Math.ceil(y / RISE) * RISE; });
  // runs of one level become one flat piece of planks
  for (let i = 0; i < S.length;) {
    let j = i; while (j + 1 < S.length && S[j + 1].y === S[i].y && S[j + 1].T === S[i].T && j - i < 9) j++;
    const a = S[i], b = S[j], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, L = (j - i + 1) * ds;
    const k = R(0.8, 1.15); K.box(K.Pl, x, z, a.y - 0.06, a.y, a.T, a.N, L / 2 + 0.03, W / 2, PLANK.map((v) => v * k), 0);
    for (const s of [-1, 1]) K.box(K.Pl, x + a.N[0] * s * (W / 2 - 0.04), z + a.N[1] * s * (W / 2 - 0.04), a.y - 0.26, a.y - 0.05, a.T, a.N, L / 2 + 0.03, 0.035, RUST, 0);
    i = j + 1;
  }
  // posts to the rock and the railing on both sides
  for (let i = 0; i < S.length - 6; i += 6) for (const s of [-1, 1]) {
    const a = S[i], b = S[i + 6]; if (a.T !== b.T || (i > 4 && S[i - 5].T !== a.T) || (S[i + 11] && S[i + 11].T !== b.T)) continue;   // (open at the corners)
    const o = s * (W / 2 + 0.02), px = a.x + a.N[0] * o, pz = a.z + a.N[1] * o, g = top.y(px, pz);
    K.box(K.Pl, px, pz, Math.min(g, a.y) - 0.3, a.y + 1, a.T, a.N, 0.028, 0.028, RUST, 0);
    const qx = b.x + b.N[0] * o, qz = b.z + b.N[1] * o, L = Math.hypot(qx - px, qz - pz), T = [(qx - px) / L, (qz - pz) / L], N = [-T[1], T[0]];
    for (const h of [0.55, 1]) for (const [v, n] of [[0.024, 1], [-0.024, -1]]) {   // a rail: two thin faces and a top, sloping with the steps
      const A = [px + N[0] * v, a.y + h, pz + N[1] * v], B = [qx + N[0] * v, b.y + h, qz + N[1] * v], nn = [N[0] * n, 0, N[1] * n], V = (p, dy) => [[p[0], p[1] + dy, p[2]], nn, [0, 0], RUST, 0, [5, 5]];
      if (n > 0) K.Pl.quad(V(A, 0), V(B, 0), V(B, 0.05), V(A, 0.05)); else K.Pl.quad(V(B, 0), V(A, 0), V(A, 0.05), V(B, 0.05));
    }
  }
  // nothing to walk on is over anything else: the deck itself is the ground here
  const deck = { p: [], idx: [], stand: [] };   // stand: where a few visitors look out over the railing
  for (const [f, s] of [[0.3, 1], [0.62, 1], [0.635, 1], [0.8, -1], [0.96, 1]]) { const p = S[Math.floor(f * S.length)]; deck.stand.push([p.x + p.N[0] * s * 0.45, p.z + p.N[1] * s * 0.45, Math.atan2(p.N[1] * s, p.N[0] * s), { y: p.y }]); }
  for (const p of S) { const i = deck.p.length / 3, q = (u, v) => deck.p.push(p.x + p.T[0] * u + p.N[0] * v, p.y, p.z + p.T[1] * u + p.N[1] * v); q(-0.17, -W / 2); q(0.17, -W / 2); q(0.17, W / 2); q(-0.17, W / 2); deck.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  return deck;
}
export function build(ctx) { return alone(ctx, 180, (o) => buildWalkway(o, [[0, 0], [12, 0]])); }
