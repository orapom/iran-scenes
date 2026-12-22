// The crown of a leafy tree: boughs as masses about their ends, twigs set over each mass and pointing out of it, some deeper in the dark, gaps
// between the masses left open. From one list of twigs come the near level (twig pictures and, beside the eye, real twigs) and, for farther levels, fewer
// pictures of whole boughs over the same outline.
import { Vector3 } from 'three';
import { around, envelope } from '../leaf.js';
import { Cards } from './card.js';

const V = () => new Vector3(), t = V(), p = V(), a = V(), o = V(), c = V(), j = V();
// boughs: [{ c, r }]; mid: the crown's middle; base: its least half axes; floor: no twig lower. twigs: how many; size: their scale; hang: how the lower ones droop; inner: share of twigs set deep;
// about(b): the middle a mass turns its back on (else mid); aim(axis, way out of the mass, way out of the tree, r): sets a twig's axis; far: [[count, scale], ...] of the bough levels; tone(r, open, out): tint;
// pick: the far pictures take the places of twigs, spread out, and not of an even shell: for open trees of separate boughs
export function crown(r, boughs, mid, base, floor, { twig, bough, twigs, size, hang = 0.4, inner = 0.18, far, tone, deep = 0.55, reach = 0.4, farOpen = 1, farIn = 0.62, pick = false, about = null, aim = null }) {
  const env = envelope(boughs, mid, base, floor), near = new Cards(), sum = boughs.reduce((s, b) => s + b.r.x * b.r.y, 0), levels = [near];
  for (const b of boughs) {
    const n = Math.max(3, Math.round(twigs * b.r.x * b.r.y / sum)); const hub = about ? about(b) : mid; o.subVectors(b.c, hub); const out = o.length() > 0.3 ? o.clone().normalize() : null;
    for (let i = 0; i < n; i++) {
      t.copy(around(i, n, r)); if (out && t.dot(out) < -0.25) { if (r() < 0.65) continue; }
      const sunk = r() < inner, k = sunk ? 0.25 + 0.35 * r() : 0.62 + 0.3 * r(); p.copy(t).multiply(b.r).multiplyScalar(k).add(b.c); if (p.y < floor) { p.y = floor + r() * 0.2; }
      j.subVectors(p, hub); const rho = j.length(); j.divideScalar(rho || 1); const depth = about ? Math.max(0, 1 - k) * b.r.x * 1.6 : Math.max(0, env.at(j) - rho), fold = out ? Math.min(1, Math.max(0, 0.55 + 0.6 * t.dot(j))) : 1, open = Math.max(0.05, Math.min(1, Math.exp(-Math.max(0, depth - 0.25) / deep) * (0.45 + 0.55 * fold) * (0.7 + 0.3 * Math.min(1, j.y + 0.9))));
      a.copy(t).multiplyScalar(0.75).addScaledVector(j, 0.55).add(c.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9)); a.y += 0.25 - hang * (1 - Math.max(0, j.y)) * (0.6 + r()); if (aim) aim(a, t, j, r); a.normalize(); p.addScaledVector(a, -size * 0.12); c.copy(j).multiplyScalar(0.6).addScaledVector(t, 0.6);
      near.add(twig[Math.floor(r() * twig.length)], p, a, size * (0.82 + 0.36 * r()), c, open, tone(r, open, c), r());
    }
  }
  near.list.sort((a, b) => b.open - a.open);                     // the outer twigs are drawn first: they hide the inner ones, which then cost nothing
  if (pick) for (const [count, s, apart = 0.3] of far) {
    const C = new Cards(), L = near.list.slice(), had = []; for (let i = L.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [L[i], L[k]] = [L[k], L[i]]; }
    for (const w of L) { if (C.list.length >= count) break; if (had.some((q) => q.distanceToSquared(w.p) < (s * apart) ** 2)) continue; had.push(w.p); p.copy(w.p).addScaledVector(w.a, -0.24 * s); C.add(bough[Math.floor(r() * bough.length)], p, w.a, s * (0.85 + 0.3 * r()), w.o, Math.min(1, w.open * 1.1) * farOpen, w.tint, r()); } levels.push(C);
  }
  else for (const [count, s] of far) {
    const C = new Cards(); for (let i = 0; i < count; i++) { t.copy(around(i, count, r)); const e = env.at(t), id = env.lobe(t), sunk = r() < 0.16; p.copy(mid).addScaledVector(t, Math.max(0.05, e * (sunk ? 0.3 : farIn + 0.12 * r()) - 0.2 * s)); if (p.y < floor * 0.9) p.y = floor * 0.9 + 0.1 * r(); o.copy(t); let fold = 1; if (id >= 0) { c.copy(mid).addScaledVector(t, e).sub(boughs[id].c).normalize(); fold = Math.min(1, Math.max(0, (c.dot(t) - 0.2) / 0.55)); o.multiplyScalar(0.5).addScaledVector(c, 0.6).normalize(); }
      const open = (sunk ? 0.2 : 0.42 + 0.58 * fold) * (0.7 + 0.3 * Math.min(1, t.y + 0.9)) * farOpen; a.copy(o).add(c.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.8)); a.y += 0.2 - hang * 0.7 * (1 - Math.max(0, t.y)); C.add(bough[Math.floor(r() * bough.length)], p, a, s * (0.85 + 0.3 * r()), o, open, tone(r, open, o), r()); } levels.push(C);
  }
  return { env, levels };
}
