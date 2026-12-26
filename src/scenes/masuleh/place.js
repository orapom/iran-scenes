// Where every house of the plan stands: its floor on the lane before it, its roof (wherever the slope allows it) level
// with the lane of the house behind, as in the real town. Then the ground is shaped to them: a level lane before each
// front, the terrace behind each back wall, and the walks and stairs eased along their length.
import { MathUtils } from 'three';
import { HOUSES, BAZAAR, SHRINE, HOTEL, RESERVOIR, PATHS, COURT } from './plan.js';
import { sample, inPoly } from './lines.js';

export function placeHouses(G, r) {
  const R = (a, b) => a + r() * (b - a), list = [];
  const add = (q, kind) => {
    const [xl, nl, xr, nr, D, o = ''] = q, w = Math.hypot(xr - xl, nr - nl), rx = (xr - xl) / w, rz = -(nr - nl) / w, x = (xl + xr) / 2, z = -(nl + nr) / 2;
    const h = { x, z, w, D, rx, rz, fx: -rz, fz: rx, kind, opt: o, i: list.length };
    h.at = (u, v) => [x + rx * u + h.fx * v, z + rz * u + h.fz * v];   // u along the front, v out of it (negative: into the hill)
    const g = (u, v) => { const [a, b] = h.at(u, v); return G.natural(a, -b); };
    h.yb = (g(-w * 0.35, 1.2) + g(0, 1.2) + g(w * 0.35, 1.2)) / 3; h.back = (g(-w * 0.3, -D - 1.2) + g(0, -D - 1.2) + g(w * 0.3, -D - 1.2)) / 3;
    list.push(h); return h;
  };
  for (const q of HOUSES) add(q, q[5]?.includes('r') ? 'ruin' : q[5]?.includes('b') ? 'hall' : q[5] === 't' ? 'talar' : 'house');
  for (const q of BAZAAR) add(q, 'shop');
  add([...SHRINE.front, SHRINE.depth], 'shrine'); add(HOTEL, 'hotel'); add(RESERVOIR, 'yard');
  // from the top of the town down: each looks for the house standing on its roof's edge
  const order = [...list].sort((a, b) => b.yb - a.yb), done = [];
  for (const h of order) {
    let T = h.back, behind = null;
    for (const o of done) { const dx = o.x - h.x, dz = o.z - h.z, u = dx * h.rx + dz * h.rz, v = -(dx * h.fx + dz * h.fz) - h.D; if (Math.abs(u) < h.w / 2 + o.w * 0.3 && v > -2 && v < 5 && o.rx * h.rx + o.rz * h.rz > 0.8 && o.yb > h.yb + 1.5 && (!behind || Math.abs(u) < behind.u)) behind = { o, u: Math.abs(u) }; }
    if (behind) T = MathUtils.clamp(behind.o.yb, h.back - 2.2, h.back + 2.2);
    T = Math.max(T, h.yb + 0.2); h.T = T;
    const rise = T - h.yb;
    if (h.kind === 'shop') { h.floors = Math.max(1, Math.round((rise - 0.62) / 2.8)) + (behind?.o.kind === 'shop' ? 0 : 1); h.FL = behind?.o.kind === 'shop' ? MathUtils.clamp((rise - 0.62) / h.floors, 2.5, 3.3) : 2.75; }
    else if (h.kind === 'hall') { h.floors = 1; h.FL = 4.2; } else if (h.kind === 'hotel') { h.floors = 3; h.FL = 3; }
    else if (h.kind === 'shrine') { h.floors = 1; h.FL = rise + 6.1; } else if (h.kind === 'yard') { h.floors = 0; h.FL = 0; }
    else if (h.kind === 'talar') { h.floors = 2; h.FL = 2.8; }
    else if (h.kind === 'ruin') { h.floors = 1; h.FL = Math.max(2.6, rise + 0.4); }
    else {
      let f = Math.max(1, Math.ceil((rise - 1.1) / 2.95)), FL = MathUtils.clamp((rise - 0.62) / f, 2.5, 3.15);
      if (r() < (f === 1 ? 0.86 : 0.55) && f < 4 && h.D > 6.4) { f++; FL = R(2.6, 2.95); }
      if (h.opt.includes('f1')) { f = 1; FL = 2.8; }
      h.floors = f; h.FL = FL;
    }
    h.top = h.yb + 0.5 + h.floors * h.FL; if (h.kind === 'yard') h.top = h.yb + 2.6;
    h.flush = Math.abs(h.top + 0.15 - T) < 0.6; if (h.flush) h.T = T = h.top + 0.12;
    h.topRel = h.top - h.yb; done.push(h);
  }
  const shr = list.find((h) => h.kind === 'shrine');
  // a grid to find the houses near a point
  const C = 16, grid = new Map(), key = (i, j) => (i + 512) * 1024 + j + 512;
  for (const h of list) { const rr = Math.hypot(h.w / 2, h.D / 2) + 6, [cx, cz] = h.at(0, -h.D / 2); for (let i = Math.floor((cx - rr) / C); i <= Math.floor((cx + rr) / C); i++) for (let j = Math.floor((cz - rr) / C); j <= Math.floor((cz + rr) / C); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(h); } }
  const nearList = (x, z) => grid.get(key(Math.floor(x / C), Math.floor(z / C))) || [];
  const local = (h, x, z) => { const dx = x - h.x, dz = z - h.z; return [dx * h.rx + dz * h.rz, dx * h.fx + dz * h.fz]; };
  const inside = (x, z, m = 0) => { for (const h of nearList(x, z)) { const [u, v] = local(h, x, z); if (Math.abs(u) < h.w / 2 + m && v < m && v > -h.D - m) return h; } return null; };
  // the ground at a point as the houses want it: { h, k } (k 0..1: how firmly) or null; in: under a house
  function pad(x, z) {
    let sw = 0, sh = 0, mk = 0;
    const yardHere = x > -62 && x < -2 && z > 34 && z < 68 && inPoly(COURT, x, -z);
    for (const h of nearList(x, z)) {
      const [u, v] = local(h, x, z), a = Math.abs(u) - h.w / 2;
      if (a < 0.35 && v < 0.35 && v > -h.D - 0.3) return { h: h.kind === 'yard' ? h.yb : h.kind === 'talar' && v > -5.9 ? h.yb - 0.14 : v > -h.D + 1.9 || h.kind === 'shrine' && v > -h.D + 0.6 ? h.yb - 0.14 : Math.min(h.T, h.top) - 0.1, k: 1, in: h };
      let k = 0, y = 0;
      const L = h.kind === 'shop' ? 7.5 : 4.4; if (v >= 0 && v < L && a < 2.4) { k = MathUtils.smoothstep(L - v, 0, 1.8) * MathUtils.smoothstep(2.4 - a, 0, 1.6); y = h.yb - 0.03; }
      else if (v <= -h.D && v > -h.D - 3.2 && a < 2) { k = 0.8 * MathUtils.smoothstep(3.2 + v + h.D, 0, 1.6) * MathUtils.smoothstep(2 - a, 0, 1.4); y = h.T - 0.04; }
      if (k > 0) { sw += k; sh += k * y; mk = Math.max(mk, k); }
    }
    if (yardHere) return { h: shr.T - 0.03, k: 1, court: true };
    return sw > 0 ? { h: sh / sw, k: mk } : null;
  }
  return { list, inside, pad, nearList, local };
}

// the ground as a grid of its own (xs, zs: the lines), fine in the town, wide apart far out; heightAt reads it back
export function* shapeGround(G, P) {
  const xs = [], zs = [], line = (a, lo, hi, end0, end1, fine) => { const neg = []; for (let x = lo, d = fine; x > end0;) { d = Math.min(30, d * 1.055); x -= d; neg.push(x); } a.push(...neg.reverse()); for (let x = lo; x < hi; x += fine) a.push(x); for (let x = hi, d = fine; x < end1;) { a.push(x); d = Math.min(30, d * 1.055); x += d; } a.push(end1); };
  line(xs, -262, 216, -1500, 2600, 1.7); line(zs, -242, 252, -3200, 640, 1.7);
  const NX = xs.length, NZ = zs.length, H = new Float32Array(NX * NZ), flag = new Uint8Array(NX * NZ);   // 1 under a house, 2 lane
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    if (!i && j % 60 === 59) yield;
    const x = xs[i], z = zs[j], k = j * NX + i; let h = G.natural(x, -z);
    if (x > -270 && x < 280 && z > -245 && z < 290) { const p = P.pad(x, z); if (p) { h = MathUtils.lerp(h, p.h, p.k); if (p.in) flag[k] = 1; else if (p.court) flag[k] = 4; else if (p.k > 0.75) flag[k] = 2; } }
    H[k] = h;
  }
  const loc = (a, v) => { let lo = 0, hi = a.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= v) lo = m; else hi = m - 1; } return lo; };
  const heightAt = (x, z) => {
    const i = loc(xs, x), j = loc(zs, z), fx = MathUtils.clamp((x - xs[i]) / (xs[i + 1] - xs[i]), 0, 1), fz = MathUtils.clamp((z - zs[j]) / (zs[j + 1] - zs[j]), 0, 1), a = j * NX + i;
    return fx + fz < 1 ? H[a] + (H[a + 1] - H[a]) * fx + (H[a + NX] - H[a]) * fz : H[a + NX + 1] + (H[a + NX] - H[a + NX + 1]) * (1 - fx) + (H[a + 1] - H[a + NX + 1]) * (1 - fz);
  };
  // the walks: an even slope along each, cut level across; where one runs over a roof the roof is the walk
  const walks = [];
  for (const W of PATHS) {
    const q = sample(W.p, 1); let h = q.map(([x, n]) => { const o = P.inside(x, -n); return o ? (Math.abs(o.top - o.T) < 1 ? o.top + 0.12 : NaN) : heightAt(x, -n); });
    for (let i = 0; i < h.length; i++) if (Number.isNaN(h[i])) h[i] = h[i - 1] ?? heightAt(q[i][0], -q[i][1]);
    for (let k = 0; k < 8; k++) h = h.map((v, i) => (h[Math.max(0, i - 1)] + v * 2 + h[Math.min(h.length - 1, i + 1)]) / 4);
    walks.push({ ...W, q, h });
  }
  for (const W of walks) W.q.forEach(([x, n], s) => {
    if (s % 1) return; const z = -n, hw = W.w / 2, i0 = loc(xs, x - hw - 2), i1 = loc(xs, x + hw + 2) + 1, j0 = loc(zs, z - hw - 2), j1 = loc(zs, z + hw + 2) + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * NX + i; if (flag[k] === 1) continue; const d = Math.hypot(xs[i] - x, zs[j] - z); if (d > hw + 1.6) continue;
      const w = MathUtils.smoothstep(hw + 1.6 - d, 0, 1.6) * 0.55; H[k] += (W.h[s] - H[k]) * w; if (d < hw + 0.3) flag[k] = 3;
    }
  });
  return { xs, zs, NX, NZ, H, flag, heightAt, walks };
}
