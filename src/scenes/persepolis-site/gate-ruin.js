// The gate's stone jambs as they stand today: ashlar courses of blocks (two across the jamb's width, two to four along
// its depth), every block still in its course (a few slipped 1-3 cm), and weathered, not pulled apart: the arrises
// worn round and lost in irregular bites, deeper up high and on the outer corners, the joints opened into worn
// grooves, the broken tops ragged in small pieces at uneven heights, the passage (inner) side standing higher than the
// outer one (photos: the west entrance from the SW and the NW, the jambs from the south, from the plaza; the report's
// elevation of the west doorway).
//
// Each block is a box meshed as a grid on each face, fine near its exposed edges, and every vertex moved by one
// function of its position (so the faces meet without cracks): the box's edges rounded with a radius that varies
// along them (small on the joints between blocks, large and bitten on the jamb's outer arrises), then the top torn
// down where the jamb is broken. Every vertex keeps (u, v, W, H) on the block's whole face (the shader's joint and
// worn edge), and how far it was eroded (aK: deep bites read as fresh honey-orange breaks).
import { rng } from '../../tex.js';

// ------------------------------------------------------------------ value noise (0..1), smooth, and its sums
const hash = (i, j, k) => {
  let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h & 0xffff) / 0xffff;
};
const sm = (t) => t * t * (3 - 2 * t);
function vn(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = sm(x - i), fy = sm(y - j), fz = sm(z - k);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), fx), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), fx), fy),
    L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), fx), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), fx), fy), fz);
}
const fbm = (x, y, z) => 0.55 * vn(x, y, z) + 0.3 * vn(x * 2.13 + 5.1, y * 2.13, z * 2.13) + 0.15 * vn(x * 4.37, y * 4.37 + 3.3, z * 4.37);
const ridge = (x, y, z) => 1 - Math.abs(2 * vn(x, y, z) - 1);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// jamb(BB, o): o = { x0, x1 (depth along the axis), zP (passage face), zO (outer face), top(x, inner) the broken top
// along the depth for the inner and the outer half, courses: [y...], keep(x, y, face) -> true where carved or
// inscribed faces must stay whole (worn a little, no bites), bid0, ruin (0 whole .. 1 badly broken), seed, fine
// (true: the near mesh, false: a coarse one for far off), lid: the height under which the top is covered (a lintel) }
export function ruinJamb(bb, o) {
  const R = rng(o.seed), C = o.courses, s = Math.sign(o.zO - o.zP), W = Math.abs(o.zO - o.zP);
  const zAt = (t) => o.zP + s * t;                      // t from the passage face outward
  let bid = o.bid0;
  // the core behind the opened joints: dark when seen through a gap
  const topMin = Math.min(o.top(o.x0, 0), o.top(o.x1, 0), o.top((o.x0 + o.x1) / 2, 0)) - 1.2;
  { const za = zAt(0.16), zb = zAt(W - 0.16); bb.box(o.x0 + 0.16, o.x1 - 0.16, 0, Math.max(1, topMin), Math.min(za, zb), Math.max(za, zb), 0); }
  // and up through the higher parts, piece by piece to 0.45 m under the broken top (no sky through the bitten corners)
  for (const inner of [1, 0]) for (let k = 0; k < 6; k++) {
    const a = o.x0 + (o.x1 - o.x0) * k / 6 + (k ? 0 : 0.16), b = o.x0 + (o.x1 - o.x0) * (k + 1) / 6 - (k < 5 ? 0 : 0.16);
    const t = Math.min(o.top(a, inner), o.top(b, inner), o.top((a + b) / 2, inner)) - 0.45, za = zAt(inner ? 0.16 : W / 2), zb = zAt(inner ? W / 2 : W - 0.16);
    if (t > topMin + 0.05) bb.box(a, b, Math.max(1, topMin) - 0.02, t, Math.min(za, zb), Math.max(za, zb), 0);
  }
  // lay out every course's blocks first (their neighbours' heights decide which of their faces are open)
  const L = [];
  for (let i = 0; i < C.length - 1; i++) {
    const n = R() < 0.3 ? 2 : R() < 0.7 ? 3 : 4, cuts = [o.x0];
    for (let k = 1; k < n; k++) cuts.push(o.x0 + (o.x1 - o.x0) * (k / n + (R() - 0.5) * 0.18));
    cuts.push(o.x1);
    const split = i % 2 ? 0.75 + R() * 0.3 : W - 0.75 - R() * 0.3;
    const row = [];
    for (let k = 0; k < n; k++) for (const inner of [1, 0]) {
      const a = cuts[k], b = cuts[k + 1], ym = o.top((a + b) / 2, inner), y0 = C[i], y1 = C[i + 1];
      row.push({ i, k, n, inner, a, b, y0, y1, ym, yt: Math.min(y1, ym), gone: y0 >= ym - 0.05, t0: inner ? 0 : split, t1: inner ? split : W });
    }
    L.push(row);
  }
  const at = (i, k, inner) => L[i] && L[i].find((q) => q.k === k && q.inner === inner);
  for (const row of L) for (const q of row) {
    if (q.gone) continue;
    const { i, k, n, inner, a, b, y0, yt } = q;
    const endA = k === 0, endB = k === n - 1, ym = (y0 + yt) / 2;
    const keepP = inner && o.keep((a + b) / 2, ym, 'passage');
    const keepA = endA && o.keep(a, ym, 'end'), keepB = endB && o.keep(b, ym, 'end');
    // a little proud or shy on the open faces, a few slipped 1-3 cm; the joints opened 0.8-2 cm
    const slip = R() < 0.08 ? (R() < 0.5 ? -1 : 1) * (0.012 + R() * 0.018) : (R() - 0.5) * 0.012, gap = 0.008 + R() * 0.012;
    const zIn = zAt(q.t0) + s * (inner ? 0 : gap * 0.5), zOut = zAt(q.t1) - s * (inner ? gap * 0.5 : 0);
    let za = zIn, zb = zOut;
    if (!inner) zb += s * slip; else if (!keepP) za -= s * Math.abs(slip) * 0.4;   // the passage face only ever shy
    const xa = a + (endA ? (keepA ? 0 : -slip * 0.6) : gap * 0.5), xb = b - (endB ? (keepB ? 0 : slip * 0.6) : gap * 0.5);
    const B = [xa, xb, y0 + (i ? gap * 0.6 : 0), yt, Math.min(za, zb), Math.max(za, zb)];
    // which faces are open to the weather: the jamb's own faces, and a joint face whose neighbour stands lower
    const nbA = at(i, k - 1, inner), nbB = at(i, k + 1, inner), oth = at(i, k, 1 - inner);
    const lowerThan = (nb) => !nb || nb.gone || nb.yt < yt - 0.04;
    const openX0 = endA || lowerThan(nbA), openX1 = endB || lowerThan(nbB);
    const openIn = inner || lowerThan(oth), openOut = !inner || lowerThan(oth);   // toward the passage / the outside
    const openZ0 = s > 0 ? openIn : openOut, openZ1 = s > 0 ? openOut : openIn;
    const broken = yt < q.y1 - 0.05, lidded = o.lid != null && yt >= o.lid - 0.02;
    // the top is open where no course stands on it: the broken top's profile over the block, either half
    const over = [a + 0.15, (a + b) / 2, b - 0.15].filter((x) => x > a && x < b);
    const exposed = over.filter((x) => o.top(x, inner) <= q.y1 + 0.05).length;
    const openTop = !lidded && (broken || exposed >= 2);
    // how badly: worse up high and toward the outer corners; carved faces only worn
    const ruin = o.ruin * (0.4 + 0.8 * Math.min(1, y0 / 9));
    const ext = (open, keep) => (!open ? 0 : keep ? 0.3 : 1);
    const side = {
      x0: ext(openX0, keepA || (endA && keepP)), x1: ext(openX1, keepB || (endB && keepP)),
      z0: ext(openZ0, s > 0 ? keepP : false), z1: ext(openZ1, s > 0 ? false : keepP),
      y1: openTop ? 1 : 0,
    };
    const tops = openTop ? (broken ? 0.12 + 0.3 * ruin : 0.05 + 0.1 * ruin) : 0;
    erodedBlock(bb, B, { side, ruin, tops, seed: bid * 0.731 + (o.seed % 97), fine: o.fine !== false, bid,
      skipBottom: true, skip: openTop ? {} : { x0: !openX0, x1: !openX1, z0: !openZ0, z1: !openZ1 } });   // a torn top's sides all drawn: its neighbours are torn to other depths
    bid++;
  }
  return bid;
}

// ------------------------------------------------------------------ one weathered block
// B = [x0, x1, y0, y1, z0, z1]; o.side: how open each side is (0 a joint, 0.3 worn only, 1 the weather's full);
// o.ruin; o.tops: how deep the top is torn (m); o.skip: faces not drawn (hidden against a neighbour)
function erodedBlock(bb, B, o) {
  const sd = o.seed * 13.7, rz = o.ruin;
  // the radius on each side at a point: a worn joint (2-3.5 cm) or an open arris, worn round and lost in bites
  const rad = (open, x, y, z) => {
    const base = 0.004 + 0.004 * vn(x * 3.1 + sd, y * 3.1, z * 3.1);
    if (!open) return base;
    // bites: big losses in patches with abrupt ends, smaller nicks between, a ragged fine edge
    const big = smooth(0.47, 0.57, fbm(x * 0.8 + sd, y * 0.8, z * 0.8 + 1.7));
    const mid = smooth(0.5, 0.62, fbm(x * 2.6 + 3.1, y * 2.6 + sd, z * 2.6)), fine = ridge(x * 6.1, y * 6.1 + sd, z * 6.1);
    const r = 0.04 + 0.08 * rz + (0.1 + 0.7 * rz) * big + (0.04 + 0.14 * rz) * mid + (0.03 + 0.06 * rz) * fine;
    return base + (r - base) * open;
  };
  // the ticks along each axis: fine near an open edge (to carry its curve), coarse across the middle
  const E = o.fine ? [0, 0.025, 0.06, 0.11, 0.18, 0.27, 0.38, 0.52, 0.7] : [0, 0.09, 0.22, 0.42];
  const J = [0], mid = o.fine ? 0.32 : 0.7;
  const ticks = (lo, hi, openLo, openHi, uniform) => {
    const len = hi - lo, v = new Set([lo, hi]);
    if (uniform) { const m = Math.max(1, Math.round(len / uniform)); for (let q = 1; q < m; q++) v.add(lo + (len * q) / m); }
    for (const d of openLo ? E : J) if (d < len * 0.5) v.add(lo + d);
    for (const d of openHi ? E : J) if (d < len * 0.5) v.add(hi - d);
    const arr = [...v].sort((p, q) => p - q), out = [arr[0]];
    for (let q = 1; q < arr.length; q++) if (arr[q] - out[out.length - 1] >= 0.012 || q === arr.length - 1) out.push(arr[q]);
    if (out.length > 2 && out[out.length - 1] - out[out.length - 2] < 0.012) out.splice(out.length - 2, 1);
    // fill long gaps evenly
    const res = [out[0]];
    for (let q = 1; q < out.length; q++) {
      const g = out[q] - res[res.length - 1];
      const m = Math.max(1, Math.round(g / mid));
      for (let r = 1; r < m; r++) res.push(res[res.length - 1] + g / m);
      res.push(out[q]);
    }
    return res;
  };
  const S = o.side, torn = o.tops > 0;
  const topGrid = torn ? (o.fine ? 0.11 : 0.32) : 0;
  const tx = ticks(B[0], B[1], S.x0 > 0 || torn, S.x1 > 0 || torn, topGrid);
  // up the height: evenly fine where an upright arris is worn (its bites run up it), dense under a torn top
  const vert = S.x0 > 0 || S.x1 > 0 || S.z0 > 0 || S.z1 > 0;
  const ty = ticks(B[2], B[3], false, S.y1 > 0, vert ? (o.fine ? 0.14 : 0.45) : 0);
  const tz = ticks(B[4], B[5], S.z0 > 0 || torn, S.z1 > 0 || torn, topGrid);
  const band = Math.min(B[3] - B[2], 0.25 + o.tops * 1.6);
  // the displacement: one function of the position
  const P = (x, y, z) => {
    const r = [[rad(S.x0, x, y, z), rad(S.x1, x, y, z)], [rad(0, x, y, z), rad(S.y1, x, y, z)], [rad(S.z0, x, y, z), rad(S.z1, x, y, z)]];
    // an arris between two open sides is worn by the smaller of their radii and runs on through the course joints (the
    // same profile cuts the blocks above and below); an edge against a joint stays nearly sharp
    const p = [x, y, z], t = [0, 0, 0], rr = [0, 0, 0], lo = [0, 0, 0], op = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const l = B[a * 2], h = B[a * 2 + 1], half = (h - l) * 0.49;
      lo[a] = p[a] - l <= h - p[a]; t[a] = lo[a] ? p[a] - l : h - p[a];
      rr[a] = Math.min(r[a][lo[a] ? 0 : 1], half); op[a] = (a === 1 ? (lo[a] ? 0 : S.y1) : a === 0 ? (lo[a] ? S.x0 : S.x1) : (lo[a] ? S.z0 : S.z1)) > 0;
    }
    const q = p.slice();
    const round = (axes) => {
      let inv = axes.filter((a) => t[a] < rr[a]);
      if (inv.length < 2) return false;
      const rho = Math.min(...inv.map((a) => rr[a]));
      inv = inv.filter((a) => t[a] < rho);
      if (inv.length < 2) return false;
      // the profile between a round wear (2) and a flat broken bevel (1), by place
      const pe = 1.1 + 0.9 * vn(x * 1.7 + 9.1, y * 1.7, z * 1.7 + sd);
      const d = inv.map((a) => rho - t[a]), l = Math.pow(d.reduce((u, v) => u + Math.pow(v, pe), 0), 1 / pe);
      inv.forEach((a, k) => { const c = rho - (d[k] / l) * rho; q[a] = lo[a] ? B[a * 2] + c : B[a * 2 + 1] - c; });
      return true;
    };
    if (!round([0, 1, 2].filter((a) => op[a]))) round([0, 1, 2].map((a) => a).filter((a) => !op[a] || t[a] < 0.012));
    // the worn surface is rough, not a clean bevel: scaled and pitted in proportion to how deep it is eaten
    { const m = Math.hypot(q[0] - x, q[1] - y, q[2] - z);
      if (m > 0.004) {
        const g = 0.7 * (fbm(x * 4.7 + sd, y * 4.7, z * 4.7) - 0.45) + 0.45 * (vn(x * 13, y * 13 + sd, z * 13) - 0.5);
        const k = 0.6 * g; for (let a = 0; a < 3; a++) q[a] += (q[a] - p[a]) * k;
      } }
    // the broken top torn down in small pieces at uneven heights, the sides above the band dragged with it
    if (torn) {
      // in pieces: a few levels of broken stone (flat-ish beds, steep edges), each piece's top rough
      const w = Math.pow(smooth(B[3] - band, B[3], y), 0.6);
      const lv = fbm(x * 1.6 + sd, 0.5, z * 1.6), piece = Math.floor(lv * 4.5) / 4.5 + smooth(0.0, 0.25, (lv * 4.5) % 1) * 0.08;
      const h = o.tops * (0.15 + 0.85 * piece + 0.35 * (ridge(x * 4.1, sd, z * 4.1) - 0.5) + 0.2 * (vn(x * 11, sd, z * 11) - 0.5));
      q[1] -= Math.min(Math.max(0, h), band * 0.8) * w;   // never through the block's own band (no folds)
    }
    return q;
  };
  const faces = [];
  if (!o.skip.x0) faces.push(['x', 0, -1]); if (!o.skip.x1) faces.push(['x', 1, 1]);
  if (!o.skipBottom) faces.push(['y', 0, -1]); if (S.y1 > 0) faces.push(['y', 1, 1]);
  if (!o.skip.z0) faces.push(['z', 0, -1]); if (!o.skip.z1) faces.push(['z', 1, 1]);
  const T3 = { x: tx, y: ty, z: tz };
  for (const [ax, hiSide, sg] of faces) {
    // the face's two in-plane axes and the fixed coordinate
    const [ua, va] = ax === 'x' ? ['z', 'y'] : ax === 'y' ? ['x', 'z'] : ['x', 'y'];
    const fixed = B[{ x: 0, y: 2, z: 4 }[ax] + hiSide];
    const U = T3[ua], V = T3[va], nu = U.length, nv = V.length;
    const N = [ax === 'x' ? sg : 0, ax === 'y' ? sg : 0, ax === 'z' ? sg : 0];
    // the face's (u, v) frame as BB.quad has it: T horizontal (x on a top face), B = N x T
    const Tv = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [-N[2], 0, N[0]];   // normalize(cross(up, N)) for an axis normal
    const Bv = [N[1] * Tv[2] - N[2] * Tv[1], N[2] * Tv[0] - N[0] * Tv[2], N[0] * Tv[1] - N[1] * Tv[0]];
    const corners = [[B[0], B[2], B[4]], [B[1], B[3], B[5]]].map((p) => { const q = p.slice(); q[{ x: 0, y: 1, z: 2 }[ax]] = fixed; return q; });
    const du = corners.map((p) => p[0] * Tv[0] + p[1] * Tv[1] + p[2] * Tv[2]), dv = corners.map((p) => p[0] * Bv[0] + p[1] * Bv[1] + p[2] * Bv[2]);
    const u0 = Math.min(...du), v0 = Math.min(...dv), FW = Math.abs(du[1] - du[0]), FH = Math.abs(dv[1] - dv[0]);
    const pos = new Float32Array(nu * nv * 3), orig = new Float32Array(nu * nv * 3), kk = new Float32Array(nu * nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const p = { x: 0, y: 0, z: 0 }; p[ax] = fixed; p[ua] = U[i]; p[va] = V[j];
      const q = P(p.x, p.y, p.z), id = (j * nu + i) * 3;
      pos[id] = q[0]; pos[id + 1] = q[1]; pos[id + 2] = q[2]; orig[id] = p.x; orig[id + 1] = p.y; orig[id + 2] = p.z;
      kk[j * nu + i] = Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z);
    }
    // normals: of the displaced surface itself, by small differences a little inside the face from the vertex (so a
    // block's edge on a joint stays sharp and a worn arris curves only where it is worn)
    const nrm = new Float32Array(nu * nv * 3), ia = { x: 0, y: 1, z: 2 }, e = 0.004;
    const lo = [B[0], B[2], B[4]], hi = [B[1], B[3], B[5]];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const id = (j * nu + i) * 3, p = [orig[id], orig[id + 1], orig[id + 2]];
      for (const a of [ia[ua], ia[va]]) p[a] = Math.min(Math.max(p[a], lo[a] + 0.009), hi[a] - 0.009);
      const at = (du, dv) => { const q = p.slice(); q[ia[ua]] += du; q[ia[va]] += dv; return P(q[0], q[1], q[2]); };
      const pu = at(e, 0), mu = at(-e, 0), pv = at(0, e), mv = at(0, -e);
      const eu = [pu[0] - mu[0], pu[1] - mu[1], pu[2] - mu[2]], ev = [pv[0] - mv[0], pv[1] - mv[1], pv[2] - mv[2]];
      let n = [eu[1] * ev[2] - eu[2] * ev[1], eu[2] * ev[0] - eu[0] * ev[2], eu[0] * ev[1] - eu[1] * ev[0]];
      if (n[0] * N[0] + n[1] * N[1] + n[2] * N[2] < 0) n = n.map((v) => -v);
      const l = Math.hypot(...n) || 1;
      nrm[id] = n[0] / l; nrm[id + 1] = n[1] / l; nrm[id + 2] = n[2] / l;
    }
    const push = (i, j) => {
      const id = (j * nu + i) * 3, ox = orig[id], oy = orig[id + 1], oz = orig[id + 2];
      bb.p.push(pos[id], pos[id + 1], pos[id + 2]); bb.n.push(nrm[id], nrm[id + 1], nrm[id + 2]);
      bb.f.push(ox * Tv[0] + oy * Tv[1] + oz * Tv[2] - u0, ox * Bv[0] + oy * Bv[1] + oz * Bv[2] - v0, FW, FH);
      bb.b.push(o.bid); bb.k.push(kk[j * nu + i]);
    };
    // wind counter-clockwise about N: (u along ua, v along va); flip when ua x va points against N
    const ux = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, A = ux[ua], Bq = ux[va];
    const cr = [A[1] * Bq[2] - A[2] * Bq[1], A[2] * Bq[0] - A[0] * Bq[2], A[0] * Bq[1] - A[1] * Bq[0]];
    const flip = cr[0] * N[0] + cr[1] * N[1] + cr[2] * N[2] < 0;
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      const t = flip ? [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]] : [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]];
      for (const [a, b] of t) push(a, b);
    }
  }
}
