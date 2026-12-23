// Trunks and branches that grow: from the stems every bough's end is reached by the nearest and best turned branch already there, along a bent line that
// leaves its parent the way the parent runs, so forks open like a tree's and not like a V. Each branch is as thick as those it carries together
// (areas nearly add up). Near the eye the trunks have real relief: ribs, hollows, swellings where branches leave, a flared foot.
import { Vector3 } from 'three';
import { Mould } from '../mould.js';

const T = new Vector3(), X = new Vector3(), Z = new Vector3();
// stems: [{ pts: [Vector3...], r }]; ends: [Vector3...]; gnarl: how much the branches wander; tip: the ends' half width
export function grow(stems, ends, r, { gnarl = 0.12, tip = 0.006, power = 2.35, turn = 0.9 } = {}) {
  const N = [], push = (p, parent, dir) => { N.push({ p, parent, dir, kids: [], r: 0, len: parent ? parent.len + p.distanceTo(parent.p) : 0, stem: false }); const n = N[N.length - 1]; if (parent) parent.kids.push(n); return n; };
  for (const s of stems) { let prev = null; s.pts.forEach((p, i) => { const q = s.pts[Math.min(s.pts.length - 1, i + 1)], o = s.pts[Math.max(0, i - 1)]; prev = push(p.clone(), prev, q.clone().sub(o).normalize()); prev.stem = true; prev.open = i >= (s.from ?? s.pts.length - 2); prev.min = s.r[Math.min(i, s.r.length - 1)]; }); }
  const heart = stems.reduce((a, s) => a.add(s.pts[s.pts.length - 1]), new Vector3()).multiplyScalar(1 / stems.length), order = ends.slice().sort((a, b) => a.distanceTo(heart) - b.distanceTo(heart)), d = new Vector3();
  // every stem carries its share: the ends nearest its own way are reached from it first
  const own = new Map(); for (const s of N.filter((n) => n.stem && !n.kids.length)) order.filter((e) => !own.has(e) && e.distanceTo(s.p) > 0.3).sort((a, b) => a.distanceTo(s.p) * (1.6 - d.subVectors(a, s.p).normalize().dot(s.dir)) - b.distanceTo(s.p) * (1.6 - d.subVectors(b, s.p).normalize().dot(s.dir))).slice(0, stems.length > 1 ? 3 : 0).forEach((e, i) => own.set(e, i ? s.parent : s));
  order.sort((a, b) => own.has(b) - own.has(a));
  for (const e of order) {
    let best = own.get(e) || null, cost = 1e9; if (!best) for (const n of N) { if (n.stem && !n.open) continue; const l = d.subVectors(e, n.p).length(); if (l < 0.02) continue; const k = l * (1 + turn * (1 - d.dot(n.dir) / l)) + n.len * 0.12 + n.kids.length * 0.12; if (k < cost) { cost = k; best = n; } }
    const l = best.p.distanceTo(e), steps = Math.max(2, Math.min(7, Math.round(l / 0.28))), a = best.p.clone().addScaledVector(best.dir, l * 0.42), b = e.clone().addScaledVector(d.subVectors(e, best.p).normalize(), -l * 0.3).add(new Vector3(0, -l * 0.06, 0)); let prev = best, last = best.p;
    for (let i = 1; i <= steps; i++) { const t = i / steps, u = 1 - t, p = new Vector3().addScaledVector(best.p, u * u * u).addScaledVector(a, 3 * u * u * t).addScaledVector(b, 3 * u * t * t).addScaledVector(e, t * t * t); if (i < steps) p.add(new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(gnarl * Math.min(0.6, l) * 0.8)); prev = push(p, prev, p.clone().sub(last).normalize()); last = p; }
  }
  // a stem that carries nothing on beyond its last branch ends there: no thick stub
  for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; if (n.stem && n.parent && !n.kids.length) { n.parent.kids.splice(n.parent.kids.indexOf(n), 1); N.splice(i, 1); } }
  for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; if (!n.kids.length) n.r = tip; else n.r = Math.pow(n.kids.reduce((s, k) => s + Math.pow(k.r, power), 0), 1 / power) + 0.0004; }
  // the stems keep their measured thickness, and what they carry follows it
  const top = Math.max(1e-3, ...N.filter((n) => n.stem && n.open).map((n) => n.r)), want = stems[0].r[stems[0].r.length - 1], k = want / top; for (const n of N) n.r = n.stem ? Math.max(n.min, 0) : Math.max(tip * 0.7, n.r * Math.min(k, 2.3)); return N;
}
// chains of nodes along the thickest child, as tubes. least: branches thinner than this are left out; relief: 0..1; tint(p, r): shade of the wood
export function wood(N, { sides = 8, least = 0, relief = 1, skip = 1, ribs = 3, tint = null, seed = 1, flare = 1, knobs = 0 } = {}) {
  const W = new Mould(), done = new Set();
  for (const root of N) {
    if (done.has(root)) continue; const line = []; if (root.parent) line.push({ p: root.parent.p, r: Math.min(root.parent.r * 0.9, root.r * 1.35) }); let n = root;
    while (n) { done.add(n); line.push(n); n = n.kids.length ? n.kids.filter((k) => !done.has(k)).reduce((a, b) => (!a || b.r > a.r ? b : a), null) : null; }
    if (line[1]?.r < least || line.length < 2) continue; const thin = line.filter((_, i) => i === 0 || i === line.length - 1 || i % skip === 0); tube(W, smooth(thin, relief && line[1].r > 0.04 ? 3 : 1), Math.max(3, Math.round(sides * Math.min(1, 0.35 + line[1].r * 7))), relief, ribs, tint, seed, flare, line[1].r > 0.06 ? knobs : 0);
  }
  return W.geometry();
}
const smooth = (L, k) => { if (k < 2) return L; const o = [], v = L.map((n) => n.p); for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < k; j++) { const t = j / k, a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], d = v[Math.min(v.length - 1, i + 2)], f = (x, y, z, w) => 0.5 * (2 * y + (z - x) * t + (2 * x - 5 * y + 4 * z - w) * t * t + (3 * y - x - 3 * z + w) * t * t * t); o.push({ p: new Vector3(f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y), f(a.z, b.z, c.z, d.z)), r: L[i].r + (L[i + 1].r - L[i].r) * t }); } o.push(L[L.length - 1]); return o; };
// knobs: where limbs were cut, bosses stand out of an old trunk, so many to the metre
function tube(W, L, sides, relief, ribs, tint, seed, flare, knobs) {
  const at = (i, k) => { const q = Math.sin(seed * 12.9 + W.p.length * 0.37 + i * 78.2 + k * 37.7) * 43758.5; return q - Math.floor(q); }, long = L.reduce((s, n, i) => s + (i ? n.p.distanceTo(L[i - 1].p) : 0), 0), K = Array.from({ length: Math.round(knobs * long) }, (_, i) => [at(i, 0) * 6.283, at(i, 1) * long, 0.035 + 0.045 * at(i, 2), 0.16 + 0.22 * at(i, 3)]);
  const b = W.p.length / 3, turns = Math.max(1, Math.round(L[Math.min(1, L.length - 1)].r * 12.6)); let l = 0; X.set(1, 0, 0);
  L.forEach((n, j) => {
    T.subVectors(L[Math.min(L.length - 1, j + 1)].p, L[Math.max(0, j - 1)].p).normalize(); X.addScaledVector(T, -X.dot(T)); if (X.lengthSq() < 1e-4) X.set(0, 0, 1).addScaledVector(T, -T.z); X.normalize(); Z.crossVectors(X, T); if (j) l += n.p.distanceTo(L[j - 1].p);
    const near = K.filter((k) => Math.abs(l - k[1]) < k[2] * 2.5), big = relief * Math.min(1, n.r / 0.05), foot = Math.exp(-Math.max(0, n.p.y + 0.1) / 0.16) * (n.r > 0.035 ? flare : 0), R = (a) => n.r * (1 + big * (0.1 * Math.sin(a * ribs + l * 2.1 + seed) + 0.07 * Math.sin(a * (ribs + 2) - l * 3.7 + seed * 2) + 0.05 * Math.sin(a + l * 9 + seed)) + foot * (0.35 + 0.28 * Math.sin(a * (ribs + 1) + seed)) + near.reduce((s, [b, y, w, h]) => { const e = Math.atan2(Math.sin(a - b), Math.cos(a - b)) * n.r, q = (e * e + (l - y) ** 2) / (w * w); return q < 6 ? s + h * Math.exp(-q) : s; }, 0));
    const v = tint ? tint(n.p, n.r) : [1, 1, 1];
    for (let i = 0; i <= sides; i++) { const a = i / sides * 6.28319, q = R(a), e = (R(a + 0.2) - R(a - 0.2)) / 0.4 / q, c = Math.cos(a), s = Math.sin(a), nx = c + e * s, nz = s - e * c, m = Math.hypot(nx, nz), hollow = 0.72 + 0.28 * Math.min(1.2, q / n.r / (1 + foot * 0.35)); W.vert([n.p.x + (X.x * c + Z.x * s) * q, n.p.y + (X.y * c + Z.y * s) * q, n.p.z + (X.z * c + Z.z * s) * q], [(X.x * nx + Z.x * nz) / m, (X.y * nx + Z.y * nz) / m, (X.z * nx + Z.z * nz) / m], [i / sides * turns, l], [v[0] * hollow, v[1] * hollow, v[2] * hollow]); }
  });
  for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < sides; i++) { const q = b + j * (sides + 1) + i; W.i.push(q, q + sides + 1, q + sides + 2, q, q + sides + 2, q + 1); }
}
