// The Apadana's columns (part 3, step 3), terrace frame, handed back in the site frame.
//
// From the report's table and photographs (PLAN.md "Part 3"):
//  - the hall's bases: a square two-stepped plinth and a discoid torus (1.555 m); the porticoes' bases: a round
//    plinth, a bell carved in leaves (richer on the east) and a torus (1.49-1.515 m);
//  - the shafts: 48 flutes with sharp arrises, ~1.6 m across at the foot, a slight taper, built of drums 1-2.3 m high
//    whose joints show; the hall's and the north portico's 9.67-9.87 m under the composite capital (a ring, the
//    calyx of drooping leaves, the bell of rising leaves, the tall block with paired volutes), the east and west
//    porticoes' 15.6 m straight up to the beasts;
//  - today: every base in its place (some lost to the plinth or the foundation), the thirteen standing columns and a
//    short shaft as they stand (apadana-plan.js STANDING), the broken tops fresh and honey-coloured, a few drums and
//    capital pieces lying where they fell or gathered beside the paths.
// Near and far detail: each standing column a LOD (fluted, 160 segments, the capital carved at 288 x 2.5 cm within
// 45 m, at 112 x 5 cm to 140 m; plain 24 beyond); the bases instanced by kind.
import { Mesh, Group, LOD, InstancedMesh, BufferGeometry, Float32BufferAttribute, BoxGeometry, CylinderGeometry, Object3D, MeshBasicMaterial, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { APA, ORDER, STANDING, at, floorY, courtY, columnPlaces, rnd } from './apadana-plan.js';
import { brokenStone } from './broken-stone.js';
import { apaMaterial } from './apadana-stone.js';
import { BLUE, RED, capitalBands, columnPaint } from './column-paint.js';
import { sculpt } from './gate-sculpt.js';
import { laid, underRoof } from './roofs.js';
import { bullUnit, griffinUnit, SADDLE, UNIT_BOUNDS } from './apadana-capital.js';
import { whole } from './slices.js';

// ------------------------------------------------------------------ geometry
// a turned solid from rings [y, r]; n flutes (concave) or tongues (convex) of depth(k); k: broken-face flag per ring;
// jag(a): a drop of the top ring by angle (a broken top)
function lathe(rings, { segs = 96, n = 0, depth = () => 0, shape = 'flute', k = () => 0, jag = null, cap = false } = {}) {
  const pos = [], ak = [], idx = [];
  const R = (i, a) => {
    const [, r] = rings[i], d = depth(i);
    if (!n || !d) return r;
    const f = (a / (Math.PI * 2)) * n, t = f - Math.floor(f);
    if (shape === 'flute') return r - d * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
    return r + d * (Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) - 0.6);
  };
  for (let i = 0; i < rings.length; i++) for (let s = 0; s <= segs; s++) {
    const a = (s / segs) * Math.PI * 2, r = R(i, a);
    const y = rings[i][0] - (jag && i === rings.length - 1 ? jag(a) : 0);
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); ak.push(k(i));
  }
  const W = segs + 1;
  for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < segs; s++) { const a = i * W + s, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (cap) {   // a broken top: a rough cap over the last ring, honey-coloured
    const c0 = pos.length / 3, top = rings[rings.length - 1][0], base = (rings.length - 1) * W;
    pos.push(0, top - (jag ? jag(-1) : 0), 0); ak.push(1);
    for (let s = 0; s < segs; s++) {
      // a copy of the rim marked broken so the cap shades as a break
      const i0 = base + s, i1 = base + s + 1;
      const v0 = pos.length / 3; pos.push(pos[i0 * 3], pos[i0 * 3 + 1], pos[i0 * 3 + 2], pos[i1 * 3], pos[i1 * 3 + 1], pos[i1 * 3 + 2]); ak.push(1, 1);
      idx.push(c0, v0 + 1, v0);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new Float32BufferAttribute(ak, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
const prof = (pts, steps = 4) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ya, ra] = pts[i], [yb, rb] = pts[i + 1]; for (let s = 0; s < steps; s++) { const t = s / steps, e = t * t * (3 - 2 * t); out.push([ya + (yb - ya) * t, ra + (rb - ra) * (pts[i][2] === 'c' ? e : t)]); } } out.push(pts[pts.length - 1].slice(0, 2)); return out; };
const box = (w, h, d, x, y, z, broken = 0) => { const g = new BoxGeometry(w, h, d).toNonIndexed(); g.deleteAttribute('uv'); g.translate(x, y, z); g.setAttribute('aK', new Float32BufferAttribute(new Array(g.attributes.position.count).fill(broken), 1)); return g; };
const merge = (gs) => mergeGeometries(gs.map((g) => { if (g.index) g = g.toNonIndexed(); if (g.attributes.uv) g.deleteAttribute('uv'); return g; }));

// a base: 'hall' (square two-stepped plinth, torus), 'bell' (round plinth, bell of leaves, torus); state: 'full',
// 'plinth' (the torus lost), 'stump' (only the lowest part); rich: the east portico's finer bell
function baseGeo(kind, state = 'full', rich = false, near = true) {
  const gs = [], segs = near ? 72 : 20;
  if (kind === 'hall') {
    gs.push(box(2.46, 0.5, 2.46, 0, 0.25, 0), box(2.12, 0.46, 2.12, 0, 0.73, 0));
    if (state === 'full') { gs.push(lathe(prof([[0.96, 0.9], [1.0, 0.98, 'c'], [1.22, 1.02, 'c'], [1.42, 0.96, 'c'], [1.48, 0.86], [1.555, 0.84]], 4), { segs })); }
  } else {
    gs.push(lathe([[0, 1.2], [0.14, 1.2], [0.14, 1.16]], { segs }));
    if (state !== 'stump') {
      gs.push(lathe(prof([[0.14, 1.16], [0.3, 1.13, 'c'], [0.7, 1.04, 'c'], [1.04, 0.9], [1.1, 0.86]], 4), { segs, n: near ? (rich ? 40 : 28) : 0, depth: (k) => (k > 0 && k < 15 ? (rich ? 0.05 : 0.04) : 0), shape: 'tongue' }));
      if (state === 'full') gs.push(lathe(prof([[1.1, 0.84], [1.15, 0.9, 'c'], [1.3, 0.93, 'c'], [1.44, 0.88, 'c'], [1.5, 0.82]], 3), { segs }));
    }
  }
  return merge(gs);
}

// ------------------------------------------------------------------ the carved tops, worn as they are today
// a small value noise (3D, smooth) for the wear
const hsh = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t, c = (i, j, k) => hsh(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.7, y * 4.7, z * 4.7) * 0.15;
const sst = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// a turned body whose radius is any function of (height, angle), from y0 up to a ragged top: rows every dy, segs
// round; R(y, a) -> [radius, broken 0..1]. top(a): the ragged top's height (a break, honey); indexed, smooth normals.
const carvedTurn = whole(function* carvedTurn(y0, top, segs, dy, R, whole = false) {
  let yMax = 0; for (let s = 0; s < segs; s++) yMax = Math.max(yMax, top((s / segs) * Math.PI * 2));
  const rows = Math.max(2, Math.ceil((yMax - y0) / dy)), W = segs + 1, pos = [], ak = [], idx = [];
  for (let i = 0; i <= rows; i++) for (let s = 0; s <= segs; s++) { if (s === 0 && i % 16 === 15) yield;
    const a = (s / segs) * Math.PI * 2, yt = top(a), y = Math.min(y0 + (i / rows) * (yMax - y0), yt);
    const [r, k] = R(y, a); const brk = whole ? 0 : sst(yt - 0.12, yt, y + 1e-4) * (i === rows ? 1 : 0.6);
    // at the break the body thins a little, torn
    const rr = r * (1 - 0.06 * brk);
    pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); ak.push(Math.max(k, brk));
  }
  for (let i = 0; i < rows; i++) for (let s = 0; s < segs; s++) { const a = i * W + s, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  // the break: a rough fan over the top ring, its middle a little lower (or a peak left standing)
  const c0 = pos.length / 3, base = rows * W;
  let ym = 0; for (let s = 0; s < segs; s++) ym += pos[(base + s) * 3 + 1]; ym /= segs;
  pos.push(0, ym - (whole ? 0 : 0.08), 0); ak.push(whole ? 0 : 1);
  for (let s = 0; s < segs; s++) idx.push(c0, base + s + 1, base + s);
  yield;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new Float32BufferAttribute(ak, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
});

// the radius of the composite capital (hall, north portico) at c metres over the shaft's head, angle a; rs the
// shaft's head radius. From photographs of the standing capitals (cm-08, cm-12, cm-14, cm-15, lv capital4): the
// drooping bell hardly wider than the shaft (1.1-1.2x at its hanging tips), its leaves pointed at the foot with a
// midrib; the rising palm crown narrow at its foot flaring to ~1.25x, two rows of pointed leaves, the tips free and
// curled out; the tall block with the vertical double volutes on each face about the shaft's width; the bulls' block
// over it (a stump). Pass 3: the wear is no longer a soft noise: a fine grain only, and the losses are flat broken
// planes (spalls, in carvedTurn) as the stone breaks.
const lf = (a, n) => { const f = (a / (Math.PI * 2)) * n; return f - Math.floor(f); };   // the phase across a leaf 0..1
function compositeR(O, rs, seed, grain = 0.012) {
  const D = O.droop, Rr = O.risen, V = O.vol, sq = (a, hw, n) => hw / Math.pow(Math.abs(Math.cos(a)) ** n + Math.abs(Math.sin(a)) ** n, 1 / n);
  return (c, a) => {
    let r, k = 0;
    if (c < 0.1) r = rs + 0.05 * Math.sin((c / 0.1) * Math.PI);                    // the astragal
    else if (c < D) {                                                               // drooping leaves: pointed tips hanging at the foot
      const t = (c - 0.1) / (D - 0.1), q = lf(a, 16), w = 2 * q - 1, tipLow = 0.42 * Math.abs(w);   // the leaf's lower edge, pointed in its middle
      const core = rs * (0.97 - 0.06 * t);
      if (t < tipLow) r = core;
      else {
        const body = Math.sqrt(Math.max(0, 1 - w * w)), rib = Math.exp(-(((q - 0.5) / 0.05) ** 2));
        const out = 0.2 * (1 - t) ** 0.7 * sst(tipLow, tipLow + 0.04, t);           // the tip stands out from the bell
        r = core + rs * out * (0.55 + 0.45 * body) + 0.03 * body + 0.012 * rib;
      }
    } else if (c < D + Rr) {                                                        // rising palm leaves: two rows, pointed tips
      const t = (c - D) / Rr, core = rs * (0.84 + 0.06 * t);
      const row = (ph, top, out) => {
        const q = lf(a + ph, 20), w = 2 * q - 1, tip = top - 0.26 * Math.abs(w) ** 1.2;   // the leaf's upper edge, pointed
        if (t > tip) return 0;
        const body = Math.sqrt(Math.max(0, 1 - w * w)), rib = Math.exp(-(((q - 0.5) / 0.045) ** 2));
        return rs * (0.84 + out * t ** 2.2) + 0.045 * body + 0.012 * rib + 0.035 * sst(tip - 0.12, tip, t);   // the tips curl out a little
      };
      r = Math.max(core, row(0, 1.0, 0.16), row(Math.PI / 20, 0.86, 0.12) - 0.01);   // cm-14: the crown hardly wider than the shaft
    } else if (c < D + Rr + V) {                                                    // the double-volute block
      const y = c - D - Rr, hw = rs * 0.82, f = Math.round(a / (Math.PI / 2)), da = a - f * (Math.PI / 2);
      r = sq(a, hw, 5);
      const x = r * Math.sin(da);                                                    // along the face
      // the volutes: a pair at the foot and at the head of each face, joined by upright bands
      for (const yc of [0.45, V - 0.45]) for (const xc of [-0.3, 0.3]) {
        const dx = x - xc, dyy = y - yc, rho = Math.hypot(dx, dyy);
        if (rho < 0.38) {
          const th = Math.atan2(dyy, dx * Math.sign(xc)), spiral = ((rho / 0.085 - th / (Math.PI * 2)) % 1 + 1) % 1;
          r += 0.19 * Math.sqrt(1 - (rho / 0.38) ** 2) - 0.05 * sst(0.3, 0.7, Math.abs(spiral - 0.5) < 0.2 ? 1 - Math.abs(spiral - 0.5) / 0.2 : 0) * sst(0.38, 0.22, rho);
        }
      }
      if (y > 0.45 && y < V - 0.45) for (const xc of [-0.3, 0.3]) r += 0.08 * sst(0.12, 0.09, Math.abs(x - xc));
      r += 0.05 * Math.sin(y * 5.3) * sst(0.6, 1.0, y) * sst(V - 0.6, V - 1.0, y);   // the block's middle, banded
      if (y < 0.05 || y > V - 0.05) r -= 0.04;
    } else {                                                                        // the bulls' block, broken: long along one axis,
      const y = c - D - Rr - V, ca = Math.abs(Math.cos(a));                         // the forelegs folded under at both ends
      r = sq(a, rs * 0.76, 3.5) * (1 + 0.3 * ca ** 3 * sst(0.0, 0.3, y)) - 0.06 * sst(0.0, 0.08, y) + 0.07 * ca ** 6 * sst(0.25, 0.1, y);
      k = 0.3;
    }
    // the grain: small, the surface stays crisp
    r += fbm(Math.cos(a) * 4 + seed, c * 4, Math.sin(a) * 4) * grain;
    return [r, k];
  };
}
// the east and west porticoes' beasts' block today: the stump of the double bulls on the shaft's head, long along one
// axis, the folded forelegs at both ends
function impostR(rs, seed) {
  return (c, a) => {
    const ca = Math.abs(Math.cos(a)), sq = rs * 1.0 / Math.pow(Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3, 1 / 3);
    let r = c < 0.12 ? rs + 0.04 : sq * (1 + 0.65 * ca ** 3 * sst(0.1, 0.45, c)) + 0.08 * ca ** 6 * sst(0.5, 0.25, c);
    r += fbm(Math.cos(a) * 4 + seed, c * 4, Math.sin(a) * 4) * 0.015;
    return [r, c > 0.12 ? 0.35 : 0];
  };
}
// the break at the top: two or three flat planes through the stone, each sloping off to one side (the top as a set of
// sharp facets meeting in ridges, as the photographed tops break), a little grain on them
const facetTop = (h, seed, rs) => {
  const r = rnd(seed * 3.7 + 1), pl = Array.from({ length: 2 + Math.floor(r() * 2) }, () => ({ ph: r() * Math.PI * 2, tn: 0.5 + r() * 1.3, h: h - r() * 0.45 }));
  return (a) => Math.min(...pl.map((p) => p.h - rs * p.tn * (1 + Math.cos(a - p.ph)) * 0.5)) + 0.015 * Math.sin(a * 7 + seed);
};
// spalls: flakes broken off the sides in flat planes (a V of two planes meeting in a sharp re-entrant edge), honey
// where fresh; R(y, a) -> [r, k] wrapped
const spalled = (R, list) => (y, a) => {
  let [r, k] = R(y, a);
  for (const sp of list) {
    const cs = Math.cos(a - sp.ph);
    if (cs < 0.12) continue;
    const rc = (sp.p0 + Math.abs(y - sp.ym) * sp.s) / cs;
    if (r > rc) { r = rc; k = Math.max(k, 0.85); }
  }
  return [r, k];
};

// a standing column: base + drums + what survives above (to st.h, ragged); returns { body (non-indexed), cap (indexed
// or null), top } in the column's frame
// st.whole (the complete state): the column as built to the top of its volute block (hall, north portico) or its
// shaft (east, west), no breaks, spalls or wear; the beasts' unit over it is sculpted apart (apadana-capital.js).
// Its levels: 'near' (144 round, the 48 flutes cut, the capital 128 x 5 cm), 'mid' (48, flutes left to the light,
// 64 x 10 cm), 'far' (16, 20 x 35 cm)
const columnGeo = whole(function* columnGeo(kind, st, seed, lv) {
  const W = st.whole, near = W ? lv === 'near' : lv !== 'far';
  const O = ORDER[kind], r = rnd(seed), segs = W ? { near: 144, mid: 144, far: 16 }[lv] : near ? 160 : 24, flutes = near || (W && lv === 'mid') ? 48 : 0;   // (as built the flutes stay in the middle level: they are few triangles and read across the whole hall)
  const gs = [baseGeo(kind === 'hall' ? 'hall' : 'bell', 'full', kind === 'east', W ? lv !== 'far' : near)];
  const y0 = O.base, full = O.shaft, r0 = 0.8, r1 = kind === 'hall' || kind === 'north' ? 0.74 : 0.7;
  const h = W ? y0 + full : st.h, stand = Math.min(full, h - y0), brokeShaft = h - y0 < full - 0.05;
  // drums
  let y = 0; const drums = [];
  while (y < stand - 0.05) { const hh = Math.min(stand - y, 1.0 + r() * 1.3); drums.push([y, hh]); y += hh; }
  drums.forEach(([yy, hh], i) => {
    const t0 = yy / full, t1 = (yy + hh) / full, ra = r0 + (r1 - r0) * t0, rb = r0 + (r1 - r0) * t1, off = (r() - 0.5) * 0.012;
    const last = i === drums.length - 1;
    const rings = []; for (let k = 0; k <= 3; k++) { const t = k / 3; rings.push([y0 + yy + hh * t, ra + (rb - ra) * t + off]); }
    const jagF = last && brokeShaft ? ((a) => (a < 0 ? 0.25 : 0.1 + 0.35 * Math.abs(Math.sin(a * 1.3 + seed) * Math.cos(a * 2.7 + seed * 0.3)))) : null;
    gs.push(lathe(rings, { segs, n: flutes, depth: () => 0.05, jag: jagF, cap: !!jagF }));
  });
  let cap = null, top = y0 + stand;
  if (W) {
    const comp = kind === 'hall' || kind === 'north', yS = y0 + full;
    if (!comp) return { body: merge(gs), cap: null, top: yS };
    const yT = yS + O.droop + O.risen + O.vol, [sg, dy] = { near: [128, 0.05], mid: [64, 0.1], far: [20, 0.35] }[lv];
    const R = compositeR(O, r1, seed, 0.003);
    return { body: merge(gs), cap: yield* carvedTurn.steps(yS, () => yT, sg, dy, (yy, a) => R(yy - yS, a), true), top: yT };
  }
  if (!brokeShaft) {
    const comp = kind === 'hall' || kind === 'north', yS = y0 + full, R = comp ? compositeR(O, r1, seed) : impostR(r1, seed);
    const tp = facetTop(h, seed, comp ? 0.9 : 1.1);
    // the spalls: on the composite's crown and volute block and on the beasts' stumps, by the column's own seed
    const rs = rnd(seed * 1.9 + 0.3), sp = [];
    const nS = comp ? 14 + Math.floor(rs() * 6) : 3 + Math.floor(rs() * 2);   // cm-14: the stack lumpy with many breaks
    for (let i = 0; i < nS; i++) sp.push({ ph: rs() * Math.PI * 2, ym: comp ? yS + O.droop * 0.6 + rs() * (h - yS - O.droop * 0.6) : yS + 0.2 + rs() * (h - yS - 0.2), s: 0.8 + rs() * 2.2, p0: r1 * (0.66 + rs() * 0.28) });
    const RR = spalled((yy, a) => R(yy - yS, a), sp);
    // levels: 'carved' (near, 288 round, 2.5 cm rows: the leaves' points and the breaks' edges), 'mid', 'far'
    const [sg, dy] = lv === 'carved' ? [288, 0.025] : lv === 'mid' ? [112, 0.05] : [28, 0.22];
    yield; cap = yield* carvedTurn.steps(yS, tp, sg, dy, RR); yield;
    top = h;
  }
  return { body: merge(gs), cap, top };
});

// a fallen fluted drum (on its side), for the instanced debris
function drumGeo() { const rings = [[0, 0.78], [1.2, 0.76]]; const g = lathe(rings, { segs: 48, n: 48, depth: () => 0.05 }); const m = merge([g, lathe([[1.2, 0.76], [1.2, 0.0]], { segs: 48 }), lathe([[0, 0.0], [0, 0.78]], { segs: 48 })]); m.translate(0, -0.6, 0); return m; }
export const apadanaColumns = whole(function* apadanaColumns(era = 'today') {
  if (era === 'complete') return completeColumns();
  const site = terraceGroup('apadana-columns');
  const mat = apaMaterial('carved', { seed: 2.7, footY: 2.6, tone: 0xdedcdc, streak: 0.95, cyl: true, bounce: true });   // pale grey to buff with dark run-off streaks, honey where broken, the court's light on their shaded side (cm-08, cm-10, cm-24)
  const places = columnPlaces(), r = rnd(9.9);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const standing = [];
  // the bases of the columns that are gone: their state (C, photographs: most hall plinths with or without the torus;
  // the porticoes' bells mostly whole, some broken to the plinth)
  const kinds = { 'hall-full': [], 'hall-plinth': [], 'bell-full': [], 'bell-rich': [], 'bell-plinth': [], 'bell-stump': [] };
  for (const pl of places) {
    const st = STANDING[pl.id];
    const [tx, tz] = at(pl.u, pl.v), y = floorY(pl.u) - 0.1;
    if (st) { standing.push({ ...pl, st, tx, tz, y }); continue; }
    const q = r();
    let k;
    if (pl.kind === 'hall') k = q < 0.55 ? 'hall-full' : 'hall-plinth';
    else if (q < 0.12) continue;   // gone to its foundation
    else k = q < 0.7 ? (pl.kind === 'east' ? 'bell-rich' : 'bell-full') : q < 0.88 ? 'bell-plinth' : 'bell-stump';
    kinds[k].push([tx, y, tz, r() * Math.PI * 2]);
  }
  const geos = { 'hall-full': baseGeo('hall', 'full'), 'hall-plinth': baseGeo('hall', 'plinth'), 'bell-full': baseGeo('bell', 'full'), 'bell-rich': baseGeo('bell', 'full', true), 'bell-plinth': baseGeo('bell', 'plinth'), 'bell-stump': baseGeo('bell', 'stump') };
  const o = new Object3D();
  yield;
  for (const [k, list] of Object.entries(kinds)) {
    if (!list.length) continue;
    const im = new InstancedMesh(geos[k], mat, list.length);
    list.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(0, k.startsWith('hall') ? (r() - 0.5) * 0.03 : a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.name = `apadana-bases-${k}`; site.add(shadowy(im));
  }
  // the standing columns, each a LOD
  for (const [i, c] of standing.entries()) {
    const lod = new LOD(); lod.position.set(c.tx, c.y, c.tz); lod.rotation.y = r() * Math.PI * 2; lod.name = `apadana-column-${c.id}`;
    const level = function* (lv) { const q = yield* columnGeo.steps(c.kind, c.st, 11 + i * 3.1, lv), g = new Group(); g.add(shadowy(new Mesh(q.body, mat))); if (q.cap) g.add(shadowy(new Mesh(q.cap, mat))); g.userData.top = q.top; return g; };
    const nearG = yield* level('carved'); yield;
    lod.addLevel(nearG, 0); lod.addLevel(yield* level('mid'), 45); lod.addLevel(yield* level('far'), 140);
    lod.userData = { id: c.id, top: c.y + nearG.userData.top };
    site.add(lod); yield;
  }
  // the fallen pieces (pass 2): big rough blocks of capitals, imposts and lintels lying in the grass (1-3 m, many
  // half sunk), drums on their sides, gathered more along the north edge, the porticoes and beside the bases
  {
    const d = drumGeo(), blocks = []; for (const k of [1.1, 2.3, 3.7, 5.2, 6.4, 7.9, 9.3]) { blocks.push(brokenStone(k)); yield; } const NB = blocks.length, mBlock = apaMaterial('carved', { seed: 3.6, footY: 2.6, rock: true, stair: true });
    const dl = [], bl = blocks.map(() => []);
    const spot = () => {
      const q = r();
      if (q < 0.35) { const pl = places[Math.floor(r() * places.length)], ang = r() * Math.PI * 2, dist = 1.8 + r() * 3.5; return [pl.u + Math.cos(ang) * dist, pl.v + Math.sin(ang) * dist]; }
      if (q < 0.5) return [-48 + r() * 96, -APA.edge + 1.8 + r() * 6];        // along the north edge
      if (q < 0.6) return [-45 + r() * 90, -APA.edge - 2 * APA.band - 3 - r() * 5, 1];   // below, along the north stair's facade (cm-13)
      if (q < 0.8) return [(r() < 0.5 ? -1 : 1) * (39 + r() * 14), -40 + r() * 80];   // the east and west porticoes
      return [-30 + r() * 60, -30 + r() * 60];
    };
    for (let i = 0; i < 9; i++) {   // the row of fallen blocks (most of them now stand sorted in rows: court-things.js) along the north facade's foot (cm-13: dozens, 0.6-1.5 m)
      const u = -44 + r() * 88, v = -APA.edge - 2 * APA.band - 2.6 - r() * 3.5, [tx, tz] = at(u, v), s = 0.35 + r() * 0.55;
      bl[i % NB].push([tx, courtY(u, v), tz, r() * Math.PI * 2, s]);
    }
    for (let i = 0; i < 110; i++) {
      const [u, v, low] = spot(), [tx, tz] = at(u, v), y = low ? courtY(u, v) : floorY(u);
      if (r() < 0.18) dl.push([tx, y, tz, r() * Math.PI * 2, 0.6 + r() * 0.8]);
      else { const s = 0.45 + r() * r() * 1.3; bl[i % NB].push([tx, y, tz, r() * Math.PI * 2, s]); }
    }
    const md = new InstancedMesh(d, mat, dl.length);
    dl.forEach(([x, y, z, a, len], i) => { o.position.set(x, y + 0.62, z); o.rotation.set(0, a, Math.PI / 2, 'YXZ'); o.scale.set(1, len, 1); o.updateMatrix(); md.setMatrixAt(i, o.matrix); });
    md.name = 'apadana-drums'; site.add(shadowy(md));
    o.rotation.order = 'XYZ';
    bl.forEach((list, j) => { const mc = new InstancedMesh(blocks[j], mBlock, list.length); list.forEach(([x, y, z, a, s], i) => { const sy = s * (0.5 + r() * 0.3); o.position.set(x, y + sy * 0.55, z); o.rotation.set((r() - 0.5) * 0.25, a, (r() - 0.5) * 0.25, 'XYZ'); o.scale.set(s * (1.1 + r() * 0.6), sy, s * (0.8 + r() * 0.4)); o.updateMatrix(); mc.setMatrixAt(i, o.matrix); }); mc.name = 'apadana-blocks'; site.add(shadowy(mc)); });
    o.scale.set(1, 1, 1); o.rotation.order = 'XYZ';
  }
  yield;
  site.userData = { standing: standing.map((c) => c.id), mat };
  return site;
});

// ------------------------------------------------------------------ the complete state: all 72 columns as built
// The same orders and the same geometry functions as today's standing columns (columnGeo with whole: the full shaft,
// the composite capital unbroken), every base whole; on each the beasts' unit (apadana-capital.js): the double bulls
// on the hall's, the north and the west portico's, the horned lion-griffins on the east portico's (PLAN.md "Complete
// Apadana"). Placed square to the hall: the units' saddles carry the main beams, which run north-south over the hall
// and the north portico and east-west over the east and west porticoes (apadana-hall.js), so their heads point across
// the beams. One geometry per order and level, drawn instanced: each frame every column goes to the level its
// distance asks for (near within 22 m, mid to 90 m, far beyond; the units near within 32 m).

export const UNIT_Y = (kind) => { const O = ORDER[kind]; return O.base + O.shaft + (O.droop ? O.droop + O.risen + O.vol : 0); };   // the unit's foot over the column's foot
const LV = [['near', 22], ['mid', 90], ['far', 1e9]];
function completeColumns() {
  // the root has its own name: the walk (explore) reads its solids from 'apadana-columns' and reads them again whenever
  // their instance counts change, so that name goes to a child holding only the fixed solids below
  const site = terraceGroup('apadana-columns-complete');
  // painted (column-paint.js): the hall and the northern portico have the composite capital, the side porticoes only their beasts
  const S = 8.65, grid = `if (max(abs(q.x), abs(q.y)) < 26.0) cc = (floor(q / ${S.toFixed(2)}) + 0.5) * ${S.toFixed(2)}; else { cc.x = (floor(q.x / ${S.toFixed(2)}) + 0.5) * ${S.toFixed(2)}; cc.y = -q.y < ${((APA.rowsP[0] + APA.rowsP[1]) / 2).toFixed(3)} ? ${(-APA.rowsP[0]).toFixed(3)} : ${(-APA.rowsP[1]).toFixed(3)}; }`, comp = ORDER.hall, head = comp.base + comp.shaft - 0.1;
  const P = (m, bands, tag) => columnPaint(m, { cx: APA.cx, cz: APA.cz, y: floorY(0), centre: grid, bands, tag }), high = capitalBands({ head, droop: comp.droop, risen: comp.risen, vol: comp.vol });
  const mkMat = (kind, o, tag) => { const m = apaMaterial('carved', o); if (comp.droop && (kind === 'hall' || kind === 'north')) return P(m, high, 'ac' + tag); const h = UNIT_Y(kind) - 0.1; return P(m, [{ y0: h - 0.14, y1: h, a: RED, k: 0.55 }, { y0: h, y1: h + 2.4, a: BLUE, k: 0.4 }], 'as' + tag + kind); };
  const mats = {}, matUs = {}; for (const k of Object.keys(ORDER)) { mats[k] = mkMat(k, { seed: 2.7, footY: 2.6, tone: 0xd8d2c8, cyl: true, fresh: true }, 'c'); matUs[k] = mkMat(k, { seed: 3.3, footY: 2.6, tone: 0xd8d2c8, fresh: true, lat: true }, 'u'); }
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const byKind = { hall: [], north: [], east: [], west: [] };
  for (const pl of columnPlaces()) { const [tx, tz] = at(pl.u, pl.v); byKind[pl.kind].push({ ...pl, tx, tz, y: floorY(pl.u) - 0.1, rot: pl.kind === 'east' || pl.kind === 'west' ? Math.PI / 2 : 0 }); }
  const o = new Object3D(), groups = [];
  const seedOf = { hall: 11, north: 23, east: 37, west: 41 };
  for (const [kind, list] of Object.entries(byKind)) {
    const meshes = LV.map(([lv]) => {
      const q = columnGeo(kind, { whole: true }, seedOf[kind], lv);
      const geo = q.cap ? merge([q.body, q.cap.toNonIndexed()]) : q.body;
      const im = shadowy(new InstancedMesh(geo, mats[kind], list.length)); im.name = `apadana-columns-${kind}-${lv}`; im.count = 0; im.frustumCulled = false; site.add(im); return im;
    });
    groups.push({ kind, list, meshes, dist: LV.map(([, d]) => d) });
  }
  // the beasts' units, sculpted in the workers (far first, then the 5 cm one seen from the floor, 15 m below, then the
  // 3 cm one for a flight past them); until they land the columns stand without them
  const units = [], twin = {};   // twin: the three kinds with bulls share one set of meshes
  for (const [kind, list] of Object.entries(byKind)) {
    const prims = kind === 'east' ? griffinUnit() : bullUnit(), g = { kind, list, meshes: [], dist: [10, 45, 1e9], unit: UNIT_Y(kind) };
    units.push(g);
    const add = (i, geo) => { const im = shadowy(new InstancedMesh(geo, matUs[kind], list.length)); im.name = `apadana-capitals-${kind}-${['near', 'mid', 'far'][i]}`; im.count = 0; im.frustumCulled = false; g.meshes[i] = im; site.add(im); };
    const J = (cell) => sculpt({ prims, cell, bounds: UNIT_BOUNDS, noise: cell < 0.1 ? 0.001 : 0, occ: true });
    const T = twin[kind === 'east' ? 'g' : 'b'] ||= (() => { const far = J(0.12), mid = far.then(() => J(0.05)), near = mid.then(() => J(0.03)); return [near, mid, far]; })();
    g.ready = Promise.all(T.map((q, i) => q.then((geo) => { add(i, geo); dirty = true; })));
  }
  // the level of each column, once a frame from the camera's place (cheap: 72 distances)
  const cam = new Vector3(), last = new Vector3(1e9, 0, 0);
  let dirty = true; const world = new Vector3(1e9, 0, 0);
  // the hall's own columns, seen from over the roof (roofs.js)
  const hides = (g, c, yOff) => g.kind === 'hall' && underRoof({ cx: APA.cx, cz: APA.cz, ix: APA.half, iz: APA.half, top: 2.6 + 10.6, roof: ROOF }, cam, c.tx, c.tz, c.y + yOff), ROOF = floorY(2.5 * APA.step) + UNIT_Y('hall') + SADDLE + 2.5;
  const assign = (g, yOff = 0) => {
    const n = g.meshes.map(() => 0);
    const hid = g.list.map((c) => hides(g, c, yOff)), order = [...g.list.filter((c, i) => !hid[i]), ...g.list.filter((c, i) => hid[i])], shown = hid.filter((h) => !h).length, open = n.slice();
    for (const [i, c] of order.entries()) {
      const d = Math.hypot(c.tx - cam.x, c.y + (yOff ? yOff + 1 : 9) - cam.y, c.tz - cam.z);
      let k = 0; while (k < g.dist.length - 1 && d > g.dist[k]) k++;
      while (k < g.meshes.length - 1 && !g.meshes[k]) k++;
      const im = g.meshes[k]; if (!im) continue;
      o.position.set(c.tx, c.y + yOff, c.tz); o.rotation.set(0, c.rot, 0); o.updateMatrix(); im.setMatrixAt(n[k]++, o.matrix); if (i < shown) open[k]++;
    }
    g.meshes.forEach((im, k) => { if (im) { laid(im, n[k], open[k], world); im.instanceMatrix.needsUpdate = true; } });
  };
  const tick = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)), new MeshBasicMaterial({ visible: true, colorWrite: false, depthWrite: false }));
  tick.frustumCulled = false; tick.name = 'apadana-columns-lod';
  tick.onBeforeRender = (renderer, scene, camera) => {
    site.updateWorldMatrix(true, false);
    world.setFromMatrixPosition(camera.matrixWorld); cam.copy(world); site.worldToLocal(cam);
    if (!dirty && cam.distanceToSquared(last) < 1) return;
    // the shadow map is drawn again only when a unit's geometry lands (every column casts in every level alike)
    if (dirty) renderer.shadowMap.needsUpdate = true;
    last.copy(cam); dirty = false;
    for (const g of groups) assign(g);
    for (const g of units) assign(g, g.unit);
  };
  site.add(tick);
  // the walk (explore): an invisible solid round each column's foot (the instanced levels change with the camera)
  {
    const all = Object.values(byKind).flat(), im = new InstancedMesh(new CylinderGeometry(1.05, 1.05, 3, 10).translate(0, 1.5, 0), new MeshBasicMaterial({ visible: false }), all.length);
    all.forEach((c, i) => { o.position.set(c.tx, c.y, c.tz); o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.name = 'apadana-columns-solid'; im.frustumCulled = false;
    const solids = new Group(); solids.name = 'apadana-columns'; solids.add(im); site.add(solids);
  }
  // first assignment: all far (the default view), so the shadow map and the first frame have them
  cam.set(1e4, 0, 1e4); for (const g of groups) assign(g);
  site.userData = { complete: true, mat: mats.hall, groups, units, ready: Promise.all(units.map((u) => u.ready)) };
  return site;
}
