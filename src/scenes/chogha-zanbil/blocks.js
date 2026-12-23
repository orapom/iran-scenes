// A building from its plan the way a plan is drawn: everything inside `outer` is wall except the rooms and the doorways cut
// through it. blockPlan() works out the pieces of wall and which face looks into what; raise() builds them, as the stumps that
// stand today or whole, with roofs, lintels and crenels. All in the building's own frame (metres, x and z as on its plan).
//   plan: { outer: [[x0, z0, x1, z1], ...], rooms: [{ r: [x0, z0, x1, z1], open, name, h, floor }], doors: [[x0, z0, x1, z1, h, arch]] }
import { M } from './mason.js';
import { worn } from './worn.js';

const cell = (S, v) => { if (v <= S[0] || v >= S[S.length - 1]) return -1; let a = 0, b = S.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (S[c] <= v) a = c; else b = c; } return a; };
export function blockPlan(P) {
  const XS = new Set(), ZS = new Set(), rooms = P.rooms.map((r) => (Array.isArray(r) ? { r } : r)), doors = P.doors || [];
  for (const [a, b, c, d] of [...P.outer, ...rooms.map((r) => r.r), ...doors]) { XS.add(a); XS.add(c); ZS.add(b); ZS.add(d); }
  const X = [...XS].sort((a, b) => a - b), Z = [...ZS].sort((a, b) => a - b), nx = X.length - 1, nz = Z.length - 1, K = new Int8Array(nx * nz);   // 0 outside, 1 wall, 2 open court, 3 roofed, 4 door
  const at = (l, x, z) => l.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = (X[i] + X[i + 1]) / 2, z = (Z[j] + Z[j + 1]) / 2, q = j * nx + i;
    const rm = rooms.find((r) => at([r.r], x, z)); K[q] = rm ? (rm.open ? 2 : 3) : at(doors, x, z) ? 4 : at(P.outer, x, z) ? 1 : 0;
  }
  const used = new Uint8Array(nx * nz), walls = [], kind = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? 0 : K[j * nx + i]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    if (K[j * nx + i] !== 1 || used[j * nx + i]) continue;
    const free = (a, b) => kind(a, b) === 1 && !used[b * nx + a]; let i1 = i; while (free(i1 + 1, j)) i1++;
    let j1 = j; for (;;) { let ok = true; for (let a = i; a <= i1; a++) if (!free(a, j1 + 1)) ok = false; if (!ok) break; j1++; }
    // (rather the long way: along z if that makes the longer piece)
    let k1 = j; while (free(i, k1 + 1)) k1++; if (Z[k1 + 1] - Z[j] > X[i1 + 1] - X[i] && j1 === j) { i1 = i; j1 = k1; }
    for (let b = j; b <= j1; b++) for (let a = i; a <= i1; a++) used[b * nx + a] = 1;
    const run = (n0, n1, k, S) => { const o = []; for (let a = n0; a <= n1; a++) { const t = k(a); if (o.length && o[o.length - 1][2] === t) o[o.length - 1][1] = S[a + 1]; else o.push([S[a], S[a + 1], t]); } return o.filter((e) => e[2] !== 1); };
    walls.push({ b: [X[i], Z[j], X[i1 + 1], Z[j1 + 1]], N: run(i, i1, (a) => kind(a, j - 1), X), S: run(i, i1, (a) => kind(a, j1 + 1), X), W: run(j, j1, (a) => kind(i - 1, a), Z), E: run(j, j1, (a) => kind(i1 + 1, a), Z) });
  }
  return { walls, rooms, doors, outer: P.outer, solid: (x, z) => kind(cell(X, x), cell(Z, z)) === 1 };
}

// the outer edges of the tops of a plan's walls, joined where they run on: [side, from, to, where, thickness]
function edges(B, inner, h) {
  const G = new Map(), put = (sd, at, a, b, t, door) => { const k = sd + at.toFixed(3); if (!G.has(k)) G.set(k, { sd, at, l: [] }); G.get(k).l.push([a, b, t, door]); };
  for (const w of B.walls) { const [x0, z0, x1, z1] = w.b, ok = (t) => t === 0 || (t === 2 && inner); for (const [sd, l, at, t] of [['N', w.N, z0, z1 - z0], ['S', w.S, z1, z1 - z0], ['W', w.W, x0, x1 - x0], ['E', w.E, x1, x1 - x0]]) for (const [a, b, k] of l) if (ok(k)) put(sd, at, a, b, t); }
  for (const [x0, z0, x1, z1, dh = 2.3] of B.doors) { if (dh >= h) continue; for (const [sd, at] of [['N', z0], ['S', z1]]) if (G.has(sd + at.toFixed(3))) put(sd, at, x0, x1, z1 - z0, true); for (const [sd, at] of [['W', x0], ['E', x1]]) if (G.has(sd + at.toFixed(3))) put(sd, at, z0, z1, x1 - x0, true); }
  const out = [];
  for (const { sd, at, l } of G.values()) {
    l.sort((p, q) => p[0] - q[0]); let c = null;
    for (const [a, b, t, d] of l) if (c && a - c[2] < 0.03) { c[2] = Math.max(c[2], b); c[4] = Math.min(c[4], t); c[5] ||= d; } else out.push(c = [sd, a, b, at, t, d]);
  }
  return out.filter((e) => e[2] - e[1] > 0.6);
}
const SHADE = [1, 1, 0.9, 0.34, 0.55];
// o: { era, h (wall height whole), low (height today), mat, floor, lamp, base (foot under the ground), roof }
export function raise(m, P, o = {}) {
  const B = P.walls ? P : blockPlan(P), today = o.era === 'today', h = o.h ?? 5, base = o.base ?? -0.5, mat = o.mat ?? M.plaster, R = m.R, was = m.mat; m.mat = mat;
  if (today) {
    for (const w of B.walls) { worn(m, w.b, { cells: 4.2, step: 0.55, base, h: o.low ?? 0.9, solid: B.solid, N: w.N, S: w.S, W: w.W, E: w.E, mat }); }
    for (const [x0, z0, x1, z1] of B.doors) m.box(x0, x1, base, 0.012, z0, z1, { faces: 't', mat: M.pave });
  } else {
    for (const w of B.walls) {
      const [x0, z0, x1, z1] = w.b; m.each((g, f) => g.box(f, x0, x1, z0, z1, h)); const q = m.quiet; m.quiet = true;
      m.box(x0, x1, base, h, z0, z1, { faces: 't', mat: M.plaster });
      const L = (t) => ({ ao: SHADE[t], lamp: t === 3 ? (o.inLamp ?? 0) : t === 4 ? 0 : (o.lamp ?? 0), foot: 0, mat: t === 3 && o.inner != null ? o.inner : mat });
      for (const [a, b, t] of w.N) m.box(a, b, base, h, z0, z1, { faces: 'N', ...L(t) });
      for (const [a, b, t] of w.S) m.box(a, b, base, h, z0, z1, { faces: 'S', ...L(t) });
      for (const [a, b, t] of w.W) m.box(x0, x1, base, h, a, b, { faces: 'W', ...L(t) });
      for (const [a, b, t] of w.E) m.box(x0, x1, base, h, a, b, { faces: 'E', ...L(t) });
      // shallow buttresses on the walls that look out on the open, evenly spaced (their rhythm as on the ziggurat's stages; inferred)
      if (o.bays) for (const [sd, l] of [['N', w.N], ['S', w.S], ['W', w.W], ['E', w.E]]) for (const [a, b, t] of l) {
        if ((t !== 0 && t !== 2) || b - a < 3.4) continue; const n = Math.max(1, Math.round((b - a) / o.bays)), p = (b - a) / n, H = h - 0.55, e = L(t);
        for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * p, u = c - p * 0.21, v = c + p * 0.21, d = t === 2 ? 0.16 : 0.32;
          if (sd === 'N') m.box(u, v, base, H, z0 - d, z0, { faces: 'NEWt', ...e }); else if (sd === 'S') m.box(u, v, base, H, z1, z1 + d, { faces: 'SEWt', ...e }); else if (sd === 'W') m.box(x0 - d, x0, base, H, u, v, { faces: 'WNSt', ...e }); else m.box(x1, x1 + d, base, H, u, v, { faces: 'ENSt', ...e }); }
      }
      // a footing of fired brick that keeps the rain's splash off the plaster (inferred)
      if (o.dado) for (const [sd, l] of [['N', w.N], ['S', w.S], ['W', w.W], ['E', w.E]]) for (const [a, b, t] of l) { if (t !== 0 && t !== 2) continue; const e = { mat: M.brick, ao: SHADE[t], foot: 0, lamp: o.lamp ?? 0 }, y = 0.44, d = o.bays && b - a >= 3.4 ? (t === 2 ? 0.22 : 0.39) : 0.09;
        if (sd === 'N') m.box(a, b, base, y, z0 - d, z0, { faces: 'NEWt', ...e }); else if (sd === 'S') m.box(a, b, base, y, z1, z1 + d, { faces: 'SEWt', ...e }); else if (sd === 'W') m.box(x0 - d, x0, base, y, a, b, { faces: 'WNSt', ...e }); else m.box(x1, x1 + d, base, y, a, b, { faces: 'ENSt', ...e }); }
      m.quiet = q;
    }
    // crenels along every edge that looks out on the open, unbroken over the joints between the pieces of wall and over the doorways
    if (o.cren !== false) for (const [sd, a, b, at, t, door] of edges(B, o.crenIn, h)) {
      // spouts of fired clay under the crenels that carry the roof's rain clear of the wall (inferred)
      if (o.bays) { const n = Math.floor((b - a) / 8.5), q = m.quiet; m.quiet = true; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * (b - a) / n, u = sd === 'N' || sd === 'W' ? -1 : 1, s0 = at + u * 0.0, s1 = at + u * 0.75, lo = Math.min(s0, s1), hi = Math.max(s0, s1); if (sd === 'N' || sd === 'S') m.box(c - 0.09, c + 0.09, h - 0.3, h - 0.16, lo, hi, { mat: M.clay, faces: 'EWSNtu' }); else m.box(lo, hi, h - 0.3, h - 0.16, c - 0.09, c + 0.09, { mat: M.clay, faces: 'EWSNtu' }); } m.quiet = q; }
      const p = { edges: 'N', pitch: o.pitch ?? 1.25, solid: !door }, k = Math.min(t, 1.2);
      if (sd === 'N') m.crenels(a, b, h, at, at + k, p); else if (sd === 'S') m.crenels(a, b, h, at - k, at, { ...p, edges: 'S' });
      else { m.at(at, a, 90); m.crenels(0, b - a, h, sd === 'E' ? 0 : -k, sd === 'E' ? k : 0, { ...p, edges: sd === 'E' ? 'N' : 'S' }); m.back(); }
    }
    // round a court the roof ends in eaves: the tips of its palm beams, a layer of reed, a rim of mud over them (inferred)
    if (o.dado && !o.crenIn) { const out = new Set(edges(B, false, h).map((e) => e[0] + e[3].toFixed(2) + e[1].toFixed(2))), q = m.quiet; m.quiet = true;
      for (const [sd, a, b, at, t] of edges(B, true, h)) { if (out.has(sd + at.toFixed(2) + a.toFixed(2))) continue; const l = b - a; if (sd === 'S') m.at(a, at, 0); else if (sd === 'N') m.at(b, at, 180); else if (sd === 'E') m.at(at, b, -90); else m.at(at, a, 90);
        m.box(-0.05, l + 0.05, h - 0.05, h + 0.02, -0.02, 0.42, { mat: M.reed, faces: 'EWSu', ao: 0.8 }); m.box(-0.05, l + 0.05, h + 0.02, h + 0.24, -0.35, 0.36, { mat: M.plaster, foot: -99 });
        for (let x = 0.3; x < l; x += 0.62) m.box(x - 0.06, x + 0.06, h - 0.19, h - 0.05, 0, 0.34 + 0.1 * R(), { mat: M.wood, faces: 'EWSu', ao: 0.8 }); m.back(); }
      m.quiet = q; }
    for (const [x0, z0, x1, z1, dh = 2.3, arch] of B.doors) {
      const along = B.solid((x0 + x1) / 2 - (x1 - x0) / 2 - 0.05, (z0 + z1) / 2) && B.solid(x1 + 0.05, (z0 + z1) / 2);   // the lintel spans from wall to wall
      if (dh >= h) { m.box(x0, x1, base, 0.012, z0, z1, { faces: 't', mat: M.pave }); continue; }
      const at = (x, z) => { const r = B.rooms.find(({ r: [a, b, c, d] }) => x > a && x < c && z > b && z < d); return r && !r.open ? { ao: SHADE[3], mat: o.inner ?? mat, lamp: o.inLamp ?? 0, foot: 0 } : { ao: r ? SHADE[2] : 1, lamp: o.lamp ?? 0, foot: 0 }; }, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, N = along ? at(xc, z0 - 0.1) : at(x0 - 0.1, zc), S = along ? at(xc, z1 + 0.1) : at(x1 + 0.1, zc);
      if (along) m.lintel(x0, x1, dh, h, z0, z1, arch, { mat, N, S }); else { m.at(x0, z1, -90); m.lintel(0, z1 - z0, dh, h, 0, x1 - x0, arch, { mat, N, S }); m.back(); }
      m.box(x0, x1, base, 0.03, z0, z1, { faces: 't', mat: M.pave, ao: 0.6 });
      // round the doorways that give on the open: a raised band washed white with gypsum, a sill of brick worn by feet (inferred)
      if (o.frames) { const open = (x, z) => { const r = B.rooms.find(({ r: [a, b, c, d] }) => x > a && x < c && z > b && z < d); return r ? r.open : !B.solid(x, z) && !B.outer.some(([a, b, c, d]) => x > a && x < c && z > b && z < d); }, q = m.quiet, l = (along ? x1 - x0 : z1 - z0), f = 0.26, p = 0.24, top = dh + 0.34; m.quiet = true;
        for (const [x, z, deg, yes] of along ? [[x0, z1, 0, open(xc, z1 + 0.2)], [x1, z0, 180, open(xc, z0 - 0.2)]] : [[x1, z1, -90, open(x1 + 0.2, zc)], [x0, z0, 90, open(x0 - 0.2, zc)]]) { if (!yes) continue; m.at(x, z, deg); const e = { mat: M.gypsum, foot: 0, ao: 0.95, lamp: o.lamp ?? 0 };
          m.box(-f, 0, 0, top, 0, p, { faces: 'EWSt', ...e }); m.box(l, l + f, 0, top, 0, p, { faces: 'EWSt', ...e }); m.box(0, l, dh + 0.02, top, 0, p, { faces: 'Stu', ...e }); m.box(-f - 0.08, l + f + 0.08, top, top + 0.1, 0, p + 0.07, { faces: 'EWStu', ...e, mat: M.wood }); m.box(0, l, -0.3, 0.06, -0.05, 0.4, { faces: 'EWSt', mat: M.brick, ao: 0.95 }); m.back(); }
        m.quiet = q; }
    }
  }
  for (const r of B.rooms) {
    const [x0, z0, x1, z1] = r.r, y = r.y ?? 0.02;
    if (o.floor !== false && !r.nofloor) m.box(x0, x1, base, y + 0.001, z0, z1, { faces: 't', mat: today ? (r.open ? M.pave : M.plaster) : r.floor ?? M.pave, ao: r.open || today ? 1 : 0.5 });
    if (!today && !r.open && !r.noroof && o.roof !== false) {
      const hr = Math.min(h - 0.5, r.h ?? h - 0.6), wide = Math.min(x1 - x0, z1 - z0), q = m.quiet; m.quiet = true;
      if (wide > 3.4 || r.beams) {   // palm beams under reed and mud
        m.box(x0, x1, hr, h - 0.02, z0, z1, { faces: 'ut', mat: M.reed, top: M.plaster, ao: 0.3 });
        const lx = x1 - x0 > z1 - z0, n = Math.max(1, Math.round((lx ? x1 - x0 : z1 - z0) / 0.9));
        for (let i = 0; i < n; i++) { const c = (lx ? x0 : z0) + (i + 0.5) * (lx ? x1 - x0 : z1 - z0) / n; if (lx) m.box(c - 0.12, c + 0.12, hr - 0.24, hr, z0, z1, { mat: M.wood, faces: 'EWu', ao: 0.35 }); else m.box(x0, x1, hr - 0.24, hr, c - 0.12, c + 0.12, { mat: M.wood, faces: 'NSu', ao: 0.35 }); }
      } else {                       // a brick vault along the room, gypsum-plastered
        const lx = x1 - x0 >= z1 - z0, rr = wide / 2; m.box(x0, x1, h - 0.02, h, z0, z1, { faces: 't', mat: M.plaster });
        const y0 = Math.max(2.1, hr - rr); if (lx) { m.vault(x0, x1, y0, rr, { z: (z0 + z1) / 2, rise: hr - y0, mat: M.gypsum, ao: 0.4 }); } else { m.at((x0 + x1) / 2, z0, 90); m.vault(0, z1 - z0, y0, rr, { rise: hr - y0, mat: M.gypsum, ao: 0.4 }); m.back(); }
      }
      m.quiet = q;
    }
  }
  m.mat = was; return B;
}
// the map's areas from the same plan: each room's outline in the scene's frame
export function outlines(P, place) { return (P.rooms || []).filter((r) => r.name).map((r) => { const [a, b, c, d] = r.r; return { ...r, poly: [[a, b], [c, b], [c, d], [a, d]].map(([x, z]) => place(x, z)) }; }); }
