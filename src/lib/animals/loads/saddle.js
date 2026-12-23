// The straw-stuffed pack saddle (palan) with its blanket, girth and breeching, and the head-collar; every load lies on it.
import { COL, mix } from '../tack.js';
const hump = (B, z) => (B.hump ? Math.exp(-(((z - B.hump.z) / B.hump.w) ** 2)) : 0);
// a point of the back's arch: s -1 (left) .. 1 (right), 0 on the spine; lift: metres off the hide
export function onBack(B, z, s, lift = 0) { const k = hump(B, z), a = B.a * (1 - 0.1 * k) + lift, h = B.h + (B.hump ? B.hump.h * k : 0) + lift, t = Math.PI / 2 - s * 1.62; return [a * Math.cos(t), B.y + h * Math.sin(t), z]; }
const axis = (B) => (u) => [0, B.y, B.z0 + (B.z1 - B.z0) * u];

// S: the animal (its collar: [y, z, tilt] of the nose band and of the band behind the cheeks); hide: its vertices
export function halter(G, S, lv, hide, { col = COL.rope, tassels = false } = {}) {
  const [ny, nz, nt, nr] = S.collar.nose, [cy, cz, ct, cr] = S.collar.cheek, n = lv ? 12 : 26; G.kind = 3; if (lv > 1) return;
  G.wrap(hide, ny, nz, nt, 0.009, col, { n, r: nr, round: 0.0065 }); G.wrap(hide, cy, cz, ct, 0.009, col, { n, r: cr, round: 0.0065 });
  const side = (y, z, s) => { let m = 0; for (let i = 0; i < hide.length; i += 3) if (Math.hypot(hide[i + 1] - y, hide[i + 2] - z) < 0.022) m = Math.max(m, s * hide[i]); return m || 0.05; };
  for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 6; i++) { const y = ny + (cy - ny) * i / 6 - 0.012, z = nz + (cz - nz) * i / 6 - 0.012; P.push([s * (side(y, z, s) + 0.005), y, z]); } G.rope(P, 0.006, col, 4); }
  if (tassels && !lv) for (let i = 0; i < 5; i++) { const x = (i / 4 - 0.5) * 0.13; G.rope([[x, cy + 0.09, cz + 0.02], [x * 1.05, cy + 0.075, cz + 0.055], [x * 1.05, cy + 0.045, cz + 0.075]], [0.006, 0.012, 0.009], i % 2 ? COL.red : COL.blue, 5); }
}
const PAD = [0.3, 0.225, 0.15];   // the pads' sacking, brown with sweat and dust
export function saddle(G, B, lv, { cloth = COL.red, stripe = [0.36, 0.29, 0.2], pad = PAD, drop = 0.86, hide = null, bows = true } = {}) {
  if (lv > 1) { G.sheet(3, 6, (u, v) => onBack(B, B.z0 + (B.z1 - B.z0) * u, (v * 2 - 1) * drop, 0.05), { from: axis(B), col: cloth }); return; }
  const L = B.z1 - B.z0, nz = lv ? 6 : 14, nx = lv ? 10 : 22, ax = axis(B);
  // blanket, longer than the pads, woven in stripes, its edge a little wavy
  G.kind = 4.0; G.sheet(nz, nx, (u, v) => { const s = (v * 2 - 1) * drop, e = Math.abs(u * 2 - 1), z = B.z0 - 0.05 * L + L * 1.1 * u, p = onBack(B, z, s * (1 + 0.02 * Math.sin(u * 19)), 0.012 + 0.006 * Math.sin(u * 14 + v * 9)); return { p, c: mix(e > 0.88 ? stripe : cloth, COL.dark, 0.25 + 0.15 * Math.sin(u * 9 + v * 7)), w: [z, s * 0.4] }; }, { from: ax, both: !lv });
  // the two stuffed pads and the roll that joins them, before and behind
  G.kind = 1; for (const s of [-1, 1]) G.sheet(nz, lv ? 6 : 10, (u, v) => { const e = Math.min(1, 6 * Math.min(u, 1 - u)), shut = v > 0.999 || (!lv && (u < 0.001 || u > 0.999)), w = B.hump ? 0.4 + 0.36 * v : 0.68 * v, puff = 0.055 * Math.sqrt(Math.max(0, e)) * Math.sin(Math.PI * Math.min(1, B.hump ? v * 0.9 + 0.1 : 0.32 + v * 0.62)) ** 0.5; return { c: mix(pad, COL.dark, 0.1 + 0.35 * v + 0.14 * Math.sin(u * 13 + s * 2) * Math.sin(v * 7 + u * 5)), p: onBack(B, B.z0 + L * (0.06 + 0.88 * u), s * w, shut ? 0.004 : 0.018 + puff * (lv ? 1 : 1 - 0.13 * Math.abs(Math.cos(u * 15.7)) ** 9) + 0.004 * Math.sin(u * 40 + s)) }; }, { from: ax });
  G.kind = 3; if (bows) for (const z of [B.z0 + 0.09 * L, B.z1 - 0.09 * L]) { const pts = []; for (let i = 0; i <= 10; i++) pts.push(onBack(B, z, (i / 10 - 0.5) * 1.3, i % 10 ? 0.07 : 0.03)); G.rope(pts, 0.02, mix(COL.wood, COL.leather, 0.5), lv ? 4 : 6); }
  if (!B.hump) { G.kind = 3; if (hide) G.wrap(hide, B.y, B.z1 - 0.12, 0, 0.02, COL.rope, { n: lv ? 14 : 30, r: 0.34, lift: 0.006 }); const q = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI, w = Math.sin(t); q.push([Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.7 * B.a * 1.0, B.y + 0.04 - 0.02 * w, B.z0 + 0.02 - 0.25 * w]); } G.rope(q, 0.009, COL.rope, 4); }   // girth, breeching
  else { G.kind = 3; if (hide) for (const z of [B.z0 + 0.2, B.z1 - 0.24]) G.wrap(hide, B.y, z, 0, 0.018, COL.rope, { n: lv ? 14 : 30, r: 0.85, lift: 0.006 }); }
}
export function build(G, B, lv, o) { saddle(G, B, lv, o); }
