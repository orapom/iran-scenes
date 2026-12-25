// Wool and hair as small bodies: every lock a tapering ribbon rooted on the skin, leaning with its clump. They come in one ordered list (rank): the
// first part of it is the whole fleece, thinner, on the same roots, so that the nearest level can go over into the next without a jump.
//   locks(mesh, { n, keep, style, seed }) → a list for `lay(skin, list)`
//   style({ p, n, ...place }) → null where nothing grows, else { rho: how dense, len, w: half width (m), lift 0..1 (standing off the skin), droop, flow: [x, y, z],
//     clump: 0..1 how much it leans to its clump, wave: metres, turns, segs, ao }
import { KIND } from './skin.js';
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// n places on the mesh, spread evenly by area times rho; the clump size in metres
export function locks(M, { n, style, place, seed = 1, clump = 0.03 }) {
  const { pos, nrm, ao, idx } = M, r = rng(seed), nt = idx.length / 3, acc = new Float64Array(nt + 1), St = new Array(nt), V = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
  for (let t = 0; t < nt; t++) {
    const [a, b, c] = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], A = V(pos, a), B = V(pos, b), C = V(pos, c), k = cross(B.map((v, q) => v - A[q]), C.map((v, q) => v - A[q])), p = A.map((v, q) => (v + B[q] + C[q]) / 3), N = unit(V(nrm, a).map((v, q) => v + nrm[b * 3 + q] + nrm[c * 3 + q]));
    const s = style(place(p, N)); St[t] = !!s; acc[t + 1] = acc[t] + (s ? Math.hypot(...k) / 2 * (s.rho ?? 1) : 0);
  }
  const all = acc[nt], out = []; let t = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + r()) / n * all; while (t < nt - 1 && acc[t + 1] < u) t++;
    let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b, q = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], w = [a, b, c], at = (X, k) => q.reduce((m, v, j) => m + X[v * 3 + k] * w[j], 0);
    const p = [0, 1, 2].map((k) => at(pos, k)), N = unit([0, 1, 2].map((k) => at(nrm, k))), s = style(place(p, N), true); if (!s) continue; out.push({ p, n: N, s, ao: q.reduce((m, v, j) => m + ao[v] * w[j], 0), r: r(), q: [r(), r(), r()] });
  }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  // clumps: every so-manieth lock leads, the others near it bend to its tip
  const cell = new Map(), key = (p) => p.map((v) => Math.floor(v / clump)), lead = out.slice(0, Math.ceil(all / (clump * clump * 0.8))).filter((l) => l.s.clump); lead.forEach((l, i) => { l.ph = l.q[2]; l.id = i; const k = key(l.p).join(); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(l); });
  for (const l of out) { if (!l.s.clump) continue; const k = key(l.p); let best = null, bd = clump * clump * 2.2; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const m of cell.get([k[0] + x, k[1] + y, k[2] + z].join()) || []) { const d = (m.p[0] - l.p[0]) ** 2 + (m.p[1] - l.p[1]) ** 2 + (m.p[2] - l.p[2]) ** 2; if (d < bd) { bd = d; best = m; } } l.lead = best; }
  return out;
}
// the middle line of a lock
function line(l, segs) {
  const { p, n, s, q } = l, len = s.len * (1 - (s.vary ?? 0.25) + 2 * (s.vary ?? 0.25) * q[0]), f = s.flow, k = s.free ? 0 : f[0] * n[0] + f[1] * n[1] + f[2] * n[2], flow = unit([f[0] - k * n[0] + (q[1] - 0.5) * (s.stray ?? 0.3), f[1] - k * n[1] + (q[2] - 0.5) * (s.stray ?? 0.3) * 0.6, f[2] - k * n[2] + (q[0] * 7 % 1 - 0.5) * (s.stray ?? 0.3)]), P = [p]; let c = p;
  for (let i = 1; i <= segs; i++) { const t = (i - 0.5) / segs, up = s.lift * (1 - t * (s.droop ?? 0.7)) - (s.press ?? 0) * t, d = unit([n[0] * up + flow[0], n[1] * up + flow[1] - (s.fall ?? 0) * t, n[2] * up + flow[2]]), into = 0.07 - (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]); if (into > 0 && !s.free) for (let k = 0; k < 3; k++) d[k] += n[k] * into;   // never back into the skin
    c = [c[0] + d[0] * len / segs, c[1] + d[1] * len / segs, c[2] + d[2] * len / segs]; P.push(c); }
  return P;
}
export function lay(skin, list, { from = 0, to = 1, of = list.length, last = 0, legs, wide = 1, long = 1, segs = 9 } = {}) {
  const tip = new Map();
  for (let i = Math.floor(from * of); i < Math.min(list.length, to * of); i++) {
    const l = list[i], s = l.s, m = Math.min(segs, s.segs || 2), P = line(l, m), rank = last || i / of, k = legs(l.p, l.n);
    if (l.lead && l.lead !== l) { if (!tip.has(l.lead)) tip.set(l.lead, line(l.lead, l.lead.s.segs || 2)); const T = tip.get(l.lead), E = T[T.length - 1], pull = s.clump, w = [E[0] + (l.p[0] - l.lead.p[0]) * 0.35 - P[m][0], E[1] + (l.p[1] - l.lead.p[1]) * 0.35 - P[m][1], E[2] + (l.p[2] - l.lead.p[2]) * 0.35 - P[m][2]]; for (let j = 1; j <= m; j++) { const t = (j / m) ** 1.4 * pull; P[j] = [P[j][0] + w[0] * t, P[j][1] + w[1] * t, P[j][2] + w[2] * t]; } }
    const d0 = unit([P[m][0] - P[0][0], P[m][1] - P[0][1], P[m][2] - P[0][2]]), side0 = unit(cross(d0, l.n)), tw = (l.q[1] - 0.5) * 1.1, sd = unit(side0.map((v, j) => v * Math.cos(tw) + l.n[j] * Math.sin(tw))), ph = (l.lead?.ph ?? l.q[2]) * 6.28 + l.q[0] * 0.8, W = s.w * (0.75 + 0.5 * l.q[2]) * wide;
    let prev = null; const flat = !!s.flat, kind = KIND.lock + (flat || s.edge ? 0.2 : 0);   // (one stiff hair of short coat, not a bundle: the shader shows it at the outline only)
    for (let j = 0; j <= m; j++) {
      const t = j / m, wv = (s.wave || 0) * t * Math.sin(ph + t * 6.28 * (s.turns ?? 1.2)), wv2 = (s.wave || 0) * 0.7 * t * Math.cos(ph * 1.7 + t * 6.28 * (s.turns ?? 1.2)), c = P[j].map((v, a) => l.p[a] + (v - l.p[a]) * long + side0[a] * wv + l.n[a] * wv2), w = j === m && !s.blunt ? 0 : W * (j === 0 ? (s.blunt || !s.flat && m > 1 ? 0.25 : 0.7) : 1 - (s.blunt ? 1 - s.blunt : 0.55) * Math.max(0, t - 0.35) / 0.65), a = P[Math.min(m, j + 1)], b = P[Math.max(0, j - 1)], dd = unit([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
      const nn = (e) => unit([0, 1, 2].map((x) => l.n[x] * 0.8 + (s.flat ? 0 : dd[x] * 0.22 * t + sd[x] * e * (s.round ?? 0.62)))), occ = l.ao * (s.ao ?? 1), K = [occ, k[0], k[1], l.q[1]];
      if (j === m && !s.blunt) { const v = skin.point(c, nn(0), l.p, [m === 1 ? 0.8 : 1, 0, rank, kind], K); skin.tri(prev[0], prev[1], v); }
      else { const S = sd.map((v) => v * w), v0 = skin.point(c, nn(-1), l.p, [flat ? 0.8 : m === 1 ? 0.38 : t, flat ? 0 : -1, rank, kind], K, S.map((v) => -v)), v1 = skin.point(c, nn(1), l.p, [flat ? 0.8 : m === 1 ? 0.38 : t, flat ? 0 : 1, rank, kind], K, S); if (prev) { skin.tri(prev[0], prev[1], v1); skin.tri(prev[0], v1, v0); } prev = [v0, v1]; }
    }
  }
}
