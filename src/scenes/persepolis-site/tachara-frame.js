// One stone frame of the Tachara (a doorway, a window or a niche), built from the report's measured drawings (KIND in
// tachara-plan.js): two jambs, the lintel with its stepped fasciae, the Egyptian-like cornice (a roll, a fluted cavetto, a plain slab), the foot blocks.
// The same stones in both eras: as built whole, polished, their sides sunk in the mud brick; today those sides stand bare,
// pick-dressed, and what is lost is taken off by the frame's `now` (tachara-plan.js; from the plan of the remains and photographs).
// Local frame: s along the wall, y over the floor, d through it. aS finish: 0 smooth, 1 pick-dressed, 2 broken.
import { KIND } from './tachara-plan.js';
import { vn, rnd } from './tachara-geo.js';

// b: the stone builder already set `at` this frame's place; y0: the floor's height; far: no flutes, coarse
export function stoneFrame(b, f, y0, { whole = false, far = false } = {}) {
  const K = KIND[f.k], win = f.k === 'W', w0 = K.w / 2, D = f.T / 2, F = K.f, sum = F.reduce((a, c) => a + c, 0), W = w0 + sum + K.b;
  const now = whole ? 'whole' : f.now, seed = f.c * 7.3 + f.t * 3.1 + 50, r = rnd(seed + 1), id = r(), idL = r();
  const base = win ? 0.38 : 0, sill = K.sillY ?? 0.06, yl = sill + K.h, yf = yl + sum, yt = yf + K.up, nd = far ? 1 : 5;
  // the outer edge (against the lost brick): irregular today; the front's and the side's edge the same line
  const edge = (y, d, k) => (whole ? 0 : (vn(y * 2.6 + seed, d * 2.2 + 9, k * 5) - 0.72) * 0.13 + (vn(y * 8, d * 7, k * 3 + seed) - 0.5) * 0.045);
  const Y = (y) => y0 + y, B = { id };
  const fd = (k) => (K.f.length === 2 ? [0.04, 0.02, 0][k] : [0.03, 0][k]);   // how far each fascia lies behind the outer band
  // ---------------------------------------------------------------- the jambs
  const stub = now === 'stump', jy = stub ? 0.95 : yl;
  for (const k of [-1, 1]) {
    if ((now === 'one+' && k < 0) || (now === 'one-' && k > 0)) continue;
    const top = now === 'jambs' || now.startsWith('one') || stub ? jy : yl, broken = top === yl && now !== 'jambs' && !now.startsWith('one') ? 0 : 1;
    const ny = far ? 3 : Math.max(4, Math.round((top - base) / 0.22)), yy = (t) => base + (top - base) * t, tb = (s, d) => (broken && !whole ? (vn(s * 5 + seed, d * 5, k) - 0.8) * 0.22 : 0);
    for (const q of [-1, 1]) {   // front and back, band by band from the opening outward
      const niBack = f.niche && q !== f.niche; let s = w0;
      if (niBack) { b.grid((u, v) => [k * (w0 + (W + edge(yy(v), q * D, k) - w0) * u), Y(yy(v)), q * (D - 0.02 + vn(u * 6 + seed, v * 9, 4) * 0.05)], far ? 1 : 4, ny, [0, 0, q], id, 1); continue; }
      for (let i = 0; i < F.length; i++) { b.q([k * s, Y(base + (win ? sill - base : 0)), q * (D - fd(i))], [k * (s + F[i]), Y(base + (win ? sill - base : 0)), q * (D - fd(i))], [k * (s + F[i]), Y(top), q * (D - fd(i))], [k * s, Y(top), q * (D - fd(i))], [0, 0, q], id, 0);
        s += F[i]; b.q([k * s, Y(win ? sill : base), q * (D - fd(i))], [k * s, Y(win ? sill : base), q * (D - fd(i + 1))], [k * s, Y(top), q * (D - fd(i + 1))], [k * s, Y(top), q * (D - fd(i))], [-k, 0, 0], id, 0); }
      b.grid((u, v) => [k * (s + (W + edge(yy(v), q * D, k) - s) * u), Y(yy(v) + v * tb(u, q)), q * D], 1, ny, [0, 0, q], id, 0);
    }
    // the side that stood in the wall
    b.grid((u, v) => { const d = D * (2 * u - 1), e = Math.min(1, Math.min(u, 1 - u) * 5); return [k * (W + edge(yy(v), d, k) - (whole ? 0 : e * 0.06 * vn(d * 4 + seed, yy(v) * 4, k + 7))), Y(yy(v) + v * tb(1, d)), d]; }, nd, ny, [k, 0, 0], id, 1);
    b.grid((u, v) => { const s1 = w0 + (W + (u === 1 ? edge(top, D * (2 * v - 1), k) : 0) - w0) * u, d = D * (2 * v - 1); return [k * s1, Y(top + tb(u, d)), d]; }, far ? 1 : 3, nd, [0, 1, 0], id, stub ? 2 : 1);
    // the foot blocks of the doorways, standing into the opening
    if (!win) b.box(k > 0 ? w0 - K.foot : -w0, k > 0 ? w0 : -w0 + K.foot, Y(0), Y(0.4), -D + 0.04, D - 0.04, { ...B, skip: k > 0 ? '+s -y' : '-s -y' });
    { const x = k * (w0 + (f.rel ? 0.004 : 0)); if (!win) b.q([x, Y(0.4), -D + 0.02], [x, Y(top), -D + 0.02], [x, Y(top), D - 0.02], [x, Y(0.4), D - 0.02], [-k, 0, 0], id, 0); }   // behind a carved panel: the ground it stands on
  }
  if (!win) b.box(-w0 + K.foot, w0 - K.foot, Y(0), Y(0.06), -D, D, { id: r(), skip: '-y' });   // the sill
  if (win) {   // the stone under the opening, and the opening's faces
    const dn = f.niche ? D - 0.445 : D, q0 = f.niche || 1;
    for (const q of [-1, 1]) { if (f.niche && q !== f.niche) { b.q([-w0, Y(base), q * (D - 0.02)], [w0, Y(base), q * (D - 0.02)], [w0, Y(stub ? jy : yl), q * (D - 0.02)], [-w0, Y(stub ? jy : yl), q * (D - 0.02)], [0, 0, q], id, 1); continue; }
      b.q([-w0 - sum, Y(base), q * D], [w0 + sum, Y(base), q * D], [w0 + sum, Y(Math.min(jy, sill)), q * D], [-w0 - sum, Y(Math.min(jy, sill)), q * D], [0, 0, q], id, 0); }
    if (!stub) {
      const din = D - fd(0), a = f.niche ? q0 * dn : -din, c = q0 * din, narrow = f.niche ? 0 : 0.04;   // the windows' southern half a little narrower
      b.q([-w0, Y(sill), Math.min(a, c)], [w0, Y(sill), Math.min(a, c)], [w0, Y(sill), Math.max(a, c)], [-w0, Y(sill), Math.max(a, c)], [0, 1, 0], id, 0);
      for (const k of [-1, 1]) { b.q([k * w0, Y(sill), a], [k * w0, Y(yl), a], [k * w0, Y(yl), c], [k * w0, Y(sill), c], [-k, 0, 0], id, 0);
        if (narrow) b.box(k > 0 ? w0 - narrow : -w0, k > 0 ? w0 : -w0 + narrow, Y(sill), Y(yl), -D * 0.25, din, { id, skip: k > 0 ? '+s -y +y' : '-s -y +y' }); }
      if (f.niche) b.q([-w0, Y(sill), a], [w0, Y(sill), a], [w0, Y(yl), a], [-w0, Y(yl), a], [0, 0, q0], id, 0);
    }
  }
  if (now === 'jambs' || now.startsWith('one') || stub) return { W, top: jy };
  // ---------------------------------------------------------------- the lintel: its underside, the fasciae carried across, its rough ends
  const eL = (y, d, k) => edge(y, d, k) + (whole ? 0 : 0.012);
  for (const k of [-1, 1]) b.grid((u, v) => { const d = D * (2 * v - 1); return [k * (w0 + (W + (u === 1 ? eL(yl, d, k) : 0) - w0) * u), Y(yl - 0.001), d]; }, 1, nd, [0, -1, 0], idL, 1);
  if (!(f.niche && stub)) b.q([-w0, Y(yl), f.niche ? (f.niche > 0 ? D - 0.445 : -D) : -D + fd(0)], [w0, Y(yl), f.niche ? (f.niche > 0 ? D - 0.445 : -D) : -D + fd(0)], [w0, Y(yl), f.niche ? (f.niche > 0 ? D : -D + 0.445) : D - fd(0)], [-w0, Y(yl), f.niche ? (f.niche > 0 ? D : -D + 0.445) : D - fd(0)], [0, -1, 0], idL, 0);
  for (const q of [-1, 1]) {
    if (f.niche && q !== f.niche) { b.grid((u, v) => { const y = yl + (yt - yl) * v, k = u < 0.5 ? -1 : 1, e = eL(y, q * D, k); return [(W + (u === 0 || u === 1 ? e : 0)) * (2 * u - 1), Y(y), q * (D - 0.02)]; }, 4, 3, [0, 0, q], idL, 1); continue; }
    let a = 0;
    for (let i = 0; i < F.length; i++) { const z = q * (D - fd(i)), z2 = q * (D - fd(i + 1)), s0 = w0 + a, s1 = s0 + F[i], y1 = yl + a, y2 = y1 + F[i];
      b.q([-s1, Y(y1), z], [s1, Y(y1), z], [s1, Y(y2), z], [-s1, Y(y2), z], [0, 0, q], idL, 0); for (const k of [-1, 1]) if (a) b.q([k * s0, Y(yl), z], [k * s1, Y(yl), z], [k * s1, Y(y1), z], [k * s0, Y(y1), z], [0, 0, q], idL, 0);
      b.q([-s1, Y(y2), z], [s1, Y(y2), z], [s1, Y(y2), z2], [-s1, Y(y2), z2], [0, -1, 0], idL, 0); for (const k of [-1, 1]) b.q([k * s1, Y(yl), z], [k * s1, Y(y2), z], [k * s1, Y(y2), z2], [k * s1, Y(yl), z2], [-k, 0, 0], idL, 0); a += F[i]; }
    const s = w0 + sum;
    for (const k of [-1, 1]) b.grid((u, v) => { const y = yl + (yt - yl) * v; return [k * (s + (W + eL(y, q * D, k) - s) * u), Y(y), q * D]; }, 1, far ? 1 : 5, [0, 0, q], idL, 0);
    b.q([-s, Y(yf), q * D], [s, Y(yf), q * D], [s, Y(yt), q * D], [-s, Y(yt), q * D], [0, 0, q], idL, 0);
  }
  for (const k of [-1, 1]) b.grid((u, v) => { const y = yl + (yt - yl) * v, d = D * (2 * u - 1); return [k * (W + eL(y, d, k) - (whole || u === 0 || u === 1 ? 0 : 0.05 * vn(d * 4, y * 5, seed))), Y(y), d]; }, nd, far ? 1 : 5, [k, 0, 0], idL, 1);
  b.grid((u, v) => [W * (2 * u - 1), Y(yt + (whole ? 0 : now === 'lintel' ? (vn(u * 7 + seed, v * 6, 2) - 0.6) * 0.14 : 0.012)), D * (2 * v - 1)], far ? 2 : 8, nd, [0, 1, 0], idL, now === 'lintel' ? 2 : 1);
  if (now === 'lintel') {   // a loose lump of the cornice left on top of some
    if (r() < 0.6) { const c = (r() - 0.5) * W * 0.7; b.rock(c - 0.36, c + 0.32, Y(yt - 0.12), Y(yt + 0.24 + r() * 0.16), -D * 0.72, D * 0.66, { id: r(), fin: 1.4, amp: 0.05, wear: 0.05, step: 0.2, seed }); }
    return { W, top: yt };
  }
  // ---------------------------------------------------------------- the cornice, face by face
  const top = yt + K.roll + K.cav + K.slab, gap = now === 'gap', idC = r();
  for (const q of f.niche ? [f.niche] : [-1, 1]) {
    const back = f.niche ? 0.9 * D * 2 : gap ? D * (0.55 + r() * 0.2) : D;   // how deep this face's stone reaches behind the wall's face
    // today an end or two bitten off, the slab's edge chipped
    const cut = (k) => (whole || r() < 0.45 ? 0 : r() * (gap ? 0.5 : 0.16) * W), cL = cut(-1), cR = cut(1);
    const flare = (t) => 1 - Math.sqrt(Math.max(0, 1 - t * t)), out = (t) => K.of * flare(t), os = (t) => K.os * flare(t);
    const chip = (s, y) => (whole ? 0 : Math.max(0, vn(s * 4.5 + seed, y * 4, q * 3) - 0.68) * 0.22);
    // the roll
    const n = far ? 2 : 6, SL = (e) => -W - e + cL, SR = (e) => W + e - cR, lenD = back + 0;
    b.grid((u, v) => { const a = Math.PI * (v - 0.5), o = K.roll * 0.42 * Math.cos(a); return [SL(o) + (SR(o) - SL(o)) * u, Y(yt + K.roll * (0.5 + 0.5 * Math.sin(a))), q * (D + o)]; }, 1, n, [0, 0, q], idC, 0);
    // the cavetto: reeds side by side, each hollowed, round-topped
    const yc = yt + K.roll, nf = K.fl, per = far ? 1 : 4, nv = far ? 3 : 6;
    b.grid((u, v) => { const t = v * 0.985, p = u * nf, x = p - Math.floor(p + 1e-6), hol = far ? 0 : 0.17 * (2 * W / nf) * Math.sin(Math.min(1, x) * Math.PI) * Math.min(1, (1 - v) * 5) * (v < 0.02 ? 0 : 1), sL = SL(os(t)), sR = SR(os(t)), s = sL + (sR - sL) * u;
      return [s, Y(yc + K.cav * t), q * (D + out(t) - hol - chip(s, yc + t))]; }, nf * per, nv, [0, 0, q], idC, 0);
    // the slab
    const ys = yc + K.cav, sl = SL(K.os), sr = SR(K.os), zf = q * (D + K.of);
    b.grid((u, v) => { const s = sl + (sr - sl) * u; return [s, Y(ys + K.slab * v - (v === 1 ? chip(s, 9) * 0.6 : 0)), zf - q * chip(s, ys + v * 0.1) * 0.8]; }, far ? 2 : 14, 1, [0, 0, q], idC, 0);
    b.q([sl, Y(ys), zf], [sr, Y(ys), zf], [sr, Y(ys), q * (D - 0.2)], [sl, Y(ys), q * (D - 0.2)], [0, -1, 0], idC, 0);
    b.grid((u, v) => { const s = sl + (sr - sl) * u, d = D + K.of - (lenD + K.of) * v; return [s, Y(top - (v === 0 ? chip(s, 9) * 0.6 : 0) - (gap ? v * v * (0.1 + 0.3 * vn(s * 3 + seed, 4, q)) : 0) + (whole ? 0 : 0.02 * (vn(s * 4, d * 4, 1) - 0.5))), q * d]; }, far ? 2 : 12, far ? 1 : 4, [0, 1, 0], idC, gap ? 2 : 1);
    // the ends: their own flare where whole, a raw break where bitten; the broken back of a parted cornice
    for (const [k, c] of [[-1, cL], [1, cR]]) { const lost = c > 0;
      b.grid((u, v) => { const y = v * (top - yt), t = Math.min(1, Math.max(0, (y - K.roll) / K.cav)), o = y > K.roll + K.cav ? K.os : os(t), of = y > K.roll + K.cav ? K.of : out(t), s = (k < 0 ? SL(o) : SR(o)) - (lost ? k * 0.3 * u * (1 - u) * vn(u * 5 + seed, v * 6, k) : 0), d = D + of - (lenD + of) * u;
        return [s, Y(yt + y - (gap && v === 1 ? u * u * 0.2 : 0)), q * d]; }, far ? 1 : 4, far ? 3 : 9, [k, 0, 0], idC, lost ? 2 : 0); }
    if (gap || f.niche) b.grid((u, v) => { const y = v * (top - yt), t = Math.min(1, Math.max(0, (y - K.roll) / K.cav)), o = y > K.roll + K.cav ? K.os : os(t), s = SL(o) + (SR(o) - SL(o)) * u; return [s, Y(yt + (top - yt) * v * (1 - (gap ? (0.12 + 0.3 * vn(s * 3 + seed, 4, q)) * 0.9 * v : 0))), q * (D - lenD + (whole ? 0 : 0.16 * vn(s * 3, v * 5 + seed, 3)))]; }, far ? 2 : 8, far ? 2 : 6, [0, 0, -q], idC, whole ? 1 : 2);
  }
  return { W, top };
}
