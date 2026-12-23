// The three enclosures of Dur-Untash: the ring wall round the ziggurat's courts, the wall of the holy quarter (temenos) with
// its towers and gates, and the outer wall of the city. Lines and gates from the site plan (plan.js); today's ring wall is
// 2.65 m over the court (measured, r51), the temenos stands as plastered stumps; the finished heights are inferred.
import { Mason, M } from './mason.js';
import { inHollow } from './land.js';
import { worn } from './worn.js';
import { flight } from './ziggurat-today.js';
import { place } from './footing.js';
import { RING, RING_GATES, TEMENOS, TEMENOS_GATES, OUTER, OUTER_GATES, INNER, EDGE, BLOCK, OUTWORKS, TRACK, crossing, nearest } from './plan.js';
import { lamp } from './lamps.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/enclosures', name: { fa: 'سه حصار دورانتاش', en: 'The three enclosure walls' }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 1221, d: 978, h: 9 }, sources: ['NOTES.md#plan', 'NOTES.md#walls'], budget: { tris: 220000 },
};

// the bank of earth that wind and rain heap against the foot of a wall: along x from x0 to x1, against the plane z (facing g), `out` wide at the ground
function earth(m, x0, x1, z, g, ground, out, o = {}) {   // (`taper`: thins out to nothing at both ends, for a tower that stands alone)
  const n = Math.max(1, Math.round((x1 - x0) / 1.6)), N = [0, 0.86, g * 0.51], q = m.quiet;
  const P = (x) => { const [wx, wz] = m.world(x, z), k = 0.5 + 0.5 * Math.sin(wx * 0.9 + wz * 0.7) * Math.sin(wx * 0.31 - wz * 0.43 + 1), t = Math.min(1, 0.02 + Math.min(x - x0, x1 - x) / 1.4), e = z + g * (o.taper ? t : 1) * (out + 0.35 + 0.5 * k); return [[x, ground(wx, wz) + (o.taper ? t : 1) * (0.14 + 0.26 * k), z - g * 0.05], [x, ground(...m.world(x, e)) - 0.05, e]]; };
  m.quiet = true;
  for (let i = 0; i < n; i++) { const [a, b] = P(x0 + (x1 - x0) * i / n), [c, d] = P(x0 + (x1 - x0) * (i + 1) / n), p = g > 0 ? [b, d, c, a] : [d, b, a, c]; m.quad(p, [N, N, N, N], p.map((v) => [v[0], v[2]]), { mat: M.mud, foot: -99, ao: 1 }); }
  m.quiet = q;
}
// a wall along a line of points with its gates; o: { t, foot(x, z), top(x, z), base, closed, butt: every m, cren, piece }
export function along(m, line, gates, o) {
  const n = o.closed ? line.length : line.length - 1, cuts = gates.map((g) => ({ g, e: nearest(line, g.at[0], g.at[1], o.closed) }));
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, deg = Math.atan2(uz, ux) * 180 / Math.PI;
    const mine = cuts.map((c) => ({ ...c, s: (c.e.x - a[0]) * ux + (c.e.z - a[1]) * uz, off: Math.abs((c.e.x - a[0]) * uz - (c.e.z - a[1]) * ux) })).filter((c) => c.e.i === i || (c.off < 0.8 && c.s > -c.g.w / 2 && c.s < L + c.g.w / 2)).sort((p, q) => p.s - q.s);   // (a gate at a bend opens both stretches)
    const bend = (p, q, r) => { if (!p || !r) return 0; let d = Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.tan(Math.min(1.3, Math.abs(d)) / 2) * o.t / 2; };
    const e0 = bend(o.closed || i ? line[(i - 1 + line.length) % line.length] : null, a, b), e1 = bend(a, b, o.closed || i + 2 < line.length ? line[(i + 2) % line.length] : null);
    const spans = []; let s = -e0; for (const c of mine) { spans.push([s, c.s - c.g.w / 2]); s = c.s + c.g.w / 2; } spans.push([s, L + e1]);
    for (const [s0, s1] of spans) {
      const k = Math.max(1, Math.round((s1 - s0) / (o.piece ?? 14)));
      for (let j = 0; j < k; j++) {
        const p = s0 + (s1 - s0) * j / k, q = s0 + (s1 - s0) * (j + 1) / k; if (q - p < 0.05) continue; const cx = a[0] + ux * (p + q) / 2, cz = a[1] + uz * (p + q) / 2, len = q - p, F = o.span ? [-0.5, -0.25, 0, 0.25, 0.5].map((u) => o.foot(cx + ux * len * u, cz + uz * len * u)) : [o.foot(cx, cz)], f = Math.min(...F); m.at(cx, cz, deg);   // (`span`: on uneven ground a piece stands on its lowest point and is as high as the wall over its highest)
        const h = o.top(cx, cz, Math.max(...F)); if (h == null) { m.back(); continue; }
        if (o.worn) { const t = o.t / 2, pad = (j === 0 ? 0 : 1), end = (j === k - 1 ? 0 : 1); worn(m, [-len / 2, -t, len / 2, t], { base: f - 1.2, foot: f, h, step: o.t > 3 ? 1.1 : 1.6, bite: o.t > 3 && !o.neat?.(cx, cz) ? 0.34 : 0, neat: o.neat?.(cx, cz), hAt: o.hAt, solid: (x, z) => Math.abs(z) < t && x > -len / 2 - pad && x < len / 2 + end, W: pad ? [] : undefined, E: end ? [] : undefined }); }
        else if (o.rag) m.rag(-len / 2, len / 2, f - 1.2, h, -o.t / 2, o.t / 2, { along: 'x', piece: o.rag, amp: o.amp ?? 0.15, lamp: o.lamp ?? 0 });
        else { m.box(-len / 2, len / 2, f - 1.2, h, -o.t / 2, o.t / 2, { faces: 'NSEWt', foot: f, lamp: o.lamp ?? 0 }); if (o.earth) for (const g of [-1, 1]) earth(m, -len / 2, len / 2, g * o.t / 2, g, o.earth, 0.3); if (o.cren) m.crenels(-len / 2, len / 2, h, -o.t / 2, o.t / 2, { pitch: o.pitch ?? 1.4, edges: o.edges ?? 'NS' }); }
        if (o.butt && len > (o.bw ?? 2.6)) { const c = Math.max(1, Math.round(len / o.butt)); for (let u = 0; u < c; u++) { const x = -len / 2 + (u + 0.5) * len / c, w = (o.bw ?? 2.6) / 2, d = o.bd ?? 0.4; for (const g of o.both === false ? [o.side ?? 1] : [-1, 1]) if (o.bare?.(...m.world(x, g * (o.t / 2 + d)))) continue; else if (o.worn) worn(m, g > 0 ? [x - w, o.t / 2 - 0.4, x + w, o.t / 2 + d] : [x - w, -o.t / 2 - d, x + w, -o.t / 2 + 0.4], { base: f - 1.2, foot: f, h: h + 0.05, hAt: o.hAt && ((X, Z) => o.hAt(X, Z) + 0.05), neat: o.neat?.(cx, cz) }); else m.box(x - w, x + w, f - 1.2, h - (o.rag ? 0.1 : 0.004), g > 0 ? o.t / 2 : -o.t / 2 - d, g > 0 ? o.t / 2 + d : -o.t / 2, { faces: g > 0 ? 'SEWt' : 'NEWt', foot: f, lamp: o.lamp ?? 0 }), o.earth && earth(m, x - w - 0.3, x + w + 0.3, g * (o.t / 2 + d), g, o.earth, 0.3, { taper: true }); } }
        m.back();
      }
    }
    for (const c of mine) { if (c.e.i !== i) continue; const f = o.foot(c.e.x, c.e.z); m.at(c.e.x, c.e.z, deg); o.gate?.(c.g, f, m); m.back(); }
  }
}

export function makeEnclosures(c) {
  const { feet, L, brick, era } = c, now = era === 'today', m = new Mason(feet, 77), far = new Mason(feet, 78); m.mat = far.mat = M.plaster;
  const lvl = (x, z) => L.level(x, z), ground = (x, z) => L.height(x, z);
  // a gate: two towers and, whole, the passage's lintel. In its own frame: x along the wall, z out of it
  const gate = (H, D, dh) => (g, f, k) => {
    const w = g.w / 2;
    if (g.at && RING_GATES.includes(g) && !g.room) { const [ox, oz] = place(k.f, 0, 6.5), out = inHollow(ox, oz) ? -1 : 1, y1 = L.land(...place(k.f, 0, 1.4 * out)); k.at(0, 0, out > 0 ? 180 : 0); flight(k, 4.4, -0.05, 0, y1, w, 9, 0, { base: -0.1, faces: 'WNSt' }); k.back(); }   // down from the plain to the court
    if (g.bare) return;   // (a building stands in the gap)
    if (!g.tower) { if (!now) if (g.room) { k.box(-w - 0.2, w + 0.2, 2.75, 3.0, -D / 2 - 0.05, D / 2 + 0.05, { mat: M.wood, faces: 'NSEWu', solid: false, ao: 0.8 }); k.lintel(-w, w, 3.0, 4.7, -D / 2, D / 2, false); } else k.lintel(-w, w, f + 4.1, f + H, -D / 2, D / 2, true); return; }
    const T = g.tower, d = g.deep ? g.deep / 2 : D / 2 + T * 0.34; k.at(0, g.off ?? 0, 0);
    for (const s of [-1, 1]) { const x0 = s > 0 ? w : -w - T, x1 = s > 0 ? w + T : -w; if (now && H < 2) worn(k, [x0, -d, x1, d], { base: f - 1, foot: f, h: f + H + 0.35 }); else if (now) k.rag(x0, x1, f - 1, f + 1.9, -d, d, { piece: 3, amp: 0.2 }); else { k.box(x0, x1, f - 1, f + H + 1.6, -d, d, { foot: f, lamp: 0.8 }); for (const z of [-1, 1]) for (const x of [0.27, 0.73]) k.box(x0 + T * x - T * 0.09, x0 + T * x + T * 0.09, f - 1, f + H + 1.2, z > 0 ? d : -d - 0.3, z > 0 ? d + 0.3 : -d, { faces: z > 0 ? 'SEWt' : 'NEWt', foot: f, lamp: 0.8 }); k.crenels(x0, x1, f + H + 1.6, -d, d, { pitch: 1.2 }); if (H > 6) for (const z of [-1, 1]) earth(k, x0 - 0.2, x1 + 0.2, z * d, z, ground, 0.6, { taper: true }); } }
    if (!now) { k.lintel(-w, w, f + dh, f + H + 0.8, -D / 2, D / 2, true, { mat: M.brick }); for (const z of [-1, 1]) k.box(-w, w, f + dh + 0.7, f + dh + 1.6, z > 0 ? D / 2 : -D / 2 - 0.05, z > 0 ? D / 2 + 0.05 : -D / 2, { mat: M.plaque, faces: 'NSEWtu', solid: false }); k.crenels(-w, w, f + H + 0.8, -D / 2, D / 2, { pitch: 1.2, solid: false }); }
    k.back();
  };
  const crumble = (x, z) => 0.25 + 0.55 * Math.sin(x * 0.083 + z * 0.061) * Math.sin(z * 0.117 - x * 0.031 + 1.3) + 0.35 * Math.sin(x * 0.27 + z * 0.23);   // restored to one height on the south-west (r51), broken down elsewhere (w36)
  // the ring wall: its foot at the court; the plain outside comes up to within a metre of its top today
  // (today its broken length lies under a coat of mud and straw: a rounded back that rises and falls, f73, r27)
  const ringTop = (x, z) => (2.6 - (z > 30 ? 0.1 : 1.5) * Math.max(0, crumble(x, z))) / 0.93;
  along(m, RING, RING_GATES, { t: 2.2, bare: (x, z) => z > 73 && x > BLOCK.x0 && x < BLOCK.x1, foot: () => 0, top: (x, z) => (now ? ringTop(x, z) : 4.7), hAt: ringTop, neat: () => now, worn: now, base: 0, butt: 6.4, bw: 3.0, bd: 0.4, cren: !now, lamp: now ? 0 : 0.45, piece: now ? 12.8 : 13, gate: gate(now ? 2.4 : 5.6, 2.2, 4.2) });
  // the south-west stretch is as thick again, with an open bay and rooms on both sides, all closed behind: benches along their walls
  { const z0 = 73.5, z1 = BLOCK.z1 + 0.4, R = RING_GATES.filter((g) => g.at[1] > 72 && g.at[0] > BLOCK.x0 && g.at[0] < BLOCK.x1).map((g) => (g.room ? [...g.room, g.id] : [g.at[0] - g.w / 2, g.at[0] + g.w / 2])).sort((a, b) => a[0] - b[0]), H = now ? 2.45 : 4.7;
    const solid = (x, z) => x > BLOCK.x0 && x < BLOCK.x1 && z > 71.4 && z < z1 && !R.some(([a, b, room]) => x > a && x < b && (!room || z < 76.2));
    const mass = (a, b, c, d) => (now ? worn(m, [a, c === z0 ? c - 1.2 : c, b, d], { base: -0.4, foot: 0, h: H / 0.93, neat: true, step: 1.4, solid }) : m.box(a, b, -0.4, H, c, d, { faces: 'EWSNt', lamp: 0.3 })); let x = BLOCK.x0;
    for (const [a, b, room] of R) { mass(x, a, z0, z1); x = b; if (!room) { if (!now) m.lintel(a, b, 4.1, H, z0, z1, true); continue; }
      mass(a, b, 76.2, z1); m.box(a, b, -0.4, 0.01, z0 - 2.2, 76.2, { faces: 't', mat: M.pave }); if (!now) { const q2 = m.quiet; m.quiet = true; m.box(a, b, 0, 0.016, z0 + 0.3, 76.2, { faces: 't', mat: M.pave, ao: 0.55 }); m.quiet = q2; } m.box(a, b, 0, 0.45, 75.7, 76.2, { mat: now ? M.brick : M.gypsum, faces: 'NEWt', ao: now ? 1 : 0.55 }); if (room === 'bay') m.box(a, b, 0, 0.22, 75.2, 75.7, { mat: M.brick, faces: 'Nt', ao: now ? 1 : 0.55 }); else m.box(a, a + 0.5, 0, 0.45, z0, 75.7, { mat: now ? M.brick : M.gypsum, faces: 'NEWt', ao: now ? 1 : 0.55 });
      if (!now) { const q = m.quiet; m.quiet = true; m.box(a, b, 3.6, 3.7, z0, 76.2, { faces: 'u', mat: M.reed, ao: 0.4 }); { const W = { mat: M.gypsum, ao: 0.46, lamp: 0.5, foot: 0 }; m.box(a, b, 0, 3.6, 76.12, 76.3, { faces: 'N', ...W }); m.box(a - 0.1, a + 0.07, 0, 3.6, z0 + 0.4, 76.2, { faces: 'E', ...W }); m.box(b - 0.07, b + 0.1, 0, 3.6, z0 + 0.4, 76.2, { faces: 'W', ...W }); } m.box(a, b, H - 0.02, H, z0, 76.2, { faces: 't' }); lamp(m, a + (b - a) * 0.3, 76.12, 180); lamp(m, a + (b - a) * 0.75, 76.12, 180); m.box(a, b, 3.6, H, z0 - 0.02, z0, { faces: 'N' }); m.quiet = q; } }
    mass(x, BLOCK.x1, z0, z1); if (!now) m.crenels(BLOCK.x0, BLOCK.x1, H, z0, z1, { pitch: 1.4, edges: 'S', solid: false }); }
  // the temenos: bays of 9 m between small towers on its outer face, thickest on the south-east
  const lost = (x, z) => (x > 152 && z > 66) || (z > 160 && ((x > -150 && x < -81) || (x > -38 && x < -23))) || (x < -219 && z > 88 && z < 109);
  // today the visitors' way goes through a gap cut in the stump; the stretches beside it are coated smooth, level, with square ends (photo r28)
  const way = now ? [TEMENOS, INNER].map((l, k) => ({ id: 'way', at: crossing(TRACK, l), w: k ? 4.6 : 4, bare: true })) : [], neat = (x, z) => now && Math.hypot(x - way[0].at[0], z - way[0].at[1]) < 30;
  along(m, TEMENOS, [...TEMENOS_GATES, ...way.slice(0, 1)], { closed: true, neat, t: 4.4, foot: lvl, top: (x, z, f) => (now ? (lost(x, z) ? null : f + 1.0 + (x > 150 ? 0.35 : 0)) : f + 7.2), butt: 21, bw: 5, bd: 2.4, both: false, side: -1, worn: now, cren: !now, earth: !now && ground, piece: 14, gate: gate(now ? 1.2 : 7.2, 4.4, 4.0) });
  // the thinner wall inside its south-east stretch, open on the way in by the tower of Nur-kiprat
  along(m, INNER, way.slice(1), { neat, t: 1.2, foot: lvl, top: (x, z, f) => (z > -46 && z < -39 ? null : f + (now ? 0.55 : 3.2)), worn: now, piece: 12 });
  for (const l of EDGE) along(m, l, [], { t: 0.9, foot: lvl, top: (x, z, f) => f + (now ? 0.42 : 1.1), worn: now, piece: 7 });   // (what it was is not known; a low wall that holds back the plain is taken here)
  for (const [x, a, b, t] of OUTWORKS) { m.at(x, (a + b) / 2, 90); const f = lvl(x, (a + b) / 2), l = (b - a) / 2; if (now) worn(m, [-l, -t / 2, l, t / 2], { base: f - 1.2, foot: f, h: f + 0.8, step: 1.4 }); else { m.box(-l, l, f - 1.2, f + 3.6, -t / 2, t / 2, { foot: f, lamp: 0.5 }); m.crenels(-l, l, f + 3.6, -t / 2, t / 2, { pitch: 1.3 }); } m.back(); }
  c.lamps?.push(...(m.lamps || []));
  const near = m.mesh(brick, 'enclosures');
  if (!now) {   // the outer wall whole; today it is a bank of the land itself (land.js)
    along(far, OUTER, OUTER_GATES, { closed: true, t: 5, foot: lvl, top: (x, z, f) => f + 7.5, butt: 24, bw: 6, bd: 1.6, both: false, cren: true, earth: ground, pitch: 2.1, piece: 12, span: true, gate: gate(8, 5, 4.6) });
    near.add(far.mesh(brick, 'outer-wall'));
  }
  return near;
}
export function build() { return makeEnclosures(solo('complete')); }
