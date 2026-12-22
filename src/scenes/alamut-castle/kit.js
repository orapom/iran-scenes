// The castle builder's kit, shared by both states: walls along a line on the rock (battered, with a brick upper part,
// a parapet with worn merlons, arrow slits and putlog holes), round towers, flat-roofed blocks with small deep windows,
// pointed-arch gates, brick domes, stepped paths with low walls, and small figures. Everything is written into a few
// merged geometries: the masonry (one material), plain things (wood, cloth, earth roofs) and the night window glows.
import { Mesh, MeshStandardMaterial, ShaderMaterial, AdditiveBlending, Color } from 'three';
import { Mason } from './masonry.js';

export function makeKit(P, seed) {
  const { top, rng, noise2, fbm, masonMat, U, scene } = P;
  const r = rng(seed), R = (a, b) => a + r() * (b - a), nz = noise2(seed + 1, 64);
  const M = new Mason(), Pl = new Mason(), G = new Mason();
  const torches = [], stoneLights = [], lamps = [];
  const DARK = [0.07, 0.06, 0.05];

  // a quad with explicit corners [x,y,z] x4 (counter-clockwise from the front), normal n, into Mason m
  const q4 = (m, a, b, c, d, n, col, br = 0, w = [5, 5], uvf) => {
    const uv = uvf || ((p) => [p[0] * Math.abs(n[2]) + p[2] * Math.abs(n[0]) + (Math.abs(n[1]) > 0.7 ? 0 : 0), Math.abs(n[1]) > 0.7 ? p[2] : p[1]]);
    m.quad([a, n, uv(a), col, br, w], [b, n, uv(b), col, br, w], [c, n, uv(c), col, br, w], [d, n, uv(d), col, br, w]);
  };
  // a box oriented by T (along) and N (out), centred at x, z, from y0 to y1; half sizes a (along) and b (out); no bottom
  function box(m, x, z, y0, y1, T, N, a, b, col, br = 1, wTop = null) {
    const c = (sa, sb, y) => [x + T[0] * a * sa + N[0] * b * sb, y, z + T[1] * a * sa + N[1] * b * sb];
    const n3 = (v) => [v[0], 0, v[1]], w = (y) => [wTop === null ? y1 - y : wTop - y, 5];
    const face = (p0, p1, p2, p3, n) => { const cc = col; m.quad([p0, n, [p0[0] + p0[2], p0[1]], cc, br, w(p0[1])], [p1, n, [p1[0] + p1[2], p1[1]], cc, br, w(p1[1])], [p2, n, [p2[0] + p2[2], p2[1]], cc, br, w(p2[1])], [p3, n, [p3[0] + p3[2], p3[1]], cc, br, w(p3[1])]); };
    face(c(-1, 1, y0), c(1, 1, y0), c(1, 1, y1), c(-1, 1, y1), n3(N));
    face(c(1, -1, y0), c(-1, -1, y0), c(-1, -1, y1), c(1, -1, y1), n3([-N[0], -N[1]]));
    face(c(1, 1, y0), c(1, -1, y0), c(1, -1, y1), c(1, 1, y1), n3(T));
    face(c(-1, -1, y0), c(-1, 1, y0), c(-1, 1, y1), c(-1, -1, y1), n3([-T[0], -T[1]]));
    const tc = col.map((v) => v * 1.06);
    m.quad([c(-1, 1, y1), [0, 1, 0], [x, z], tc, br, [0, 5]], [c(1, 1, y1), [0, 1, 0], [x + 1, z], tc, br, [0, 5]], [c(1, -1, y1), [0, 1, 0], [x + 1, z + 1], tc, br, [0, 5]], [c(-1, -1, y1), [0, 1, 0], [x, z + 1], tc, br, [0, 5]]);
  }
  // a dark (or glowing) opening on a face: centre p (on the face), along t, up, normal n; w x h; arched top if arch
  function opening(p, t, n, w, h, { arch = false, glow = 0, col = DARK, frame = null } = {}) {
    const out = (u, v, o = 0.04) => [p[0] + t[0] * u + n[0] * o, p[1] + v, p[2] + t[2] * u + n[2] * o];
    const shape = archOutline(w, h, arch);
    const fan = (m, sh, col2, o, br = 0) => {
      for (let i = 0; i + 1 < sh.length; i++) {
        const a = sh[i], b = sh[i + 1];
        q4(m, out(a[0], 0, o), out(b[0], 0, o), out(b[0], b[1], o), out(a[0], a[1], o), n, col2, br);
      }
    };
    if (frame) {   // a raised brick frame round the opening
      const fr = archOutline(w + frame * 2, h + frame, arch);
      fan(M, fr, [0.78, 0.66, 0.52], 0.03, 1);
    }
    fan(M, shape, col, 0.06);
    if (glow > 0) fan(G, shape, [glow, glow * 0.8, glow * 0.6], 0.08);
  }
  // the outline of an opening (pairs [u, v] from left to right across the top), pointed arch if asked
  function archOutline(w, h, arch) {
    if (!arch) return [[-w / 2, h], [w / 2, h]];
    const spring = h - w * 0.62, pts = [[-w / 2, spring]];
    // a two-centred pointed arch: centres at ±w*0.1 from the middle
    const e = w * 0.12, rr = w / 2 + e;
    for (let k = 1; k <= 6; k++) { const a = Math.PI - (k / 6) * (Math.PI - Math.acos(-e / rr)); pts.push([e + Math.cos(a) * rr, spring + Math.sin(a) * rr * ((h - spring) / Math.sqrt(rr * rr - e * e))]); }
    const left = pts.slice(), right = left.map(([u, v]) => [-u, v]).reverse();
    left[left.length - 1] = [0, h]; right[0] = [0, h];
    return [...left, ...right.slice(1), [w / 2, spring]].map(([u, v], i, a) => [u, v]);
  }

  // ------------------------------------------------------------------ wall along a line of [x, z] points.
  // The outside is on the right of the direction of travel. o: top (number, or f(x, z, s) → y), th, batter (m per m),
  // brick (metres of brick below the top), par (parapet: { h, mh, mw, gap } or null), slits (spacing, 0 none), putlog,
  // tone [r,g,b], wear (metres of ragged loss at the top), closed, foot (extra metres buried), win (window spacing)
  function wall(pts, o = {}) {
    const th = o.th ?? 2.4, batter = o.batter ?? 0.05, brick = o.brick ?? 3, tone = o.tone || [1, 0.96, 0.9], wear = o.wear ?? 0.3;
    const S = []; let s = 0;
    const loop = o.closed ? [...pts, pts[0]] : pts;
    for (let i = 0; i + 1 < loop.length; i++) {
      const [ax, az] = loop[i], [bx, bz] = loop[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / (o.step || 2.2)));
      for (let k = (i === 0 ? 0 : 1); k <= n; k++) S.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n, s: s + L * k / n, seg: i });
      s += L;
    }
    for (let i = 0; i < S.length; i++) {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const p = S[i]; p.T = [tx, tz]; p.N = [-tz, tx];
      const yt0 = typeof o.top === 'function' ? o.top(p.x, p.z, p.s) : o.top;
      p.yt = yt0 - wear * Math.pow(fbm(nz, p.s * 0.08 + seed, 3.3, 3), 1.5) * 2 + (o.jag || 0) * (fbm(nz, p.s * 0.5 + seed, 9.1, 2) - 0.5);
      // the foot: on the rock under the wall, but never a tall leg down the cliff: where the rock falls away further,
      // a mass of rock is left standing under the wall (blobs, below)
      { const lo = top.low(p.x, p.z, th * 0.7 + 3.5), mid = top.y(p.x, p.z);
        p.foot = Math.min(Math.max(lo, mid - (o.maxLeg ?? 7)), p.yt - 1) - (o.foot ?? 3);
        p.gap = Math.max(0, p.foot - lo); }
      // repairs and rebuilds: lengths of a slightly different tone
      const patch = Math.floor(p.s / 9 + fbm(nz, p.s * 0.03, 7, 2) * 2), h = Math.sin(patch * 91.7 + seed) * 43758.5; const pk = h - Math.floor(h);
      const k = 0.92 + 0.12 * fbm(nz, p.s * 0.05, 1.7, 2) + (pk - 0.5) * 0.1;
      p.col = [tone[0] * k, tone[1] * k, tone[2] * k];
    }
    // where the rock falls away under the wall, the crag's own rock stands on under it as a sloping buttress, one with the
    // cliff (not loose blocks): a skirt from the wall's foot out and down to the rock below
    if (o.blobs !== false) skirt(S.map((p) => ({ x: p.x, z: p.z, N: p.N, y0: p.foot + 0.7, out: th / 2 + batter * (p.yt - p.foot) - 0.2, gap: p.gap, s: p.s })), false);
    const pos = (p, side, y) => {
      const hw = th / 2 + (side > 0 ? batter * (p.yt - y) : 0);
      return [p.x + p.N[0] * hw * side, y, p.z + p.N[1] * hw * side];
    };
    for (let i = 0; i + 1 < S.length; i++) {
      const a = S[i], b = S[i + 1];
      if (o.gaps && o.gaps.some(([g0, g1]) => a.s >= g0 && b.s <= g1)) continue;
      for (const side of [1, -1]) {
        const n = [a.N[0] * side, 0, a.N[1] * side];
        const sa = a.yt - brick, sb = b.yt - brick, us = side > 0 ? 0 : 0.37;
        const V = (p, y, br) => [pos(p, side, y), side > 0 ? n : n, [p.s + us, y], p.col, br, [p.yt - y, y - p.foot]];
        const ord = (q) => (side > 0 ? q : [q[1], q[0], q[3], q[2]]);
        // rubble below, brick above
        if (o.bulge && side > 0) {
          // a slumped, bulging face: rows of the rubble face pushed in and out by noise
          const nr = 7, B = (p, y) => { const v = V(p, y, 0), k = o.bulge * (fbm(nz, p.s * 0.09 + 3, y * 0.11, 3) - 0.45); v[0] = [v[0][0] + p.N[0] * k, y, v[0][2] + p.N[1] * k]; return v; };
          for (let j = 0; j < nr; j++) {
            const ya0 = a.foot + (Math.max(a.foot, sa) - a.foot) * j / nr, ya1 = a.foot + (Math.max(a.foot, sa) - a.foot) * (j + 1) / nr;
            const yb0 = b.foot + (Math.max(b.foot, sb) - b.foot) * j / nr, yb1 = b.foot + (Math.max(b.foot, sb) - b.foot) * (j + 1) / nr;
            M.quad(B(a, ya0), B(b, yb0), B(b, yb1), B(a, ya1));
          }
        } else {
          const lo = ord([V(a, a.foot, 0), V(b, b.foot, 0), V(b, Math.max(b.foot, sb), 0), V(a, Math.max(a.foot, sa), 0)]);
          M.quad(lo[0], lo[1], lo[2], lo[3]);
        }
        if (brick > 0) { const hi = ord([V(a, Math.max(a.foot, sa), 1), V(b, Math.max(b.foot, sb), 1), V(b, b.yt, 1), V(a, a.yt, 1)]); M.quad(hi[0], hi[1], hi[2], hi[3]); }
      }
      // the wall walk (beaten earth and brick)
      const tc = o.walk || [a.col[0] * 0.95, a.col[1] * 0.9, a.col[2] * 0.82], wb = o.walk ? 0 : 1;
      M.quad([pos(a, 1, a.yt), [0, 1, 0], [a.x, a.z], tc, wb, [0, 5]], [pos(b, 1, b.yt), [0, 1, 0], [b.x, b.z], tc, wb, [0, 5]],
        [pos(b, -1, b.yt), [0, 1, 0], [b.x + 1, b.z], tc, wb, [0, 5]], [pos(a, -1, a.yt), [0, 1, 0], [a.x + 1, a.z], tc, wb, [0, 5]]);
    }
    if (!o.closed) for (const [p, sgn] of [[S[0], -1], [S[S.length - 1], 1]]) {
      const n = [p.T[0] * sgn, 0, p.T[1] * sgn], q = [pos(p, 1, p.foot), pos(p, -1, p.foot), pos(p, -1, p.yt), pos(p, 1, p.yt)];
      const v = (x, y) => [x, n, [x[0] * n[2] + x[2] * n[0], x[1]], p.col, 0, [p.yt - x[1], x[1] - p.foot]];
      if (sgn > 0) M.quad(v(q[0]), v(q[1]), v(q[2]), v(q[3])); else M.quad(v(q[1]), v(q[0]), v(q[3]), v(q[2]));
    }
    // parapet and merlons along the outer edge
    if (o.par) {
      const { h = 1.1, mh = 0.9, mw = 1.1, gap = 0.8, t = 0.6 } = o.par;
      let next = R(0, mw + gap);
      for (let i = 0; i + 1 < S.length; i++) {
        const a = S[i], b = S[i + 1]; if (o.gaps && o.gaps.some(([g0, g1]) => a.s >= g0 && b.s <= g1)) continue;
        const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, L = b.s - a.s, yt = Math.min(a.yt, b.yt);
        const cx = mid.x + a.N[0] * (th / 2 - t / 2), cz = mid.z + a.N[1] * (th / 2 - t / 2);
        box(M, cx, cz, yt - 0.1, yt + h, a.T, a.N, L / 2 + 0.02, t / 2, a.col, 1, yt + h);
        while (next < b.s) {
          if (next >= a.s && r() > (o.par.lost ?? 0.08)) {
            const k = (next - a.s) / L, x = a.x + (b.x - a.x) * k + a.N[0] * (th / 2 - t / 2), z = a.z + (b.z - a.z) * k + a.N[1] * (th / 2 - t / 2);
            const hh = mh * (r() < (o.par.worn ?? 0.2) ? R(0.3, 0.8) : R(0.92, 1.05));
            box(M, x, z, yt + h - 0.05, yt + h + hh, a.T, a.N, mw / 2, t / 2 + 0.02, a.col.map((v) => v * R(0.95, 1.04)), 1, yt + h + hh);
          }
          next += mw + gap;
        }
      }
    }
    // arrow slits and windows; putlog holes in rows
    const onFace = (p, y, side = 1) => pos(p, side, y);
    if (o.slits) for (let sp = R(1, o.slits); sp < s - 1; sp += o.slits * R(0.8, 1.2)) {
      const p = at(S, sp); if (!p || (o.gaps && o.gaps.some(([g0, g1]) => sp > g0 - 1 && sp < g1 + 1))) continue;
      for (const dy of o.slitRows || [2.6]) { const y = p.yt - dy; if (y - p.foot < 2) continue; opening(onFace(p, y), [p.T[0], 0, p.T[1]], [p.N[0], 0, p.N[1]], 0.16, 1.05); }
    }
    if (o.win) for (let sp = R(2, o.win); sp < s - 2; sp += o.win * R(0.85, 1.2)) {
      const p = at(S, sp); if (!p) continue;
      const y = p.yt - (o.winY ?? 3.5); if (y - p.foot < 2) continue;
      const lit = r() < (o.lit ?? 0.3) ? R(0.6, 1) : 0;
      opening(onFace(p, y), [p.T[0], 0, p.T[1]], [p.N[0], 0, p.N[1]], o.winW ?? 0.55, o.winH ?? 0.95, { arch: true, glow: lit });
      if (lit) { const q = onFace(p, y + 0.5); q[0] += p.N[0] * 0.6; q[2] += p.N[1] * 0.6; lamps.push(q[0], q[1], q[2], r()); }
    }
    if (o.putlog !== false) for (let sp = R(0, 1.5); sp < s; sp += R(1.3, 1.9)) {
      const p = at(S, sp); if (!p) continue;
      for (let y = p.foot + 3.2 + R(0, 0.4); y < p.yt - 1.2; y += 1.25) if (r() < 0.32) {
        const c = onFace(p, y); opening(c, [p.T[0], 0, p.T[1]], [p.N[0], 0, p.N[1]], 0.17, 0.17, { col: [0.16, 0.13, 0.11] });
      }
    }
    return S;
  }
  const at = (S, s) => { for (let i = 0; i + 1 < S.length; i++) if (S[i + 1].s >= s) { const a = S[i], b = S[i + 1], k = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yt: a.yt + (b.yt - a.yt) * k, foot: Math.min(a.foot, b.foot), T: a.T, N: a.N, s }; } return null; };

  // ------------------------------------------------------------------ round tower
  // o: batter, brick, par, slits (count round), slitRows, wins, tone, seg, open (angle range left open, for half towers)
  function tower(cx, cz, rad, yt, o = {}) {
    const n = o.seg || Math.max(16, Math.round(rad * 4.4)), batter = o.batter ?? 0.1, brick = o.brick ?? 4, tone = o.tone || [1, 0.95, 0.88];
    const lo = top.low(cx, cz, rad * 1.3 + 2), mid = top.y(cx, cz);
    const foot = Math.max(lo, mid - (o.maxLeg ?? 8)) - (o.foot ?? 3);
    // where the rock round the foot falls away further, it is left standing as a ledge under the tower
    { const ring = [], nk = Math.max(16, Math.round(rad * 3));
      for (let k = 0; k <= nk; k++) { const a = k / nk * 6.283, c = Math.cos(a), s = Math.sin(a), rr = rad + batter * (yt - foot);
        ring.push({ x: cx + c * rr * 0.92, z: cz + s * rr * 0.92, N: [c, s], y0: foot + 0.7, out: rr * 0.08, gap: foot - top.y(cx + c * rr * 1.1, cz + s * rr * 1.1), s: a * rad }); }
      skirt(ring, true); }
    const ring = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, irr = 1 + (fbm(nz, Math.cos(a) * 2 + cx, Math.sin(a) * 2 + cz, 2) - 0.5) * 0.04;
      const k = 0.93 + 0.12 * fbm(nz, a * 3 + cx, 5.5, 2);
      // the worn top: a little lower here and there, a few deeper bites
      const wt = (o.worn ?? 0.8) * (Math.pow(fbm(nz, Math.cos(a) * 1.5 + cx * 0.1, Math.sin(a) * 1.5 + cz * 0.1, 3), 2) * 2.2 + Math.max(0, fbm(nz, a * 4 + cx, 2.2, 2) - 0.62) * 8);
      ring.push({ a, c: Math.cos(a), s: Math.sin(a), irr, col: [tone[0] * k, tone[1] * k, tone[2] * k], top: yt - wt });
    }
    ring[n].top = ring[0].top;
    const P = (p, y) => { const rr = (rad + batter * (yt - y)) * p.irr; return [cx + p.c * rr, y, cz + p.s * rr]; };
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[i + 1];
      for (let j = 0; j < 2; j++) {
        const br = j;
        const yy = (p, jj) => (jj === 0 ? foot : jj === 1 ? Math.max(foot, p.top - brick) : p.top);
        const V = (p, jj) => { const y = yy(p, jj); return [P(p, y), [p.c, 0.06, p.s], [p.a * rad, y], p.col, br, [p.top - y, y - foot]]; };
        M.quad(V(b, j), V(a, j), V(a, j + 1), V(b, j + 1));
        // the wall's thickness shown at the top (the inner face, a metre and a half in)
        if (j === 1) { const ri = (p) => { const q = P(p, p.top); return [cx + (q[0] - cx) * (1 - 1.6 / rad), p.top, cz + (q[2] - cz) * (1 - 1.6 / rad)]; };
          M.quad([P(a, a.top), [0, 1, 0], [a.a * rad, 0], a.col, 1, [0, 5]], [P(b, b.top), [0, 1, 0], [b.a * rad, 0], b.col, 1, [0, 5]], [ri(b), [0, 1, 0], [b.a * rad, 1.6], b.col, 1, [0, 5]], [ri(a), [0, 1, 0], [a.a * rad, 1.6], a.col, 1, [0, 5]]);
          M.quad([ri(b), [-b.c, 0, -b.s], [b.a * rad, b.top], b.col, 1, [0, 5]], [ri(a), [-a.c, 0, -a.s], [a.a * rad, a.top], a.col, 1, [0, 5]], [[ri(a)[0], yt - 3.2, ri(a)[2]], [-a.c, 0, -a.s], [a.a * rad, yt - 3.2], a.col, 1, [3, 5]], [[ri(b)[0], yt - 3.2, ri(b)[2]], [-b.c, 0, -b.s], [b.a * rad, yt - 3.2], b.col, 1, [3, 5]]);
        }
      }
    }
    // the roof: beaten earth on beams, sunk 3 m inside the worn top
    const rc = [0.62, 0.54, 0.44], yr = yt - 3.2, rI = rad - 1.6;
    for (let i = 0; i < n; i++) { const a = ring[i], b = ring[i + 1]; M.quad([[cx, yr, cz], [0, 1, 0], [cx, cz], rc, 1, [0, 5]], [[cx, yr, cz], [0, 1, 0], [cx, cz], rc, 1, [0, 5]], [[cx + b.c * rI, yr, cz + b.s * rI], [0, 1, 0], [cx + b.c * rad, cz + b.s * rad], rc, 1, [0, 5]], [[cx + a.c * rI, yr, cz + a.s * rI], [0, 1, 0], [cx + a.c * rad, cz + a.s * rad], rc, 1, [0, 5]]); }
    if (o.par) {
      const { h = 1.0, mh = 0.95, mw = 1.1, gap = 0.75, t = 0.6 } = o.par || {};
      // the parapet ring
      for (let i = 0; i < n; i++) {
        const a = ring[i], b = ring[i + 1], ra = rad * a.irr, rb = rad * b.irr;
        const pa = (rr, y) => [cx + a.c * rr, y, cz + a.s * rr], pb = (rr, y) => [cx + b.c * rr, y, cz + b.s * rr];
        const w = (y) => [yt + h - y, 9];
        M.quad([pb(rb, yt - 0.05), [b.c, 0, b.s], [b.a * rad, yt], b.col, 1, w(yt)], [pa(ra, yt - 0.05), [a.c, 0, a.s], [a.a * rad, yt], a.col, 1, w(yt)], [pa(ra, yt + h), [a.c, 0, a.s], [a.a * rad, yt + h], a.col, 1, w(yt + h)], [pb(rb, yt + h), [b.c, 0, b.s], [b.a * rad, yt + h], b.col, 1, w(yt + h)]);
        M.quad([pa(ra - t, yt), [-a.c, 0, -a.s], [a.a * rad, yt], a.col, 1, w(yt)], [pb(rb - t, yt), [-b.c, 0, -b.s], [b.a * rad, yt], b.col, 1, w(yt)], [pb(rb - t, yt + h), [-b.c, 0, -b.s], [b.a * rad, yt + h], b.col, 1, w(yt + h)], [pa(ra - t, yt + h), [-a.c, 0, -a.s], [a.a * rad, yt + h], a.col, 1, w(yt + h)]);
        M.quad([pa(ra - t, yt + h), [0, 1, 0], [0, 1], a.col, 1, [0, 9]], [pb(rb - t, yt + h), [0, 1, 0], [1, 1], b.col, 1, [0, 9]], [pb(rb, yt + h), [0, 1, 0], [1, 0], b.col, 1, [0, 9]], [pa(ra, yt + h), [0, 1, 0], [0, 0], a.col, 1, [0, 9]]);
      }
      const circ = 2 * Math.PI * rad, nm = Math.floor(circ / (mw + gap)), a0 = r() * 6.28;
      for (let k = 0; k < nm; k++) {
        if (r() < (o.par?.lost ?? 0.16)) continue;
        const a = a0 + (k / nm) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rr = rad - t / 2;
        const hh = mh * (r() < (o.par?.worn ?? 0.4) ? R(0.35, 0.8) : R(0.88, 1.05));
        box(M, cx + c * rr, cz + s * rr, yt + h - 0.05, yt + h + hh, [s, -c], [c, s], mw / 2, t / 2 + 0.03, tone.map((v) => v * R(0.9, 1.0)), 1, yt + h + hh);
      }
    }
    // slits round the tower, in rows; putlog holes
    const face = (a, y, rr) => [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr];
    const rows = o.slitRows || [2.8, 8];
    const ns = o.slits ?? 6;
    for (let k = 0; k < ns; k++) for (const [j, dy] of rows.entries()) {
      const a = (k + 0.5 * (j % 2)) / ns * Math.PI * 2 + (o.slitA || 0), y = yt - dy; if (y - foot < 3) continue;
      const rr = (rad + batter * (yt - y)) * 1.0, c = Math.cos(a), s = Math.sin(a);
      opening(face(a, y, rr), [s, 0, -c], [c, 0, s], 0.17, 1.1);
    }
    for (const w of o.wins || []) {   // [angle, metres below the top, lit]
      const [a, dy, lit] = w, y = yt - dy, rr = rad + batter * (yt - y), c = Math.cos(a), s = Math.sin(a);
      opening(face(a, y, rr), [s, 0, -c], [c, 0, s], 0.6, 1.1, { arch: true, glow: lit ? 0.9 : 0, frame: 0.14 });
      if (lit) lamps.push(cx + c * (rr + 0.6), y + 0.5, cz + s * (rr + 0.6), r());
    }
    for (let y = foot + 3 + R(0, 0.5); y < yt - 1.5; y += 1.3) for (let k = 0; k < 10; k++) if (r() < 0.3) {
      const a = r() * 6.28, rr = rad + batter * (yt - y), c = Math.cos(a), s = Math.sin(a);
      opening(face(a, y, rr), [s, 0, -c], [c, 0, s], 0.17, 0.17, { col: [0.16, 0.13, 0.11] });
    }
    return { foot, yt };
  }

  // ------------------------------------------------------------------ a flat-roofed block (hall, storerooms) on the rock
  function block(cx, cz, w, d, ang, yt, o = {}) {
    const c = Math.cos(ang), s = Math.sin(ang), pt = (u, v) => [cx + c * u - s * v, cz + s * u + c * v];
    const corners = [pt(-w / 2, d / 2), pt(w / 2, d / 2), pt(w / 2, -d / 2), pt(-w / 2, -d / 2)];
    // walk the rectangle anticlockwise seen from above so the outside is on the right... (+v is the front)
    const pts = [corners[0], corners[3], corners[2], corners[1]].reverse();
    wall(pts, Object.assign({ th: 1.2, batter: 0.02, closed: true, par: { h: 0.6, mh: 0, mw: 9, gap: 0, t: 0.5, lost: 1 } }, o, { top: yt }));
    // the flat roof: beams and rolled earth, a little below the parapet's top
    const rc = o.roof || [0.6, 0.53, 0.44], y = yt;
    const v = (p) => [[p[0], y, p[1]], [0, 1, 0], [p[0], p[1]], rc, 1, [0, 5]];
    M.quad(v(corners[0]), v(corners[1]), v(corners[2]), v(corners[3]));
    // beam ends under the roof on the front, dark wood
    if (o.beams !== false) for (let u = -w / 2 + 0.6; u < w / 2 - 0.4; u += 0.75) {
      const p = pt(u, d / 2 + 0.1);
      box(Pl, p[0], p[1], yt - 0.75, yt - 0.55, [c, s], [-s, c], 0.1, 0.25, [0.28, 0.2, 0.14], 0);
    }
  }

  // ------------------------------------------------------------------ a low brick dome or vault on a drum
  function dome(cx, cz, y0, rad, h, o = {}) {
    const n = 18, m = 6, col = o.tone || [0.96, 0.86, 0.72];
    const pt = (i, j) => { const a = i / n * Math.PI * 2, t = j / m, rr = rad * Math.sin((1 - t) * Math.PI / 2) ** 0.9, y = y0 + h * Math.sin(t * Math.PI / 2); return [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const V = (ii, jj) => { const p = pt(ii, jj), nn = [(p[0] - cx) / rad, (p[1] - y0) / h * 0.8, (p[2] - cz) / rad]; const l = Math.hypot(...nn); return [p, nn.map((v) => v / l), [ii / n * 2 * Math.PI * rad, p[1]], col, 1, [9, p[1] - y0 + 3]]; };
      M.quad(V(i + 1, j), V(i, j), V(i, j + 1), V(i + 1, j + 1));
    }
  }

  // ------------------------------------------------------------------ a stepped path along [x, z] points over the rock
  // and the ground: treads and risers, low walls each side (o.walls), steps every o.step metres
  function steps(pts, o = {}) {
    const wdt = o.w ?? 1.8, stepL = o.step ?? 0.7, col = o.tone || [0.84, 0.76, 0.66], line = [];
    let s = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / stepL));
      for (let k = (i === 0 ? 0 : 1); k <= n; k++) line.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n, s: s + L * k / n });
      s += L;
    }
    let prevY = null;
    for (let i = 0; i < line.length; i++) {
      const a = line[i], b = line[Math.min(i + 1, line.length - 1)], c0 = line[Math.max(0, i - 1)];
      let tx = b.x - c0.x, tz = b.z - c0.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const nx = -tz, nzz = tx;
      const y = Math.max(top.y(a.x + nx * wdt * 0.5, a.z + nzz * wdt * 0.5), top.y(a.x - nx * wdt * 0.5, a.z - nzz * wdt * 0.5), top.y(a.x, a.z)) + 0.15;
      a.y = y; a.T = [tx, tz];
      const k = 0.9 + 0.15 * r(), cc = col.map((v) => v * k);
      const h0 = stepL / 2;
      const p = (u, v, yy) => [a.x + tx * u + nx * v, yy, a.z + tz * u + nzz * v];
      M.quad([p(-h0, -wdt / 2, y), [0, 1, 0], [a.x + 1, a.z], cc, 0, [0, 3]], [p(-h0, wdt / 2, y), [0, 1, 0], [a.x, a.z], cc, 0, [0, 3]], [p(h0, wdt / 2, y), [0, 1, 0], [a.x, a.z + 0.3], cc, 0, [0, 3]], [p(h0, -wdt / 2, y), [0, 1, 0], [a.x + 1, a.z + 0.3], cc, 0, [0, 3]]);
      // the riser facing down the path (or up, where the path falls), and its sides
      if (prevY !== null) {
        const lo = Math.min(prevY, y) - 0.6, sgn = y >= prevY ? -1 : 1, n3 = [tx * sgn, 0, tz * sgn];
        const rc = cc.map((v) => v * 0.82), x0 = sgn < 0 ? -h0 : h0;
        const q = [p(x0, -wdt / 2, lo), p(x0, wdt / 2, lo), p(x0, wdt / 2, y), p(x0, -wdt / 2, y)];
        const V = (pp) => [pp, n3, [pp[0] * nzz + pp[2] * nx, pp[1]], rc, 0, [y - pp[1], 3]];
        if (sgn < 0) M.quad(V(q[0]), V(q[1]), V(q[2]), V(q[3])); else M.quad(V(q[1]), V(q[0]), V(q[3]), V(q[2]));
        for (const sd of [1, -1]) {
          const n2 = [nx * sd, 0, nzz * sd], yb = y - 1.2;
          const sq = [p(-h0, sd * wdt / 2, yb), p(h0, sd * wdt / 2, yb), p(h0, sd * wdt / 2, y), p(-h0, sd * wdt / 2, y)];
          const V2 = (pp) => [pp, n2, [pp[0] * tx + pp[2] * tz, pp[1]], rc, 0, [y - pp[1], 3]];
          if (sd > 0) M.quad(V2(sq[0]), V2(sq[1]), V2(sq[2]), V2(sq[3])); else M.quad(V2(sq[1]), V2(sq[0]), V2(sq[3]), V2(sq[2]));
        }
      }
      prevY = y;
    }
    if (o.walls) for (const sd of [1, -1]) {
      const off = line.filter((_, i) => i % 3 === 0).map((a) => { const T = a.T; return [a.x - T[1] * sd * (wdt / 2 + 0.3), a.z + T[0] * sd * (wdt / 2 + 0.3)]; });
      const yAt = (x, z) => { let best = line[0], bd = 1e9; for (const a of line) { const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < bd) { bd = d; best = a; } } return best.y; };
      wall(sd > 0 ? off : off.slice().reverse(), { top: (x, z) => yAt(x, z) + o.walls, th: 0.55, batter: 0, brick: 0, par: null, slits: 0, putlog: false, wear: 0.15, foot: 1, step: 2.1 });
    }
    return line;
  }

  // ------------------------------------------------------------------ a mountain path cut into the earth and rock: short
  // irregular flights of rough stone steps (2-9 steps, treads of one to three stones, uneven rises) joined by landings of
  // trodden earth that follow the ground, a short retaining wall here and there on the downhill side (o.down: +1/-1)
  function trail(pts, o = {}) {
    const line = []; let s = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 0.25));
      for (let k = (i === 0 ? 0 : 1); k <= n; k++) line.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n, s: s + L * k / n });
      s += L;
    }
    for (let i = 0; i < line.length; i++) {
      const a = line[Math.min(i + 1, line.length - 1)], b = line[Math.max(0, i - 1)], l = Math.hypot(a.x - b.x, a.z - b.z) || 1;
      line[i].T = [(a.x - b.x) / l, (a.z - b.z) / l]; line[i].y = top.y(line[i].x, line[i].z);
    }
    const near = (sv) => line[Math.min(line.length - 1, Math.max(0, Math.round(sv / s * (line.length - 1))))];
    const STONE = o.tone || [0.8, 0.72, 0.62], EARTH = [0.235, 0.17, 0.115];
    let sv = 0, flight = r() < 0.5;
    const sides = (pa, pb, y, w, col) => {   // the treads' and landings' edges down into the ground
      for (const sd of [1, -1]) {
        const T = pa.T, nx = -T[1] * sd, nz = T[0] * sd, e = (p) => [p.x + nx * w / 2, p.z + nz * w / 2];
        const A = e(pa), B = e(pb), ga = top.y(A[0], A[1]) - 0.25, gb = top.y(B[0], B[1]) - 0.25;
        if (Math.max(y - ga, y - gb) < 0.08) continue;
        const q = [[A[0], ga, A[1]], [B[0], gb, B[1]], [B[0], y, B[1]], [A[0], y, A[1]]];
        q4(M, ...(sd > 0 ? q : [q[1], q[0], q[3], q[2]]), [nx, 0, nz], col.map((v) => v * 0.8), 0);
      }
    };
    while (sv < s - 0.5) {
      const w = (o.w ?? 2) * (0.8 + 0.4 * fbm(nz, sv * 0.05, 3, 2));
      if (flight) {
        const nSteps = 2 + Math.floor(r() * 8);
        for (let k = 0; k < nSteps && sv < s - 0.4; k++) {
          const dep = R(0.35, 0.62), pa = near(sv), pb = near(sv + dep), y = Math.max(pa.y, pb.y) + R(0.1, 0.2);
          const T = pa.T, nx = -T[1], nzz = T[0];
          // the tread: one to three stones across, each its own tone and a little out of level
          const ns = 1 + Math.floor(r() * 3);
          for (let j = 0; j < ns; j++) {
            const v0 = -w / 2 + w * j / ns + 0.03, v1 = -w / 2 + w * (j + 1) / ns - 0.03, yy = y + R(-0.03, 0.03), cc = STONE.map((v) => v * R(0.78, 1.08));
            const p = (u, v) => [pa.x + T[0] * u + nx * v, yy, pa.z + T[1] * u + nzz * v];
            M.quad([p(0, v0), [0, 1, 0], [pa.x, pa.z], cc, 0, [0, 3]], [p(0, v1), [0, 1, 0], [pa.x + 1, pa.z], cc, 0, [0, 3]], [p(dep, v1), [0, 1, 0], [pa.x + 1, pa.z + 0.4], cc, 0, [0, 3]], [p(dep, v0), [0, 1, 0], [pa.x, pa.z + 0.4], cc, 0, [0, 3]]);
            // the riser, down to the ground in front
            const lo = top.y(pa.x, pa.z) - 0.3, rc = cc.map((v) => v * 0.72);
            const q = [p(0, v1), p(0, v0), [0, 0, 0], [0, 0, 0]]; q[2] = [q[1][0], yy, q[1][2]]; q[3] = [q[0][0], yy, q[0][2]]; q[0][1] = lo; q[1][1] = lo;
            q4(M, q[1], q[0], q[3], q[2], [-T[0], 0, -T[1]], rc, 0);
          }
          sides(pa, pb, y, w, STONE);
          pa.y = y; pa.tread = true;
          sv += dep;
        }
      } else {
        const L = R(2, 7), n = Math.max(1, Math.round(L / 0.5));
        for (let k = 0; k < n && sv < s - 0.4; k++) {
          const d = L / n, pa = near(sv), pb = near(sv + d), T = pa.T, nx = -T[1], nzz = T[0];
          const p = (q, v0) => { const v = v0 * (0.75 + 0.6 * fbm(nz, q.s * 0.9 + (v0 > 0 ? 40 : 0), 8.1, 2)), x = q.x + nx * v, z = q.z + nzz * v; return [x, top.y(x, z) + 0.05, z]; };
          const cc = EARTH.map((v) => v * R(0.92, 1.06));
          Pl.quad([p(pb, w / 2), [0, 1, 0], [0, 0], cc, 0, [5, 5]], [p(pb, -w / 2), [0, 1, 0], [0, 0], cc, 0, [5, 5]], [p(pa, -w / 2), [0, 1, 0], [0, 0], cc, 0, [5, 5]], [p(pa, w / 2), [0, 1, 0], [0, 0], cc, 0, [5, 5]]);
          sv += d;
        }
        // now and then a short dry-stone retaining wall along the landing's downhill side
        if (o.walls && r() < 0.4) {
          const a = near(sv - L), b = near(sv), sd = o.down ?? 1, off = w / 2 + 0.4;
          const A = [a.x - a.T[1] * sd * off, a.z + a.T[0] * sd * off], B = [b.x - b.T[1] * sd * off, b.z + b.T[0] * sd * off];
          wall(sd > 0 ? [A, B] : [B, A], { top: (x, z) => top.y(x, z) + R(0.4, 0.8), th: 0.6, batter: 0.05, brick: 0, par: null, slits: 0, putlog: false, wear: 0.25, jag: 0.3, foot: 0.8, step: 1.2, blobs: false, tone: STONE.map((v) => v * 0.95) });
        }
      }
      flight = !flight;
    }
    return line;
  }

  // ------------------------------------------------------------------ small figures (about 1.7 m): body, head, a pack
  function figure(x, z, ang, cloth, o = {}) {
    const y = o.y ?? top.y(x, z), c = Math.cos(ang), s = Math.sin(ang), T = [c, s], N = [-s, c];
    const h = o.h ?? 1.7;
    box(Pl, x, z, y, y + h * 0.5, T, N, 0.17, 0.12, cloth.map((v) => v * 0.8), 0);           // legs / robe
    box(Pl, x, z, y + h * 0.48, y + h * 0.83, T, N, 0.22, 0.14, cloth, 0);                   // body
    box(Pl, x, z, y + h * 0.84, y + h, T, N, 0.1, 0.11, o.head || [0.55, 0.42, 0.33], 0);   // head (or a turban, a cap)
    if (o.load) box(Pl, x - N[0] * 0.25, z - N[1] * 0.25, y + h * 0.55, y + h * 0.9, T, N, 0.2, 0.15, o.load, 0);
  }

  // a mass of the crag's own rock left standing under a wall or a tower (drawn by the scene with the rock's look)
  const blobs = [];
  function blob(x, y, z, s) { blobs.push([x, y, z, s]); }
  // the rock skirt: a grid from a line of points along a foot (each { x, z, N (out), y0, out, gap, s }) down and out
  // to the rock below; its face broken by the slab's beds (dipping ~38° along the line) and by bulges. Positions only;
  // the scene gives it the rock's look.
  const SK = { p: [], idx: [], vc: 0 };
  function skirt(L, closed) {
    const NJ = 14, cols = L.length, base = SK.vc;
    for (const P of L) {
      const g = Math.max(0, P.gap), spread = 0.6 + g * 0.9;
      const xe = P.x + P.N[0] * (P.out + spread), ze = P.z + P.N[1] * (P.out + spread), yb = Math.min(top.y(xe, ze), P.y0 - 0.5) - 1.6;
      for (let j = 0; j <= NJ; j++) {
        const u = j / NJ, y = P.y0 + (yb - P.y0) * Math.pow(u, 0.85);
        const bed = (P.s * 0.62 + y * 0.78) / 3.4 + fbm(nz, P.s * 0.05, y * 0.05 + 9, 2) * 1.5, bf = bed - Math.floor(bed);
        // big broken blocks of the slab: each steps in or out, so no smooth cone stands under a tower
        const bi = Math.floor(bed), bh = Math.sin((bi + Math.floor(P.s / 5.5 + bi * 0.37) * 7.3 + P.y0) * 91.7) * 43758.5, bk = bh - Math.floor(bh);
        const bul = Math.sin(Math.PI * u) * (0.3 + g * 0.1) * (0.6 + 0.8 * fbm(nz, P.s * 0.07 + 31, y * 0.07, 2));
        const d = P.out + spread * Math.pow(u, 1.3) + bul + (bf < 0.2 ? bf / 0.2 : 1 - (bf - 0.2) / 0.8) * 1.1 * Math.min(1, g / 3) * Math.sin(Math.PI * Math.min(1, u * 1.15)) + (bk - 0.4) * 2.2 * Math.min(1, g / 4) * Math.sin(Math.PI * Math.min(1, u * 1.1)) + (fbm(nz, P.s * 0.3, y * 0.3 + 5, 2) - 0.5) * 0.5 * u;
        SK.p.push(P.x + P.N[0] * d, y, P.z + P.N[1] * d); SK.vc++;
      }
    }
    for (let i = 0; i + 1 < cols; i++) {
      if (L[i].gap < 0.5 && L[i + 1].gap < 0.5) continue;
      // (a tower's ring runs anticlockwise from above, a wall's line has its outside to the other hand: wind each outward)
      for (let j = 0; j < NJ; j++) { const a = base + i * (NJ + 1) + j, b = a + NJ + 1; if (closed) SK.idx.push(a, b, a + 1, b, b + 1, a + 1); else SK.idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
  }
  // a timber hoarding: a gallery of planks on projecting beams near the top of a wall, between s0 and s1 along it
  function hoarding(S, s0, s1, dy = 2.2, o = {}) {
    const W = [0.12, 0.075, 0.045], W2 = [0.08, 0.05, 0.03], out = o.out ?? 1.6, h = o.h ?? 1.9;
    for (let sp = s0; sp < s1; sp += 1.4) {
      const p = at(S, sp); if (!p) continue;
      const y = p.yt - dy, x = p.x + p.N[0] * (1.2 + out / 2), z = p.z + p.N[1] * (1.2 + out / 2);
      box(Pl, x, z, y - 0.35, y - 0.1, p.T, p.N, 0.12, out / 2 + 0.5, W2, 0);   // the beam
      box(Pl, x - p.N[0] * 0.2, z - p.N[1] * 0.2, y - 1.6, y - 0.3, p.T, p.N, 0.08, 0.08, W2, 0);   // the strut (a post under the beam's end)
    }
    const a = at(S, s0), b = at(S, s1); if (!a || !b) return;
    const segs = Math.max(1, Math.round((s1 - s0) / 1.4));
    for (let k = 0; k < segs; k++) {
      const p = at(S, s0 + (k + 0.5) * (s1 - s0) / segs); if (!p) continue;
      const y = p.yt - dy, x = p.x + p.N[0] * (1.2 + out), z = p.z + p.N[1] * (1.2 + out), L = (s1 - s0) / segs / 2 + 0.03;
      box(Pl, x - p.N[0] * out / 2, z - p.N[1] * out / 2, y - 0.1, y, p.T, p.N, L, out / 2, W, 0);   // the floor
      box(Pl, x, z, y, y + h, p.T, p.N, L, 0.05, W.map((v) => v * (0.9 + 0.15 * r())), 0);         // the plank front
      box(Pl, x - p.N[0] * out / 2, z - p.N[1] * out / 2, y + h, y + h + 0.12, p.T, p.N, L + 0.1, out / 2 + 0.25, [0.2, 0.16, 0.12], 0);   // a lean roof of boards and earth
      if (r() < 0.35) box(Pl, x + p.N[0] * 0.03, z + p.N[1] * 0.03, y + 0.7, y + 1.1, p.T, p.N, 0.12, 0.03, DARK, 0);   // a loophole
    }
  }
  function torch(x, y, z, k = 1.6) { torches.push(x, y, z, r()); stoneLights.push([x, y, z, k]); }

  function finish() {
    const add = [];
    add.push(new Mesh(M.build(), masonMat));
    const plainMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    // trodden earth, planks and cloth are never one flat tone: a mottle and a fine grain in world space
    plainMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPW = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vPW; float ph(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float pn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
          return mix(mix(mix(ph(i), ph(i + e.yxx), f.x), mix(ph(i + e.xyx), ph(i + e.yyx), f.x), f.y), mix(mix(ph(i + e.xxy), ph(i + e.yxy), f.x), mix(ph(i + e.xyy), ph(i + e.yyy), f.x), f.y), f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          { float w = length(fwidth(vPW)); float n1 = pn(vPW * 1.7), n2 = pn(vPW * 9.0), n3 = pn(vPW * 34.0);
            diffuseColor.rgb *= 0.72 + 0.4 * n1 + 0.25 * (n2 - 0.5) * (1.0 - smoothstep(0.05, 0.2, w)) + 0.3 * (n3 - 0.5) * (1.0 - smoothstep(0.012, 0.05, w)); }`);
    };
    add.push(new Mesh(Pl.build(), plainMat));
    const glowMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uNight: U.night, uTime: U.time },
      vertexShader: 'attribute vec3 color; varying vec3 vC; varying vec3 vP; void main(){ vC = color; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uNight, uTime; varying vec3 vC; varying vec3 vP; void main(){ float f = 0.85 + 0.15 * sin(uTime * 7.0 + vP.x * 3.0 + vP.z) * sin(uTime * 3.1 + vP.y); gl_FragColor = vec4(vec3(1.0, 0.6, 0.28) * vC.r * 1.3 * f * uNight, 1.0); }',
    });
    if (G.vc) add.push(Object.assign(new Mesh(G.build(), glowMat), { renderOrder: 2 }));
    for (const m of add) scene.add(m);
    return { plainMat, meshes: add.slice(0, 2) };
  }
  return { M, Pl, G, R, r, wall, tower, block, dome, steps, trail, figure, opening, box, torch, torches, lamps, stoneLights, finish, at, blob, blobs, hoarding, SK, skirt };
}
