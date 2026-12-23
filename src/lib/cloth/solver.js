// Hanging cloth, the physics alone (no three.js: it runs in node too). A sheet of nx x ny points, position-based with compliance (XPBD, two small
// steps in each fixed step of 1/60 s): stretch, shear, bend, a longest distance to where it is held, weight, the air's push on every small face by its
// angle to the wind, gusts that travel along the cloth, the pole it hangs on, and whatever it lies on.
//
//   const s = new Sheet({ w: 2, h: 1.14, nx: 24, ny: 14, hang: 'pole' });
//   s.step({ speed: 6 });  // 1/60 s in a wind of 6 m/s; s.X, s.Y, s.Z: metres, row by row from the top, x from the hoist
// The sheet's own frame: x from the hoist to the free end (hang 'pole': down the wind), y up, z across; the hoist's middle at the origin ('pole'),
// the middle of the upper edge at the origin (the other ways of hanging).
export const DT = 1 / 60;
const SUB = 2, H = DT / SUB, IH = 1 / H, G = 9.81, RHO = 1.2;
// a smooth noise ring that the gusts are read from
const N = 1024, RING = new Float64Array(N + 1);
{ let a = 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 * 2 - 1; }, p = Array.from({ length: 256 }, r);
  for (let i = 0; i <= N; i++) { const x = (i % N) / 4, k = Math.floor(x), f = x - k, s = f * f * f * (f * (f * 6 - 15) + 10); RING[i] = p[k & 255] * (1 - s) + p[(k + 1) & 255] * s; } }
const ring = (x) => { x = (x * 4) % N; if (x < 0) x += N; const k = x | 0; return RING[k] + (RING[k + 1] - RING[k]) * (x - k); };

// a box with rounded edges for a cloth to lie on, its top's middle at the origin; MARGIN: how far off it the points stay, so that the cloth between them does not cut its edges
export const MARGIN = 0.016;
export function onBox([bx, by, bz]) {
  const r = Math.min(0.03, bx / 2, by / 2, bz / 2), R = r + MARGIN, a = bx / 2 - r, b = by / 2 - r, c = bz / 2 - r;
  return (p) => {
    const x = p[0], y = p[1] + by / 2, z = p[2], ax = Math.abs(x) - a, ay = Math.abs(y) - b, az = Math.abs(z) - c; if (ax >= R || ay >= R || az >= R) return false;
    if (ax <= 0 && ay <= 0 && az <= 0) { if (ay >= ax && ay >= az) p[1] = Math.sign(y) * (b + R) - by / 2; else if (ax > az) p[0] = Math.sign(x) * (a + R); else p[2] = Math.sign(z) * (c + R); return true; }
    const dx = Math.max(0, ax), dy = Math.max(0, ay), dz = Math.max(0, az), l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l >= R) return false; const f = R / l - 1;
    p[0] += Math.sign(x) * dx * f; p[1] += Math.sign(y) * dy * f; p[2] += Math.sign(z) * dz * f; return true;
  };
}

export class Sheet {
  // hang: 'pole' (the hoist held all along, or by `clips` rings), 'bar' (the upper edge), 'line' (the upper edge along a sagging line),
  //       'corners' (the two upper corners), 'spread' (the upper edge and the two lower corners), 'frame' (the upper and the lower edge), 'free'
  //       (nothing: it falls on `lie`), 'over' (thrown over a box: over = [x, y, z] its size, off = [x, z] how far the cloth's middle is from the box's; the
  //       origin is the middle of the box's top, the cloth's breadth along x, its height along z). slack: the held edges are this much nearer than the cloth is long
  // taper: 0 a rectangle, 1 a triangle; mass kg/m2; air: the mass of air that moves with the cloth, kg/m2; bend, shear: 0..1 stiffness
  // foot: kg of a bar or fringe along the lower edge; pole: its radius (0: none); lie(p): moves a point out of what it lies on, true when it touches
  constructor({ w = 2, h = 1.2, nx = 24, ny = 14, hang = 'pole', clips = 0, taper = 0, mass = 0.13, air = 0.12, bend = 0.05, shear = 0.5, foot = 0, pole = 0.03, sag = 0, slack = 0.012, over = null, off = null, seed = 1, lie = null } = {}) {
    Object.assign(this, { w, h, nx, ny, hang, mass, air, foot, pole: hang === 'pole' ? pole : 0, lie, seed, wet: 0, inner: 0.05, idle: 0, asleep: false, self: true, down: [0, -1, 0], t: seed * 17.3, dx: w / (nx - 1), dy: h / (ny - 1) }); if (over) this.lie = onBox(over); this.rounds = hang === 'frame' || hang === 'spread' ? 6 : over ? 3 : 1;
    const n = this.n = nx * ny, F = (m = n) => new Float64Array(m);
    this.X = F(); this.Y = F(); this.Z = F(); this.PX = F(); this.OX = F(); this.OY = F(); this.OZ = F(); this.PY = F(); this.PZ = F(); this.VX = F(); this.VY = F(); this.VZ = F();
    this.AX = F(); this.AY = F(); this.AZ = F(); this.C = F(); this.W = F().fill(1);
    const top = hang === 'pole' ? h / 2 : 0, left = hang === 'pole' ? pole + 0.012 : -w / 2, rx = this.RX = F(), ry = this.RY = F();
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      const u = i / (nx - 1), v = j / (ny - 1);
      rx[k] = left + u * w; ry[k] = hang === 'pole' ? top - (0.5 + (v - 0.5) * (1 - taper * u)) * h : -v * h;
      if (hang !== 'pole' && taper) rx[k] = left + w * (0.5 + (u - 0.5) * (1 - taper * v));
      if (over) { this.throwOver(k, u, v, over, off || [0, 0]); continue; }
      const tight = hang === 'spread' || hang === 'frame' ? 1 - slack : 1; this.X[k] = rx[k] * tight; this.Y[k] = ry[k] * tight - (hang === 'line' ? sag * 4 * u * (1 - u) : 0);
      const held = hang === 'pole' ? i === 0 && (!clips || Math.round(j * (clips - 1) / (ny - 1)) * (ny - 1) / (clips - 1) - j < 0.5 && Math.abs(Math.round(j * (clips - 1) / (ny - 1)) * (ny - 1) / (clips - 1) - j) <= 0.5)
        : hang === 'bar' || hang === 'line' ? j === 0 : hang === 'spread' ? j === 0 || (j === ny - 1 && (i === 0 || i === nx - 1)) : hang === 'frame' ? j === 0 || j === ny - 1 : hang === 'corners' ? j === 0 && (i === 0 || i === nx - 1) : false;
      if (held) this.W[k] = 0;
    }
    // rest lengths: along the rows, down the columns, the two diagonals
    const d = (a, b) => Math.hypot(rx[a] - rx[b], ry[a] - ry[b]); this.LH = F(); this.LV = F(); this.LA = F(); this.LB = F();
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      if (i < nx - 1) this.LH[k] = d(k, k + 1); if (j < ny - 1) this.LV[k] = d(k, k + nx);
      if (i < nx - 1 && j < ny - 1) { this.LA[k] = d(k, k + nx + 1); this.LB[k] = d(k + 1, k + nx); }
    }
    this.LH2 = F(); this.LV2 = F(); for (let k = 0; k < n; k++) { if (k % nx < nx - 2) this.LH2[k] = this.LH[k] + this.LH[k + 1]; if (k < n - 2 * nx) this.LV2[k] = this.LV[k] + this.LV[k + nx]; }
    // the nearest held point of each point: it can never be farther from it than the cloth is long
    const held = []; for (let k = 0; k < n; k++) if (!this.W[k]) held.push(k); this.held = held; this.TO = new Int32Array(n).fill(-1); this.TL = F();
    for (let k = 0; k < n; k++) if (this.W[k]) { let b = 1e9; for (const q of held) { const e = d(k, q); if (e < b) { b = e; this.TO[k] = q; this.TL[k] = e * 1.004; } } }
    this.kShear = 0.02 + (1 - shear) * 1.2; this.kBend = 1 / Math.max(1e-4, bend); this.save();
  }
  save() { this.OX.set(this.X); this.OY.set(this.Y); this.OZ.set(this.Z); this.PX.set(this.X); this.PY.set(this.Y); this.PZ.set(this.Z); }
  // where a point of a cloth thrown over a box starts: flat on the top, bent down over the edge, fanned out round the corners. What lies on the top is held:
  // its weight keeps it there (on a rail it is tied)
  throwOver(k, u, v, [bx, , bz], [ox, oz]) {
    const { w, h, nx, ny } = this, x = (u - 0.5) * w + ox, z = (v - 0.5) * h + oz, ex = Math.max(0, Math.abs(x) - bx / 2), ez = Math.max(0, Math.abs(z) - bz / 2), l = Math.hypot(ex, ez), q = l > 0 ? 0.14 * l + MARGIN * 1.2 : 0;
    this.RX[k] = x; this.RY[k] = z; this.X[k] = Math.sign(x) * (Math.min(Math.abs(x), bx / 2) + (l ? ex / l * q : 0)); this.Z[k] = Math.sign(z) * (Math.min(Math.abs(z), bz / 2) + (l ? ez / l * q : 0)); this.Y[k] = MARGIN - l * 0.98;
    if (Math.abs(x) <= Math.max(bx / 2 + 1e-6, w / (nx - 1) * 0.51) && Math.abs(z) <= Math.max(bz / 2 + 1e-6, h / (ny - 1) * 0.51)) this.W[k] = 0;
  }
  // moves a held point (a hand, a line that swings)
  hold(k, x, y, z) { this.X[k] = x; this.Y[k] = y; this.Z[k] = z; }

  // the air's push, once a step. wind: speed m/s and its direction in the sheet's frame (default along x for a pole, along z otherwise)
  blow({ speed = 0, dir = null, rough = 1 } = {}, steps = 1) {
    const { nx, ny, X, Y, Z, VX, VY, VZ, AX, AY, AZ, C, W } = this, area = this.dx * this.dy, m0 = (this.mass * (1 + 0.8 * this.wet)), m = m0 + this.air, t = this.t, pole = this.hang === 'pole';
    const gw = G * m0 / m, g = this.down; AX.fill(g[0] * gw); AY.fill(g[1] * gw); AZ.fill(g[2] * gw); C.fill(0);
    const dx = dir ? dir[0] : pole ? 1 : 0, dy = dir ? dir[1] : 0, dz = dir ? dir[2] : pole ? 0 : 1, lv = Math.hypot(dx, dz) || 1, sx = -dz / lv, sz = dx / lv;   // s: across the wind, level
    // gusts: they travel at ~0.6 of the wind; the eddies behind the pole push the cloth to one side, then the other, wider toward the free end
    const adv = this.adv = (this.adv || 0) + speed * 0.62 * DT * steps, L1 = 0.55 + 0.12 * this.w, L2 = L1 * 0.41, kn = 0.5 * RHO * 1.15 / m * 0.25, kt = 0.5 * RHO * 0.035 / m * 0.25, sd = this.seed * 31.7;
    for (let j = 0, k = 0; j < ny - 1; j++, k++) for (let i = 0; i < nx - 1; i++, k++) {
      const a = k, b = k + 1, c = k + nx, d = c + 1;
      const x = (X[a] + X[d]) * 0.5, y = (Y[a] + Y[d]) * 0.5, z = (Z[a] + Z[d]) * 0.5, s = x * dx + z * dz, q = (s - adv);
      const e1 = ring(q / L1 + y * 0.45 + sd), e2 = ring(q / L2 - y * 0.8 + sd * 2), e3 = ring(q / (L1 * 2.7) + y * 0.2 + sd * 3 + 90);
      const side = speed * rough * (pole ? 0.42 * e1 + 0.2 * e2 : 0.3 * e1 + 0.14 * e2), along = speed * (1 + 0.28 * rough * e3), up = speed * rough * 0.12 * e2;
      const rxv = dx * along + sx * side - (VX[a] + VX[d]) * 0.5, ryv = dy * along + up - (VY[a] + VY[d]) * 0.5, rzv = dz * along + sz * side - (VZ[a] + VZ[d]) * 0.5;
      // the face: the cross of its diagonals (twice its area long)
      const ux = X[d] - X[a], uy = Y[d] - Y[a], uz = Z[d] - Z[a], vx = X[b] - X[c], vy = Y[b] - Y[c], vz = Z[b] - Z[c];
      let nX = uy * vz - uz * vy, nY = uz * vx - ux * vz, nZ = ux * vy - uy * vx; const len = Math.sqrt(nX * nX + nY * nY + nZ * nZ) + 1e-12; nX /= len; nY /= len; nZ /= len;
      const vn = rxv * nX + ryv * nY + rzv * nZ, rel = Math.sqrt(rxv * rxv + ryv * ryv + rzv * rzv), big = len * 0.5 / area, cn = kn * Math.abs(vn) * big, ct = kt * rel * big;
      const f = (cn - ct) * vn, fx = f * nX + ct * rxv, fy = f * nY + ct * ryv, fz = f * nZ + ct * rzv, cc = cn + ct;
      AX[a] += fx; AX[b] += fx; AX[c] += fx; AX[d] += fx; AY[a] += fy; AY[b] += fy; AY[c] += fy; AY[d] += fy; AZ[a] += fz; AZ[b] += fz; AZ[c] += fz; AZ[d] += fz; C[a] += cc; C[b] += cc; C[c] += cc; C[d] += cc;
    }
    if (this.foot) { const f = this.foot / (nx * area * m) * G; for (let i = nx * (ny - 1); i < this.n; i++) if (W[i]) { AX[i] += f * g[0]; AY[i] += f * g[1]; AZ[i] += f * g[2]; } }
  }

  // one fixed step of 1/60 s
  step(wind) { this.asleep = false;
    this.t += DT; this.odd = !this.odd; if (this.odd || wind?.speed > 9 || this.hang !== 'pole') this.blow(wind, this.odd && !(wind?.speed > 9) && this.hang === 'pole' ? 2 : 1);   // (in lighter wind the air's push is worked out every second step)
    const { n, nx, ny, X, Y, Z, PX, PY, PZ, VX, VY, VZ, AX, AY, AZ, C, W, LH, LV, LA, LB, TO, TL } = this, kS = this.kShear, kB = this.kBend, damp = 1 - 0.25 * H, fold = this.self && (this.count = (this.count || 0) + 1) % 3 === 0 && this.folded();
    for (let s = 0; s < SUB; s++) {
      for (let k = 0; k < n; k++) {
        PX[k] = X[k]; PY[k] = Y[k]; PZ[k] = Z[k]; if (!W[k]) continue;
        const q = H / (1 + C[k] * H); X[k] += (VX[k] = VX[k] * damp + AX[k] * q) * H; Y[k] += (VY[k] = VY[k] * damp + AY[k] * q) * H; Z[k] += (VZ[k] = VZ[k] * damp + AZ[k] * q) * H;
        const o = TO[k]; if (o >= 0) { const x = X[k] - X[o], y = Y[k] - Y[o], z = Z[k] - Z[o], l2 = x * x + y * y + z * z, m = TL[k]; if (l2 > m * m) { const f = m / Math.sqrt(l2); X[k] = X[o] + x * f; Y[k] = Y[o] + y * f; Z[k] = Z[o] + z * f; } }
      }
      // from the held edge outward: along the rows, then the columns, the diagonals, the bends, and back along the rows
      for (let r = 1; r < this.rounds; r++) { this.rows(r & 1 ? 1 : -1); this.links(0, n - nx, nx, LV, 0, 0); if (nx > 8) this.back(); }   // held on more than one side: the pull must reach across
      this.rows(1); this.links(0, n - nx, nx, LV, 0, 0); this.links(0, n - nx, nx + 1, LA, kS, 1); this.links(1, n - nx, nx - 1, LB, kS, 2);
      if (s) { this.links(0, n, 2, this.LH2, kB * 0.5, 3); this.links(0, n - 2 * nx, 2 * nx, this.LV2, kB * 0.5, 3); } this.rows(-1); this.rows(1);
      // folds keep their breadth: points four apart never meet
      if (nx > 8) for (let j = 0; j < ny; j++) for (let i = j & 1, k = j * nx + i; i < nx - 4; i += 2, k += 2) {
        const q = k + 4, L = LH[k] * 0.9, x = X[q] - X[k], y = Y[q] - Y[k], z = Z[q] - Z[k], l2 = x * x + y * y + z * z; if (l2 >= L * L) continue;
        const l = Math.sqrt(l2), f = (l - L) / (l * 3 + 1e-9), fa = f * W[k], fb = f * W[q]; X[k] += x * fa; Y[k] += y * fa; Z[k] += z * fa; X[q] -= x * fb; Y[q] -= y * fb; Z[q] -= z * fb;
      }
      // the pole, with a wedge behind it: the cloth lies against it and folds to both sides, but can never close round its back,
      // where it would have to cut through. It is moved along the wind only: a push sideways, now left, now right, would keep a limp flag shaking for ever
      if (this.pole) { const r = this.pole + 0.006, e = r + 0.03; for (let k = 0; k < n; k++) { const x = X[k]; if (x < e && W[k]) { const z = Z[k], m = r + (e - x) * 1.2, az = z < 0 ? -z : z; if (az < m) { const f = (m - az) / 1.2; X[k] = x + f; PX[k] += f; PY[k] += (Y[k] - PY[k]) * 0.5; PZ[k] += (z - PZ[k]) * 0.5; } } } }
      if (this.lie) { const p = this._p || (this._p = [0, 0, 0]); for (let k = 0; k < n; k++) if (W[k]) { p[0] = X[k]; p[1] = Y[k]; p[2] = Z[k]; if (this.lie(p)) { X[k] = p[0]; Y[k] = p[1]; Z[k] = p[2]; PX[k] += (p[0] - PX[k]) * 0.6; PY[k] += (p[1] - PY[k]) * 0.6; PZ[k] += (p[2] - PZ[k]) * 0.6; } } }
      if (fold && s) this.aside();
      for (let k = 0; k < n; k++) if (W[k]) { VX[k] = (X[k] - PX[k]) * IH; VY[k] = (Y[k] - PY[k]) * IH; VZ[k] = (Z[k] - PZ[k]) * IH; }
    }
    this.rub();
  }
  // the threads rub on each other: neighbours' speeds draw together, so that ripples die away and a limp cloth comes to rest
  rub() {
    const { n, nx, VX, VY, VZ, W } = this, c = this.inner; for (const o of [1, nx]) for (let k = 0; k < n - o; k++) {
      if (o === 1 && k % nx === nx - 1) continue; const q = k + o, x = (VX[q] - VX[k]) * c, y = (VY[q] - VY[k]) * c, z = (VZ[q] - VZ[k]) * c;
      if (W[k]) { VX[k] += x; VY[k] += y; VZ[k] += z; } if (W[q]) { VX[q] -= x; VY[q] -= y; VZ[q] -= z; }
    }
  }
  // the threads along each row, outward from the hoist (dir 1) or back (-1)
  // (column by column: the same order along every row, and the processor need not wait for the link before)
  rows(dir) {
    const { nx, n, X, Y, Z, W, LH } = this;
    for (let i = dir > 0 ? 0 : nx - 2; i >= 0 && i < nx - 1; i += dir) for (let k = i; k < n; k += nx) {
      const q = k + 1, x = X[q] - X[k], y = Y[q] - Y[k], z = Z[q] - Z[k], wa = W[k], wb = W[q], l = Math.sqrt(x * x + y * y + z * z), f = (l - LH[k]) / (l * (wa + wb) + 1e-9), fa = f * wa, fb = f * wb;
      X[k] += x * fa; Y[k] += y * fa; Z[k] += z * fa; X[q] -= x * fb; Y[q] -= y * fb; Z[q] -= z * fb;
    }
  }
  // the columns from the foot upward
  back() { const { n, nx, X, Y, Z, W, LV } = this; for (let k = n - nx - 1; k >= 0; k--) { const q = k + nx, x = X[q] - X[k], y = Y[q] - Y[k], z = Z[q] - Z[k], wa = W[k], wb = W[q], l = Math.sqrt(x * x + y * y + z * z), f = (l - LV[k]) / (l * (wa + wb) + 1e-9); X[k] += x * f * wa; Y[k] += y * f * wa; Z[k] += z * f * wa; X[q] -= x * f * wb; Y[q] -= y * f * wb; Z[q] -= z * f * wb; } }
  // links between k and k + off for k in [k0, k1): soft (compliance), kind 0 all, 1 and 2 the diagonals (none at a row's end or start), 3 bends (they only push)
  links(k0, k1, off, L, soft, kind) {
    const { nx, X, Y, Z, W } = this; let i = k0 % nx;
    for (let k = k0; k < k1; k++, i = i === nx - 1 ? 0 : i + 1) {
      const r = L[kind === 2 ? k - 1 : k]; if (r === 0 || (kind === 1 && i === nx - 1) || (kind === 2 && i === 0)) continue;
      const q = k + off, x = X[q] - X[k], y = Y[q] - Y[k], z = Z[q] - Z[k], l2 = x * x + y * y + z * z; if (kind === 3 && l2 >= r * r) continue;
      const wa = W[k], wb = W[q], l = Math.sqrt(l2), f = (l - r) / (l * (wa + wb + soft) + 1e-9), fa = f * wa, fb = f * wb;
      X[k] += x * fa; Y[k] += y * fa; Z[k] += z * fa; X[q] -= x * fb; Y[q] -= y * fb; Z[q] -= z * fb;
    }
  }
  // hangs quite still (then a caller may leave it be until the wind comes back)
  resting() { if (++this.idle % 20) return this.asleep; const { VX, VY, VZ, n } = this; let m = 0; for (let k = 0; k < n; k++) m = Math.max(m, VX[k] * VX[k] + VY[k] * VY[k] + VZ[k] * VZ[k]); return (this.asleep = m < 0.0016); }
  // is it folded up? (its free end nearer to the held edge than 0.93 of its breadth somewhere)
  folded() { const { X, Y, Z, TO, TL, W, n } = this; for (let k = this.hang === 'pole' ? this.nx - 1 : n - this.nx, s = this.hang === 'pole' ? this.nx : 1; k < n; k += s) { const o = TO[k]; if (o < 0) return true; if (W[k]) { const x = X[k] - X[o], y = Y[k] - Y[o], z = Z[k] - Z[o], m = TL[k] * 0.93; if (x * x + y * y + z * z < m * m) return true; } } return false; }
  // folds never pass through each other: points of different parts of the sheet keep a small distance (every third step, only while the cloth is folded up)
  aside() {
    const { n, nx, X, Y, Z, PX, PY, PZ, W } = this, d = Math.max(this.dx, this.dy) * 0.66, d2 = d * d, inv = 0.5 / d, M = 1023;
    const head = this._h || (this._h = new Int16Array(M + 1)), next = this._n || (this._n = new Int16Array(n)); head.fill(-1);
    for (let k = 0; k < n; k++) {
      const x = X[k] * inv, y = Y[k] * inv, z = Z[k] * inv, cx = Math.floor(x), cy = Math.floor(y), cz = Math.floor(z), a0 = x - cx < 0.5 ? cx - 1 : cx, b0 = y - cy < 0.5 ? cy - 1 : cy, c0 = z - cz < 0.5 ? cz - 1 : cz, i = k % nx, j = (k / nx) | 0;
      for (let a = a0; a < a0 + 2; a++) for (let b = b0; b < b0 + 2; b++) for (let c = c0; c < c0 + 2; c++) for (let q = head[(a * 73856093 ^ b * 19349663 ^ c * 83492791) & M]; q >= 0; q = next[q]) {
        const x1 = X[q] - X[k], y1 = Y[q] - Y[k], z1 = Z[q] - Z[k], l2 = x1 * x1 + y1 * y1 + z1 * z1; if (l2 >= d2 || l2 < 1e-9) continue;
        const di = i - q % nx, dj = j - ((q / nx) | 0); if (di < 3 && di > -3 && dj < 3) continue;
        const l = Math.sqrt(l2), f = (d - l) / l * 0.45, fa = f * W[k], fb = f * W[q]; X[k] -= x1 * fa; Y[k] -= y1 * fa; Z[k] -= z1 * fa; X[q] += x1 * fb; Y[q] += y1 * fb; Z[q] += z1 * fb;
        PX[k] -= x1 * fa; PY[k] -= y1 * fa; PZ[k] -= z1 * fa; PX[q] += x1 * fb; PY[q] += y1 * fb; PZ[q] += z1 * fb;
      }
      const c = (cx * 73856093 ^ cy * 19349663 ^ cz * 83492791) & M; next[k] = head[c]; head[c] = k;
    }
  }

  // takes a shape (and how it moves) from another grid's points, a and b being `gap` seconds apart: Float32Array x, y, z of gx x gy points
  take(a, b, gap, gx, gy) {
    const { nx, ny, X, Y, Z, VX, VY, VZ, W, TO, TL } = this;
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      const u = i / (nx - 1) * (gx - 1), v = j / (ny - 1) * (gy - 1), i0 = Math.min(gx - 2, u | 0), j0 = Math.min(gy - 2, v | 0), fu = u - i0, fv = v - j0, q = (j0 * gx + i0) * 3, r = q + gx * 3;
      const at = (A, c) => (A[q + c] * (1 - fu) + A[q + 3 + c] * fu) * (1 - fv) + (A[r + c] * (1 - fu) + A[r + 3 + c] * fu) * fv;
      if (W[k]) { X[k] = at(a, 0); Y[k] = at(a, 1); Z[k] = at(a, 2); VX[k] = (at(b, 0) - X[k]) / gap; VY[k] = (at(b, 1) - Y[k]) / gap; VZ[k] = (at(b, 2) - Z[k]) / gap; }
    }
    this.save();
  }
}
