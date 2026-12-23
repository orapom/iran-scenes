// The buildings from afar: the same plans as raise.js, drawn with few faces and merged by patches of 72 m. Two kinds: `full` (walls round house and
// court, roof with its rim, dark doorways) for the patches within some 300 m, `plain` for the rest. One building's faces can be taken out while it stands near in full.
import { Group, Mesh } from 'three';
import { Mud, Stuff, toneOf } from './mesh.js';
import { drawThings, roofThings } from './things/roof-things.js';
import { Z } from './heights.js';
import { headOf, isArch, mouths } from './raise.js';
const signed = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a; };
export const SIZE = 72;
export function shell(M, T, full, footOf) {
  const B = T.B, base = T.base, loc = T.known ? (x, z) => [x, z] : (x, z) => [T.ox + x * T.c + z * T.s, T.oz - x * T.s + z * T.c], w = (x0, z0, x1, z1, y0, y1, o) => M.wall(...loc(x0, z0), ...loc(x1, z1), y0, y1, { fine: false, ...o }), top = (l) => base + B.y[l] + B.H + Z.roof + Z.parapet; M.tone = T.tone ??= toneOf(T.seed);
  const one = (B, base, plain, foot) => {
    const top = (l) => base + B.y[l] + B.H + Z.roof + Z.parapet;
    if (plain && !T.known) { for (const [b, t] of [...B.roofs[0].whole.map((q) => [q, top(0)]), ...B.lowtops.map(([q, i]) => [q, base + B.low[i - 1]])]) for (const r of b) for (let i = 0; i < r.length; i++) { const a = r[i], c = r[(i + 1) % r.length]; w(...a, ...c, base - foot, t, { ao: 0.95, foot: 0.8 }); } }
    else for (const f of B.faces) if (f[4]) { const [, , , , k, lo, li, lw] = f, low = (i) => base + B.low[i - 1]; if (k === 4 || (!full && Math.abs(f[0] - f[2]) + Math.abs(f[1] - f[3]) < 0.12)) continue; w(f[0], f[1], f[2], f[3], k === 3 ? (lw ? low(lw) : base + B.y[lo] + B.H) : base + Math.min(B.y[lo], B.y[li]) - foot, k === 3 && lo < 0 ? low(-lo) : k === 1 && lw ? low(lw) : top(li) - (full ? 0 : Z.parapet - 0.12), { ao: 0.95, foot: k === 3 ? 0.95 : 0.85 }); }
    for (const f of B.roofs) { const y = top(f.l) - Z.parapet; if (!full) { for (const g of f.whole) M.flat(g.map((r) => r.map((p) => loc(...p))), y + 0.12, { ao: 0.97 }); continue; } for (const g of f.inner) { M.flat(g.map((r) => r.map((p) => loc(...p))), y, { ao: 0.97, raw: Math.min(1, M.tone + 0.12) }); if (!T.known) for (const r of g) { const p = signed(r) > 0, out = r !== g[0]; for (let i = 0; i < r.length; i++) { const a = r[i], c = r[(i + 1) % r.length]; p === out ? w(...a, ...c, y, top(f.l), { ao: 0.9 }) : w(...c, ...a, y, top(f.l), { ao: 0.9 }); } } } for (const g of f.rim) M.flat(g.map((r) => r.map((p) => loc(...p))), top(f.l), { ao: 1 }); }
    for (const [g, i] of B.lowtops) M.flat(g.map((r) => r.map((p) => loc(...p))), base + B.low[i - 1], { ao: 1 }); for (const [g, l] of B.pads || []) M.flat(g, base + B.y[l], { coat: 0, raw: 0.95, ao: 0.88 });
    for (const q of B.rooms) if (q.open) M.flat([q.p.map((p) => loc(...p))], base + B.y[q.l], { coat: 0, raw: 0.95, ao: 0.88 });
    for (const d of B.doors) {   // the wall over a doorway, and its dark
      if (d.w > 2.2) continue; const l = Math.max(0, ...d.r.map((i) => B.rooms[i]?.l ?? 0)), y = base + B.y[l];
      for (const [ax, az, bx, bz, open] of mouths(B, d)) { if (!open || (plain && !d.out)) continue; const q = Math.hypot(bx - ax, bz - az) || 1, o = plain ? 0.02 : -0.16, nx = (bz - az) / q * o, nz = (ax - bx) / q * o; if (!plain) w(ax, az, bx, bz, y + headOf(d) - (isArch(d) ? 0.1 : 0), d.lo ? base + B.low[d.lo - 1] : top(l), { ao: 0.93 }); w(ax + nx, az + nz, bx + nx, bz + nz, y, y + headOf(d) + 0.02, { ao: 0.1, foot: 1 }); }
    }
  };
  one(B, base, !full, footOf(T)); void top;
  const u = T.up; if (u && !Array.isArray(u)) one(u, base + B.H + Z.roof - 0.02, !full, 0.1);
  if (!full) for (const [k, x, z, t] of roofThings(T)) if (k === 'mat') { const o = M.n, c = Math.cos(t), s = Math.sin(t); M.flat([[[-0.9, -0.6], [0.9, -0.6], [0.9, 0.6], [-0.9, 0.6]].map(([a, b]) => loc(x + a * c - b * s, z + a * s + b * c))], base + B.H + Z.roof + 0.14); for (let i = o; i < M.n; i++) M.S[i * 4 + 3] = 143; }
  if (full) for (const s of B.stairs) if (s.roof || s.y0 !== undefined) { const H = s.roof ? B.H + Z.roof : s.y, y = base + (s.y0 || 0), n = 6, L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, g = s.w / 2, at = (a, b) => [s.a[0] + ux * a - uz * b, s.a[1] + uz * a + ux * b]; for (let i = 0; i < n; i++) { const a = i / n * L, b = (i + 1) / n * L, t = y + (i + 1) / n * H; w(...at(a, g), ...at(a, -g), t - H / n, t); M.flat([[at(a, -g), at(a, g), at(b, g), at(b, -g)].map((p) => loc(...p))], t); w(...at(a, -g), ...at(b, -g), y, t); w(...at(b, g), ...at(a, g), y, t); } }
}
export function makeShells(town, mat, stuff) {
  const group = new Group(), P = new Map(); group.name = 'town-far';
  for (const T of town.list) { const k = `${Math.floor(T.x / SIZE)},${Math.floor(T.z / SIZE)}`; let p = P.get(k); if (!p) P.set(k, p = { x: 0, z: 0, L: [], far: null, full: null, at: new Map() }); p.L.push(T); }
  for (const [k, p] of P) { const [i, j] = k.split(',').map(Number); p.x = (i + 0.5) * SIZE; p.z = (j + 0.5) * SIZE; for (const T of p.L) T.patch = p; }
  const make = (p, full) => { const M = new Mud(); for (const T of p.L) { const a = M.I.length; shell(M, T, full, town.foot); if (full) p.at.set(T, [a, M.I.length]); } const m = new Mesh(M.geometry(), mat); m.receiveShadow = true; m.castShadow = full; m.visible = false; m.name = full ? 'town-full' : 'town-plain'; group.add(m); if (full) { const S = new Stuff(); for (const T of p.L) drawThings(S, T); if (S.n) { const o = new Mesh(S.geometry(), stuff); o.castShadow = o.receiveShadow = true; o.name = 'roof-things'; m.add(o); } } return m; };
  function* start(eye) { let n = 0; for (const p of P.values()) { p.far = make(p, false); p.far.visible = true; if (++n % 12 === 0) yield; } for (const p of P.values()) if (Math.hypot(p.x - eye.x, p.z - eye.z) < 150) { swap(p); if (++n % 3 === 0) yield; } }
  const swap = (p) => { p.full = make(p, true); p.full.visible = true; p.far.visible = false; for (const T of p.L) if (T.near) hide(T, true); };
  // take a building out of its patch, or put it back
  function hide(T, off) { const p = T.patch, r = p.at.get(T); T.hidden = off; if (!r || !p.full) return; const ix = p.full.geometry.index, a = ix.array; if (off) { T.kept ||= a.slice(r[0], r[1]); a.fill(0, r[0], r[1]); } else if (T.kept) { a.set(T.kept, r[0]); T.kept = null; } ix.addUpdateRange(r[0], r[1] - r[0]); ix.needsUpdate = true; }
  // one patch a call at most
  function update(eye, far = 300) { let best = null, e = far; for (const p of P.values()) { const d = Math.hypot(p.x - eye.x, p.z - eye.z); if (!p.full) { if (d < e) { e = d; best = p; } } else { const on = d < far + 60; if (p.full.visible !== on) { p.full.visible = on; p.far.visible = !on; } } } if (best) { swap(best); return true; } return false; }
  return { group, start, update, hide, patches: P };
}
