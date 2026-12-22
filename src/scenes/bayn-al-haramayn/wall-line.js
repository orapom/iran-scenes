// Lays a shrine's outer wall out along its outline: gates at their corners on the map, equal bays between them, broken at sharp corners;
// and steps the plain mass behind it back, so that the detailed wall and its rooms have space.
export const meta = { id: 'bayn-al-haramayn/wall-line', name: { fa: 'خط دیوار حرم‌ها', en: 'Wall line of the shrines' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['plan-data.js'], budget: { tris: 0 } };

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const turned = (p) => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * -b[1] - b[0] * -a[1]; }); return s > 0 ? p : [...p].reverse(); };      // anticlockwise seen from above
export const frame = (a, b) => ({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: dist(a, b), ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) });      // x along the wall, z out of it

// gates: [{ s, n, count }]: its two corners, and how many bays follow it (else from the pitch)
export function layOut(outline, gates, pitch) {
  const p = turned(outline), n = p.length, at = [0]; for (let i = 0; i < n; i++) at.push(at[i] + dist(p[i], p[(i + 1) % n])); const L = at[n];
  const pt = (d) => { d = ((d % L) + L) % L; let i = 0; while (i < n - 1 && at[i + 1] <= d) i++; const t = (d - at[i]) / (at[i + 1] - at[i] || 1), a = p[i], b = p[(i + 1) % n]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const place = (q) => { let best = [1e9, 0]; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = dist(a, b) || 1, t = Math.min(1, Math.max(0, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l)), d = Math.hypot(a[0] + (b[0] - a[0]) * t - q[0], a[1] + (b[1] - a[1]) * t - q[1]); if (d < best[0]) best = [d, at[i] + l * t]; } return best[1]; };
  const cut = gates.map((g) => { let a = place(g.s), b = place(g.n); if (((b - a + L) % L) > L / 2) [a, b] = [b, a]; return { g, a, b: a + ((b - a + L) % L), f: frame(g.s, g.n) }; });
  for (const c of cut) { const q = frame(pt(c.a), pt(c.b)); if (Math.cos(q.ry - c.f.ry) < 0) c.f.ry += Math.PI; }
  const order = [...cut].sort((u, v) => u.a - v.a), bays = [];
  order.forEach((c, i) => {
    const d0 = c.b, e = order[(i + 1) % order.length], d1 = e.a + (e.a < d0 - 1e-6 ? L : 0), stops = [d0];
    for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) { const s = at[k] + r * L; if (s <= d0 + 0.05 || s >= d1 - 0.05) continue; const a = p[(k - 1 + n) % n], m = p[k], b = p[(k + 1) % n], u = Math.atan2(m[1] - a[1], m[0] - a[0]), v = Math.atan2(b[1] - m[1], b[0] - m[0]); let t = Math.abs(u - v); if (t > Math.PI) t = 2 * Math.PI - t; if (t > 0.62) stops.push(s); }
    stops.push(d1); stops.sort((u, v) => u - v);
    for (let j = 0; j < stops.length - 1; j++) { const l = stops[j + 1] - stops[j]; if (l < 0.3) continue; const N = (stops.length === 2 && c.g.count) || Math.max(1, Math.round(l / pitch)); for (let k = 0; k < N; k++) { const f = frame(pt(stops[j] + l * k / N), pt(stops[j] + l * (k + 1) / N)); f.after = c.g.id; f.k = k; f.narrow = f.w < pitch * 0.6; bays.push(f); } }
  });
  return { bays, gates: cut };
}

// the outline moved inwards by by(point) metres
export function inset(outline, by) {
  const p = turned(outline), n = p.length;
  return p.map((c, i) => { const a = p[(i - 2 + n) % n], b = p[(i + 2) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, d = by(c); return [c[0] + dz / l * d, c[1] - dx / l * d]; });
}
