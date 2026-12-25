// Fewer and wider blades for grass farther off: of `k` blades one stays, `k` times as wide, so that the ground is covered as before. Told by the attribute aT (the height along a blade: where it is the
// same all over a piece, that piece is a leaf or a flower's head and grows on both sides instead).
// Stands alone, for the worker (jobs.js). ks: for each of them a shape; k = 1: every piece stays, each blade as one triangle, each head as four faces
// -> { list: [{ pos, nor, aT, wide: the widest blade it was made from; bend: what a blade loses by being straight, both metres in the shape's own size }] }
export function thinBlades({ pos: PA, nor: NA, aT: TA, I, ks }) {
  const PX = (i) => PA[i * 3], PY = (i) => PA[i * 3 + 1], PZ = (i) => PA[i * 3 + 2], NX = (i) => NA[i * 3], NY = (i) => NA[i * 3 + 1], NZ = (i) => NA[i * 3 + 2], TX = (i) => TA[i];
  // the pieces of the shape: triangles that share a place
  const n0 = I ? I.length : PA.length / 3, at = new Map(), up = [], node = new Int32Array(PA.length / 3).fill(-1), find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  const spot = (i) => { if (node[i] >= 0) return node[i]; const k = `${PX(i).toFixed(4)},${PY(i).toFixed(4)},${PZ(i).toFixed(4)}`; let q = at.get(k); if (q === undefined) { at.set(k, q = up.length); up.push(q); } return (node[i] = q); }, tri = [];
  for (let i = 0; i + 2 < n0; i += 3) { const t = [0, 1, 2].map((c) => (I ? I[i + c] : i + c)), [a, b, c] = t.map(spot); up[find(a)] = find(b); up[find(b)] = find(c); tri.push([t, a]); }
  const all = new Map(); for (const [t, a] of tri) { const r = find(a); if (!all.has(r)) all.set(r, []); all.get(r).push(t); } const L = [...all.values()], list = [];
  for (const k of ks) {
  const pos = [], nor = [], aT = []; let wide = 0, bend = 0; const put = (x, y, z, i) => { pos.push(x, y, z); nor.push(NX(i), NY(i), NZ(i)); aT.push(TX(i)); };
  L.forEach((tris, n) => {
    const V = [...new Set(tris.flat())]; let lo = Infinity, hi = -Infinity, tip = V[0], x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const i of V) { const t = TX(i); if (t < lo) lo = t; if (t > hi) { hi = t; tip = i; } x0 = Math.min(x0, PX(i)); x1 = Math.max(x1, PX(i)); y0 = Math.min(y0, PY(i)); y1 = Math.max(y1, PY(i)); z0 = Math.min(z0, PZ(i)); z1 = Math.max(z1, PZ(i)); }
    if (hi - lo < 0.02) {   // a leaf, or a head of many faces (then four faces stand for it)
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, f = Math.sqrt(k); wide = Math.max(wide, Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.4); if (tris.length > 4) bend = Math.max(bend, (x1 - x0) * 0.25); if (n % k) return;
      if (tris.length > 4) { const a = (x1 - x0) / 2 * f, b = (z1 - z0) / 2 * f, i = V[0], Q = [[cx - a, y0, cz], [cx, y0, cz + b], [cx + a, y0, cz], [cx, y0, cz - b]]; for (let q = 0; q < 4; q++) for (const p of [Q[q], Q[(q + 1) % 4], [cx, y1, cz]]) { pos.push(...p); const l = Math.hypot(p[0] - cx, 0.012, p[2] - cz); nor.push((p[0] - cx) / l, 0.012 / l, (p[2] - cz) / l); aT.push(TX(i)); } return; }
      for (const t of tris) for (const i of t) put(cx + (PX(i) - cx) * f, cy + (PY(i) - cy) * f, cz + (PZ(i) - cz) * f, i); return;
    }
    // a blade: its two lowest corners and its tip
    const foot = V.filter((i) => TX(i) - lo < 0.01); let a = foot[0], b = foot[0], far = -1; for (const i of foot) { const d = Math.hypot(PX(i) - PX(a), PZ(i) - PZ(a)); if (d > far) { far = d; b = i; } } wide = Math.max(wide, far); if (tris.length > 1) bend = Math.max(bend, (y1 - y0) * 0.08); if (n % k) return;
    const mx = (PX(a) + PX(b)) / 2, my = (PY(a) + PY(b)) / 2, mz = (PZ(a) + PZ(b)) / 2, tops = V.filter((i) => hi - TX(i) < 0.01); let tx = 0, ty = 0, tz = 0; for (const i of tops) { tx += PX(i) / tops.length; ty += PY(i) / tops.length; tz += PZ(i) / tops.length; }
    const f = k * (tris.length > 1 ? 1.35 : 1);   // (a blade of several pieces keeps its width higher up than one triangle does)
    put(mx + (PX(a) - mx) * f, my, mz + (PZ(a) - mz) * f, a); put(mx + (PX(b) - mx) * f, my, mz + (PZ(b) - mz) * f, b); put(tx, ty, tz, tip);
  });
  list.push({ pos: Float32Array.from(pos), nor: Float32Array.from(nor), aT: Float32Array.from(aT), wide, bend });
  }
  return { list };
}
