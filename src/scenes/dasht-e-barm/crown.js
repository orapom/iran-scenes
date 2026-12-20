// A mature Persian oak grown the way a real crown fills out: the crown is one broad dome, wider than tall, made of
// many leaf masses (clumps, each a little dome of its own) packed to its edge, so its outline is scalloped and only small
// holes of sky show. The wood grows to the leaves (space colonisation): a short, thick, leaning trunk divides at about
// 1.5-2 m into two to four heavy, twisting limbs, and from them shoots grow toward every clump, forking as they go.
// Branch thickness follows the pipe model (each limb carries the twigs beyond it). Returns the same skeleton shape as
// growOak (limbs as point/radius chains, tips) plus the clumps, so the sprigs can be lit clump by clump, and an
// opaque inner core (the deep, dark foliage) that fills the dome behind the outer leaves.
import { Vector3, MathUtils, IcosahedronGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2 } from './noise.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

// o: { seed, h (top, m), w (crown width), base (lowest leaves, m), trunkH (first fork), r0 (trunk radius), lean (deg),
//      limbs (heavy limbs, 2-4), stems, clumps (count), clumpR [min,max], gnarl, step }
export function growCrown(o) {
  const r = rng(o.seed), nz = simplex2(o.seed + 5);
  const R = (a, b) => a + (b - a) * r();
  const base = o.base ?? 1.9, top = o.h;
  const cy = base + (top - base) * 0.4;           // the widest part sits low: a dome, not a ball
  const ryT = top - cy, ryB = cy - base, rx = o.w * 0.5;
  // the crown's outline: a little lopsided (some sides reach further), the underside flat (grazed and shaded)
  const reach = (az) => 1 + 0.1 * nz(Math.cos(az) * 0.9 + 3, Math.sin(az) * 0.9) + 0.05 * nz(Math.cos(az) * 2.3, Math.sin(az) * 2.3 + 7);
  // the trunk leans one way and the crown rides out over that side (a/049: leaning singles, crowns carried to one side)
  const leanAz = R(0, Math.PI * 2), shift = o.shift ?? 0.05;
  const offX = (Math.cos(leanAz) * shift + R(-0.04, 0.04)) * rx, offZ = (Math.sin(leanAz) * shift + R(-0.04, 0.04)) * rx;
  function envQ(p) {
    const dx = p.x - offX, dz = p.z - offZ, dy = p.y - cy, az = Math.atan2(dz, dx);
    const rr = Math.hypot(dx, dz) / (rx * reach(az));
    const yy = dy > 0 ? dy / ryT : -dy / ryB;
    return dy > 0 ? Math.hypot(rr, yy) : Math.pow(Math.pow(rr, 2.2) + Math.pow(yy, 2.2), 1 / 2.2);
  }
  // a point on the envelope in direction (u: azimuth, v: -1 underside .. 1 top), scaled by f
  function onEnv(az, el, f) {
    const ce = Math.cos(el), se = Math.sin(el);
    const k = reach(az);
    let x = Math.cos(az) * ce * rx * k, y = se * (se > 0 ? ryT : ryB), z = Math.sin(az) * ce * rx * k;
    if (se < 0) { const s = Math.pow(Math.pow(ce, 2.2) + Math.pow(-se, 2.2), -1 / 2.2); x *= s; y *= s; z *= s; }
    return V(offX + x * f, cy + y * f, offZ + z * f);
  }

  // ---------------------------------------------------------------- the leaf masses
  const clumps = [];
  const nC = o.clumps ?? 150, [cr0, cr1] = o.clumpR ?? [0.65, 1.15];
  let guard = 0;
  while (clumps.length < nC && guard++ < nC * 40) {
    // even cover of the dome's surface (area-weighted elevation), a few deeper inside, fewer underneath
    const az = R(0, Math.PI * 2), sv = R(-0.45, 1), el = Math.asin(sv);
    const inner = r() < 0.16;
    const f = inner ? R(0.4, 0.72) : R(0.8, 0.97);
    const p = onEnv(az, el, f);
    const cr = R(cr0, cr1) * (inner ? 1.1 : 1) * (p.y < cy ? 0.85 : 1);
    // keep them from piling on each other
    let ok = true;
    for (const c of clumps) if (c.p.distanceTo(p) < (c.r + cr) * 0.62) { ok = false; break; }
    if (!ok) continue;
    if (p.y - cr * 0.4 < base - 0.15) p.y = base - 0.15 + cr * 0.4;
    clumps.push({ p, r: cr, inner, shade: R(0.82, 1.15) });
  }

  // ---------------------------------------------------------------- attraction points, clustered in the clumps
  const att = [];
  for (const c of clumps) {
    const n = Math.round((o.attract ?? 16) * (0.6 + c.r * 0.6));
    for (let i = 0; i < n; i++) {
      // a dome of points: more on the clump's outer side (toward the light) than its inside
      const d = V(R(-1, 1), R(-1, 1), R(-1, 1)); if (d.lengthSq() > 1) { i--; continue; }
      const out = V(c.p.x - offX, (c.p.y - cy) * 0.6, c.p.z - offZ).normalize();
      if (d.dot(out) < -0.3 && r() < 0.6) d.addScaledVector(out, 0.6);
      const p = c.p.clone().addScaledVector(d, c.r);
      if (p.y < base - 0.1) p.y = base - 0.1 + r() * 0.2;
      att.push({ p, alive: true, best: -1, bd: 1e9, clump: c });
    }
  }

  // ---------------------------------------------------------------- the trunk and the heavy limbs
  const nodes = [];   // { p, parent, dir, grow (may branch), depth }
  const addNode = (p, parent, grow = true) => { nodes.push({ p: p.clone(), parent, grow, kids: 0, ax: 0, ay: 0, az: 0, n: 0 }); return nodes.length - 1; };
  const stems = o.stems ?? 1;
  const stemTops = [];
  for (let s = 0; s < stems; s++) {
    const a = leanAz + s * 2.2 + R(-0.3, 0.3), lean = MathUtils.degToRad((o.lean ?? 8) * R(0.7, 1.15) + (s ? R(8, 16) : 0));
    const d = V(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
    const start = stems > 1 ? V(Math.cos(a) * o.r0 * 0.6, -0.15, Math.sin(a) * o.r0 * 0.6) : V(0, -0.15, 0);
    let prev = addNode(start, -1, false);
    const len = (o.trunkH ?? 1.7) * (s ? R(0.8, 1.0) : 1), n = Math.ceil(len / 0.18), p = start.clone(), dir = d.clone();
    for (let i = 1; i <= n; i++) {
      dir.add(V(R(-1, 1), R(-0.3, 0.3), R(-1, 1)).multiplyScalar(0.05)).normalize();
      p.addScaledVector(dir, len / n);
      prev = addNode(p, prev, false);
    }
    stemTops.push({ i: prev, dir: dir.clone() });
  }
  // the heavy limbs: spread round the tree, 30-60 degrees off the vertical, twisting
  const nL = o.limbs ?? 3;
  stemTops.forEach((st, si) => {
    const nl = si === 0 ? nL : Math.max(2, nL - 1);
    const roll = R(0, Math.PI * 2);
    for (let k = 0; k < nl; k++) {
      // spread round the tree, or (one-sided trees) fanned out over the side the trunk leans to; each limb its own angle
      const az = o.oneSided ? leanAz + (k - (nl - 1) / 2) * R(0.7, 1.1) + R(-0.3, 0.3) : roll + k * (Math.PI * 2 / nl) + R(-0.6, 0.6);
      const el = MathUtils.degToRad(R(o.elMin ?? 40, o.elMax ?? 74));
      const dir = V(Math.sin(el) * Math.cos(az), Math.cos(el), Math.sin(el) * Math.sin(az));
      let prev = st.i; const p = nodes[st.i].p.clone();
      const len = R(0.8, 2.0) * rx / 5.5 * (o.limbLen ?? 1), n = Math.ceil(len / 0.2);
      const wob = V(R(-1, 1), 0, R(-1, 1)).normalize();
      for (let i = 1; i <= n; i++) {
        wob.add(V(R(-1, 1), R(-0.5, 0.5), R(-1, 1)).multiplyScalar(0.5)).normalize();
        dir.addScaledVector(wob, (o.gnarl ?? 0.7) * 0.09); dir.y += 0.04; dir.normalize();
        p.addScaledVector(dir, len / n);
        prev = addNode(p, prev, i > n * 0.5);
      }
    }
  });

  // ---------------------------------------------------------------- space colonisation
  const D = o.step ?? 0.2, DI = 2.4, DK = 0.32, DK2 = DK * DK, DI2 = DI * DI;
  // attraction points in a grid (cell = DI), each keeping its nearest node; only new nodes are tested against them
  const key = (x, y, z) => ((Math.floor(x / DI) + 512) * 1024 + (Math.floor(y / DI) + 512)) * 1024 + (Math.floor(z / DI) + 512);
  const grid = new Map();
  for (let i = 0; i < att.length; i++) { const p = att[i].p, k = key(p.x, p.y, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  function offer(ni) {
    const nd = nodes[ni]; if (!nd.grow) return;
    const p = nd.p, cx = Math.floor(p.x / DI), cyy = Math.floor(p.y / DI), cz = Math.floor(p.z / DI);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const list = grid.get(((cx + a + 512) * 1024 + (cyy + b + 512)) * 1024 + (cz + c + 512)); if (!list) continue;
      for (const ai of list) {
        const A = att[ai]; if (!A.alive) continue;
        const d2 = A.p.distanceToSquared(p);
        if (d2 < DK2) { A.alive = false; continue; }
        if (d2 < A.bd && d2 < DI2) { A.bd = d2; A.best = ni; }
      }
    }
  }
  for (let i = 0; i < nodes.length; i++) offer(i);
  const tmp = V();
  for (let it = 0; it < 140; it++) {
    for (const n of nodes) { n.ax = n.ay = n.az = 0; n.n = 0; }
    let live = 0;
    for (const A of att) {
      if (!A.alive || A.best < 0) continue; live++;
      const n = nodes[A.best]; tmp.subVectors(A.p, n.p).normalize();
      n.ax += tmp.x; n.ay += tmp.y; n.az += tmp.z; n.n++;
    }
    if (!live) break;
    const start = nodes.length;
    for (let i = 0; i < start; i++) {
      const n = nodes[i]; if (!n.n || n.kids > 3) continue;
      const dir = V(n.ax, n.ay, n.az).normalize();
      // a little wander (the gnarl of an old oak), a faint pull up toward the light
      dir.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(0.22 * (o.gnarl ?? 0.7))); dir.y += 0.05;
      if (n.parent >= 0) { const pd = V().subVectors(n.p, nodes[n.parent].p).normalize(); dir.addScaledVector(pd, 0.35); }
      dir.normalize();
      const p = n.p.clone().addScaledVector(dir, D);
      if (envQ(p) > 1.08) continue;
      n.kids++;
      addNode(p, i, true);
    }
    if (nodes.length === start) break;
    for (let i = start; i < nodes.length; i++) offer(i);
    // points that can no longer be reached by anything forget their node so others may claim them
  }

  // ---------------------------------------------------------------- thickness (pipe model) and chains
  const N = nodes.length, kids = Array.from({ length: N }, () => []);
  for (let i = 0; i < N; i++) if (nodes[i].parent >= 0) kids[nodes[i].parent].push(i);
  const rad = new Float32Array(N), TIP = 0.006, E = 2.25;
  for (let i = N - 1; i >= 0; i--) {
    if (!kids[i].length) { rad[i] = TIP; continue; }
    let s = 0; for (const k of kids[i]) s += Math.pow(rad[k], E);
    rad[i] = Math.pow(s, 1 / E);
  }
  // scale so the trunk has its real girth, then keep the fine wood from getting too thick or too thin
  let rootR = 0; for (let i = 0; i < N; i++) if (nodes[i].parent < 0) rootR = Math.max(rootR, rad[i]);
  // the trunk gets its real girth; below that, thickness falls off a little faster than the pipe model (old oaks
  // carry a few heavy limbs and a mass of fine shoots), down to 5 mm twigs
  const raw = Float32Array.from(rad);
  for (let i = 0; i < N; i++) rad[i] = Math.max(0.0045, o.r0 * Math.pow(raw[i] / rootR, 1.12));
  // smooth the colonised wood a little (each node toward the middle of its neighbours), keeping the heavy wood as grown
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
    const n = nodes[i]; if (n.parent < 0 || kids[i].length !== 1 || rad[i] > 0.12) continue;
    const a = nodes[n.parent].p, b = nodes[kids[i][0]].p;
    n.p.lerp(tmp.addVectors(a, b).multiplyScalar(0.5), 0.4);
  }
  // chains: from each root follow the thickest child; every other child starts a chain of its own, one level deeper
  const limbs = [], tips = [];
  const order = new Int32Array(N);
  function chain(i0, from, depth) {
    const pts = [], rads = [];
    if (from >= 0) { pts.push(nodes[from].p.clone()); rads.push(rad[i0] * 1.04); }
    let i = i0;
    for (;;) {
      pts.push(nodes[i].p.clone()); rads.push(rad[i]); order[i] = depth;
      const ks = kids[i]; if (!ks.length) break;
      let main = ks[0]; for (const k of ks) if (rad[k] > rad[main]) main = k;
      // a heavy fork: the trunk (or limb) ends here in a rounded knuckle and every limb starts afresh from inside it,
      // so no tube bends sharply through the fork
      if (ks.length > 1 && rad[i] > 0.09) {
        const back = nodes[i].parent >= 0 ? nodes[i].parent : i;
        for (const k of ks) chain(k, back, depth + (k === main ? 0 : 1));
        const n = pts.length, d = V().subVectors(pts[n - 1], pts[Math.max(0, n - 2)]).normalize();
        pts.push(pts[n - 1].clone().addScaledVector(d, rads[n - 1] * 0.45)); rads.push(rads[n - 1] * 0.8);
        pts.push(pts[n - 1].clone().addScaledVector(d, rads[n - 1] * 0.8)); rads.push(rads[n - 1] * 0.35);
        limbs.push({ pts, rads, depth, frac: 0 });
        return;
      }
      for (const k of ks) if (k !== main) chain(k, i, depth + 1);
      i = main;
    }
    // a rounded end, and the tip where the leaves sit
    const n = pts.length; if (n < 2) return;
    const d = V().subVectors(pts[n - 1], pts[n - 2]).normalize();
    pts.push(pts[n - 1].clone().addScaledVector(d, rads[n - 1] * 0.7)); rads.push(rads[n - 1] * 0.3);
    limbs.push({ pts, rads, depth, frac: 0 });
  }
  for (let i = 0; i < N; i++) if (nodes[i].parent < 0) chain(i, -1, 0);
  // tips: every end shoot, and the last few nodes of thin shoots, each with its clump
  const nearestClump = (p) => { let best = clumps[0], bd = 1e9; for (const c of clumps) { const d = c.p.distanceToSquared(p) / (c.r * c.r); if (d < bd) { bd = d; best = c; } } return best; };
  for (let i = 0; i < N; i++) {
    const n = nodes[i]; if (n.parent < 0 || raw[i] > TIP * 2.2) continue;
    if (kids[i].length && r() > 0.6) continue;
    const d = V().subVectors(n.p, nodes[n.parent].p).normalize();
    const c = nearestClump(n.p);
    tips.push({ p: n.p.clone(), d, q: Math.min(1, envQ(n.p)), clump: c, end: !kids[i].length });
  }
  return { limbs, tips, clumps, cy, ry: (ryT + ryB) * 0.5, rx, h: top, base, envQ, off: V(offX, 0, offZ), nodes: N };
}

// The deep foliage: an opaque lumpy hull inside the outer leaves (the union of the clumps, shrunk), so the gaps between
// the outer leaf masses show dark, shaded leaves, not the sky straight through the tree. Its shading is in oak.js.
export function crownCore(T, shrink = 0.5, cap = 0.8, detail = 4) {
  const ico = new IcosahedronGeometry(1, detail); ico.deleteAttribute('normal'); ico.deleteAttribute('uv');
  const g = mergeVertices(ico), p = g.attributes.position;
  const C = V(T.off.x, T.cy, T.off.z), d = V(), rel = V();
  const occ = new Float32Array(p.count), rr = new Float32Array(p.count), dirs = [];
  for (let i = 0; i < p.count; i++) {
    d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    // furthest point of the shrunk clumps along this ray from the crown's middle
    let best = 0.4;
    for (const c of T.clumps) {
      const cr = c.r * shrink; rel.subVectors(c.p, C);
      const t = rel.dot(d), perp2 = rel.lengthSq() - t * t;
      if (perp2 < cr * cr && t > 0) best = Math.max(best, t + Math.sqrt(cr * cr - perp2));
    }
    rr[i] = best; dirs.push(d.clone());
  }
  // smooth the hull (no spikes where neighbouring rays meet different clumps), then keep it inside the outer leaves
  const nb = Array.from({ length: p.count }, () => new Set()), ix = g.index.array;
  for (let k = 0; k < ix.length; k += 3) { const a = ix[k], b = ix[k + 1], c = ix[k + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  for (let pass = 0; pass < 6; pass++) { const nr = Float32Array.from(rr); for (let i = 0; i < p.count; i++) { let s = 0; for (const j of nb[i]) s += rr[j]; nr[i] = rr[i] * 0.4 + 0.6 * s / nb[i].size; } rr.set(nr); }
  for (let i = 0; i < p.count; i++) {
    const d = dirs[i];
    // the envelope distance along this ray (bisection on envQ), the hull at most cap of it
    let lo = 0, hi = 12; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (T.envQ(V(C.x + d.x * m, C.y + d.y * m, C.z + d.z * m)) < 1) lo = m; else hi = m; }
    const best = Math.max(0.5, Math.min(rr[i], lo * cap));
    p.setXYZ(i, C.x + d.x * best, Math.max(C.y + d.y * best, T.base + 0.35), C.z + d.z * best);
    occ[i] = d.y;
  }
  g.computeVertexNormals();
  g.setAttribute('aUp', new Float32BufferAttribute(occ, 1));
  return g;
}
