// Rooms one can walk into: walls with real openings (doors and deep windows with pointed heads), plastered or brick
// inner faces, floors, ceilings of beams or brick vaults, and simple furniture shapes. The inside is lit by what comes
// through its own doors and windows and by its lamps, worked out once per vertex (day and night apart) and mixed in the
// shader, so a room is dark in its corners and bright at its door without any light source of the engine.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide, Group } from 'three';
import { makeKit } from './kit.js';
import { masonryTextures, masonryMaterial, MAXLIGHTS } from './masonry.js';
import { Vector4 } from 'three';

export const KIND = { earth: 0, brick: 1, wood: 2, plaster: 3, paving: 4, carpet: 5, tile: 6, flame: 7, metal: 8 };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// the head of an opening at u from its middle: a two-centred pointed arch (or a flat lintel)
export function headAt(o, u) {
  if (o.flat) return o.y + o.h;
  const hw = o.w / 2, rise = Math.min(o.w * 0.62, o.h * 0.6), e = o.w * 0.14, R = hw + e, t = Math.min(hw, Math.abs(u)) + e;
  return o.y + o.h - rise + rise * Math.sqrt(Math.max(0, R * R - t * t) / (R * R - e * e));
}

export function makeChambers(P, K) {
  const { U } = P, nz = P.noise2(7711, 64), fbm = P.fbm;
  const A = { p: [], c: [], d: [], n: [], k: [], uv: [], idx: [] };          // the insides
  const WK = { p: [], idx: [] };                                              // what is walked on (not drawn)
  const roomLamps = [];
  // ------------------------------------------------------------------ light in a room: day and night at p with normal n
  function light(room, p, n) {
    let D = [0, 0, 0], N = [0, 0, 0];
    const add = (T, c, k) => { T[0] += c[0] * k; T[1] += c[1] * k; T[2] += c[2] * k; };
    const amb = room.amb; add(D, [1.0, 0.93, 0.84], amb); add(N, [0.5, 0.62, 1.0], amb * 0.035);
    for (const o of room.open) {
      const l = [o.c[0] - p[0], o.c[1] - p[1], o.c[2] - p[2]], d2 = dot(l, l), d = Math.sqrt(d2) || 1, cs = dot(l, n) / d, co = -dot(l, o.n) / d;
      const k = o.A * clamp(cs * 0.9 + 0.1, 0, 1) * clamp(co * 0.85 + 0.15, 0, 1) / (2.2 * d2 + o.A) * o.s;
      add(D, [0.95, 1.0, 1.08], k * 1.7); add(N, [0.4, 0.55, 1.0], k * 0.05);
    }
    for (const L of room.lamps) {
      const l = [L[0] - p[0], L[1] - p[1], L[2] - p[2]], d2 = dot(l, l), cs = dot(l, n) / (Math.sqrt(d2) || 1), k = L[3] * (clamp(cs, 0, 1) * 0.85 + 0.15) / (0.5 + d2);
      add(D, [1.0, 0.62, 0.3], k * 0.5); add(N, [1.0, 0.58, 0.26], k * 1.15);
    }
    // corners and wall feet are darker: how near the point is to the room's other planes
    let ao = 1; const b = room.box;
    if (b) for (let a = 0; a < 3; a++) { if (Math.abs(n[a]) > 0.6) continue; const e = Math.min(p[a] - b[a][0], b[a][1] - p[a]); ao *= 0.66 + 0.34 * clamp(e / 0.9, 0, 1); }
    return [D.map((v) => v * ao), N.map((v) => v * ao)];
  }
  // a quad of the inside; pts any order round, n the way it faces, cut into cells so the light varies over it
  function quad(room, q, n, col, kind, uv, cell = 0.8) {
    const n0 = Array.isArray(n[0]) ? n[0] : n, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const nu = Math.max(1, Math.ceil(Math.max(len(q[0], q[1]), len(q[3], q[2])) / cell)), nv = Math.max(1, Math.ceil(Math.max(len(q[0], q[3]), len(q[1], q[2])) / cell)), base = A.p.length / 3;
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = mix(mix(q[0], q[1], i / nu), mix(q[3], q[2], i / nu), j / nv), t = uv ? mix(mix(uv[0], uv[1], i / nu), mix(uv[3], uv[2], i / nu), j / nv) : Math.abs(n0[1]) > 0.7 ? [p[0], p[2]] : [p[0] * Math.abs(n0[2]) + p[2] * Math.abs(n0[0]), p[1]];
      const nn = Array.isArray(n[0]) ? mix(mix(n[0], n[1], i / nu), mix(n[3], n[2], i / nu), j / nv) : n, [D, N] = kind === KIND.flame ? [[1, 1, 1], [1, 1, 1]] : light(room, p, nn);
      A.p.push(...p); A.c.push(...col); A.d.push(...D); A.n.push(...N); A.k.push(kind); A.uv.push(...t);
      if (i < nu && j < nv) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; A.idx.push(a, b, d, a, d, c); }
    }
  }
  function box(room, x0, x1, y0, y1, z0, z1, col, kind = 2, o = {}) {
    const cell = o.cell ?? 1.2, Q = (a, b, c, d, n) => quad(room, [a, b, c, d], n, col, kind, null, cell);
    Q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); Q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
    Q([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]); Q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    Q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]); if (o.under) Q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  }
  // a turned shape (a jar, a column, a lamp, a bowl): prof = [[radius, y], ...] from the bottom up
  function lathe(room, x, z, y, prof, col, kind = 0, seg = 14) {
    // each ring's normal: between those of the bands below and above, unless the edge is sharp
    const bn = prof.slice(1).map(([r1, h1], j) => { const [r0, h0] = prof[j], l = Math.hypot(h1 - h0, r0 - r1) || 1; return [(h1 - h0) / l, (r0 - r1) / l]; });
    const at = (j, k) => { const a = bn[j], b = bn[k]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.55) return a; const x = a[0] + b[0], y1 = a[1] + b[1], l = Math.hypot(x, y1); return [x / l, y1 / l]; };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < seg; i++) {
      const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, lo = at(j, j - 1), hi = at(j, j + 1), N3 = (q, t) => [Math.cos(t) * q[0], q[1], Math.sin(t) * q[0]];
      const pt = (r, h, t) => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r];
      quad(room, [pt(r0, h0, a), pt(r0, h0, b), pt(r1, h1, b), pt(r1, h1, a)], [N3(lo, a), N3(lo, b), N3(hi, b), N3(hi, a)], col, kind, null, 9);
    }
  }
  // ------------------------------------------------------------------ a wall's face with openings, in strips.
  // ax 'x': the wall runs along x at z = at; 'z': along z at x = at. emit(ua, ub, ya0, yb0, ya1, yb1)
  function strips(u0, u1, y0, y1, open, du, emit, more = []) {
    const top = typeof y1 === 'function' ? y1 : () => y1, B = new Set([u0, u1, ...more]);
    for (let k = 1; k * du < u1 - u0; k++) B.add(u0 + k * du);
    for (const o of open) for (let k = 0; k <= 10; k++) B.add(o.u - o.w / 2 + o.w * k / 10);
    const L = [...B].filter((v) => v >= u0 && v <= u1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < L.length; i++) {
      const a = L[i], b = L[i + 1]; if (b - a < 1e-4) continue;
      const o = open.find((q) => Math.abs((a + b) / 2 - q.u) < q.w / 2);
      if (!o) emit(a, b, y0, y0, top(a), top(b));
      else { if (o.y > y0 + 0.01) emit(a, b, y0, y0, o.y, o.y); emit(a, b, headAt(o, a - o.u), headAt(o, b - o.u), top(a), top(b)); }
    }
  }
  const at3 = (ax, at) => (u, y) => (ax === 'x' ? [u, y, at] : [at, y, u]);
  // an outer face in the castle's rubble; out: +1 / -1 along the other axis
  function stoneFace(ax, at, out, u0, u1, foot, top, open, tone, batter = 0) {
    const n = ax === 'x' ? [0, 0, out] : [out, 0, 0], tp = typeof top === 'function' ? top : () => top;
    const pt = (u, y) => { const o = batter * Math.max(0, tp(u) - y) * out; return ax === 'x' ? [u, y, at + o] : [at + o, y, u]; };
    strips(u0, u1, foot, top, open, 2.2, (a, b, ya0, yb0, ya1, yb1) => {
      const V = (u, y) => [pt(u, y), n, [u, y], tone, 0, [tp(u) - y, y - foot]], q = [V(a, ya0), V(b, yb0), V(b, yb1), V(a, ya1)];
      if ((ax === 'x' ? 1 : -1) * out > 0) K.M.quad(...q); else K.M.quad(q[1], q[0], q[3], q[2]);
    });
  }
  // the sides, head and sill of an opening through a wall, from plane a to plane b
  function reveal(room, ax, a, b, o, col, kind) {
    const pa = at3(ax, a), pb = at3(ax, b), T = ax === 'x' ? [1, 0, 0] : [0, 0, 1], N = 10, hw = o.w / 2, ys = headAt(o, hw);
    for (const s of [-1, 1]) quad(room, [pa(o.u + s * hw, o.y), pb(o.u + s * hw, o.y), pb(o.u + s * hw, ys), pa(o.u + s * hw, ys)], T.map((v) => -v * s), col, kind, [[a, o.y], [b, o.y], [b, ys], [a, ys]], 0.7);
    for (let k = 0; k < N; k++) { const u = -hw + o.w * k / N, v = -hw + o.w * (k + 1) / N; quad(room, [pa(o.u + u, headAt(o, u)), pb(o.u + u, headAt(o, u)), pb(o.u + v, headAt(o, v)), pa(o.u + v, headAt(o, v))], [0, -1, 0], col, kind, null, 0.7); }
    quad(room, [pa(o.u - hw, o.y + 0.01), pb(o.u - hw, o.y + 0.01), pb(o.u + hw, o.y + 0.01), pa(o.u + hw, o.y + 0.01)], [0, 1, 0], [0.4, 0.33, 0.26], KIND.paving, null, 0.7);
  }
  // a room. r: x0 x1 z0 z1 (inside), y, h; doors/wins on sides n e s w: { side, u, w, h, y (over the floor), to: the wall's
  // other plane, s: light strength (1 to the open air), cut: false to leave the reveal to the neighbour }
  function room(r) {
    const O = (r.open || []).map((o) => ({ ...o, y: r.y + (o.y || 0) }));
    const side = { n: ['x', r.z0, [0, 0, 1]], s: ['x', r.z1, [0, 0, -1]], w: ['z', r.x0, [1, 0, 0]], e: ['z', r.x1, [-1, 0, 0]] };
    const rm = { lamps: r.lamps || [], box: [[r.x0, r.x1], [r.y, r.y + r.h], [r.z0, r.z1]], open: O.map((o) => { const [ax, at, n] = side[o.side]; return { c: at3(ax, at)(o.u, o.y + o.h * 0.5), n, A: o.w * o.h * 0.85, s: o.s ?? 1 }; }) };
    const S = 2 * ((r.x1 - r.x0) * (r.z1 - r.z0) + (r.x1 - r.x0 + r.z1 - r.z0) * r.h);
    rm.amb = 0.035 + 1.5 * rm.open.reduce((s, o) => s + o.A * o.s, 0) / S;
    for (const L of rm.lamps) roomLamps.push(L);
    const wc = r.wall || [0.74, 0.7, 0.62], wk = r.wallKind ?? KIND.plaster, v = r.vault, dado = r.dado;
    const vy = (t) => { const e = 0.16, R = 1 + e, a = Math.abs(t) + e; return r.y + v.spring + (r.h - v.spring) * Math.sqrt(Math.max(0, R * R - a * a) / (R * R - e * e)); };   // pointed barrel
    for (const [k, [ax, at, n]] of Object.entries(side)) {
      const u0 = ax === 'x' ? r.x0 : r.z0, u1 = ax === 'x' ? r.x1 : r.z1, P3 = at3(ax, at), os = O.filter((o) => o.side === k);
      const end = v && v.along !== ax, y1 = !v ? r.y + r.h : end ? (u) => vy((u - (u0 + u1) / 2) / ((u1 - u0) / 2)) : r.y + v.spring;
      strips(u0, u1, r.y, y1, os, 0.8, (a, b, ya0, yb0, ya1, yb1) => {
        const f = (y0a, y0b, y1a, y1b, c, kd) => quad(rm, [P3(a, y0a), P3(b, y0b), P3(b, y1b), P3(a, y1a)], n, c, kd);
        // a dado of its own material up to a height
        if (dado && ya0 < r.y + 0.05 && Math.min(ya1, yb1) > r.y + dado.h + 0.2) { const m = r.y + dado.h; f(ya0, yb0, m, m, dado.col, dado.kind); f(m, m, ya1, yb1, wc, wk); } else f(ya0, yb0, ya1, yb1, wc, wk);
      }, end ? Array.from({ length: 15 }, (_, i) => (u0 + u1) / 2 + (u1 - u0) / 2 * (i / 7 - 1)) : []);
      for (const o of os) if (o.cut !== false) reveal(rm, ax, at, o.to, o, r.jamb || wc, r.jambKind ?? wk);
    }
    if (r.floor !== null) quad(rm, [[r.x0, r.y, r.z0], [r.x1, r.y, r.z0], [r.x1, r.y, r.z1], [r.x0, r.y, r.z1]], [0, 1, 0], r.floor || [0.42, 0.34, 0.26], r.floorKind ?? KIND.paving, null, 0.7);
    if (v) {
      const NV = 14, alongX = v.along === 'x', c = alongX ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2, hw = alongX ? (r.z1 - r.z0) / 2 : (r.x1 - r.x0) / 2;
      for (let i = 0; i < NV; i++) {
        const s = -1 + 2 * i / NV, t = -1 + 2 * (i + 1) / NV, ys = vy(s), yt = vy(t), dy = yt - ys, dx = (t - s) * hw, l = Math.hypot(dx, dy), nn = [dy / l, -dx / l];
        const q = alongX ? [[r.x0, ys, c + s * hw], [r.x1, ys, c + s * hw], [r.x1, yt, c + t * hw], [r.x0, yt, c + t * hw]] : [[c + s * hw, ys, r.z0], [c + s * hw, ys, r.z1], [c + t * hw, yt, r.z1], [c + t * hw, yt, r.z0]];
        const L = alongX ? [r.x0, r.x1] : [r.z0, r.z1];
        quad(rm, q, alongX ? [0, nn[1], nn[0]] : [nn[0], nn[1], 0], v.col || wc, v.kind ?? wk, [[L[0], i * l], [L[1], i * l], [L[1], (i + 1) * l], [L[0], (i + 1) * l]], 0.8);
      }
    } else {
      const y = r.y + r.h, W = r.wood || [0.2, 0.12, 0.07];
      quad(rm, [[r.x0, y, r.z0], [r.x1, y, r.z0], [r.x1, y, r.z1], [r.x0, y, r.z1]], [0, -1, 0], W.map((c) => c * 1.25), KIND.wood, null, 0.8);
      const alongX = r.beams ? r.beams === 'x' : r.x1 - r.x0 < r.z1 - r.z0, n = Math.round((alongX ? r.z1 - r.z0 : r.x1 - r.x0) / 0.75);
      for (let i = 0; i < n; i++) { const u = (alongX ? r.z0 : r.x0) + (i + 0.5) * 0.75; if (alongX) box(rm, r.x0, r.x1, y - 0.2, y, u - 0.1, u + 0.1, W, KIND.wood, { under: true, cell: 1.2 }); else box(rm, u - 0.1, u + 0.1, y - 0.2, y, r.z0, r.z1, W, KIND.wood, { under: true, cell: 1.2 }); }
    }
    walk(r.x0 - 0.05, r.x1 + 0.05, r.z0 - 0.05, r.z1 + 0.05, r.y);
    for (const o of O) if (!o.y0 && o.cut !== false && Math.abs(o.y - r.y) < 0.05) { const a = Math.min(side[o.side][1], o.to), b = Math.max(side[o.side][1], o.to); if (side[o.side][0] === 'x') walk(o.u - o.w / 2, o.u + o.w / 2, a, b, r.y); else walk(a, b, o.u - o.w / 2, o.u + o.w / 2, r.y); }
    return rm;
  }
  // ------------------------------------------------------------------ a building's stone shell round its rooms: four outer
  // faces with their openings, a worn coping and an earth roof. b: x0 x1 z0 z1 th y top; open: { side, u, w, h, y }
  function shell(b, o = {}) {
    const tone = o.tone || [1.1, 0.96, 0.84], os = (s) => (o.open || []).filter((q) => q.side === s).map((q) => ({ ...q, y: b.y + (q.y || 0) }));
    const low = (x0, x1, z0, z1) => { let m = 1e9; for (let i = 0; i <= 6; i++) m = Math.min(m, P.top.y(x0 + (x1 - x0) * i / 6, z0 + (z1 - z0) * i / 6)); return Math.max(m, b.y - (o.leg ?? 14)) - 1.2; };
    const wear = (s) => (u) => b.top - (o.wear ?? 0.5) * fbm(nz, u * 0.35 + s * 7, 3.1, 3);
    stoneFace('x', b.z1, 1, b.x0, b.x1, low(b.x0, b.x1, b.z1, b.z1), wear(1), os('s'), tone); stoneFace('x', b.z0, -1, b.x0, b.x1, low(b.x0, b.x1, b.z0, b.z0), wear(2), os('n'), tone);
    stoneFace('z', b.x1, 1, b.z0, b.z1, low(b.x1, b.x1, b.z0, b.z1), wear(3), os('e'), tone); stoneFace('z', b.x0, -1, b.z0, b.z1, low(b.x0, b.x0, b.z0, b.z1), wear(4), os('w'), tone);
    const yr = b.top - 1.0, V = (x, y, z, n, u) => [[x, y, z], n, u, tone, 0, [b.top - y, 5]], t = b.th, E = [0.62, 0.54, 0.44];
    // the roof of rolled earth, sunk behind the parapet, and the parapet's inner faces and coping
    const up = (x0, x1, z0, z1, y, c, br) => K.M.quad([[x0, y, z1], [0, 1, 0], [x0, z1], c, br, [0, 5]], [[x1, y, z1], [0, 1, 0], [x1, z1], c, br, [0, 5]], [[x1, y, z0], [0, 1, 0], [x1, z0], c, br, [0, 5]], [[x0, y, z0], [0, 1, 0], [x0, z0], c, br, [0, 5]]);
    up(b.x0 + 0.1, b.x1 - 0.1, b.z0 + 0.1, b.z1 - 0.1, yr, E, 1);
    const pt = Math.min(t, 0.7), yc = b.top - 0.32;
    K.box(K.M, (b.x0 + b.x1) / 2, b.z1 - pt / 2 - 0.03, yr - 0.1, yc, [1, 0], [0, 1], (b.x1 - b.x0) / 2 - 0.03, pt / 2, tone, 0); K.box(K.M, (b.x0 + b.x1) / 2, b.z0 + pt / 2 + 0.03, yr - 0.1, yc, [1, 0], [0, 1], (b.x1 - b.x0) / 2 - 0.03, pt / 2, tone, 0);
    K.box(K.M, b.x1 - pt / 2 - 0.03, (b.z0 + b.z1) / 2, yr - 0.1, yc, [0, 1], [1, 0], (b.z1 - b.z0) / 2 - 0.03, pt / 2, tone, 0); K.box(K.M, b.x0 + pt / 2 + 0.03, (b.z0 + b.z1) / 2, yr - 0.1, yc, [0, 1], [1, 0], (b.z1 - b.z0) / 2 - 0.03, pt / 2, tone, 0);
  }
  // what can be walked on: flat pieces (for the explore grid only)
  function walk(x0, x1, z0, z1, y) { const i = WK.p.length / 3; WK.p.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1); WK.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }

  // small shared furniture
  const lampAt = (rm, x, y, z) => {   // a clay oil lamp with its flame (the light itself is in the room's `lamps`)
    lathe(rm, x, z, y, [[0.03, 0], [0.075, 0.02], [0.085, 0.045], [0.05, 0.06], [0.02, 0.062]], [0.34, 0.2, 0.12], KIND.earth, 10);
    lathe(rm, x + 0.07, z, y + 0.055, [[0.006, 0], [0.013, 0.018], [0.008, 0.04], [0.001, 0.06]], [2.6, 1.5, 0.55], KIND.flame, 6);
  };
  const jar = (rm, x, z, y, h, col = [0.42, 0.27, 0.17]) => lathe(rm, x, z, y, [[0.18, 0], [0.33, 0.16], [0.42, 0.42], [0.4, 0.62], [0.26, 0.82], [0.19, 0.9], [0.23, 0.98], [0.21, 1], [0.15, 0.97], [0.13, 0.8]].map(([r, v]) => [r * h * 0.95, v * h]), col, KIND.earth, 16);
  const carpet = (rm, x0, x1, z0, z1, y, col) => quad(rm, [[x0, y + 0.02, z0], [x1, y + 0.02, z0], [x1, y + 0.02, z1], [x0, y + 0.02, z1]], [0, 1, 0], col, KIND.carpet, x1 - x0 > z1 - z0 ? [[0, 0], [x1 - x0, 0], [x1 - x0, z1 - z0], [0, z1 - z0]] : [[0, 0], [0, z1 - z0], [x1 - x0, z1 - z0], [x1 - x0, 0]], 0.7);

  function finish() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(A.p, 3)); g.setAttribute('color', new Float32BufferAttribute(A.c, 3)); g.setAttribute('aD', new Float32BufferAttribute(A.d, 3));
    g.setAttribute('aN', new Float32BufferAttribute(A.n, 3)); g.setAttribute('aK', new Float32BufferAttribute(A.k, 1)); g.setAttribute('uv', new Float32BufferAttribute(A.uv, 2)); g.setIndex(A.idx);
    const mat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uNight: U.night, uTime: U.time });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aD, aN; attribute float aK; attribute vec2 uv; varying vec3 vD, vN, vQ; varying float vK; varying vec2 vT;'.replace('attribute vec2 uv; ', ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = aD; vN = aN; vK = aK; vT = uv; vQ = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uNight, uTime; varying vec3 vD, vN, vQ; varying float vK; varying vec2 vT;
        float qh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float qn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(qh(i), qh(i + vec2(1.0, 0.0)), f.x), mix(qh(i + vec2(0.0, 1.0)), qh(i + 1.0), f.x), f.y); }
        float ln(float d, float w, float fw) { return 1.0 - smoothstep(w - fw, w + fw, d); }`)
        .replace('#include <color_fragment>', `
          vec3 al = vColor.rgb; float kd = floor(vK + 0.5), fw = max(length(fwidth(vT)), 1e-4), fine = 1.0 - smoothstep(0.01, 0.05, fw);
          float m1 = qn(vT * 1.3), m2 = qn(vT * 7.0 + 3.0), m3 = qn(vT * 41.0);
          if (kd == 1.0) {            // brick: 21 x 5 cm in gypsum joints, half bond
            float row = floor(vT.y / 0.062), bx = vT.x / 0.222 + mod(row, 2.0) * 0.5, id = qh(vec2(floor(bx), row));
            float j = max(ln(abs(fract(vT.y / 0.062) - 0.5) * -1.0 + 0.5, 0.1, fw / 0.062), ln(0.5 - abs(fract(bx) - 0.5), 0.032, fw / 0.222));
            al *= mix(1.0, 0.72 + 0.5 * id, 1.0 - smoothstep(0.03, 0.12, fw)); al = mix(al, vec3(0.62, 0.55, 0.45), clamp(j, 0.0, 1.0) * 0.75 * (1.0 - smoothstep(0.02, 0.08, fw)));
          } else if (kd == 2.0) {     // wood: long grain, a few checks
            float g = qn(vec2(vQ.x + vQ.y * 0.3, vQ.z + vQ.y * 0.3) * vec2(3.0, 3.0)), gr = qn(vec2(vT.x * 2.0, vT.y * 60.0)) * 0.5 + qn(vec2(vT.x * 60.0, vT.y * 2.0)) * 0.5;
            al *= 0.7 + 0.35 * g + 0.35 * (gr - 0.3) * fine;
          } else if (kd == 3.0) {     // lime and gypsum plaster: trowelled, smoked and stained
            al *= 0.86 + 0.16 * m1 + 0.06 * (m2 - 0.5) + 0.05 * (m3 - 0.5) * fine;
            al = mix(al, al * vec3(0.82, 0.72, 0.58), smoothstep(0.55, 0.85, qn(vT * vec2(0.9, 0.5) + 9.0)) * 0.6);
            float cr = abs(qn(vT * 2.1 + qn(vT * 5.0)) - 0.5); al *= 1.0 - 0.1 * ln(cr, 0.003, fw) * fine * smoothstep(0.5, 0.7, qn(vT * 0.4 + 21.0));
          } else if (kd == 4.0) {     // flagstones of uneven size, worn, earth in the joints
            vec2 q = vT * vec2(1.7, 2.1); q.x += 0.5 * mod(floor(q.y), 2.0) + 0.2 * qh(vec2(floor(q.y), 1.0)); vec2 f = fract(q); float id = qh(floor(q));
            float e = min(min(f.x, 1.0 - f.x) / 1.7, min(f.y, 1.0 - f.y) / 2.1) + (m2 - 0.5) * 0.02; al *= (0.72 + 0.42 * id) * (0.88 + 0.24 * m2);
            al = mix(al, al * 0.45, ln(e, 0.015, fw));
          } else if (kd == 5.0) {     // a flat-woven carpet: stripes, a border, stepped lozenges (vT in metres, from a corner)
            vec2 q = vT; float w = 0.0; vec2 c = floor(q / 0.02) * 0.02; float d = abs(fract(c.x / 0.5) - 0.5) * 0.5 + abs(fract(c.y / 0.5) - 0.5) * 0.5;
            vec3 A1 = al, B1 = vec3(0.52, 0.43, 0.3), C1 = vec3(0.045, 0.07, 0.12); al = d < 0.09 ? B1 : d < 0.13 ? C1 : d < 0.19 ? A1 * 1.25 : d < 0.215 ? B1 * 0.8 : A1;
            float st = fract(q.x / 1.5); if (st < 0.09) al = st < 0.03 || st > 0.06 ? C1 : B1; al *= 0.75 + 0.3 * m1 + 0.2 * (qn(vT * vec2(20.0, 140.0)) - 0.5) * fine;
          } else if (kd == 6.0) {     // sky-blue glazed tiles, 12 cm, crazed, a few lost
            vec2 q = vT / 0.12; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float id = qh(floor(q)), e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
            al *= 0.75 + 0.5 * id; if (id > 0.965) al = vec3(0.5, 0.42, 0.33); al = mix(al, vec3(0.5, 0.45, 0.37), ln(e, 0.05, fw / 0.12) * 0.8); al += 0.05 * smoothstep(0.7, 0.9, m2);
          } else if (kd != 7.0) al *= 0.78 + 0.3 * m1 + 0.18 * (m2 - 0.5) + 0.16 * (m3 - 0.5) * fine;
          if (kd != 7.0 && kd != 6.0) al = mix(al, vec3(dot(al, vec3(0.3, 0.55, 0.15))), kd == 5.0 || kd == 0.0 ? 0.3 : 0.12);
          float fl = 0.94 + 0.04 * sin(uTime * 9.0 + vQ.x) + 0.03 * sin(uTime * 17.0 + vQ.z);
          diffuseColor.rgb = kd == 7.0 ? al * (0.85 + 0.15 * sin(uTime * 14.0 + vQ.x * 9.0)) : al * mix(vD, vN * fl, uNight) * 1.15;`);
    };
    const inside = new Mesh(g, mat); inside.name = 'insides'; P.scene.add(inside);
    const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(WK.p, 3)); wg.setIndex(WK.idx);
    const walkMesh = new Mesh(wg, new MeshBasicMaterial()); walkMesh.layers.set(31); walkMesh.frustumCulled = false; P.scene.add(walkMesh);   // (layer 31: only the explore grid's camera sees it)
    return { inside, walkMesh };
  }
  return { room, shell, stoneFace, reveal, quad, box, lathe, walk, lampAt, jar, carpet, finish, roomLamps, light, tris: () => A.idx.length / 3 };
}

// one part alone, for the part viewer: the same builder on flat ground at the part's own floor level
export function alone(ctx, y, place) {
  const group = new Group(), U = { night: { value: 0 }, time: { value: 0 }, lights: { value: Array.from({ length: MAXLIGHTS }, () => new Vector4(0, 0, 0, 0)) } };
  const flat = () => y - 0.3, P = { scene: group, top: { y: flat, low: flat, high: flat }, rng: ctx.rng, noise2: ctx.noise2, fbm: ctx.fbm, U, masonMat: masonryMaterial(masonryTextures(256), U) };
  const K = makeKit(P, 5101), H = makeChambers(P, K);
  place({ P, K, H, R: K.R, r: K.r }); K.finish(); H.finish();
  group.userData.update = (t) => { U.time.value = t; };
  group.userData.applyColors = (col, night) => { U.night.value = night; };
  return group;
}
