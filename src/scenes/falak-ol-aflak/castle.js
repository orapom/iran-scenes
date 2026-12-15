// The castle: round towers (tapered drums, the big corner tower in two tiers), straight curtain walls and the gate
// block, all crowned with a corbelled course, a parapet and round-headed merlons. Lower parts are rubble stone with
// brick levelling courses, upper parts honey-buff brick (two materials). Openings (slits, windows, the gate, the
// plaque) are decals from an atlas. Also gives `inside(x, y, z)` for baking shadows and the floodlights at the foot.
import { Vector3 } from 'three';
import { Geo } from './geo.js';
import { BRICK_TILE, CELL } from './textures.js';

const T = BRICK_TILE;
const TAU = Math.PI * 2;

export function buildCastle({ heightAt, noise, plan, rnd }) {
  const brick = new Geo(), stone = new Geo(), open = new Geo(), dark = new Geo();
  const solids = [];   // for inside(): {kind:'cyl', x, z, y0, y1, r0, r1} | {kind:'box', o, R, F, x0, x1, y0, y1, z0, z1}
  const floods = [];
  const tint = (k, y, base, top) => {
    // ambient occlusion near the ground and under the corbel, faint per-place weathering
    const a = (0.7 + 0.3 * Math.min(1, Math.max(0, (y - base) / 2.5))) * (y > top - 2.4 && y < top - 1.9 ? 0.8 : 1);
    const w = 0.92 + 0.16 * noise(k * 0.37 + 11, y * 0.13);
    return [a * w, a * w * 0.995, a * w * 0.985];
  };

  // ------------------------------------------------------------ a ring surface on a drum (outward or inward)
  function ring(G, cx, cz, y0, y1, r0, r1, N, inward, colf, vScale = 1) {
    const nv = Math.max(1, Math.ceil((y1 - y0) / 1.0)), slope = (r0 - r1) / Math.max(0.01, y1 - y0);
    G.grid(N, nv, (u, v) => {
      const th = TAU * (inward ? u : 1 - u), y = y0 + (y1 - y0) * v, r = r0 + (r1 - r0) * v;
      const c = Math.cos(th), s = Math.sin(th), nl = Math.hypot(1, slope), sg = inward ? -1 : 1;
      return {
        p: [cx + c * r, y, cz + s * r], n: [sg * c / nl, sg * slope / nl, sg * s / nl],
        uv: [(inward ? th : TAU - th) * r / T, y / T * vScale], c: colf(th, y),
      };
    });
  }
  // a flat annulus (top of a step) facing up
  function annulus(G, cx, cz, y, ra, rb, N, col) {
    if (ra > rb) [ra, rb] = [rb, ra];
    G.grid(N, 1, (u, v) => {
      const th = TAU * u, r = ra + (rb - ra) * v, c = Math.cos(th), s = Math.sin(th);
      return { p: [cx + c * r, y, cz + s * r], n: [0, 1, 0], uv: [cx + c * r, cz + s * r].map((q) => q / T), c: col };
    });
  }
  // a merlon: a block with a gabled (rounded-looking) head, set on a frame (o, R tangent, F outward)
  function merlon(G, o, R, F, w, h, d, col) {
    G.setFrame(o, R, new Vector3(0, 1, 0), F);
    const uvf = (f, x, y, z) => [((f === 'f' || f === 'b') ? x : z) / T + o.x * 0.13, (o.y + y) / T];
    const shade = (f) => { const k = f === 't' ? 1.05 : f === 'f' ? 1 : f === 'b' ? 0.85 : 0.92; return [col[0] * k, col[1] * k, col[2] * k]; };
    const hb = h * 0.72;
    G.box(-w / 2, w / 2, 0, hb, -d, 0, 'fblr', uvf, shade);
    // the head: two sloped faces and two gable ends
    const hw = w / 2, top = h, ny = hw / Math.hypot(hw, top - hb), nx = (top - hb) / Math.hypot(hw, top - hb);
    const uq = (a) => a.map((q) => [q[0] / T + o.x * 0.13, (o.y + q[1]) / T]);
    let q = [[-hw, hb, -d], [-hw, hb, 0], [0, top, 0], [0, top, -d]]; G.quad(q[0], q[1], q[2], q[3], [-nx, ny, 0], uq(q), shade('t'));
    q = [[hw, hb, 0], [hw, hb, -d], [0, top, -d], [0, top, 0]]; G.quad(q[0], q[1], q[2], q[3], [nx, ny, 0], uq(q), shade('t'));
    q = [[-hw, hb, 0], [hw, hb, 0], [0, top, 0], [0, top, 0]]; G.quad(q[0], q[1], q[2], q[3], [0, 0, 1], uq(q), shade('f'));
    q = [[hw, hb, -d], [-hw, hb, -d], [0, top, -d], [0, top, -d]]; G.quad(q[0], q[1], q[2], q[3], [0, 0, -1], uq(q), shade('b'));
  }
  // a merlon as the restorers left it: sizes a little uneven, a few leaning, worn down or broken off
  function someMerlon(o, R, F, mw, col) {
    const q = rnd();
    if (q < 0.025) return;                                     // gone
    const w = mw * (0.86 + rnd() * 0.24), d = 0.72 * (0.9 + rnd() * 0.2);
    let h = 1.08 + rnd() * 0.22;
    if (q < 0.09) h *= 0.45 + rnd() * 0.3;                     // broken down
    const lean = (rnd() - 0.5) * 0.08, Rl = R.clone().multiplyScalar(Math.cos(lean)).addScaledVector(new Vector3(0, 1, 0), Math.sin(lean));
    const shade = 0.84 + rnd() * 0.22;
    merlon(brick, o.clone().addScaledVector(R, (rnd() - 0.5) * 0.12), Rl.normalize(), F, w, h, d, col.map((c) => c * shade));
  }
  // a floodlight bracket: a dark steel arm out from the crown with a small lamp box
  function bracket(x, y, z, fx, fz) {
    dark.setFrame(new Vector3(x, y, z), new Vector3(-fz, 0, fx), new Vector3(0, 1, 0), new Vector3(fx, 0, fz));
    const u = () => [0, 0], k = () => [0.08, 0.08, 0.08];
    dark.box(-0.04, 0.04, -0.04, 0.04, 0, 1.6, 'flrbtd', u, k);
    dark.box(-0.04, 0.04, -1.2, 0.04, -0.05, 0.05, 'flrbtd', u, k);
    dark.box(-0.14, 0.14, -0.16, 0.06, 1.5, 1.85, 'flrbtd', u, k);
  }
  // an opening decal on a drum at angle th, height y (centre), size w x h
  function drumDecal(cx, cz, r, th, y, w, h, cell, rise = 0.06) {
    const c = Math.cos(th), s = Math.sin(th), F = new Vector3(c, 0, s), R = new Vector3(s, 0, -c);
    open.setFrame(new Vector3(cx + c * (r + rise), y, cz + s * (r + rise)), R, new Vector3(0, 1, 0), F);
    const [cu, cv] = atlas(cell);
    open.quad([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [0, 0, 1], cu, [1, 1, 1]);
  }
  const pad = 2 / 512;
  const atlas = (cell) => { const cu = (cell % 4) / 4, cv = 1 - (Math.floor(cell / 4) + 1) / 2, W = 0.25 - 2 * pad, H = 0.5 - 2 * pad; return [[[cu + pad, cv + pad], [cu + pad + W, cv + pad], [cu + pad + W, cv + pad + H], [cu + pad, cv + pad + H]], 0]; };

  // ------------------------------------------------------------ towers
  function tower(t, k) {
    const ground = t.ground, base = ground - 5, top = ground + t.h;
    const N = Math.max(32, Math.round(TAU * t.r0 / 0.9));
    const colf = (th, y) => tint(k * 50 + th * 8, y, ground, top);
    // tiers: [{h0, h1, r0, r1}] heights above ground
    const tiers = t.tiers || [{ h0: 0, h1: t.h - 2.4, r0: t.r0, r1: t.r1 }];
    tiers[0] = { ...tiers[0], h0: -5 };
    tiers.forEach((ti, j) => {
      const ya = ground + ti.h0, yb = ground + ti.h1, rAt = (y) => ti.r0 + (ti.r1 - ti.r0) * (y - ya) / (yb - ya);
      const ys = ground + t.stone;
      if (ys > ya) ring(stone, t.x, t.z, ya, Math.min(yb, ys), ti.r0, rAt(Math.min(yb, ys)), N, false, colf);
      if (ys < yb) ring(brick, t.x, t.z, Math.max(ya, ys), yb, rAt(Math.max(ya, ys)), ti.r1, N, false, colf);
      solids.push({ kind: 'cyl', x: t.x, z: t.z, y0: ya, y1: yb, r0: ti.r0, r1: ti.r1 });
      const next = tiers[j + 1];
      if (next) {   // the step: a rounded lip and the flat top of the lower drum
        ring(brick, t.x, t.z, yb, yb + 0.35, ti.r1 + 0.12, ti.r1 + 0.05, N, false, colf);
        annulus(brick, t.x, t.z, yb + 0.35, ti.r1 + 0.05, next.r0, N, [0.8, 0.78, 0.74]);
      }
    });
    // the crown: corbel course, parapet, walkway, merlons
    const rT = tiers[tiers.length - 1].r1, yc = top - 2.4;
    ring(brick, t.x, t.z, yc - 0.02, yc + 0.5, rT - 0.02, rT + 0.28, N, false, colf);
    ring(brick, t.x, t.z, yc + 0.5, top - 1.15, rT + 0.28, rT + 0.28, N, false, colf);
    annulus(brick, t.x, t.z, top - 1.15, rT - 0.45, rT + 0.28, N, [0.85, 0.82, 0.78]);
    ring(brick, t.x, t.z, top - 2.2, top - 1.15, rT - 0.45, rT - 0.45, N, true, () => [0.62, 0.6, 0.56]);
    annulus(brick, t.x, t.z, top - 2.2, 0, rT - 0.45, N, [0.6, 0.58, 0.55]);
    solids.push({ kind: 'cyl', x: t.x, z: t.z, y0: yc, y1: top - 1.15, r0: rT + 0.28, r1: rT + 0.28 });
    const mw = 0.85, gap = 0.62, nM = Math.floor(TAU * (rT + 0.28) / (mw + gap));
    for (let m = 0; m < nM; m++) {
      const th = TAU * (m + 0.5 + (rnd() - 0.5) * 0.18) / nM, c = Math.cos(th), s = Math.sin(th);
      const o = new Vector3(t.x + c * (rT + 0.28), top - 1.15, t.z + s * (rT + 0.28));
      const tt = tint(k * 50 + th * 8, top, ground, top + 5);
      someMerlon(o, new Vector3(s, 0, -c), new Vector3(c, 0, s), mw, tt);
    }
    // the floodlight brackets: thin dark arms reaching out over the crown
    for (const th of t.brackets || []) bracket(t.x + Math.cos(th) * (rT + 0.1), top - 0.4, t.z + Math.sin(th) * (rT + 0.1), Math.cos(th), Math.sin(th));
    // openings
    for (const op of t.openings || []) drumDecal(t.x, t.z, rAtTower(t, tiers, ground + op.y), op.th, ground + op.y, op.w, op.h, op.cell);
    // floodlights at the foot, on the side toward the town
    for (const th of t.floodTh || []) {
      const rr = tiers[0].r0 + 2.5;
      floods.push({ x: t.x + Math.cos(th) * rr, y: heightAt(t.x + Math.cos(th) * rr, t.z + Math.sin(th) * rr) + 0.4, z: t.z + Math.sin(th) * rr, I: t.floodI || 1.4, L: t.floodL || 14 });
    }
  }
  function rAtTower(t, tiers, y) {
    for (const ti of tiers) {
      const ya = t.ground + ti.h0, yb = t.ground + ti.h1;
      if (y >= ya && y <= yb) return ti.r0 + (ti.r1 - ti.r0) * (y - ya) / (yb - ya);
    }
    return tiers[tiers.length - 1].r1;
  }

  // ------------------------------------------------------------ curtain walls (and the gate block's faces)
  // a straight wall from a to b (plan points [x, z]), its outer face toward the town. h: height above ground; thick:
  // thickness
  function wall(w, k) {
    const a = new Vector3(w.a[0], 0, w.a[1]), b = new Vector3(w.b[0], 0, w.b[1]);
    const R = b.clone().sub(a), len = R.length(); R.normalize();
    const F = new Vector3(-R.z, 0, R.x);              // outward: to the left of the walk from a to b, seen from above (list walls left to right as seen from the town)
    const ground = w.ground, base = ground - 6, top = ground + w.h, yc = top - 2.2, th = w.thick || 3;
    const nu = Math.max(1, Math.ceil(len / 1.0));
    const colf = (u, y) => tint(k * 50 + u * len * 0.9 + 300, y, ground + (w.footRise || 0), top);
    const face = (G, y0, y1, off, nrm = 1) => {
      const nv = Math.max(1, Math.ceil((y1 - y0) / 1.0));
      G.grid(nu, nv, (u, v) => {
        const uu = nrm > 0 ? u : 1 - u;
        const x = a.x + R.x * len * uu + F.x * off, z = a.z + R.z * len * uu + F.z * off, y = y0 + (y1 - y0) * v;
        return { p: [x, y, z], n: [F.x * nrm, 0, F.z * nrm], uv: [(len * uu + (w.uo || 0)) / T * nrm, y / T], c: colf(uu, y) };
      });
    };
    const ys = ground + (w.stone ?? 4);
    if (ys > base) face(stone, base, Math.min(ys, yc), 0);
    face(brick, Math.max(base, ys), yc, 0);
    // corbel and parapet in front, walkway behind, the inner face of the parapet
    face(brick, yc, yc + 0.45, 0.22);
    { const nv = 1; brick.grid(nu, nv, (u, v) => { const x = a.x + R.x * len * u + F.x * 0.22 * v, z = a.z + R.z * len * u + F.z * 0.22 * v, y = yc; return { p: [x, y, z], n: [0, -1, 0], uv: [len * u / T, v * 0.05], c: [0.55, 0.53, 0.5] }; }); }
    face(brick, yc + 0.45, top - 1.15, 0.22);
    brick.grid(nu, 1, (u, v) => { const x = a.x + R.x * len * u + F.x * (0.22 - 0.9 * v), z = a.z + R.z * len * u + F.z * (0.22 - 0.9 * v); return { p: [x, top - 1.15, z], n: [0, 1, 0], uv: [len * u / T, v * 0.2], c: [0.85, 0.82, 0.78] }; });
    face(brick, top - 2.1, top - 1.15, -0.68, -1);
    brick.grid(nu, 1, (u, v) => { const x = a.x + R.x * len * u + F.x * (-0.68 - (th - 0.7) * v), z = a.z + R.z * len * u + F.z * (-0.68 - (th - 0.7) * v); return { p: [x, top - 2.1, z], n: [0, 1, 0], uv: [len * u / T, v], c: [0.6, 0.58, 0.55] }; });
    if (w.endA) face2end(a, R, F, base, top - 1.15, th, -1, colf);
    if (w.endB) face2end(b, R, F, base, top - 1.15, th, 1, colf);
    solids.push({ kind: 'box', o: a.clone(), R: R.clone(), F: F.clone(), x0: 0, x1: len, y0: base, y1: top - 1.15, z0: -th, z1: 0.22 });
    // merlons along the front
    const mw = 0.85, gap = 0.62, nM = Math.floor(len / (mw + gap));
    for (let m = 0; m < nM; m++) {
      const s = (m + 0.5 + (rnd() - 0.5) * 0.16) * len / nM, o = a.clone().addScaledVector(R, s).addScaledVector(F, 0.22); o.y = top - 1.15;
      someMerlon(o, R, F, mw, tint(k * 50 + s, top, ground, top + 5));
    }
    for (const s of w.brackets || []) { const p = a.clone().addScaledVector(R, s).addScaledVector(F, 0.1); bracket(p.x, top - 0.4, p.z, F.x, F.z); }
    // openings: {s (along), y, w, h, cell}
    for (const op of w.openings || []) {
      const o = a.clone().addScaledVector(R, op.s).addScaledVector(F, 0.05 + (op.y > yc - ground ? 0.22 : 0)); o.y = ground + op.y;
      open.setFrame(o, R, new Vector3(0, 1, 0), F); const [cu] = atlas(op.cell);
      open.quad([-op.w / 2, -op.h / 2, 0], [op.w / 2, -op.h / 2, 0], [op.w / 2, op.h / 2, 0], [-op.w / 2, op.h / 2, 0], [0, 0, 1], cu, [1, 1, 1]);
    }
    for (let s = (w.floodStep || 9) / 2; w.floodStep !== 0 && s < len; s += w.floodStep || 9) {
      const p = a.clone().addScaledVector(R, s).addScaledVector(F, 2.4);
      floods.push({ x: p.x, y: heightAt(p.x, p.z) + 0.4, z: p.z, I: w.floodI || 1.2, L: w.floodL || 12 });
    }
  }
  function face2end(p, R, F, y0, y1, th, sgn, colf) {
    const n = R.clone().multiplyScalar(sgn), nv = Math.ceil((y1 - y0) / 1.0), nu = Math.max(1, Math.ceil(th));
    brick.grid(nu, nv, (u, v) => {
      const off = sgn > 0 ? 0.22 - (th + 0.22) * u : -th + (th + 0.22) * u;
      const x = p.x + F.x * off, z = p.z + F.z * off, y = y0 + (y1 - y0) * v;
      return { p: [x, y, z], n: [n.x, 0, n.z], uv: [off / T, y / T], c: colf(0, y).map((c) => c * 0.9) };
    });
  }

  plan.towers.forEach((t, k) => tower(t, k));
  plan.walls.forEach((w, k) => wall(w, k + 20));

  // ------------------------------------------------------------ inside test, for the shadow bake
  const tmp = new Vector3();
  function inside(x, y, z) {
    for (const s of solids) {
      if (y < s.y0 || y > s.y1) continue;
      if (s.kind === 'cyl') {
        const r = s.r0 + (s.r1 - s.r0) * (y - s.y0) / (s.y1 - s.y0), dx = x - s.x, dz = z - s.z;
        if (dx * dx + dz * dz < r * r) return true;
      } else {
        tmp.set(x - s.o.x, 0, z - s.o.z);
        const u = tmp.dot(s.R), f = tmp.dot(s.F);
        if (u >= s.x0 && u <= s.x1 && f >= s.z0 && f <= s.z1) return true;
      }
    }
    return false;
  }
  return { brick, stone, open, dark, inside, floods, solids };
}
