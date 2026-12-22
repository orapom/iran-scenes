// One stone frame of the Hall of a Hundred Columns (a doorway, a window or a niche), from the report's measured diagrams (KIND in hundred-plan.js):
// two jambs built up in courses, the stepped fasciae round the opening, the lintel, the cornice (a roll, a cavetto carved in three
// rows of leaves, a plain slab), the foot blocks. The same stones in both eras: as built whole and polished, their rough flanks bedded in the
// mud brick; today the flanks stand bare, block over block, and what is lost is taken off by the frame's `now`.
// Local frame: s along the wall, y over the floor, d through it. aS finish: 0 smooth, 1 pick-dressed, 2 broken.
import { KIND, halfW, openTop, depth, yF } from './hundred-plan.js';
import { vn, rnd } from './tachara-geo.js';

export function hallFrame(b, f, { whole = false, far = false } = {}) {
  const K = KIND[f.k], win = f.k === 'W', w0 = K.w / 2, W = halfW(f.k), D = depth(f) / 2, F = K.f, sum = F.reduce((a, c) => a + c, 0), yo = openTop(f.k);
  const now = whole ? { hm: 99, hp: 99, lin: 1, cor: 'whole' } : f.now, seed = f.c * 7.3 + f.t * 3.1 + 600, r = rnd(seed + 1), Y = (y) => yF + y;
  const base = win ? K.base : 0, sill = K.sill ?? 0, fd = (i) => (F.length - i) * 0.022;   // each fascia lies that far behind the outer band
  const J = [base, ...K.C, yo], open = f.nd;   // the courses' joints; a niche shows one face (d = nd * D)
  const e = whole ? 0.001 : 0.004;
  const nz = (a, c, k) => (vn(a * 2.3 + seed, c * 2.1, k * 5) - 0.5);
  const faces = open ? [open] : [-1, 1];
  // ---------------------------------------------------------------- the jambs, course by course
  for (const k of [-1, 1]) {
    const H = Math.min(yo, k < 0 ? now.hm : now.hp), broken = H < yo - 0.01 || !now.lin;
    { const i = 0.05, z = open ? [Math.min(open * (D - 0.09), -open * (D - 0.03)), Math.max(open * (D - 0.09), -open * (D - 0.03))] : [-D + 0.09, D - 0.09], top = Y(Math.max(base + 0.1, broken && !whole ? H - 0.55 : H - 0.02)); b.box(k > 0 ? w0 + i : -W + i, k > 0 ? W - i : -w0 - i, Y(base), top, z[0], z[1], { id: 0.5, fin: 1, skip: '-y' }); }   // the stone behind the open joints
    for (let j = 0; j < J.length - 1; j++) {
      let y0 = J[j], y1 = J[j + 1]; if (y0 >= H - 0.15) break; const lastC = y1 >= H - 0.15; y1 = Math.min(y1, H);
      const id = r(), top = lastC && broken && !whole, jit = (s, d) => (top ? (vn(s * 1.7 + seed, d * 1.3, k + j) - 0.75) * 0.5 : 0), ya = y0 + e, yb = y1 - e, sh = whole ? 0 : (r() - 0.5) * 0.014;
      const ed = (y, d) => (whole ? 0 : nz(y, d, k + j) * 0.12 - 0.02), n = far ? 1 : Math.max(2, Math.round((yb - ya) / 0.35));
      for (const q of faces) {
        let s = w0;
        for (let i = 0; i < F.length; i++) {
          const z = q * (D - fd(i)) + sh, z2 = q * (D - fd(i + 1)) + sh;
          b.q([k * s, Y(ya), z], [k * (s + F[i]), Y(ya), z], [k * (s + F[i]), Y(yb + jit(s, q)), z], [k * s, Y(yb + jit(s, q)), z], [0, 0, q], id, 0); s += F[i];
          b.q([k * s, Y(ya), z], [k * s, Y(ya), z2], [k * s, Y(yb + jit(s, q)), z2], [k * s, Y(yb + jit(s, q)), z], [-k, 0, 0], id, 0);
        }
        b.grid((u, v) => { const y = ya + (yb - ya) * v; return [k * (s + (W + ed(y, q * 3) - s) * u), Y(y + (v === 1 ? jit(s + u, q) : 0)), q * D + sh]; }, far ? 1 : 2, n, [0, 0, q], id, 0);
      }
      if (open) b.q([k * w0, Y(ya), -open * D], [k * W, Y(ya), -open * D], [k * W, Y(yb), -open * D], [k * w0, Y(yb), -open * D], [0, 0, -open], id, 1);   // the niche's rough back
      // the flank that stood in the wall; today the blocks reach past the frame, each its own way
      b.grid((u, v) => { const d = D * (2 * u - 1), y = ya + (yb - ya) * v; return [k * (W + ed(y, d > 0 ? 3 : -3)), Y(y + (v === 1 ? jit(W, d / D) : 0)), d + sh]; }, far ? 1 : 3, n, [k, 0, 0], id, 1);
      if (!whole && !win && !far && r() < 0.86) { const x = 0.12 + r() * 0.5, a = -D + 0.2 + r() * 0.35, c = D - 0.2 - r() * 0.35, p = [Y(ya + 0.02), Y(yb - (top ? 0.25 : 0.02)), a, c], o = { id: r(), fin: 1, amp: 0.09, wear: 0.05, step: 0.42, seed: seed + j, skip: k > 0 ? '-s' : '+s', fq: 1.3 };
        k > 0 ? b.rock(W - 0.12, W + x, ...p, o) : b.rock(-W - x, -W + 0.12, ...p, o); }
      if (lastC && (broken || far)) b.grid((u, v) => { const s = w0 + (W - w0) * u, d = D * (2 * v - 1); return [k * s, Y(yb + jit(s, d / D)), d + sh]; }, far ? 1 : 4, far ? 1 : 5, [0, 1, 0], id, whole ? 1 : 2);
      // the passage's side (under a carved panel: the ground it stands on)
      if (!win) b.q([k * (w0 + 0.004), Y(ya), -D + fd(0)], [k * (w0 + 0.004), Y(yb + jit(w0, -1)), -D + fd(0)], [k * (w0 + 0.004), Y(yb + jit(w0, 1)), D - fd(0)], [k * (w0 + 0.004), Y(ya), D - fd(0)], [-k, 0, 0], f.rel ? 0.3 + 0.05 * k : id, 0);
      else if (y1 > sill) { const a = open ? (open > 0 ? D - K.rec : -D) : -D + fd(0), c = open ? (open > 0 ? D - fd(0) : -D + K.rec) : D - fd(0), y = Math.max(ya, sill); b.q([k * w0, Y(y), a], [k * w0, Y(yb), a], [k * w0, Y(yb), c], [k * w0, Y(y), c], [-k, 0, 0], id, 0); }
    }
    if (!win) b.box(k > 0 ? w0 - K.foot[0] : -w0, k > 0 ? w0 : -w0 + K.foot[0], Y(0), Y(Math.min(K.foot[1], H)), -D + 0.05, D - 0.05, { id: r(), skip: k > 0 ? '+s -y' : '-s -y' });
  }
  if (!win) b.box(-w0 + K.foot[0], w0 - K.foot[0], Y(-0.02), Y(0.05), -D, D, { id: r(), skip: '-y' });   // the sill
  else {
    // the stone under the opening, the sill, a niche's back
    const id = r(), a = open ? (open > 0 ? D - K.rec : -D) : -D, c = open ? (open > 0 ? D : -D + K.rec) : D;
    for (const q of faces) b.q([-w0 - sum, Y(base), q * D], [w0 + sum, Y(base), q * D], [w0 + sum, Y(sill), q * D], [-w0 - sum, Y(sill), q * D], [0, 0, q], id, 0);
    b.q([-w0 - sum, Y(sill), a], [w0 + sum, Y(sill), a], [w0 + sum, Y(sill), c], [-w0 - sum, Y(sill), c], [0, 1, 0], id, 0);
    if (open) { const H = Math.min(yo, Math.max(now.hm, now.hp)), z = open * (D - K.rec); b.q([-w0, Y(sill), z], [w0, Y(sill), z], [w0, Y(H), z], [-w0, Y(H), z], [0, 0, open], r(), 0); b.q([-w0, Y(base), -open * D], [w0, Y(base), -open * D], [w0, Y(H), -open * D], [-w0, Y(H), -open * D], [0, 0, -open], id, 1); if (!now.lin) b.q([-w0, Y(H), z], [w0, Y(H), z], [w0, Y(H), -open * D], [-w0, Y(H), -open * D], [0, 1, 0], id, 2); }
  }
  if (!now.lin) return;
  // ---------------------------------------------------------------- the lintel
  const id = r(), yt = K.top, L = (y, k) => W + (whole ? 0 : nz(y, 2, k + 9) * 0.1), m = far ? 1 : 3, ztop = (s) => (whole || now.cor === 'whole' || now.cor === 'gap' ? 0 : (vn(s * 1.6 + seed, 4, 3) - 0.6) * 0.16);
  const z0 = open ? (open > 0 ? D - K.rec : -D) : -D, z1 = open ? (open > 0 ? D : -D + K.rec) : D;
  b.q([-w0 - sum, Y(yo), z0 + 0.03], [w0 + sum, Y(yo), z0 + 0.03], [w0 + sum, Y(yo), z1 - 0.03], [-w0 - sum, Y(yo), z1 - 0.03], [0, -1, 0], id, 0);
  for (const q of open ? [-1, 1] : faces) {
    if (open && q !== open) { b.q([-W, Y(yo), q * D], [W, Y(yo), q * D], [W, Y(yt), q * D], [-W, Y(yt), q * D], [0, 0, q], id, 1); continue; }
    let a = 0;
    for (let i = 0; i < F.length; i++) {
      const z = q * (D - fd(i)), zn = q * (D - fd(i + 1)), s0 = w0 + a, s1 = s0 + F[i];
      b.q([-s1, Y(yo + a), z], [s1, Y(yo + a), z], [s1, Y(yo + a + F[i]), z], [-s1, Y(yo + a + F[i]), z], [0, 0, q], id, 0);
      b.q([-s1, Y(yo + a + F[i]), z], [s1, Y(yo + a + F[i]), z], [s1, Y(yo + a + F[i]), zn], [-s1, Y(yo + a + F[i]), zn], [0, -1, 0], id, 0);
      for (const k of [-1, 1]) { if (a) b.q([k * s0, Y(yo), z], [k * s1, Y(yo), z], [k * s1, Y(yo + a), z], [k * s0, Y(yo + a), z], [0, 0, q], id, 0); b.q([k * s1, Y(yo), z], [k * s1, Y(yo + a + F[i]), z], [k * s1, Y(yo + a + F[i]), zn], [k * s1, Y(yo), zn], [-k, 0, 0], id, 0); }
      a += F[i];
    }
    const s = w0 + sum;
    for (const k of [-1, 1]) b.q([k * s, Y(yo + e), q * D], [k * L(yo, k), Y(yo + e), q * D], [k * L(yt, k), Y(yt), q * D], [k * s, Y(yt), q * D], [0, 0, q], id, 0);
    b.q([-s, Y(yo + sum), q * D], [s, Y(yo + sum), q * D], [s, Y(yt), q * D], [-s, Y(yt), q * D], [0, 0, q], id, 0);
  }
  for (const k of [-1, 1]) b.grid((u, v) => [k * L(yo + (yt - yo) * v, k), Y(yo + (yt - yo) * v), D * (2 * u - 1)], m, 1, [k, 0, 0], id, 1);
  b.grid((u, v) => [W * (2 * u - 1), Y(yt + ztop(u * 3)), D * (2 * v - 1)], far ? 1 : 8, m, [0, 1, 0], id, now.cor === '' ? 2 : 1);
  if (now.cor) cornice(b, f, K, W, D, faces, now.cor, { whole, far, seed, r });
}

// the cornice, face by face. 'whole': its edges only chipped (today); 'gap': pieces bitten out, the two faces parted; 'bits': one piece of one face left, with a broken lump
function cornice(b, f, K, W, D, faces, kind, { whole, far, seed, r }) {
  const Y = (y) => yF + y, yt = K.top, yc = yt + K.roll, ys = yc + K.cav, y9 = ys + K.slab, flare = (t) => 1 - Math.sqrt(Math.max(0, 1 - Math.min(1, t) ** 2)), pit = 2 * W / K.fl, chip = (s, y) => (whole ? 0 : Math.max(0, vn(s * 1.9 + seed, y * 2.3, 3) - 0.62) * (kind === 'whole' ? 0.35 : 0.7));
  const one = kind === 'bits' ? [faces[Math.floor(r() * faces.length)]] : faces;
  for (const q of one) {
    const pieces = kind === 'bits' ? [[-W + (0.1 + r() * 0.9) * W, 0.5 + r() * W * 0.6]] : kind === 'gap' ? [[-W, W * (0.55 + r() * 0.5)], [W * (0.05 + r() * 0.2), W * (0.7 + r() * 0.2)]] : [[-W, 2 * W]];
    for (const [a0, len] of pieces) {
      const a = Math.max(-W, a0), c = Math.min(W, a0 + len), endA = a <= -W + 0.01, endC = c >= W - 0.01, o = (t) => K.o * flare(t), id = r(), back = whole || kind === 'whole' ? D : D * (0.75 + r() * 0.2), S = (u, ov) => (a - (endA ? ov : 0)) + (c + (endC ? ov : 0) - a + (endA ? ov : 0)) * u;
      const depthAt = (t, s, hol) => D + o(t) - hol - chip(s, t);
      b.grid((u, v) => { const an = Math.PI * (v - 0.5), ov = K.roll * 0.5 * Math.cos(an); return [S(u, ov), Y(yt + K.roll * (0.5 + 0.5 * Math.sin(an))), q * (D + ov)]; }, 1, far ? 2 : 5, [0, 0, q], id, 0);
      // three rows of leaves, each hollowed between its ribs, rounded off at its foot
      const n = Math.max(2, Math.round((c - a) / pit)), per = far ? 1 : 4, nv = far ? 3 : 12;
      b.grid((u, v) => { const t = v * 0.995, x = u * n * 1.0, fx = x - Math.floor(x + 1e-6), T = t * 3, tt = T - Math.floor(T), s = S(u, o(t)); const hol = far ? 0 : pit * 0.2 * Math.sin(Math.min(1, fx) * Math.PI) * Math.min(1, tt * 7) * (v > 0.98 || v === 0 ? 0 : 1) - (tt > 0.85 ? 0.012 : 0); return [s, Y(yc + K.cav * t), q * depthAt(t, s, hol)]; }, n * per, nv, [0, 0, q], id, 0);
      const sl = S(0, K.o), sr = S(1, K.o), m = far ? 2 : 14, mm = far ? 1 : 3;
      b.grid((u, v) => { const s = sl + (sr - sl) * u; return [s, Y(ys + K.slab * v - (v === 1 ? chip(s, 9) * 0.5 : 0)), q * (D + K.o - chip(s, 7 + v))]; }, m, 1, [0, 0, q], id, 0);
      b.q([sl, Y(ys), q * (D + K.o)], [sr, Y(ys), q * (D + K.o)], [sr, Y(ys), q * D], [sl, Y(ys), q * D], [0, -1, 0], id, 0);
      b.grid((u, v) => { const s = sl + (sr - sl) * u; return [s, Y(y9 - (v === 0 ? chip(s, 9) * 0.5 : 0) + (whole ? 0 : 0.05 * (vn(s * 2, v * 3, 1) - 0.6) - (back < D ? v * v * 0.35 * vn(s * 2 + seed, 2, 1) : 0))), q * (D + K.o - (back + K.o) * v)]; }, m, mm, [0, 1, 0], id, whole ? 1 : 2);
      for (const [k, sEnd, own] of [[-1, 0, endA], [1, 1, endC]]) b.grid((u, v) => { const y = v * (y9 - yt), t = (y - K.roll) / K.cav, ov = y > K.roll + K.cav ? K.o : t > 0 ? o(t) : 0, s = S(sEnd, own ? ov : 0) + (own ? 0 : k * -0.18 * vn(u * 4 + seed, v * 4, k)); return [s, Y(yt + y), q * (D + ov - (back + ov) * u)]; }, far ? 1 : 3, far ? 3 : 8, [k, 0, 0], id, own ? 0 : 2);
      if (back < D || f.nd) b.grid((u, v) => [S(u, 0), Y(yt + (y9 - yt) * v - (back < D ? v * 0.3 * vn(u * 5 + seed, 2, 1) : 0)), q * (D - back) + (whole ? 0 : q * 0.2 * (vn(u * 5, v * 3, seed) - 0.5))], far ? 1 : 5, far ? 1 : 3, [0, 0, -q], id, whole ? 1 : 2);
    }
  }
  if (kind === 'bits' && !far) { const c = (r() - 0.5) * W, h = 0.4 + r() * 0.6; b.rock(c - 0.5 - r() * 0.4, c + 0.6 + r() * 0.3, Y(yt - 0.1), Y(yt + h), -D * 0.7, D * 0.55, { id: r(), fin: 1.5, amp: 0.12, wear: 0.06, step: 0.25, seed }); }
}
export const meta = {
  id: 'persepolis-site/hundred-frame', name: { fa: 'یک درگاه تالار صدستون', en: 'One doorway of the Hall of a Hundred Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 7.7, d: 4, h: 12.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 20000 },
};
export async function build(ctx = {}) {
  const [{ Mesh }, { SB }, { HALL }] = await Promise.all([import('three'), import('./tachara-geo.js'), import('./hundred-stone.js')]), b = new SB(), C = ctx.era === 'complete';
  hallFrame(b, { id: 'x', k: 'N', c: 0, t: 0, now: { hm: 99, hp: 99, lin: 1, cor: 'gap' } }, { whole: C }); return new Mesh(b.build(), HALL.stone({ fresh: C }));
}
