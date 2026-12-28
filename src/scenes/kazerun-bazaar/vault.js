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
  vault: { round: 0.07, spring: 2.85, rise: 1.65, pier: 0.58, out: 0.28, drop: 0.21, dark: 1, wall: 'white', web: 'webWhite', col: [1.22, 1.23, 1.23], lit: 0.8, k: 0.33 },
  // the old Shah Hamzeh lane: the same bare vault, but its wide light holes stood one in every bay (the sources praise them)
  vaultHz: { round: 0.03, spring: 2.15, rise: 2.35, pier: 0.54, out: 0.32, drop: 0.32, dark: 0.92, wall: 'old', web: 'webOld', col: [1.05, 1.03, 0.99], lit: 0.78, k: 0.4 },
  vaultOld: { round: 0.03, spring: 2.05, rise: 2.25, pier: 0.54, out: 0.32, drop: 0.32, dark: 0.66, wall: 'old', web: 'webOld', col: [1, 0.99, 0.97], lit: 0.36, deep: true },
};
// the pointed section, x -1..1 -> 0..1
export const curve = (x, k = 0.62) => { const a = Math.min(1, Math.abs(x)); return k * Math.sqrt(1 - a * a) + (1 - k) * (1 - a); };   // k: how round; the white vaults have nearly straight flanks (com-kazerun-bazaar-4)
const soft = (x, v, k) => { const e = 0.34 * Math.sin(v * Math.PI), a = Math.abs(x); return curve(Math.sqrt(a * a * (1 - e * e) + e * e), k); };   // between the ribs the crown is round, as in a dome
const NX = 14, XS = Array.from({ length: NX + 1 }, (_, i) => Math.sin(i / NX * Math.PI / 2));   // finer towards the springing

// daylight inside, by the way to the nearer open end
export const dim = (st, s, len) => st.lit * (st.deep ? 0.15 + 1.45 * Math.exp(-Math.min(s, len - s) / 2.1) : 0.62 + 0.75 * Math.exp(-Math.min(s, len - s) / 4));

export function vaultLane(B, lane, roof, { r = rng(5), wires = true } = {}) {
  const st = STYLE[roof], q = lane.path, hw = lane.w / 2, { n, p } = bays(lane), web = B.of(st.web), W = B.of(st.wall), col = st.col, L = q.len;
  const P = (s, t, y) => { const a = q.at(Math.min(L, Math.max(0, s)), t); return [a[0], y, a[1]]; }, lampAt = (y) => 0.34 + 0.07 * y;
  const aged = (i) => { if (!/Old|Hz/.test(roof)) return col; const a = Math.sin(i * 12.9 + 4.1) * 43758.5, h = a - Math.floor(a), b = h * 7.3 % 1, m = 0.8 + 0.3 * h; return [col[0] * m, col[1] * m * (0.96 + 0.04 * b), col[2] * m * (0.88 + 0.12 * b)]; };   // each bay mended, whitewashed and sooted at another time
  const wob = (s, k) => Math.sin(s * 1.7 + k * 2.1) * 0.025;   // nothing is quite straight
  for (let i = 0; i < n; i++) {   // webs, each half apart so that the crown keeps its edge
    const s0 = i * p, sm = s0 + p / 2, bulge = 0.3;
    for (const side of [-1, 1]) {
      const f = (up) => (u, v) => {
        const x = XS[Math.round(u * NX)], s = s0 + v * p, y = st.spring + st.rise * soft(x, v, st.k) + (bulge * Math.sin(v * Math.PI) * (1 - x * x * 0.7)) + wob(s, side * x) + up, t = side * (hw * x + (up ? 0.22 * x : 0));
        return { p: P(s, t, y), uv: [x * hw * 1.4 + (side > 0 ? 9 : 0), s], sky: up ? 1 : st.dark * dim(st, s, L) * (0.5 + 0.34 * Math.sqrt(Math.sin(v * Math.PI)) + 0.3 * Math.exp(-(((s - sm) / 0.8) ** 2) - (x * 2.2) ** 2)) * (1 - 0.18 * x * x), lamp: up ? 0 : lampAt(y) * 0.8, o: [s - sm, x * hw * 1.02] };
      };
      web.sheet(NX, 8, f(0), { col: aged(i), flip: side < 0 });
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
    // one skin from the crown down the rib and the pier to the floor, its edges rounded by hand (com-kazerun-bazaar-5); no two ribs quite alike
    const j1 = end ? 0 : 0.035 * Math.sin(i * 2.3 + L), j2 = end ? 0 : 0.03 * Math.sin(i * 4.1 + L), A = a - j1, Z = b + j1, hj = hi + j2, R = st.round, wr = Math.min(0.6, R / st.out), pf = [];
    const arc = [90, 62, 34, 0].map((t) => t * Math.PI / 180), shut = (s) => end && (s === 0 || s === L);   // a lane's end is closed by its portal
    if (shut(a)) pf.push([a, 0]); else { pf.push([A, 1]); for (const t of arc) pf.push([A + R * (1 - Math.sin(t)), wr * (1 - Math.cos(t))]); }
    if (shut(b)) pf.push([b, 0]); else { for (const t of [...arc].reverse()) pf.push([Z - R * (1 - Math.sin(t)), wr * (1 - Math.cos(t))]); pf.push([Z, 1]); }
    const M = pf.length - 1, DOWN = [0.86, 0.6, 0.3, 0.12, 0], NU = NX + DOWN.length;
    for (const side of [-1, 1]) W.sheet(NU, M, (u, v) => {
      const k = Math.round(u * NU), x = XS[Math.min(NX, k)], [s, w] = pf[Math.round(v * M)], yi = y(x, true), yo = y(x, false), h = k > NX ? DOWN[k - NX - 1] : 1, bump = k > NX ? 0.012 * Math.sin(k * 5 + i * 3 + side) : 0;
      const Y = (yi + (yo - yi) * w) * h, t = side * (hj + bump + (hw + 0.02 - hj) * w) * x, run = k > NX ? 3 + (1 - h) * st.spring : x * 3;
      return { p: P(s, t, Y), uv: [run + a * 1.7, s + w * 0.3], sky: sk * (w > 0.99 ? 0.6 : 0.74 + 0.4 * w) * (0.72 + 0.28 * h), lamp: (0.3 + 0.32 * h * x + 0.32 * (1 - x)) * (1 - 0.18 * w) };
    }, { col: aged(i), flip: side > 0 });
  }
  // the loose wires along the piers and under the crown, a bulb now and then (every photo)
  if (wires) {
    const w = B.of('paint'), black = [0.02, 0.02, 0.022], g = B.of('glow');
    for (let i = 0; i < n; i++) for (const [t, y, sag] of [[-hw + 0.25, st.spring + 0.18, 0.22], [hw - 0.3, st.spring + 0.32, 0.16], [0.12, st.spring + st.rise - 0.22, 0.12]]) {
      const strands = 1 + Math.floor(r() * 2.4), crown = t === 0.12;   // one to three strands, each with its own sag, crossing one another; tied to a hook at every rib
      for (let j = 0; j < strands; j++) { const sg = sag * (0.45 + r() * 1.1), th = 0.005 + r() * 0.006, ph = r() * 6.28, c = r() < 0.2 ? [0.3, 0.29, 0.27] : black, at = (v) => P((i + v) * p, t + 0.03 * Math.sin(v * 9 + ph) * Math.sin(v * Math.PI), y - sg * 4 * v * (1 - v) + 0.012 * j); let a = at(0); for (let k = 1; k <= 8; k++) { const b = at(k / 8); w.bar(a, b, th, { col: c, sky: 0.3 }); a = b; } }
      { const h = P(i * p, t, y), e = Math.sign(t), o = P(i * p, crown ? t : e * (hw - 0.02), crown ? y + 0.4 : y + 0.03); w.bar(h, o, 0.012, { col: [0.13, 0.06, 0.035], sky: 0.4 }); w.bar([h[0], h[1] - 0.025, h[2]], [h[0], h[1] + 0.025, h[2]], 0.035, { col: black, sky: 0.3 }); }
      if (!crown && r() < 0.3) { const R = 0.09 + r() * 0.07, q = (k) => { const a = k / 12 * 6.283; return P(i * p + 0.05 + Math.sin(a) * R * 0.8, t, y - R + Math.cos(a) * R); }; for (let m = 0; m < 2; m++) for (let k = 0; k < 12; k += 1.5) { const A = q(k), C = q(k + 1.5); A[1] -= m * 0.02; C[1] -= m * 0.02; w.bar(A, C, 0.008, { col: black, sky: 0.3 }); } }   // slack left hanging in a loop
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
export function portal(B, a, b, roof, w, top, { sky = 1, lamp = 0.3, th = 0.45, spring, rise } = {}) {
  const st = spring ? { ...STYLE[roof], spring, rise } : STYLE[roof], W = B.of(st.wall), len = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], In = [R[1], -R[0]], m = len / 2, hi = w / 2 - st.out, c = st.col, U = a[0] * R[0] + a[1] * R[1];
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
