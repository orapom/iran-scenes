// A vaulted lane: a pier each side of every bay, a pointed rib from pier to pier, a smooth web swelling between the ribs
// with one round light hole (khorak) in its crown, and the low domes seen from above. Whitewashed (com-kazerun-bazaar-1..6)
// or bare stained plaster (negah-6, -7, -8). The section: NOTES.md#vaulted-lanes.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { LANES, bays } from './layout.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/vault', name: { fa: 'طاق‌های راسته', en: 'Vaults of a lane' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4.4, d: 18, h: 5 }, sources: ['places/kazerun-bazaar/NOTES.md#vaulted-lanes'], budget: { tris: 9000 },
};

export const STYLE = {
  vault: { spring: 2.85, rise: 1.65, pier: 0.5, out: 0.28, drop: 0.27, dark: 1, wall: 'white', web: 'webWhite', col: [1.22, 1.23, 1.23], lit: 0.8, k: 0.33 },
  vaultOld: { spring: 2.05, rise: 2.25, pier: 0.5, out: 0.32, drop: 0.32, dark: 0.66, wall: 'old', web: 'webOld', col: [1, 0.99, 0.97], lit: 0.28, deep: true },
};
// the pointed section, x -1..1 -> 0..1
export const curve = (x, k = 0.62) => { const a = Math.min(1, Math.abs(x)); return k * Math.sqrt(1 - a * a) + (1 - k) * (1 - a); };   // k: how round; the white vaults have nearly straight flanks (com-kazerun-bazaar-4)
const soft = (x, v, k) => { const e = 0.34 * Math.sin(v * Math.PI), a = Math.abs(x); return curve(Math.sqrt(a * a * (1 - e * e) + e * e), k); };   // between the ribs the crown is round, as in a dome
const NX = 14, XS = Array.from({ length: NX + 1 }, (_, i) => Math.sin(i / NX * Math.PI / 2));   // finer towards the springing

// daylight inside, by the way to the nearer open end
export const dim = (st, s, len) => st.lit * (st.deep ? 0.27 + 1.75 * Math.exp(-Math.min(s, len - s) / 2.3) : 0.62 + 0.75 * Math.exp(-Math.min(s, len - s) / 4));

export function vaultLane(B, lane, roof, { r = rng(5), wires = true } = {}) {
  const st = STYLE[roof], q = lane.path, hw = lane.w / 2, { n, p } = bays(lane), web = B.of(st.web), W = B.of(st.wall), col = st.col, L = q.len;
  const P = (s, t, y) => { const a = q.at(Math.min(L, Math.max(0, s)), t); return [a[0], y, a[1]]; }, lampAt = (y) => 0.34 + 0.07 * y;
  const wob = (s, k) => Math.sin(s * 1.7 + k * 2.1) * 0.025;   // nothing is quite straight
  for (let i = 0; i < n; i++) {   // webs, each half apart so that the crown keeps its edge
    const s0 = i * p, sm = s0 + p / 2, bulge = 0.3;
    for (const side of [-1, 1]) {
      const f = (up) => (u, v) => {
        const x = XS[Math.round(u * NX)], s = s0 + v * p, y = st.spring + st.rise * soft(x, v, st.k) + (bulge * Math.sin(v * Math.PI) * (1 - x * x * 0.7)) + wob(s, side * x) + up, t = side * (hw * x + (up ? 0.22 * x : 0));
        return { p: P(s, t, y), uv: [x * hw * 1.4 + (side > 0 ? 9 : 0), s], sky: up ? 1 : st.dark * dim(st, s, L) * (0.5 + 0.34 * Math.sqrt(Math.sin(v * Math.PI)) + 0.3 * Math.exp(-(((s - sm) / 0.8) ** 2) - (x * 2.2) ** 2)) * (1 - 0.18 * x * x), lamp: up ? 0 : lampAt(y) * 0.8, o: [s - sm, x * hw * 1.02] };
      };
      web.sheet(NX, 8, f(0), { col, flip: side < 0 });
      web.sheet(NX, 4, f(0.24), { col: [0.9, 0.87, 0.8], flip: side > 0 });
    }
    // the short plastered tube of the light hole
    const c = q.at(sm, 0), y0 = st.spring + st.rise * soft(0, 0.5, st.k) + bulge, dr = q.dir(sm), low = (a) => st.spring + st.rise * soft(0.28 * Math.abs(Math.sin(a) * dr[0] - Math.cos(a) * dr[1]) / hw, 0.5, st.k) + bulge * 0.97;
    W.sheet(14, 1, (u, v) => { const a = u * Math.PI * 2; return { p: [c[0] + Math.cos(a) * 0.27, v ? y0 + 0.42 : low(a) + 0.02, c[1] + Math.sin(a) * 0.27], uv: [u * 1.7, v * 0.4], sky: v ? 0.5 : 0.12, lamp: 0.05 }; }, { col: [0.6, 0.58, 0.54], flip: false });
    W.sheet(14, 1, (u, v) => { const a = u * Math.PI * 2; return { p: [c[0] + Math.cos(a) * (0.27 + v * 0.13), y0 + 0.42 - v * 0.3, c[1] + Math.sin(a) * (0.27 + v * 0.13)], uv: [u * 2, v * 0.4], sky: 1 }; }, { col: [0.88, 0.85, 0.78], flip: false });
  }
  for (let i = 0; i <= n; i++) {   // ribs and piers
    const end = i === 0 || i === n, sc = i * p, a = Math.max(0, sc - st.pier / 2), b = Math.min(L, sc + st.pier / 2), hi = hw - st.out, sk = dim(st, sc, L);
    const y = (x, inner) => st.spring + (st.rise - (inner ? st.drop : -0.12)) * curve(x, st.k) + wob(sc, x);
    for (const side of [-1, 1]) {
      const X = (u) => XS[Math.round(u * NX)];
      const bv = 0.06, up = bv * 0.8;   // the edge rounded by hand: a slope between the underside and the flank
      for (const [s, e, f] of [[a, 1, side > 0], [b, -1, side < 0]]) W.sheet(NX, 1, (u, v) => { const x = X(u); return { p: P(s + e * bv * (1 - v), side * (hi + up * v) * x, y(x, true) + up * v), uv: [x * 3, v * 0.1], sky: sk * 0.91, lamp: lampAt(4) * 0.93 }; }, { col, flip: !f });
      W.sheet(NX, 1, (u, v) => { const x = X(u); return { p: P(a + bv + (b - a - 2 * bv) * v, side * hi * x, y(x, true)), uv: [x * 3, v * 0.5], sky: sk * 0.9, lamp: lampAt(4) }; }, { col, flip: side < 0 });
      for (const [s, f] of [[a, side > 0], [b, side < 0]]) if (!(end && (s === 0 || s === L))) W.sheet(NX, 1, (u, v) => { const x = X(u); return { p: P(s, side * (hi + (v ? hw - hi : up)) * x, v ? y(x, false) : y(x, true) + up), uv: [x * 3 + v * 0.2, y(x, !v)], sky: sk * (0.92 - 0.2 * v), lamp: lampAt(4) * 0.85 }; }, { col, flip: !f });
      // the pier: its face to the lane and its two flanks
      const Q = (s, t, y1) => P(s, side * t, y1), foot = [0.86, 0.84, 0.8].map((k, j) => k * col[j]), o = (k) => ({ col, sky: [sk * 0.7, sk * 0.7, sk, sk], lamp: [0.3, 0.3, 0.5, 0.5].map((e) => e * k) });
      const F = side > 0 ? [b, a] : [a, b];
      for (const [y0, y1, c2] of [[0, 0.5, foot], [0.5, st.spring, col]]) W.quad(Q(F[0], hi, y0), Q(F[1], hi, y0), Q(F[1], hi, y1), Q(F[0], hi, y1), { ...o(1), col: c2 });
      const shut = (s) => end && (s === 0 || s === L);   // a lane's end is closed by its portal
      if (!shut(F[0])) W.quad(Q(F[0], hw + 0.02, 0), Q(F[0], hi, 0), Q(F[0], hi, st.spring), Q(F[0], hw + 0.02, st.spring), o(0.8)); if (!shut(F[1])) W.quad(Q(F[1], hi, 0), Q(F[1], hw + 0.02, 0), Q(F[1], hw + 0.02, st.spring), Q(F[1], hi, st.spring), o(0.8));
    }
  }
  // the loose wires along the piers and under the crown, a bulb now and then (every photo)
  if (wires) {
    const w = B.of('paint'), black = [0.02, 0.02, 0.022], g = B.of('glow');
    for (let i = 0; i < n; i++) for (const [t, y, sag] of [[-hw + 0.25, st.spring + 0.18, 0.22], [hw - 0.3, st.spring + 0.32, 0.16], [0.12, st.spring + st.rise - 0.22, 0.12]]) {
      let a = P(i * p, t, y); const sg = sag * (0.6 + r());
      for (let k = 1; k <= 4; k++) { const v = k / 4, b = P((i + v) * p, t, y - sg * 4 * v * (1 - v)); w.bar(a, b, 0.011, { col: black, sky: 0.3 }); a = b; }
    }
    if (roof === 'vault') for (let i = 1; i < n; i++) {   // rusty brackets, loose ends and a cross iron left from lamps and awnings (com-kazerun-bazaar-5)
      const k = r(), e = i % 2 ? 1 : -1, y = st.spring + 0.12, RU = { col: [0.13, 0.06, 0.035], sky: 0.4, lamp: 0.4 }, at = (t, h, s = 0) => P(i * p + s, t, h);
      if (k < 0.55) { const q = 0.7 + r() * 0.6; w.bar(at(e * (hw - 0.28), y + 0.05), at(e * (hw - 0.28 - q), y + 0.1), 0.035, RU); w.bar(at(e * (hw - 0.28), y - 0.4), at(e * (hw - 0.3 - q * 0.75), y + 0.09), 0.025, RU); w.bar(at(e * (hw - 0.28 - q), y + 0.1), at(e * (hw - 0.3 - q), y - 0.12), 0.012, RU); }
      else if (k < 0.72) { w.bar(at(-hw + 0.28, y + 0.25), at(hw - 0.28, y + 0.22), 0.03, RU); for (const t of [-0.4, 0.5]) w.bar(at(t, y + 0.24), at(t + 0.03, y + 0.02), 0.012, RU); }
      else if (k < 0.86) { let a = at(e * (hw - 0.3), y); for (let j = 1; j < 6; j++) { const b = at(e * (hw - 0.3 - 0.07 * Math.sin(j)), y - j * 0.13, 0.05 * Math.sin(j * 2)); w.bar(a, b, 0.012, { col: black, sky: 0.3 }); a = b; } }
    }
    for (let i = 0; i < n; i += 2) { const c = P((i + 0.5) * p, 0.1, 0), y = st.spring + st.rise - 0.75; w.bar([c[0], y + 0.05, c[2]], [c[0], y + 0.62, c[2]], 0.012, { col: black, sky: 0.3 }); g.lathe(c[0], y - 0.08, c[2], [[0.005, 0], [0.032, 0.03], [0.036, 0.06], [0.018, 0.11], [0.016, 0.14]], 8, { col: [1, 1, 1] }); }
  }
}

// The wall that closes a vault's end, in the plane through a and b (left to right as seen from outside): a pointed opening of
// half width hi, everything up to `top`. th: how far the wall goes in.
export function portal(B, a, b, roof, w, top, { sky = 1, lamp = 0.3, th = 0.45 } = {}) {
  const st = STYLE[roof], W = B.of(st.wall), len = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], In = [R[1], -R[0]], m = len / 2, hi = w / 2 - st.out, c = st.col, U = a[0] * R[0] + a[1] * R[1];
  const P = (u, y, d = 0) => [a[0] + R[0] * u + In[0] * d, y, a[1] + R[1] * u + In[1] * d], o = { col: c, sky, lamp }, arch = (x) => st.spring + (st.rise - st.drop) * curve(x, st.k);
  const uv = (u0, u1) => [[U + u0, 0], [U + u1, 0], [U + u1, top], [U + u0, top]];   // measured along the wall, so that its plaster runs on
  W.quad(P(0, 0), P(m - hi, 0), P(m - hi, top), P(0, top), { ...o, uv: uv(0, m - hi) }); W.quad(P(m + hi, 0), P(len, 0), P(len, top), P(m + hi, top), { ...o, uv: uv(m + hi, len) });
  const S = []; for (let i = NX; i > 0; i--) S.push(-XS[i]); for (let i = 0; i <= NX; i++) S.push(XS[i]);
  for (let i = 1; i < S.length; i++) {
    const x0 = S[i - 1], x1 = S[i], u0 = m + hi * x0, u1 = m + hi * x1;
    W.quad(P(u0, arch(x0)), P(u1, arch(x1)), P(u1, top), P(u0, top), { ...o, uv: [[U + u0, arch(x0)], [U + u1, arch(x1)], [U + u1, top], [U + u0, top]] });
    W.quad(P(u0, arch(x0), th), P(u1, arch(x1), th), P(u1, arch(x1)), P(u0, arch(x0)), { col: c, sky: sky * 0.6, lamp });
  }
  for (const [u, s] of [[m - hi, 1], [m + hi, -1]]) { const p = [P(u, 0), P(u, 0, th), P(u, st.spring, th), P(u, st.spring)]; if (s < 0) p.reverse(); W.quad(...p, { col: c, sky: sky * 0.6, lamp }); }
  W.quad(P(0, top), P(len, top), P(len, top, th), P(0, top, th), o);
}

export function build(ctx) {
  const g = new Group(), B = new Bufs(), l = LANES.find((x) => x.id === 'main-4');
  vaultLane(B, l, 'vaultOld'); B.meshes(mats(ctx), g); g.position.set(-47, 0, -47); const o = new Group(); o.add(g); void hex; return o;
}
