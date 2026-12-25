// Bill, eyes and legs of a measured bird, each from sections and points read off the photos.
import { TAU, add, sub, mul, norm, cross, dot, lerp, clamp, through, ss, spow, qRot, qInv } from './shape.js';
import { K } from './skin.js';
import { tube } from './store.js';

// ---- the bill: two halves with the line of the mouth between them. Stations [px, top, gape, bottom, half width, square?], or for a bill that points down [top x, y, gape x, y, bottom x, y, half width, square]
export function bill(st, sk, plan, lod) {
  const B = plan.bill, at = B.at.map((b) => (b.length > 7 ? b : [b[0], b[1], b[0], b[2], b[0], b[3], b[4], b[5] ?? 1])), close = lod === 'close', far = lod === 'far', N = close ? 16 : far ? 2 : 6, M = close ? 12 : far ? 3 : 6, part = [K - 1, 0, 0, 3];
  const fix = (p) => { const l = qRot(qInv(sk.headQ), sub(p, sk.eye)); return { o: l, i: K - 1, turn: (n) => qRot(qInv(sk.headQ), n) }; };
  for (const half of far ? [0] : [1, -1]) {
    const rings = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, [tx, ty, gx, gy, bx, by, w, sq] = through(at, close ? 1 - (1 - u) ** 1.25 : u), ring = [];
      const g = sk.F.B([gx, gy]), t = sk.F.B(half >= 0 ? [tx, ty] : [bx, by]), o = half === 0 ? sk.F.B([bx, by]) : g, cut = half < 0 && B.lower ? B.lower : 1;
      if (half < 0 && u > cut) continue;
      for (let j = 0; j < M; j++) {
        const lip = half !== 0 && close && (j === 0 || j === M - 1), a = half === 0 ? (j / M) * TAU : close ? clamp((j - 1) / (M - 3)) * Math.PI : (j / (M - 1)) * Math.PI, cs = Math.cos(a), sn = half === 0 ? Math.sin(a) : Math.sin(a), k = spow(sn, 1 / (1 + 0.6 * sq)), base = half === 0 ? mul(add(t, o), 0.5) : g, tip = half === 0 && sn < 0 ? o : t;
        const p = add(base, sub(tip, base), Math.abs(k)); p[0] = w * (half < 0 ? 0.965 : 1) * spow(cs, 1 / (1 + 0.6 * sq)) * (lip ? 0.95 : 1);
        const up = half === 0 ? sn : sn * half, c = [0, (base[1] + tip[1]) / 2, (base[2] + tip[2]) / 2];
        ring.push({ p, out: norm(add(sub(p, c), [0, up * 1e-4, 0])), part, wing: [u, up, 4, 0], q: { part: 'bill', u, up, lat: cs, half }, fix: fix(p), fixer: fix });
      }
      rings.push(ring);
    }
    tube(st, rings, { caps: [0, 1] });
  }
  if (far) return;
  for (const b of B.lumps || []) if (close || b.keep) {   // the pigeon's white cere, the duck's nail, nostrils: small rounded lumps [px, py], x, radii [across, up, along] in metres, turn
    const c = sk.F.B(b.at, 0), nu = close ? 8 : 5, nv = close ? 12 : 6; for (const side of b.x ? [1, -1] : [1]) { const V = [], T = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu * Math.PI, f = j / nv * TAU, d = [Math.sin(a) * Math.cos(f), Math.cos(a), Math.sin(a) * Math.sin(f)]; let l = [d[0] * b.r[0], d[1] * b.r[1], d[2] * b.r[2]]; const t = (b.turn || 0) + plan.pitch; l = [l[0], l[1] * Math.cos(t) - l[2] * Math.sin(t), l[1] * Math.sin(t) + l[2] * Math.cos(t)]; if (b.roll) { const r = b.roll * side; l = [l[0] * Math.cos(r) - l[1] * Math.sin(r), l[0] * Math.sin(r) + l[1] * Math.cos(r), l[2]]; }
        const p = [c[0] + side * (b.x || 0) + l[0], c[1] + l[1], c[2] + l[2]]; V.push({ p, out: norm(l), part, wing: [0.5, 1, b.name === 'cere' ? 7 : 4, 0], q: { part: b.name, up: d[1], u: d[2] }, fix: fix(p) }); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b2 = i * nv + (j + 1) % nv; T.push([a, b2, a + nv], [b2, b2 + nv, a + nv]); } st.mesh(V, T); }
  }
}

// ---- the eyes: a ball in its lids, set where the photo has it, on the skin found there
function place(sk, c, plan) {
  let best = null; for (let s = sk.sH; s < sk.n - 1; s += 0.05) for (let th = -0.6; th < 1.3; th += 0.04) { const p = sk.at(s, th), d = Math.hypot(p[1] - c[1], p[2] - c[2]); if (!best || d < best.d) best = { d, s, th, p }; }
  const { s, th, p } = best, a = sub(sk.at(s + 0.15, th), sk.at(s - 0.15, th)), b = sub(sk.at(s, th + 0.06), sk.at(s, th - 0.06)); let n = norm(cross(a, b)); if (n[0] < 0) n = mul(n, -1);
  const o = qRot(sk.headQ, plan.eye.out); return { p, n: norm(add(n, o)) };
}
export function eyes(st, sk, plan, lod) {
  if (lod === 'far') return;
  const E = plan.eye, c = sk.eye, close = lod === 'close', part = [K - 1, 0, 0, 3], fix = (p) => ({ o: qRot(qInv(sk.headQ), sub(p, c)), i: K - 1, turn: (n) => qRot(qInv(sk.headQ), n) });
  for (const side of [1, -1]) {
    const spot = place(sk, c, plan), n = norm([side * spot.n[0], spot.n[1], spot.n[2]]), C = add([side * spot.p[0], c[1], c[2]], n, -E.r * (E.deep ?? 0.42)), u1 = norm(cross([0, 1, 0], n)), u2 = cross(n, u1);
    const nl = close ? 7 : 3, M = close ? 18 : 8, V = [], T = [], span = 1.12;
    V.push({ p: add(C, n, E.r), out: n, part, wing: [0, 0, 5, 0], q: { part: 'eye', c: 0 }, fix: fix(add(C, n, E.r)) });
    for (let i = 1; i <= nl; i++) for (let j = 0; j < M; j++) { const ph = i / nl * span, a = j / M * TAU, d = add(add(mul(n, Math.cos(ph)), u1, Math.sin(ph) * Math.cos(a)), u2, Math.sin(ph) * Math.sin(a)), p = add(C, d, E.r); V.push({ p, out: d, part, wing: [i / nl, j / M, 5, 0], q: { part: 'eye', c: i / nl }, fix: fix(p) }); }
    for (let j = 0; j < M; j++) T.push([0, 1 + j, 1 + (j + 1) % M]);
    for (let i = 0; i < nl - 1; i++) for (let j = 0; j < M; j++) { const a = 1 + i * M + j, b = 1 + i * M + (j + 1) % M; T.push([a, b, a + M], [b, b + M, a + M]); }
    st.mesh(V, T);
    if (E.lid) {   // the ring of bare skin or fine feathers round it: a flat roll, lying on the head
      const rings = [], R0 = E.r * Math.sin(span * 0.92), m = close ? 6 : 3, r = E.lid;
      for (let i = 0; i <= m; i++) { const f = i / m, rad = R0 + r * f * 1.0, h = Math.cos(span * 0.92) * E.r + Math.sin(f * Math.PI) * r * 0.42 - r * 0.55 * f * f, ring = [];
        for (let j = 0; j < M; j++) { const a = j / M * TAU, sq = 1 - 0.1 * Math.abs(Math.sin(a)), d = add(mul(u1, Math.cos(a)), u2, Math.sin(a) * sq), p = add(add(C, n, h), d, rad); ring.push({ p, out: norm(add(n, d, f - 0.4)), part, wing: [f * 3, j / M * 26, 6, 0], q: { part: 'lid', c: f, a }, fix: fix(p) }); } rings.push(ring); }
      tube(st, rings, { caps: [0, 0] });
    }
  }
}

// ---- the legs: thigh in feathers, bare shank, toes with joints and claws, webs. Points in the ground frame, standing.
export function legs(st, sk, plan, lod) {
  const L = plan.leg, G = sk.F.G, close = lod === 'close', far = lod === 'far', M = close ? 12 : far ? 3 : 6, H = G(L.hip), A = G(L.ankle), P = G(L.foot);
  const mk = (p, out, side, seg, look, uv, q) => ({ p, out, part: [side, seg, 0, 4], wing: [uv[0], uv[1], look, 0], q });
  for (const side of [1, -1]) {
    const bone = (a, b, xa, xb, seg, list, look, name) => { const d = norm(sub(b, a)), fr = norm(cross([1, 0, 0], d)), rings = list.map(([u, rx, rz, off = 0], i) => { const c = add(a, sub(b, a), u); c[0] = side * lerp(xa, xb, u); return Array.from({ length: M }, (_, j) => { const f = j / M * TAU, o = add([Math.cos(f) * rx, 0, 0], fr, Math.sin(f) * rz); return mk(add(add(c, o), fr, off), norm(o), side, seg, look, look === 3 ? [j / M * 14, u * 13] : [u * Math.hypot(...sub(b, a)) / (L.scute || 0.0022), j / M * 2], { part: name, u, front: Math.sin(f), lat: Math.cos(f) * side }); }); }); tube(st, rings, { caps: [seg === 1 ? 1 : 0, 1] }); };
    const pick = (l) => (far ? [l[0], l[l.length - 1]] : l);
    bone(H, A, L.xHip, L.xFoot, 0, far ? [L.thigh[1], L.thigh[L.thigh.length - 1]] : L.thigh, 3, 'thigh');
    if (L.shin) bone(H, A, L.xHip, L.xFoot, 0, pick(L.shin), 6, 'leg');
    bone(A, P, L.xFoot, L.xFoot, 1, pick(L.shank), 6, 'leg');
    // toes
    const toes = L.toes, ends = [];
    toes.forEach((t, k) => {
      if (far && k !== 1) return;   // (from afar one broad foot)
      const [ang, l, r] = t, a = (far ? 0 : ang) * side, d = [Math.sin(a), 0, Math.cos(a)], sideways = [d[2], 0, -d[0]], root = [side * L.xFoot, P[1], P[2]], n = close ? 11 : far ? 1 : 4, line = [], rings = [], claw = t[3] ?? 0.16;
      const pt = (u) => { const y = lerp(P[1] * 0.92, r * 0.85, ss(0, 0.3, u)) + Math.sin(clamp((u - 0.25) / 0.6) * Math.PI) * r * 0.25, p = add(root, d, l * u + (t[4] ?? 0)); p[1] = u > 1 - claw ? r * 0.8 * (1 - ((u - 1 + claw) / claw) ** 2) + 2e-4 : y; return p; };
      for (let i = 0; i <= n; i++) { const u = i / n, c = pt(u), horn = u > 1 - claw - 1e-3, knuck = 1 + 0.16 * Math.cos(u * (t[5] ?? 3) * TAU) * (horn ? 0 : 1), rr = horn ? r * lerp(0.62, 0.08, (u - 1 + claw) / claw) : r * lerp(1.1, 0.72, u) * knuck; line.push(c);
        rings.push(Array.from({ length: Math.max(3, M - 3) }, (_, j) => { const f = j / Math.max(3, M - 3) * TAU, o = add(mul(sideways, Math.cos(f) * rr * (far ? 3 : 1)), [0, 1, 0], Math.sin(f) * rr * 0.86); return mk(add(c, o), norm(o), side, 2, horn ? 4 : 6, [u * l / ((L.scute || 0.0022) * 0.9), Math.sin(f)], { part: horn ? 'claw' : 'toe', u, up: Math.sin(f) }); })); }
      tube(st, rings, { caps: [0, 1] }); ends.push(pt);
    });
    if (L.web && !far) for (const [a, b, reach, sag] of L.web) {   // skin between two toes, its edge hollow
      const nu = close ? 6 : 2, nv = close ? 6 : 2, V = [], T = []; for (const face of [1, -1]) { const v0 = V.length;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const v = j / nv, u = i / nu * reach * (1 - (sag ?? 0.3) * Math.sin(Math.PI * v)), p = add(mul(ends[a](u), 1 - v), ends[b](u), v); p[1] = Math.max(6e-4, p[1] - Math.sin(Math.PI * v) * 0.0012) + face * 2e-4; V.push(mk(p, [0, face, 0], side, 2, 7, [v, i / nu], { part: 'web', u, v })); }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = v0 + i * (nv + 1) + j; T.push([q, q + 1, q + nv + 1], [q + 1, q + nv + 2, q + nv + 1]); } }
      st.mesh(V, T);
    }
  }
  const yz = (p) => [p[2], p[1]];
  return { H: yz(H), A: yz(A), P: yz(P) };
}
export { ss, dot };
