// The cliffs of Tang-e Chogan: one sheet of rock for each bank, from the wall's foot (OpenStreetMap, satellite picture) straight up to
// where the slope leans back, and on into the mountain (f148, f151, f153). On the N bank with the relief of face-map.js, on the S bank broken here into beds, buttresses, clefts,
// a jutting plinth at the foot; the great chimney between reliefs V and VI; the scar of the water channel that ran along the
// N cliff until the 1970s (today only). Where a relief hangs the rock is dressed back and left open: panel.js fits in there.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { groundY } from '../site.js';
import { build as rockMat } from './cliff-material.js';
import { n3, f3, h3, chunk } from './rock-form.js';
import { faceMap } from './face-map.js';
import { inHill } from '../fortress/plan.js';
import { steps as crag, X0 as CX0, X1 as CX1 } from './crag.js';
import { FOOT_N, FOOT_S, RELIEFS, CHANNEL, along, hollowAt, floorY, sm, mix, sat } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-cliffs', name: { fa: 'صخره‌های تنگ چوگان', en: 'Cliffs of Tang-e Chogan' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 640, d: 530, h: 80 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b101', 'f148', 'f151', 'f153', 'f156', 'f158'],
  budget: { tris: 380000 },
};

export { n3, f3 };

const APRON = { 1: 0.35, 2: 0.6, 3: 0.22, 4: 0.12, 5: 0.24, 6: 0.72 };   // how far the rock below a panel steps out for each metre down
const edgeAt = (E, v) => { let i = 0; while (i < E.length - 2 && E[i + 1][0] < v) i++; return mix(E[i][1], E[i + 1][1], sat((v - E[i][0]) / (E[i + 1][0] - E[i][0]))); };   // (a measured profile: plan.js, relief III)
// where a panel sits: its middle at the cliff's foot line, the ground's level there, its plane (metres out from the foot line; behind it the rock)
export function seat(r) {
  const t = along(r), gx = r.at[0] + r.n[0] * 3, gz = r.at[1] + r.n[1] * 3, base = groundY(gx, gz), y0 = base + r.sill, y1 = y0 + r.h + (r.over || 0), front = -0.05 * (r.sill + r.h / 2) - 0.2;
  const plane = front - r.back; return { r, t, base, y0, y1, front, plane, lean: r.lean || 0, out: (u) => plane + hollowAt(r, u) };
}

// in steps, so that index.js can rest between them
export function* steps(ctx = {}) {
  const G = new Group(), whole = ctx.era === 'complete', mats = ctx.rock || rockMat(), relief = ctx.relief || faceMap(); G.name = 'gorge-cliffs'; G.userData.open = {};
  for (const [name, FOOT, side, x0, x1] of [['n', FOOT_N, 1, 788, 1419], ['s', FOOT_S, -1, 872, 1419]]) {
    const S = [0]; for (let i = 1; i < FOOT.length; i++) S.push(S[i - 1] + Math.hypot(FOOT[i][0] - FOOT[i - 1][0], FOOT[i][1] - FOOT[i - 1][1]));
    const at = (s) => { let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const k = (s - S[i]) / (S[i + 1] - S[i]); return [mix(FOOT[i][0], FOOT[i + 1][0], k), mix(FOOT[i][1], FOOT[i + 1][1], k), mix(FOOT[i][2], FOOT[i + 1][2], k)]; };
    const sAt = (x) => { let i = 0; while (i < FOOT.length - 2 && FOOT[i + 1][0] < x) i++; return mix(S[i], S[i + 1], (x - FOOT[i][0]) / (FOOT[i + 1][0] - FOOT[i][0])); };
    // the panels of this bank: where along the cliff they begin and end
    const panels = RELIEFS.filter((r) => r.bank === name && !(whole && r.id > 6)).map((r) => { const q = seat(r); let best = 1e9, m = 0; for (let s = 0; s < S[S.length - 1]; s += 0.05) { const p = at(s), d = Math.hypot(p[0] - r.at[0], p[1] - r.at[1]); if (d < best) { best = d; m = s; } } return { ...q, s: m, a: m - r.w / 2 - (r.wide ? r.wide[0] : 0), b: m + r.w / 2 + (r.wide ? r.wide[1] : 0) }; });
    // columns: finer round the panels, one exactly at each edge
    const cols = []; { const edges = panels.flatMap((p) => [p.a, p.b]).sort((p, q) => p - q); let s = sAt(x0), e = 0; const end = sAt(x1); while (s < end) { cols.push(s); const nearP = panels.some((p) => s > p.a - 7 && s < p.b + 7); let n = s + (nearP ? 0.34 : s > sAt(1190) ? 1.3 : 0.6); if (e < edges.length && n > edges[e] - 0.12 && s < edges[e]) { n = edges[e]; e++; } s = n; } }
    const NW = 58, NS = 32, NR = NW + NS + 1, nc = cols.length, pos = new Float32Array(nc * NR * 3), A = [1, 1, 1, 1].map(() => new Float32Array(nc * NR)), col = new Float32Array(nc * NR * 3).fill(1), BP = new Float32Array(side > 0 ? nc * NR * 3 : 0); let time = performance.now();
    const chimney = name === 'n' ? sAt(1052.3) : -1e9, chan = name === 'n' && !whole ? [panels[0].a - 26, panels[3].b + 22] : null, rowOf = panels.map(() => [0, 0]);
    for (let i = 0; i < nc; i++) {
      const s = cols[i], [px, pz, top] = at(s), pa = at(s - 4), pb = at(s + 4), l = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); let nx = -(pb[1] - pa[1]) / l * side, nz = (pb[0] - pa[0]) / l * side;
      for (const p of panels) { const k = sm(5, 1.4, Math.max(p.a - s, s - p.b)); if (k > 0) { nx = mix(nx, p.r.n[0], k); nz = mix(nz, p.r.n[1], k); const m = Math.hypot(nx, nz); nx /= m; nz /= m; } }
      const base = groundY(px + nx * 3, pz + nz * 3), Hw = Math.max(1.5, top);
      const cleft = (side > 0 ? 0.5 : 1) * 2.6 * Math.pow(1 - Math.abs(n3(s / 13, 4.7, side) * 2 - 1), 7) + 0.9 * Math.pow(1 - Math.abs(n3(s / 4.3, 9.1, side) * 2 - 1), 8), plinth = 0.5 + 1.3 * sm(0.35, 0.7, f3(s / 9, 2.2, side, 2)), chim = 4.2 * Math.exp(-(((s - chimney) / 0.95) ** 2));
      for (let j = 0; j < NR; j++) {
        let x, y, z, ao = 1, k = 0; const o = (i * NR + j);
        if (j <= NW) {
          let v = mix(-1.3, Hw, j / NW), near = 0, target = 0, edged = 0;
          for (let q = 0; q < panels.length; q++) {   // rows drawn to the panel's lower and upper edge
            const p = panels[q], w = sm(5, 0.2, Math.max(p.a - s, s - p.b)); if (w <= 0) continue;
            const Hc = at(p.s)[2], j0 = Math.round((p.r.sill + 1.3) / (Hc + 1.3) * NW), j1 = Math.round((p.r.sill + p.y1 - p.y0 + 1.3) / (Hc + 1.3) * NW), a = p.y0 - base, b = p.y1 - base; rowOf[q] = [j0, j1];
            v = mix(v, j <= j0 ? mix(-1.3, a, j / j0) : j <= j1 ? mix(a, b, (j - j0) / (j1 - j0)) : mix(b, Math.max(Hw, b + 1.5), (j - j1) / (NW - j1)), w);
          }
          y = base + v; const t = sat(v / Hw);
          for (const p of panels) {
            const ds = Math.max(p.a - s, s - p.b, 0), dy = Math.max(p.y0 - y, y - p.y1, 0), d = Math.hypot(ds, dy * 0.8); const far = p.r.edge ? 5 : 3.4, by = p.r.edge ? 0.9 : 0.25, w = sm(far, by, d) || (y < p.y0 && ds < far ? sm(far, by, ds) : 0); if (w <= near) continue;
            const e = sat((y - p.y0) / p.r.h), below = Math.max(0, p.y0 - y), over = Math.max(0, y - p.y1);
            near = w; edged = p.r.edge ? 0.75 * sm(0.2, 1.6, d) : 0; target = p.plane + (p.r.edge ? edgeAt(p.r.edge, y - p.y0) : p.r.back * mix(0.12, 1, Math.pow(e, 0.7)) + APRON[p.r.id] * below + 0.35 * sm(0, 1.2, over) - 0.07 * over);
          }
          const lean = -3.3 * Math.pow(t, 1.35); let out = lean + plinth * sm(3.8, 1.2, v) - (side > 0 ? 0 : cleft) * sm(0, 4, v) * (1 - near) - chim * sm(1.4, 5, v) * (1 - near * 0.4);
          const bed = y - 0.32 * px * side, lay = bed / 3.1 + (f3(px * 0.06, y * 0.06, pz * 0.06, 2) - 0.5) * 0.9, fl = lay - Math.floor(lay);
          const F = side > 0, rough = F ? relief.height(s, y, 0.4) : (f3(px * 0.15, y * 0.15, pz * 0.15, 2) - 0.5) * 2.4 + chunk(px, y, pz, 3.4) * 1.15 + chunk(px + 7, y, pz, 1.25) * 0.42 + (fl * fl * 0.95 - 0.3) * (0.4 + 0.9 * h3(Math.floor(lay), 3, 1));
          const small = (f3(px * 0.7, y * 0.7, pz * 0.7, 2) - 0.5) * (0.35 + 0.9 * sm(0.4, 2.2, Math.max(0, (target ? 1 : 0) * (panels.reduce((m, p) => Math.min(m, Math.hypot(Math.max(p.a - s, s - p.b, 0), Math.max(p.y0 - y, y - p.y1, 0))), 99)))));
          out = mix(out + rough * sm(-0.6, 1.4, v), target + small * sm(0, 1, 1.1 - near + 0.35) + rough * edged, near);
          if (chan && s > chan[0] && s < chan[1]) {   // the old channel's bed: a flat shelf cut in, the rock over it hollowed, broken off in places
            const c = floorY(px) + CHANNEL, g = sm(-0.32, -0.12, y - c) * sm(0.75, 0.3, y - c), lost = sm(0.38, 0.5, n3(s / 7, 1.3, 5)); out -= 0.6 * g * lost * (1 - 0.8 * sm(0.3, 0.9, near) * (panels.some((p) => s > p.a && s < p.b && c > p.y0 - 0.3 && c < p.y1) ? 1 : 0));
          }
          if (j === 0) out += 0.6; x = px + nx * out; z = pz + nz * out; k = near;
          ao = sat(0.84 + Math.max(-2, Math.min(2, rough)) * 0.09 - (cleft + chim) * 0.12 + 0.12 * t) * mix(0.72, 1, sm(-0.4, 2, v)); for (const p of panels) if (s > p.a - 0.3 && s < p.b + 0.3 && y > p.y1) ao *= mix(0.62, 1, sm(0, 1.6, y - p.y1));
          A[1][o] = F ? y : bed; if (F) ao = mix(sat(1 - chim * 0.16) * mix(0.72, 1, sm(-0.4, 2, v)), ao, near); if (F) BP.set([px + nx * lean, y, pz + nz * lean], o * 3);
        } else {   // on up the slope
          const e = (j - NW) / NS, d = 3.3 + (side > 0 ? 11 : 27) * Math.pow(e, 1.25); x = px - nx * d; z = pz - nz * d; const field = groundY(x, z);
          const bed = field - 0.28 * x * side, lay = bed / 3.1 + (f3(x * 0.06, field * 0.06, z * 0.06, 2) - 0.5) * 0.9, fl = lay - Math.floor(lay);
          const r = (f3(x * 0.14, field * 0.14, z * 0.14, 3) - 0.5) * 4.2 + (f3(x * 0.6, field * 0.6, z * 0.6, 2) - 0.5) * 1.3 + (fl < 0.8 ? fl / 0.8 : (1 - fl) / 0.2) * 1.5 - 0.7, prev = (o - 1) * 3 + 1;
          const hill = side < 0 && inHill(x, z) ? sm(882, 900, x) * sm(1004, 985, x) : 0;   // (the fortress's hill: crag.js)
          y = field + (hill > 0.5 ? Math.max(0.12, r * 0.4 + 0.35) : r * mix(1, 0.4, hill) * sm(1.02, 0.8, e) * sm(0, 0.12, e) + 0.35) - 3 * sm(hill > 0.5 ? 0.84 : 0.9, 1, e); y = mix(Math.max(y, pos[(i * NR + NW) * 3 + 1] - 0.3), y, sm(0.05, 0.3, e)); if (e < 0.8) y = Math.max(y, pos[prev] - 0.35);
          ao = sat(0.86 + r * 0.07); A[1][o] = bed;
          if (side > 0) { const yb = Math.max(field, BP[prev] + 0.02); BP.set([x, yb, z], o * 3); const k = relief.height(s, yb, 0.4) - 6 * sm(0.72, 1, e); x += nx * k * 0.92; z += nz * k * 0.92; y = yb + k * 0.38; ao = 1; A[1][o] = yb; }
        }
        y -= 3.2 * (1 - Math.min(side > 0 ? sm(x0, x0 + 12, px) : sm(879, 881.5, px), sm(1419, 1408, px))) * sat((y - base) / 2);   // at its two ends the sheet sinks into the ground
        pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; A[0][o] = s * side; A[2][o] = (side > 0 ? k * k * k : k) * 0.35; A[3][o] = ao;
      }
      if (performance.now() - time > 7) { yield; time = performance.now(); }
    }
    // the faces, but for the openings the panels fill
    const hole = panels.map((p, q) => ({ p, c0: cols.indexOf(p.a), c1: cols.indexOf(p.b), r0: rowOf[q][0], r1: rowOf[q][1] })).filter((h) => !(whole && h.p.r.id > 3)), idx = [];   // (in the year 270 reliefs IV, V and VI are not cut yet: the rock stays whole there, only calmer, under the sheets relief-4-rock.js to relief-6-rock.js lay on it)
    if (whole) for (const p of panels) if (p.r.id > 3) G.userData.bare = { ...G.userData.bare, [p.r.id]: p };
    for (let i = 0; i < nc - 1; i++) for (let j = 0; j < NR - 1; j++) {
      if (side < 0 && j >= NW && at(cols[i])[0] > CX0 + 7 && at(cols[i])[0] < CX1 - 7) continue;   // (there the crag goes on up)
      if (hole.some((h) => i >= h.c0 && i < h.c1 && j >= h.r0 && j < h.r1)) continue; const a = i * NR + j, b = a + NR; side > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); ['aS', 'aB', 'aK', 'aO'].forEach((k, i) => g.setAttribute(k, new Float32BufferAttribute(A[i], 1)));
    yield; g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals(); yield;
    if (side > 0) {   // the mean face's normals, but round the panels, where the shape itself counts: the slopes of the rest come from the relief's picture
      const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(BP, 3)); q.setIndex(g.index); q.computeVertexNormals(); yield; const a = g.attributes.normal, b = q.attributes.normal; g.setAttribute('aG', a.clone()); for (let i = 0; i < a.count; i++) { const k = A[2][i] / 0.35, x = mix(b.getX(i), a.getX(i), k), y = mix(b.getY(i), a.getY(i), k), z = mix(b.getZ(i), a.getZ(i), k), l = Math.hypot(x, y, z) || 1; a.setXYZ(i, x / l, y / l, z / l); }
    }
    const m = new Mesh(g, side > 0 && ctx.faceRock ? ctx.faceRock : mats); m.name = 'gorge-cliff-' + name; m.castShadow = m.receiveShadow = true; G.add(m);
    // each opening's rim, as panel.js wants it: points of the rock's edge with their place on the panel
    for (const h of hole) {
      const pt = (i, j) => { const o = (i * NR + j) * 3; return { p: [pos[o], pos[o + 1], pos[o + 2]], u: Math.max(-h.p.r.w / 2, Math.min(h.p.r.w / 2, cols[i] - h.p.s)), y: pos[o + 1], s: cols[i] * side }; }, rim = { bottom: [], top: [], west: [], east: [] };
      for (let i = h.c0; i <= h.c1; i++) { rim.bottom.push(pt(i, h.r0)); rim.top.push(pt(i, h.r1)); } for (let j = h.r0; j <= h.r1; j++) { rim.west.push(pt(h.c0, j)); rim.east.push(pt(h.c1, j)); }
      G.userData.open[h.p.r.id] = { ...h.p, rim, cliff: g };
    }
    if (side < 0) { const rim = []; for (let i = 0; i < nc; i++) { const f = at(cols[i]), o = (i * NR + NW) * 3; if (f[0] > CX0 && f[0] < CX1) rim.push({ s: cols[i], p: [pos[o], pos[o + 1], pos[o + 2]], foot: [f[0], f[1]] }); } G.add(yield* crag({ rock: mats }, rim)); }   // over the wall by the road: the river face of the fortress's hill
    yield;
  }
  return G;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }   // all at once
