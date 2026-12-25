// The body of a measured bird: one closed skin from the tail over trunk and neck to the bill, laid through cross sections that
// were read off a side photo as pairs of points (back, belly) with a half width. From it come
//   at(s, th)       a point of the skin (s along the stations, th round: 0 the side, +90 degrees the back)
//   on(z, th, out)  a point of the trunk by its length z, with the way out: feathers are laid on that
//   poses           where each ring of the neck and the head stand in every posture (a table the vertex shader reads)
// Two frames: "ground" = as it stands (y up from the ground, z forward from the feet); "body" = the same turned level about the hip.
import { add, sub, mul, norm, len, cross, dot, lerp, clamp, ss, through, graph, spow, qAxis, qMul, qInv, qRot, qBasis } from './shape.js';

export const K = 48;   // rings of the neck in the table; the last one is the head
export const POSES = ['fly', 'rest', 'feed', 'sleep', 'preen', 'extra'];

export function frames(plan) {
  const { o, s, dir } = plan.photo, G = (p, x = 0) => [x, (o[1] - p[1]) * s, (p[0] - o[0]) * s * dir];   // photo → ground frame
  const hip = G(plan.hip, 0);
  const turn = (p, a) => { const c = Math.cos(a), k = Math.sin(a), y = p[1] - hip[1], z = p[2] - hip[2]; return [p[0], hip[1] + y * c + z * k, hip[2] - y * k + z * c]; };   // raised by a
  const B = (p, x = 0) => turn(G(p, x), -plan.pitch);
  const back = (P) => { const g = turn(P, plan.pitch); return [o[0] + g[2] / s / dir, o[1] - g[1] / s]; };   // body frame → photo
  return { G, B, turn, back, hip };
}

export function skinOf(plan) {
  const F = frames(plan), S = plan.skin, n = S.length;   // stations: [[Dx, Dy], [Vx, Vy], halfWidth, power?, waist?]
  const st = S.map(([d, v, w, p = 0.94, c = 0.5]) => { const D = F.B(d), V = F.B(v); return [D[1], D[2], V[1], V[2], w, p, c]; });
  const sN = plan.neckAt, sH = plan.headAt;   // stations where the neck and the head begin
  const ring = (s) => { const r = through(st, s / (n - 1)); return { D: [0, r[0], r[1]], V: [0, r[2], r[3]], W: Math.max(1e-4, r[4]), p: r[5], c: r[6] }; };
  const section = (r, th) => { const cs = Math.cos(th), sn = Math.sin(th), m = r.c + (sn > 0 ? (1 - r.c) : r.c) * spow(sn, r.p);   // m: 0 belly .. 1 back
    return [r.W * spow(cs, r.p), lerp(r.V[1], r.D[1], m), lerp(r.V[2], r.D[2], m)]; };
  const at = (s, th) => section(ring(s), th);
  // the trunk by its length: outlines and width as graphs over z, for laying feathers
  const surface = (rows) => {
    const R = rows.map(([d, v, w, p = 0.94, c = 0.5]) => { const D = F.B(d), V = F.B(v); return { D, V, w, p, c, z: lerp(V[2], D[2], c) }; });
    const top = graph(R.map((r) => [r.D[2], r.D[1]])), low = graph(R.map((r) => [r.V[2], r.V[1]])), wid = graph(R.map((r) => [r.z, r.w])), pw = graph(R.map((r) => [r.z, r.p])), wc = graph(R.map((r) => [r.z, r.c]));
    const pt = (z, th) => { const cs = Math.cos(th), sn = Math.sin(th), c = wc(z), p = pw(z); return [wid(z) * spow(cs, p), lerp(low(z), top(z), c + (sn > 0 ? 1 - c : c) * spow(sn, p)), z]; };
    const nrm = (z, th) => { const e = 2e-3, dz = sub(pt(z + e, th), pt(z - e, th)), dt = sub(pt(z, th + 0.02), pt(z, th - 0.02)), N = norm(cross(dz, dt)); return Math.cos(th) * N[0] + Math.sin(th) * N[1] < 0 ? mul(N, -1) : N; };
    const on = (z, th, out = 0) => { const P = pt(z, th), N = nrm(z, th); return { p: add(P, N, out), n: N }; };
    // the angle of a photo point: where on the near flank it lies
    const find = (q) => { const P = F.B(q), z = P[2], t = top(z), l = low(z), c = wc(z), m = clamp((P[1] - l) / Math.max(1e-6, t - l)), k = m > c ? (m - c) / (1 - c) : (m - c) / c; return [z, Math.asin(clamp(spow(k, 1 / pw(z)), -1, 1))]; };
    return { on, pt, find, top, low, wid };
  };
  const nT = sN + 2;
  const trunk = surface(S.slice(0, nT + 1)), wingOn = surface(plan.env || S.slice(0, nT + 1));

  // ---- the neck in every posture
  const frameOf = (r) => { const Y = norm(sub(r.D, r.V)), X = [1, 0, 0], Z = cross(X, Y); return { p: section(r, 0).map((x, i) => (i ? x : 0)), q: qBasis(X, Y, Z), Z }; };
  const headQ = qAxis([1, 0, 0], plan.pitch), eye = F.B(plan.eye.at);   // the head frame: upright as in the photo, its origin at the eye's height
  const end = frameOf(ring(sH)), rel = { p: qRot(qInv(headQ), sub(end.p, eye)), q: qMul(qInv(headQ), end.q) }, base = frameOf(ring(sN));
  const restF = []; for (let i = 0; i < K - 1; i++) { const f = frameOf(ring(lerp(sN, sH, i / (K - 2)))); restF.push({ p: f.p, q: f.q, s: 1 }); }
  restF.push({ p: eye, q: headQ, s: 1 });
  let L0 = 0; for (let i = 1; i < K - 1; i++) L0 += len(sub(restF[i].p, restF[i - 1].p));
  const pose = (def) => {
    if (!def) return restF;
    if (def.like) return def.like;
    if (def.bend) return bent(def);
    const body = def.body ?? plan.pitch, P = F.turn(add(F.turn(base.p, body), def.off), -body);   // (off: the eye from the neck's base, metres: aside, up, forward)
    let q = qMul(qAxis([0, 1, 0], def.yaw || 0), qMul(qAxis([1, 0, 0], -(def.up || 0)), qAxis([0, 0, 1], def.roll || 0)));
    q = qMul(qAxis([1, 0, 0], body), q);
    const e = { p: add(P, qRot(q, rel.p)), q: qMul(q, rel.q) }, Z1 = qRot(e.q, [0, 0, 1]), d = len(sub(e.p, base.p));
    const m0 = (def.m0 ?? 1) * Math.max(d, L0 * 0.5), m1 = (def.m1 ?? 1) * Math.max(d, L0 * 0.5), pts = [], N = 120;
    for (let i = 0; i <= N; i++) { const t = i / N, t2 = t * t, t3 = t2 * t; pts.push(add(add(add(mul(base.p, 2 * t3 - 3 * t2 + 1), base.Z, (t3 - 2 * t2 + t) * m0), e.p, -2 * t3 + 3 * t2), Z1, (t3 - t2) * m1)); }
    const arc = [0]; for (let i = 1; i <= N; i++) arc.push(arc[i - 1] + len(sub(pts[i], pts[i - 1])));
    const L = arc[N], out = []; let X = [1, 0, 0], j = 0;
    const fr = []; for (let i = 0; i < K - 1; i++) {
      const a = i / (K - 2) * L; while (j < N - 1 && arc[j + 1] < a) j++;
      const t = clamp((a - arc[j]) / Math.max(1e-9, arc[j + 1] - arc[j])), p = add(mul(pts[j], 1 - t), pts[j + 1], t);
      const Z = i === 0 ? base.Z : i === K - 2 ? Z1 : norm(sub(pts[Math.min(N, j + 2)], pts[Math.max(0, j - 1)]));
      X = norm(sub(X, mul(Z, dot(X, Z)))); fr.push({ p, X, Z });
    }
    const Xe = qRot(e.q, [1, 0, 0]), l = fr[K - 2], tw = Math.atan2(dot(cross(l.X, Xe), l.Z), dot(l.X, Xe)), thick = clamp(Math.pow(L0 / L, 0.45), 0.72, def.thick ?? 1.35);
    fr.forEach((f, i) => { const u = i / (K - 2), a = tw * u * u * (3 - 2 * u), X2 = add(mul(f.X, Math.cos(a)), cross(f.Z, f.X), Math.sin(a)); out.push({ p: f.p, q: qBasis(X2, cross(f.Z, X2), f.Z), s: 1 + (thick - 1) * Math.sin(Math.PI * Math.min(1, u * 1.05)) }); });
    out.push({ p: P, q, s: 1 });
    return out;
  };
  // the measured neck itself, bent: each ring turned by an angle that grows along it (`bend`: [share of the neck, radians, + nose down], without the head's own,
  // which follows from the body's tilt), drawn straighter (`straight` 0..1), turned to the side (`yaw`) and longer or shorter (`long`). Nothing moves at its foot, so no gap or fold there.
  function bent(def) {
    const N = K - 2, endA = (def.body ?? plan.pitch) - plan.pitch + (def.up || 0) * -1, A = graph([[0, 0], ...def.bend, [1, endA]]), out = [], Y = (u) => (def.yaw || 0) * ss(0.1, 1, u), Q = (a, u) => qMul(qAxis([0, 1, 0], Y(u)), qAxis([1, 0, 0], a)), rot = (a, v, u) => qRot(Q(a, u), v), chord = norm(sub(restF[N].p, restF[0].p)); let p = restF[0].p;
    for (let i = 0; i <= N; i++) { const u = i / N, a = A(u), f = restF[i], w = (def.straight ?? 0) * Math.sin(Math.PI * Math.min(1, u * 1.1));
      if (i) { const d = sub(f.p, restF[i - 1].p), l = len(d), t = norm(add(mul(norm(d), 1 - w), chord, w)); p = add(p, rot(A(u - 0.5 / N), t, u - 0.5 / N), l * lerp(1, def.long ?? 1, Math.min(1, u * 3))); }
      const Z = qRot(f.q, [0, 0, 1]), s = clamp(cross(Z, norm(add(mul(Z, 1 - w), chord, w)))[0], -0.9, 0.9); out.push({ p, q: qMul(Q(a + Math.asin(s), u), f.q), s: 1 + ((def.thick ?? 1) - 1) * Math.sin(Math.PI * Math.pow(u, def.late ?? 1)) }); }
    out.push({ p: add(p, rot(endA, sub(eye, restF[N].p), 1)), q: qMul(Q(endA, 1), headQ), s: 1 });
    return out;
  }
  const poses = POSES.map((k) => pose(k === 'rest' ? null : plan.poses[k]));
  const table = new Float32Array(K * POSES.length * 2 * 4);
  poses.forEach((fr, p) => fr.forEach((f, i) => { table.set([...f.p, f.s], (p * 2 * K + i) * 4); table.set(f.q, ((p * 2 + 1) * K + i) * 4); }));
  const tilt = POSES.map((k) => (k === 'rest' ? plan.pitch : k === 'fly' ? (plan.poses.fly.body ?? 0) : plan.poses[k]?.body ?? plan.pitch));
  // a point of the skin beyond the trunk in its ring's own frame: [offset, ring]
  const local = (P, s) => { const i = s >= sH ? K - 1 : clamp(Math.round((s - sN) / (sH - sN) * (K - 2)), 0, K - 2), f = restF[i]; return { o: qRot(qInv(f.q), sub(P, f.p)), i, turn: (n) => qRot(qInv(f.q), n) }; };
  return { F, n, ring, at, trunk, wingOn, sN, sH, table, tilt, local, eye, headQ, restF };
}
